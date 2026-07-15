"""OCR & text extraction service.

Supports:
- PDF → PyMuPDF (fast, no OCR needed for text PDFs) or pytesseract for scanned
- DOCX → python-docx
- TXT → direct read
- Images (JPG, PNG) → pytesseract with French language pack
"""
from __future__ import annotations

import io
from pathlib import Path


async def extract_text_from_file(file_path: str) -> str:
    """Extract plain text from a file path. Returns empty string on failure."""
    path = Path(file_path)
    suffix = path.suffix.lower()

    if suffix == ".pdf":
        return _extract_pdf(file_path)
    elif suffix in {".docx"}:
        return _extract_docx(file_path)
    elif suffix in {".doc"}:
        return _extract_doc_fallback(file_path)
    elif suffix == ".txt":
        return path.read_text(encoding="utf-8", errors="replace")
    elif suffix in {".jpg", ".jpeg", ".png"}:
        return _extract_image(file_path)
    return ""


def _extract_pdf(file_path: str) -> str:
    """Extract text from PDF, falling back to OCR for scanned pages."""
    try:
        import pypdf

        reader = pypdf.PdfReader(file_path)
        pages_text: list[str] = []
        for page in reader.pages:
            text = page.extract_text() or ""
            pages_text.append(text)

        full_text = "\n".join(pages_text).strip()

        # If virtually no text was extracted, assume scanned → use OCR
        if len(full_text) < 100:
            return _ocr_pdf_with_tesseract(file_path)

        return full_text
    except Exception:
        return _ocr_pdf_with_tesseract(file_path)


def _ocr_pdf_with_tesseract(file_path: str) -> str:
    """Convert each PDF page to image then run Tesseract OCR."""
    try:
        from pdf2image import convert_from_path
        import pytesseract

        images = convert_from_path(file_path, dpi=200)
        parts: list[str] = []
        for img in images:
            text = pytesseract.image_to_string(img, lang="fra+eng")
            parts.append(text)
        return "\n".join(parts)
    except Exception:
        return ""


def _extract_docx(file_path: str) -> str:
    try:
        from docx import Document

        doc = Document(file_path)
        return "\n".join(para.text for para in doc.paragraphs)
    except Exception:
        return ""


def _extract_doc_fallback(file_path: str) -> str:
    """Best-effort extraction for legacy .doc files using textract if available."""
    try:
        import subprocess

        result = subprocess.run(
            ["antiword", file_path],
            capture_output=True,
            text=True,
            timeout=30,
        )
        return result.stdout
    except Exception:
        return ""


def _extract_image(file_path: str) -> str:
    try:
        import pytesseract
        from PIL import Image

        img = Image.open(file_path)
        return pytesseract.image_to_string(img, lang="fra+eng")
    except Exception:
        return ""

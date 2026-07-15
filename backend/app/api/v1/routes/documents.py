import uuid
import os
from pathlib import Path
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, UploadFile, File, Form, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.config import settings
from app.core.security import get_current_user_id
from app.services.document_service import validate_upload, create_document_record, get_user_documents, get_document_or_403
from app.services.credit_service import check_and_deduct
from app.services.ai_service import summarize, detect_risks, extract_entities
from app.services.ocr_service import extract_text_from_file
from app.models import Analysis, AnalysisType, DocumentStatus, ANALYSIS_CREDIT_COSTS

router = APIRouter(prefix="/documents", tags=["documents"])


@router.post("/upload", status_code=201)
async def upload_document(
    file: UploadFile = File(...),
    folder_id: str | None = Form(None),
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    file_bytes = await validate_upload(file)

    # Save file to local storage
    suffix = Path(file.filename or "doc").suffix or ".bin"
    file_id = uuid.uuid4()
    local_dir = Path(settings.LOCAL_STORAGE_PATH) / user_id
    local_dir.mkdir(parents=True, exist_ok=True)
    local_path = local_dir / f"{file_id}{suffix}"
    local_path.write_bytes(file_bytes)

    storage_path = str(local_path)

    doc = await create_document_record(db, user_id, file, file_bytes, storage_path, folder_id)

    # Extract text synchronously (fast for text PDFs and DOCX)
    try:
        extracted = await extract_text_from_file(storage_path)
        doc.extracted_text = extracted if extracted and extracted.strip() else None
        doc.status = DocumentStatus.READY if doc.extracted_text else DocumentStatus.FAILED
        doc.text_extraction_method = "native"
    except Exception:
        doc.status = DocumentStatus.FAILED

    await db.commit()
    await db.refresh(doc)

    return {"id": str(doc.id), "filename": doc.original_filename, "status": doc.status, "created_at": doc.created_at}


@router.get("/")
async def list_documents(
    folder_id: str | None = Query(None),
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    docs = await get_user_documents(db, user_id, folder_id, limit, offset)
    return [
        {
            "id": str(d.id),
            "filename": d.original_filename,
            "status": d.status,
            "doc_type": d.doc_type,
            "file_size": d.file_size,
            "created_at": d.created_at,
        }
        for d in docs
    ]


@router.get("/{document_id}")
async def get_document(
    document_id: str,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    from sqlalchemy.orm import selectinload
    from sqlalchemy import select
    from app.models.document import Document as DocModel

    stmt = (
        select(DocModel)
        .where(DocModel.id == uuid.UUID(document_id), DocModel.owner_id == uuid.UUID(user_id), DocModel.deleted_at.is_(None))
        .options(selectinload(DocModel.analyses))
    )
    result = await db.execute(stmt)
    doc = result.scalar_one_or_none()
    if doc is None:
        from fastapi import HTTPException, status
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Document introuvable ou accès refusé")

    return {
        "id": str(doc.id),
        "filename": doc.original_filename,
        "status": doc.status,
        "doc_type": doc.doc_type,
        "file_size": doc.file_size,
        "page_count": doc.page_count,
        "language": doc.language,
        "tags": doc.tags,
        "created_at": doc.created_at,
        "analyses": [
            {
                "id": str(a.id),
                "analysis_type": a.analysis_type,
                "status": a.status,
                "result": a.result,
                "credits_charged": a.credits_charged,
                "created_at": a.created_at,
            }
            for a in sorted(doc.analyses, key=lambda x: x.created_at, reverse=True)
        ],
    }


@router.delete("/{document_id}", status_code=204)
async def delete_document(
    document_id: str,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    doc = await get_document_or_403(db, document_id, user_id)
    doc.deleted_at = datetime.now(timezone.utc)
    await db.commit()


@router.post("/{document_id}/analyze")
async def analyze_document(
    document_id: str,
    analysis_type: AnalysisType,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    doc = await get_document_or_403(db, document_id, user_id)

    if not doc.extracted_text:
        from fastapi import HTTPException, status
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Texte non encore extrait. Le document est en cours de traitement.")

    credits_needed = ANALYSIS_CREDIT_COSTS.get(analysis_type, 30)

    # Create analysis record
    analysis = Analysis(
        id=uuid.uuid4(),
        document_id=doc.id,
        user_id=uuid.UUID(user_id),
        analysis_type=analysis_type,
        status=DocumentStatus.PROCESSING,
        credits_charged=credits_needed,
    )
    db.add(analysis)
    await db.flush()

    # Deduct credits
    await check_and_deduct(db, user_id, credits_needed, f"Analyse {analysis_type.value} — {doc.original_filename}", str(analysis.id))

    # Run analysis
    start = datetime.now(timezone.utc)
    result = {}
    try:
        if analysis_type in (AnalysisType.SUMMARY_FLASH, AnalysisType.SUMMARY_STANDARD, AnalysisType.SUMMARY_DETAILED):
            level = analysis_type.value.replace("summary_", "")
            result = await summarize(doc.extracted_text, level)
        elif analysis_type == AnalysisType.RISK_DETECTION:
            result = await detect_risks(doc.extracted_text)
        elif analysis_type == AnalysisType.ENTITY_EXTRACTION:
            result = await extract_entities(doc.extracted_text)

        analysis.result = result
        analysis.status = DocumentStatus.READY
    except Exception as e:
        analysis.status = DocumentStatus.FAILED
        analysis.error_message = str(e)
        # Refund credits on failure
        from app.services.credit_service import add_credits
        from app.models.credit import TransactionType
        await add_credits(db, user_id, credits_needed, f"Remboursement — échec analyse {analysis_type.value}", TransactionType.REFUND, str(analysis.id))

    analysis.completed_at = datetime.now(timezone.utc)
    analysis.processing_time_ms = int((analysis.completed_at - start).total_seconds() * 1000)
    await db.commit()

    return {
        "id": str(analysis.id),
        "type": analysis_type,
        "status": analysis.status,
        "result": analysis.result,
        "credits_charged": credits_needed if analysis.status == DocumentStatus.READY else 0,
        "processing_time_ms": analysis.processing_time_ms,
    }

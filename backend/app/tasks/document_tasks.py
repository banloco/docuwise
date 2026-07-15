"""Celery tasks for async document processing."""
import asyncio
from uuid import UUID

from app.worker import celery_app
from app.core.database import AsyncSessionLocal
from app.models.document import Document, DocumentStatus
from app.services.ocr_service import extract_text_from_file


@celery_app.task(bind=True, max_retries=3, default_retry_delay=10)
def process_document_ocr(self, document_id: str, file_path: str):
    """Extract text from a document file and store it in the DB."""
    try:
        text = asyncio.get_event_loop().run_until_complete(
            _run_ocr(document_id, file_path)
        )
        return {"document_id": document_id, "chars": len(text)}
    except Exception as exc:
        raise self.retry(exc=exc)


async def _run_ocr(document_id: str, file_path: str):
    text = await extract_text_from_file(file_path)
    async with AsyncSessionLocal() as session:
        doc = await session.get(Document, UUID(document_id))
        if doc:
            doc.extracted_text = text
            doc.status = DocumentStatus.READY
            await session.commit()
    return text

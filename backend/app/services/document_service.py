import uuid
import mimetypes
from pathlib import Path
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException, UploadFile, status

from app.models import Document, DocumentStatus
from app.core.config import settings

ALLOWED_MIME_TYPES = {
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",  # .docx
    "application/msword",  # .doc
    "text/plain",
    "application/vnd.oasis.opendocument.text",  # .odt
    "image/jpeg",
    "image/png",
}

MAX_BYTES = settings.MAX_FILE_SIZE_MB * 1024 * 1024


async def validate_upload(file: UploadFile) -> bytes:
    """Validate file type and size, return file bytes."""
    content = await file.read()
    if len(content) > MAX_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"Fichier trop volumineux. Maximum : {settings.MAX_FILE_SIZE_MB} Mo",
        )

    mime_type = file.content_type or mimetypes.guess_type(file.filename or "")[0] or ""
    if mime_type not in ALLOWED_MIME_TYPES:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail=f"Format non supporté : {mime_type}. Formats acceptés : PDF, DOCX, DOC, TXT, ODT, JPG, PNG",
        )
    return content


async def create_document_record(
    db: AsyncSession,
    user_id: str,
    file: UploadFile,
    file_bytes: bytes,
    storage_path: str,
    folder_id: str | None = None,
) -> Document:
    doc = Document(
        id=uuid.uuid4(),
        owner_id=uuid.UUID(user_id),
        folder_id=uuid.UUID(folder_id) if folder_id else None,
        filename=f"{uuid.uuid4()}{Path(file.filename or 'doc').suffix}",
        original_filename=file.filename or "document",
        file_size=len(file_bytes),
        mime_type=file.content_type or "application/octet-stream",
        storage_path=storage_path,
        status=DocumentStatus.PENDING,
    )
    db.add(doc)
    await db.commit()
    await db.refresh(doc)
    return doc


async def get_user_documents(db: AsyncSession, user_id: str, folder_id: str | None = None, limit: int = 20, offset: int = 0) -> list[Document]:
    query = (
        select(Document)
        .where(Document.owner_id == uuid.UUID(user_id))
        .where(Document.deleted_at.is_(None))
        .order_by(Document.created_at.desc())
        .limit(limit)
        .offset(offset)
    )
    if folder_id:
        query = query.where(Document.folder_id == uuid.UUID(folder_id))

    result = await db.execute(query)
    return result.scalars().all()


async def get_document_or_403(db: AsyncSession, document_id: str, user_id: str) -> Document:
    result = await db.execute(select(Document).where(Document.id == uuid.UUID(document_id)))
    doc = result.scalar_one_or_none()
    if not doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document introuvable")
    if str(doc.owner_id) != user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Accès refusé")
    if doc.deleted_at is not None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document supprimé")
    return doc

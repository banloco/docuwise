import uuid
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.database import get_db
from app.core.security import get_current_user_id
from app.services.credit_service import get_balance, get_transaction_history
from app.models import ChatSession, ChatMessage, Document
from app.services.document_service import get_document_or_403
from app.services.credit_service import check_and_deduct
from app.services.ai_service import chat_with_document
from app.models.document import ANALYSIS_CREDIT_COSTS, AnalysisType
from pydantic import BaseModel

router = APIRouter(prefix="/chat", tags=["chat"])


class ChatRequest(BaseModel):
    question: str


@router.post("/sessions/{document_id}", status_code=201)
async def create_session(
    document_id: str,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    doc = await get_document_or_403(db, document_id, user_id)
    session = ChatSession(
        id=uuid.uuid4(),
        document_id=doc.id,
        user_id=uuid.UUID(user_id),
    )
    db.add(session)
    await db.commit()
    await db.refresh(session)
    return {"id": str(session.id), "document_id": document_id}


@router.post("/sessions/{session_id}/messages")
async def send_message(
    session_id: str,
    body: ChatRequest,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    # Validate session ownership
    result = await db.execute(select(ChatSession).where(ChatSession.id == uuid.UUID(session_id)))
    session = result.scalar_one_or_none()
    if not session or str(session.user_id) != user_id:
        from fastapi import HTTPException, status
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Session introuvable")

    doc = await get_document_or_403(db, str(session.document_id), user_id)
    if not doc.extracted_text:
        from fastapi import HTTPException, status
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Document non encore traité")

    credits_needed = ANALYSIS_CREDIT_COSTS[AnalysisType.CHAT_QA]

    # Deduct credits before calling AI
    await check_and_deduct(db, user_id, credits_needed, f"Chat Q&A — question", session_id)

    # Load history
    history_result = await db.execute(
        select(ChatMessage)
        .where(ChatMessage.session_id == uuid.UUID(session_id))
        .order_by(ChatMessage.created_at.asc())
        .limit(20)
    )
    history = [{"role": m.role, "content": m.content} for m in history_result.scalars().all()]

    # Call AI
    ai_response = await chat_with_document(doc.extracted_text, body.question, history)

    # Save user message
    user_msg = ChatMessage(
        session_id=uuid.UUID(session_id),
        role="user",
        content=body.question,
        credits_charged=0,
    )
    db.add(user_msg)

    # Save assistant message
    assistant_msg = ChatMessage(
        session_id=uuid.UUID(session_id),
        role="assistant",
        content=ai_response.get("reponse", ""),
        citations=ai_response.get("citations", []),
        credits_charged=credits_needed,
    )
    db.add(assistant_msg)
    await db.commit()

    return {
        "response": ai_response.get("reponse", ""),
        "citations": ai_response.get("citations", []),
        "confidence": ai_response.get("confiance", "moyenne"),
        "credits_charged": credits_needed,
    }


@router.get("/sessions/{session_id}/messages")
async def get_messages(
    session_id: str,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(ChatSession).where(ChatSession.id == uuid.UUID(session_id)))
    session = result.scalar_one_or_none()
    if not session or str(session.user_id) != user_id:
        from fastapi import HTTPException, status
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Session introuvable")

    messages_result = await db.execute(
        select(ChatMessage)
        .where(ChatMessage.session_id == uuid.UUID(session_id))
        .order_by(ChatMessage.created_at.asc())
    )
    messages = messages_result.scalars().all()
    return [{"id": str(m.id), "role": m.role, "content": m.content, "citations": m.citations, "created_at": m.created_at} for m in messages]

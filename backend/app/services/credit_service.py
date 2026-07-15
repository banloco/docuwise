import uuid
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException, status

from app.models import CreditBalance, CreditTransaction, TransactionType


async def get_balance(db: AsyncSession, user_id: str) -> CreditBalance:
    result = await db.execute(select(CreditBalance).where(CreditBalance.user_id == uuid.UUID(user_id)))
    balance = result.scalar_one_or_none()
    if not balance:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Solde introuvable")
    return balance


async def check_and_deduct(db: AsyncSession, user_id: str, credits: int, description: str, reference_id: str | None = None) -> CreditBalance:
    """Check user has enough credits, deduct them, and log the transaction. Atomic."""
    balance = await get_balance(db, user_id)

    if balance.balance < credits:
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail=f"Crédits insuffisants. Solde : {balance.balance}, requis : {credits}",
        )

    balance.balance -= credits
    balance.total_consumed += credits

    tx = CreditTransaction(
        user_id=uuid.UUID(user_id),
        transaction_type=TransactionType.CONSUMPTION,
        amount=-credits,
        balance_after=balance.balance,
        description=description,
        reference_id=reference_id,
    )
    db.add(tx)
    await db.flush()
    return balance


async def add_credits(db: AsyncSession, user_id: str, credits: int, description: str, transaction_type: TransactionType = TransactionType.PURCHASE, reference_id: str | None = None) -> CreditBalance:
    balance = await get_balance(db, user_id)

    balance.balance += credits
    if transaction_type == TransactionType.PURCHASE:
        balance.total_purchased += credits

    tx = CreditTransaction(
        user_id=uuid.UUID(user_id),
        transaction_type=transaction_type,
        amount=credits,
        balance_after=balance.balance,
        description=description,
        reference_id=reference_id,
    )
    db.add(tx)
    await db.flush()
    return balance


async def get_transaction_history(db: AsyncSession, user_id: str, limit: int = 50, offset: int = 0) -> list[CreditTransaction]:
    result = await db.execute(
        select(CreditTransaction)
        .where(CreditTransaction.user_id == uuid.UUID(user_id))
        .order_by(CreditTransaction.created_at.desc())
        .limit(limit)
        .offset(offset)
    )
    return result.scalars().all()

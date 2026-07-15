import uuid
import secrets
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException, status

from app.models import User, CreditBalance, CreditTransaction, TransactionType
from app.core.security import hash_password, verify_password, create_access_token, create_refresh_token
from app.core.config import settings


def _generate_referral_code() -> str:
    return secrets.token_urlsafe(8)[:8].upper()


async def create_user(db: AsyncSession, email: str, password: str | None, full_name: str | None = None, referral_code: str | None = None) -> User:
    # Check duplicate
    existing = await db.execute(select(User).where(User.email == email))
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered")

    referred_by_id = None
    if referral_code:
        referrer = await db.execute(select(User).where(User.referral_code == referral_code))
        referrer = referrer.scalar_one_or_none()
        if referrer:
            referred_by_id = referrer.id

    user = User(
        id=uuid.uuid4(),
        email=email,
        hashed_password=hash_password(password) if password else None,
        full_name=full_name,
        referral_code=_generate_referral_code(),
        referred_by_id=referred_by_id,
    )
    db.add(user)
    await db.flush()

    # Create credit balance with signup bonus
    balance = CreditBalance(user_id=user.id, balance=settings.FREE_CREDITS_ON_SIGNUP)
    db.add(balance)

    # Log the bonus transaction
    tx = CreditTransaction(
        user_id=user.id,
        transaction_type=TransactionType.BONUS,
        amount=settings.FREE_CREDITS_ON_SIGNUP,
        balance_after=settings.FREE_CREDITS_ON_SIGNUP,
        description=f"Bonus inscription — {settings.FREE_CREDITS_ON_SIGNUP} crédits offerts",
    )
    db.add(tx)

    # If referred, give referral bonus to both
    if referred_by_id:
        await _grant_referral_bonus(db, referred_by_id, user.id)

    await db.commit()
    await db.refresh(user)
    return user


async def _grant_referral_bonus(db: AsyncSession, referrer_id: uuid.UUID, new_user_id: uuid.UUID):
    bonus = settings.REFERRAL_CREDITS

    # Referrer bonus
    referrer_balance = await db.execute(select(CreditBalance).where(CreditBalance.user_id == referrer_id))
    referrer_balance = referrer_balance.scalar_one_or_none()
    if referrer_balance:
        referrer_balance.balance += bonus
        referrer_balance.total_purchased += bonus
        db.add(CreditTransaction(
            user_id=referrer_id,
            transaction_type=TransactionType.REFERRAL,
            amount=bonus,
            balance_after=referrer_balance.balance,
            description=f"Bonus parrainage — {bonus} crédits",
        ))

    # New user referral bonus
    new_user_balance = await db.execute(select(CreditBalance).where(CreditBalance.user_id == new_user_id))
    new_user_balance = new_user_balance.scalar_one_or_none()
    if new_user_balance:
        new_user_balance.balance += bonus
        db.add(CreditTransaction(
            user_id=new_user_id,
            transaction_type=TransactionType.REFERRAL,
            amount=bonus,
            balance_after=new_user_balance.balance,
            description=f"Bonus filleul — {bonus} crédits",
        ))


async def authenticate_user(db: AsyncSession, email: str, password: str) -> tuple[str, str]:
    result = await db.execute(select(User).where(User.email == email))
    user = result.scalar_one_or_none()

    if not user or not user.hashed_password or not verify_password(password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Email ou mot de passe incorrect")

    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Compte désactivé")

    access_token = create_access_token(str(user.id))
    refresh_token = create_refresh_token(str(user.id))
    return access_token, refresh_token


async def get_user_by_id(db: AsyncSession, user_id: str) -> User:
    result = await db.execute(select(User).where(User.id == uuid.UUID(user_id)))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Utilisateur introuvable")
    return user

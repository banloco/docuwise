from fastapi import APIRouter, Depends, Query, HTTPException
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import get_current_user_id
from app.services.credit_service import get_balance, get_transaction_history, add_credits
from app.models.credit import TransactionType
from app.api.v1.routes.admin import require_admin

router = APIRouter(prefix="/credits", tags=["credits"])

PACKS = {
    "starter":  {"credits": 500,   "price_fcfa": 2900,  "label": "Starter"},
    "business": {"credits": 2000,  "price_fcfa": 9900,  "label": "Business"},
    "pro":      {"credits": 10000, "price_fcfa": 39900, "label": "Pro"},
}


class PurchaseRequest(BaseModel):
    pack: str  # "starter" | "business" | "pro"


@router.get("/balance")
async def balance(
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    bal = await get_balance(db, user_id)
    return {
        "balance": bal.balance,
        "total_purchased": bal.total_purchased,
        "total_consumed": bal.total_consumed,
    }


@router.get("/transactions")
async def transactions(
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    txs = await get_transaction_history(db, user_id, limit, offset)
    return [
        {
            "id": str(tx.id),
            "type": tx.transaction_type,
            "amount": tx.amount,
            "balance_after": tx.balance_after,
            "description": tx.description,
            "created_at": tx.created_at,
        }
        for tx in txs
    ]


@router.post("/purchase")
async def purchase_credits(
    body: PurchaseRequest,
    target_user_id: str = Query(..., description="ID de l'utilisateur à créditer"),
    _admin: str = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    """Admin-only: add credits to a user account directly (no payment required)."""
    pack = PACKS.get(body.pack)
    if not pack:
        raise HTTPException(status_code=400, detail=f"Pack inconnu : {body.pack}")

    await add_credits(
        db=db,
        user_id=target_user_id,
        credits=pack["credits"],
        description=f"Achat pack {pack['label']} — {pack['credits']} crédits ({pack['price_fcfa']} FCFA)",
        transaction_type=TransactionType.PURCHASE,
    )
    await db.commit()

    bal = await get_balance(db, target_user_id)
    return {
        "success": True,
        "credits_added": pack["credits"],
        "new_balance": bal.balance,
        "message": f"{pack['credits']} crédits ajoutés à votre compte.",
    }

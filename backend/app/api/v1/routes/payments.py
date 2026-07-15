"""Payment routes — Stripe webhooks + checkout session creation."""
import stripe
from fastapi import APIRouter, Depends, HTTPException, Request, Header
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel

from app.core.config import settings
from app.core.database import get_db
from app.core.security import get_current_user_id
from app.services.credit_service import add_credits
from app.models.credit import CreditPack, Payment, PaymentStatus, PaymentProvider, TransactionType
import uuid

router = APIRouter(prefix="/payments", tags=["payments"])

stripe.api_key = settings.STRIPE_SECRET_KEY

# Credit pack amounts — must match what's in the DB (or can be hardcoded here)
STRIPE_PRICE_MAP: dict[str, int] = {
    # price_id -> credits
    # Set these to your real Stripe Price IDs
}

PACK_CREDITS = {
    "starter": 500,
    "business": 2000,
    "pro": 10000,
}

PACK_PRICES_USD = {
    "starter": 490,   # cents
    "business": 1700,
    "pro": 7000,
}


class CheckoutRequest(BaseModel):
    pack: str  # "starter" | "business" | "pro"
    success_url: str
    cancel_url: str


@router.post("/checkout")
async def create_checkout_session(
    body: CheckoutRequest,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Create a Stripe Checkout session for a credit pack purchase."""
    if body.pack not in PACK_CREDITS:
        raise HTTPException(status_code=400, detail="Pack inconnu")

    amount = PACK_PRICES_USD[body.pack]
    credits = PACK_CREDITS[body.pack]

    try:
        session = stripe.checkout.Session.create(
            payment_method_types=["card"],
            line_items=[{
                "price_data": {
                    "currency": "usd",
                    "unit_amount": amount,
                    "product_data": {
                        "name": f"DocuWise — Pack {body.pack.capitalize()} ({credits} crédits)",
                    },
                },
                "quantity": 1,
            }],
            mode="payment",
            success_url=body.success_url,
            cancel_url=body.cancel_url,
            metadata={
                "user_id": user_id,
                "pack": body.pack,
                "credits": str(credits),
            },
        )
        return {"checkout_url": session.url, "session_id": session.id}
    except stripe.StripeError as e:
        raise HTTPException(status_code=502, detail=str(e))


@router.post("/stripe/webhook")
async def stripe_webhook(
    request: Request,
    stripe_signature: str = Header(None, alias="stripe-signature"),
    db: AsyncSession = Depends(get_db),
):
    """Handle Stripe webhook events — credits are added on successful payment."""
    payload = await request.body()
    webhook_secret = settings.STRIPE_WEBHOOK_SECRET

    try:
        event = stripe.Webhook.construct_event(payload, stripe_signature, webhook_secret)
    except stripe.SignatureVerificationError:
        raise HTTPException(status_code=400, detail="Signature invalide")

    if event["type"] == "checkout.session.completed":
        session_data = event["data"]["object"]
        metadata = session_data.get("metadata", {})
        user_id = metadata.get("user_id")
        credits = int(metadata.get("credits", 0))
        pack = metadata.get("pack", "")

        if user_id and credits:
            await add_credits(
                db=db,
                user_id=uuid.UUID(user_id),
                amount=credits,
                transaction_type=TransactionType.PURCHASE,
                description=f"Achat pack {pack.capitalize()} via Stripe",
                reference_id=session_data["id"],
            )

    return {"received": True}

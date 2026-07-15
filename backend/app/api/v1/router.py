from fastapi import APIRouter

from app.api.v1.routes import auth, documents, chat, credits, payments, admin

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(documents.router)
api_router.include_router(chat.router)
api_router.include_router(credits.router)
api_router.include_router(payments.router)
api_router.include_router(admin.router)

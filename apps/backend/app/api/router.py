from fastapi import APIRouter

from app.api.routes import auth, baseline, explanations, sessions, settings, users

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(users.router, tags=["users"])
api_router.include_router(sessions.router, prefix="/sessions", tags=["sessions"])
api_router.include_router(baseline.router, prefix="/baseline", tags=["baseline"])
api_router.include_router(settings.router, prefix="/settings", tags=["settings"])
api_router.include_router(explanations.router, prefix="/explanations", tags=["explanations"])

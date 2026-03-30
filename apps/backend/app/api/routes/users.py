from fastapi import APIRouter, Depends
from sqlmodel import Session, select

from app.api.dependencies import get_current_user
from app.db.session import get_session
from app.models.entities import Settings, User
from app.schemas.auth import UserOut

router = APIRouter()


@router.get("/me")
def me(current_user: User = Depends(get_current_user), db: Session = Depends(get_session)) -> dict:
    settings = db.exec(select(Settings).where(Settings.user_id == current_user.id)).first()
    return {
        "user": UserOut(
            id=str(current_user.id),
            email=current_user.email,
            display_name=current_user.display_name,
            demo_account=current_user.demo_account,
        ),
        "settings": {
            "theme": settings.theme if settings else "system",
            "notifications_enabled": settings.notifications_enabled if settings else False,
            "reduced_motion": settings.reduced_motion if settings else False,
        },
    }

from fastapi import APIRouter, Depends
from sqlmodel import Session, select

from app.api.dependencies import get_current_user
from app.db.session import get_session
from app.models.entities import Settings, User
from app.schemas.settings import SettingsPatchRequest

router = APIRouter()


@router.patch("")
def update_settings(
    payload: SettingsPatchRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_session),
) -> dict:
    settings_record = db.exec(select(Settings).where(Settings.user_id == current_user.id)).first()
    if settings_record is None:
        settings_record = Settings(user_id=current_user.id)

    updates = payload.model_dump(exclude_none=True)
    for key, value in updates.items():
        setattr(settings_record, key, value)
    db.add(settings_record)
    db.commit()
    db.refresh(settings_record)
    return settings_record.model_dump()

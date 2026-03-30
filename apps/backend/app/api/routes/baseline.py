from fastapi import APIRouter, Depends
from sqlmodel import Session, select

from app.api.dependencies import get_current_user
from app.db.session import get_session
from app.ml.baseline import baseline_is_ready
from app.models.entities import Baseline, User

router = APIRouter()


@router.get("")
def get_baseline(current_user: User = Depends(get_current_user), db: Session = Depends(get_session)) -> dict:
    baseline = db.exec(select(Baseline).where(Baseline.user_id == current_user.id)).first()
    if baseline is None:
        return {
            "sample_count": 0,
            "rolling_window": 14,
            "features": {},
            "ready_for_comparison": False,
            "message": "Baseline is building",
        }
    return {
        "sample_count": baseline.sample_count,
        "rolling_window": baseline.rolling_window,
        "features": baseline.features_json,
        "ready_for_comparison": baseline_is_ready(baseline.sample_count),
        "updated_at": baseline.updated_at.isoformat(),
    }

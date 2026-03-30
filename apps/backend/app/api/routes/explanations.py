from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from app.api.dependencies import get_current_user, get_owned_session_or_404
from app.db.session import get_session
from app.models.entities import Prediction, User
from app.schemas.explanations import ExplanationGenerateRequest
from app.services.explanations import generate_explanation

router = APIRouter()


@router.post("/generate")
def generate_explanation_for_session(
    payload: ExplanationGenerateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_session),
) -> dict[str, str]:
    session_id = UUID(payload.session_id)
    get_owned_session_or_404(session_id, current_user, db)
    prediction = db.exec(select(Prediction).where(Prediction.session_id == session_id)).first()
    if prediction is None:
        raise HTTPException(status_code=404, detail="Prediction not found")
    explanation = generate_explanation(prediction.explanation_input_json)
    prediction.explanation_input_json = prediction.explanation_input_json | {"explanation": explanation}
    db.add(prediction)
    db.commit()
    return {"session_id": str(session_id), "explanation": explanation}

from datetime import datetime

from sqlmodel import Session, select

from app.db.session import engine, init_db
from app.models.entities import Baseline, Prediction, SessionRecord, Settings, User
from app.services.auth import hash_password


def seed_demo() -> None:
    init_db()
    with Session(engine) as session:
        existing = session.exec(select(User).where(User.email == "demo@driveready.ai")).first()
        if existing:
            return

        user = User(
            email="demo@driveready.ai",
            password_hash=hash_password("Password123!"),
            display_name="Demo Driver",
            demo_account=True,
        )
        session.add(user)
        session.commit()
        session.refresh(user)

        session.add(Settings(user_id=user.id, consent_accepted_at=datetime.utcnow()))
        session.add(Baseline(user_id=user.id, sample_count=6, features_json={"reaction_mean_rt": 332.0, "gng_hit_rate": 0.92}))
        demo_session = SessionRecord(
            user_id=user.id,
            timezone="America/New_York",
            local_hour=8,
            day_of_week=1,
            session_number=6,
            self_report_tag="rested",
            demo_mode=True,
            status="completed",
        )
        session.add(demo_session)
        session.commit()
        session.refresh(demo_session)
        session.add(
            Prediction(
                session_id=demo_session.id,
                readiness_score=78,
                risk_band="moderate",
                reaction_stability_score=74,
                attention_control_score=83,
                sustained_focus_score=77,
                contributors_json=[
                    {"feature": "reaction_cv", "direction": "negative", "impact": 0.23, "label": "Response timing was less consistent than your baseline"},
                    {"feature": "gng_false_alarm_rate", "direction": "negative", "impact": 0.18, "label": "A few more impulsive taps occurred during inhibition trials"},
                ],
                explanation_input_json={"explanation": "Demo explanation"},
            )
        )
        session.commit()


if __name__ == "__main__":
    seed_demo()

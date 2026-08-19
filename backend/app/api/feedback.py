from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.models import User, UserFeedback, Diagnosis
from app.schemas.schemas import FeedbackCreate

router = APIRouter(prefix="/feedback", tags=["User Feedback Loop"])

@router.post("/", status_code=status.HTTP_201_CREATED)
def submit_feedback(
    feedback_in: FeedbackCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    diag = db.query(Diagnosis).filter(Diagnosis.id == feedback_in.diagnosis_id).first()
    if not diag:
        raise HTTPException(status_code=404, detail="Diagnosis not found")

    fb = UserFeedback(
        diagnosis_id=feedback_in.diagnosis_id,
        user_id=current_user.id,
        is_correct=feedback_in.is_correct,
        suggested_class=feedback_in.suggested_class,
        comments=feedback_in.comments
    )
    db.add(fb)
    db.commit()
    return {"message": "Thank you! Your feedback has been recorded to improve future model evaluations."}

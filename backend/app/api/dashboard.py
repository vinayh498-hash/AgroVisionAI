from typing import Dict, Any
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.models import User, Diagnosis
from app.schemas.schemas import DashboardSummary, DiagnosisOut
from app.services.weather_service import get_contextual_weather_risk

router = APIRouter(prefix="/dashboard", tags=["Dashboard Analytics"])

@router.get("/summary", response_model=DashboardSummary)
def get_dashboard_summary(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    diagnoses = db.query(Diagnosis).filter(Diagnosis.user_id == current_user.id).order_by(Diagnosis.created_at.desc()).all()
    
    total_scans = len(diagnoses)
    healthy_count = sum(1 for d in diagnoses if d.is_healthy)
    diseased_count = total_scans - healthy_count
    
    avg_confidence = float(round(sum(d.confidence for d in diagnoses) / total_scans, 1)) if total_scans > 0 else 0.0
    avg_health_score = float(round(sum(d.plant_health_score for d in diagnoses) / total_scans, 1)) if total_scans > 0 else 100.0

    # Disease distribution map
    disease_dist: Dict[str, int] = {}
    for d in diagnoses:
        lbl = "Healthy" if d.is_healthy else d.predicted_disease_name
        disease_dist[lbl] = disease_dist.get(lbl, 0) + 1

    most_detected = max(disease_dist, key=disease_dist.get) if disease_dist else None

    # Health trend timeline
    health_trends = []
    for d in reversed(diagnoses[:10]):
        health_trends.append({
            "date": d.created_at.strftime("%b %d"),
            "health_score": d.plant_health_score,
            "confidence": d.confidence,
            "crop": d.crop_name,
            "disease": d.predicted_disease_name
        })

    recent_diagnoses = diagnoses[:5]

    return {
        "total_scans": total_scans,
        "healthy_count": healthy_count,
        "diseased_count": diseased_count,
        "avg_confidence": avg_confidence,
        "plant_health_score": avg_health_score,
        "recent_diagnoses": recent_diagnoses,
        "disease_distribution": disease_dist,
        "health_trends": health_trends,
        "most_detected_disease": most_detected
    }

@router.get("/weather-risk")
def get_weather_risk(location: str = "Central Valley Plot", db: Session = Depends(get_db)):
    return get_contextual_weather_risk(location=location)

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.models import Crop, Disease
from app.schemas.schemas import CropOut, DiseaseOut

router = APIRouter(prefix="/diseases", tags=["Disease Knowledge Library"])

@router.get("/crops", response_model=List[CropOut])
def get_supported_crops(db: Session = Depends(get_db)):
    return db.query(Crop).all()

@router.get("/", response_model=List[DiseaseOut])
def get_all_diseases(crop_id: Optional[int] = None, db: Session = Depends(get_db)):
    query = db.query(Disease)
    if crop_id:
        query = query.filter(Disease.crop_id == crop_id)
    return query.all()

@router.get("/{disease_id}", response_model=DiseaseOut)
def get_disease_detail(disease_id: int, db: Session = Depends(get_db)):
    disease = db.query(Disease).filter(Disease.id == disease_id).first()
    if not disease:
        raise HTTPException(status_code=404, detail="Disease not found")
    return disease

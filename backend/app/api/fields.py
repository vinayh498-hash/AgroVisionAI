from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.models import User, Field, Plant
from app.schemas.schemas import FieldCreate, FieldOut, PlantCreate, PlantOut

router = APIRouter(prefix="/fields", tags=["Fields & Plant Management"])

@router.get("/", response_model=List[FieldOut])
def get_user_fields(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.query(Field).filter(Field.user_id == current_user.id).order_by(Field.created_at.desc()).all()

@router.post("/", response_model=FieldOut, status_code=status.HTTP_201_CREATED)
def create_field(field_in: FieldCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    field_obj = Field(
        user_id=current_user.id,
        name=field_in.name,
        crop_type=field_in.crop_type,
        location=field_in.location,
        area_hectares=field_in.area_hectares or 1.0,
        planting_date=field_in.planting_date,
        notes=field_in.notes
    )
    db.add(field_obj)
    db.commit()
    db.refresh(field_obj)
    return field_obj

@router.get("/{field_id}/plants", response_model=List[PlantOut])
def get_field_plants(field_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    field = db.query(Field).filter(Field.id == field_id, Field.user_id == current_user.id).first()
    if not field:
        raise HTTPException(status_code=404, detail="Field not found")
    return db.query(Plant).filter(Plant.field_id == field_id).all()

@router.post("/plants", response_model=PlantOut, status_code=status.HTTP_201_CREATED)
def create_plant(plant_in: PlantCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    plant_obj = Plant(
        user_id=current_user.id,
        field_id=plant_in.field_id,
        plant_tag=plant_in.plant_tag,
        crop_type=plant_in.crop_type,
        notes=plant_in.notes,
        latest_health_score=100.0
    )
    db.add(plant_obj)
    db.commit()
    db.refresh(plant_obj)
    return plant_obj

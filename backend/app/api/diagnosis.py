import os
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Response, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.models import User, Diagnosis, Field, Plant
from app.schemas.schemas import DiagnosisOut
from app.services.quality_checker import analyze_image_quality
from app.services.ml_inference import predictor
from app.services.pdf_service import generate_diagnosis_pdf

router = APIRouter(prefix="/diagnosis", tags=["Diagnosis & Computer Vision"])

@router.post("/analyze", response_model=DiagnosisOut)
async def analyze_leaf(
    file: UploadFile = File(...),
    field_id: Optional[int] = Form(None),
    plant_id: Optional[int] = Form(None),
    notes: Optional[str] = Form(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # 1. Validate File Format & Size
    allowed_exts = [".jpg", ".jpeg", ".png", ".webp"]
    filename = file.filename or "leaf.jpg"
    ext = os.path.splitext(filename)[1].lower()
    
    if ext not in allowed_exts:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file format '{ext}'. Allowed formats: JPG, JPEG, PNG, WEBP."
        )

    contents = await file.read()
    if len(contents) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File size exceeds maximum limit of 10MB.")

    # 2. Image Quality Check Stage
    q_status, q_reason, q_metrics = analyze_image_quality(contents)
    if q_status == "Poor":
        # Create a record flagged with poor quality or reject
        pass

    # 3. Run Computer Vision PyTorch Model Inference
    prediction_result = predictor.predict(contents, filename)

    # 4. Save Diagnosis to Database
    diagnosis = Diagnosis(
        user_id=current_user.id,
        field_id=field_id,
        plant_id=plant_id,
        original_image_path=prediction_result["original_image_path"],
        heatmap_image_path=prediction_result["heatmap_image_path"],
        crop_name=prediction_result["crop_name"],
        predicted_disease_name=prediction_result["predicted_disease_name"],
        is_healthy=prediction_result["is_healthy"],
        confidence=prediction_result["confidence"],
        confidence_level=prediction_result["confidence_level"],
        severity_estimate=prediction_result["severity_estimate"],
        plant_health_score=prediction_result["plant_health_score"],
        image_quality_status=q_status,
        image_quality_reason=q_reason,
        top_k_json=prediction_result["top_k"],
        recommendations_json=prediction_result["recommendations"],
        model_version="AgroVision-CNN-v1.0",
        notes=notes
    )
    db.add(diagnosis)
    db.commit()
    db.refresh(diagnosis)

    # Update plant health score if attached
    if plant_id:
        plant_obj = db.query(Plant).filter(Plant.id == plant_id, Plant.user_id == current_user.id).first()
        if plant_obj:
            plant_obj.latest_health_score = prediction_result["plant_health_score"]
            db.commit()

    return diagnosis

@router.post("/batch-analyze")
async def analyze_batch_leaves(
    files: List[UploadFile] = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if len(files) > 10:
        raise HTTPException(status_code=400, detail="Maximum 10 images allowed per batch upload.")

    results = []
    healthy_count = 0
    diseased_count = 0
    predictions_map = {}

    for file in files:
        filename = file.filename or "leaf.jpg"
        contents = await file.read()
        q_status, q_reason, _ = analyze_image_quality(contents)
        pred = predictor.predict(contents, filename)

        diag = Diagnosis(
            user_id=current_user.id,
            original_image_path=pred["original_image_path"],
            heatmap_image_path=pred["heatmap_image_path"],
            crop_name=pred["crop_name"],
            predicted_disease_name=pred["predicted_disease_name"],
            is_healthy=pred["is_healthy"],
            confidence=pred["confidence"],
            confidence_level=pred["confidence_level"],
            severity_estimate=pred["severity_estimate"],
            plant_health_score=pred["plant_health_score"],
            image_quality_status=q_status,
            image_quality_reason=q_reason,
            top_k_json=pred["top_k"],
            recommendations_json=pred["recommendations"],
            model_version="AgroVision-CNN-v1.0"
        )
        db.add(diag)
        db.commit()
        db.refresh(diag)

        if pred["is_healthy"]:
            healthy_count += 1
        else:
            diseased_count += 1
            predictions_map[pred["predicted_disease_name"]] = predictions_map.get(pred["predicted_disease_name"], 0) + 1

        results.append(diag)

    most_common = max(predictions_map, key=predictions_map.get) if predictions_map else "Healthy"

    return {
        "images_analyzed": len(files),
        "healthy_count": healthy_count,
        "diseased_count": diseased_count,
        "most_common_prediction": most_common,
        "diagnoses": results
    }

@router.get("/history", response_model=List[DiagnosisOut])
def get_diagnosis_history(
    crop: Optional[str] = None,
    status_type: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(Diagnosis).filter(Diagnosis.user_id == current_user.id)
    
    if crop and crop.lower() != "all":
        query = query.filter(Diagnosis.crop_name == crop)
        
    if status_type:
        if status_type.lower() == "healthy":
            query = query.filter(Diagnosis.is_healthy == True)
        elif status_type.lower() == "diseased":
            query = query.filter(Diagnosis.is_healthy == False)

    if search:
        search_pattern = f"%{search}%"
        query = query.filter(
            (Diagnosis.crop_name.ilike(search_pattern)) |
            (Diagnosis.predicted_disease_name.ilike(search_pattern)) |
            (Diagnosis.notes.ilike(search_pattern))
        )

    return query.order_by(Diagnosis.created_at.desc()).all()

@router.get("/{diagnosis_id}", response_model=DiagnosisOut)
def get_diagnosis_detail(
    diagnosis_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    diag = db.query(Diagnosis).filter(Diagnosis.id == diagnosis_id, Diagnosis.user_id == current_user.id).first()
    if not diag:
        raise HTTPException(status_code=4404, detail="Diagnosis record not found")
    return diag

@router.get("/{diagnosis_id}/pdf")
def download_diagnosis_pdf(
    diagnosis_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    diag = db.query(Diagnosis).filter(Diagnosis.id == diagnosis_id, Diagnosis.user_id == current_user.id).first()
    if not diag:
        raise HTTPException(status_code=404, detail="Diagnosis record not found")

    pdf_bytes = generate_diagnosis_pdf(diag, current_user)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=AgroVision_Report_{diag.id}.pdf"}
    )

@router.delete("/{diagnosis_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_diagnosis(
    diagnosis_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    diag = db.query(Diagnosis).filter(Diagnosis.id == diagnosis_id, Diagnosis.user_id == current_user.id).first()
    if not diag:
        raise HTTPException(status_code=404, detail="Diagnosis record not found")

    db.delete(diag)
    db.commit()
    return None

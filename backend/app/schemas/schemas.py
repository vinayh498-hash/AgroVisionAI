from typing import Optional, List, Any, Dict
from pydantic import BaseModel, EmailStr, Field
from datetime import datetime

# --- Auth Schemas ---
class UserRegister(BaseModel):
    full_name: str
    email: EmailStr
    password: str
    confirm_password: str
    role: str = "Farmer"  # Farmer, Student, Researcher, Agronomist, Administrator
    accept_terms: bool = True

class UserLogin(BaseModel):
    email: EmailStr
    password: str
    remember_me: Optional[bool] = False

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserOut"

class UserOut(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    role: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

# --- Crop & Disease Schemas ---
class DiseaseOut(BaseModel):
    id: int
    crop_id: int
    name: str
    scientific_name: Optional[str] = None
    is_healthy: bool
    category: str
    description: str
    symptoms: List[str]
    prevention: List[str]
    treatment: List[str]
    severity_level: str

    class Config:
        from_attributes = True

class CropOut(BaseModel):
    id: int
    name: str
    scientific_name: Optional[str] = None
    description: Optional[str] = None
    icon_name: str
    diseases: List[DiseaseOut] = []

    class Config:
        from_attributes = True

# --- Field & Plant Schemas ---
class FieldCreate(BaseModel):
    name: str
    crop_type: str
    location: Optional[str] = None
    area_hectares: Optional[float] = 1.0
    planting_date: Optional[str] = None
    notes: Optional[str] = None

class FieldOut(BaseModel):
    id: int
    user_id: int
    name: str
    crop_type: str
    location: Optional[str] = None
    area_hectares: float
    planting_date: Optional[str] = None
    notes: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class PlantCreate(BaseModel):
    field_id: Optional[int] = None
    plant_tag: str
    crop_type: str
    notes: Optional[str] = None

class PlantOut(BaseModel):
    id: int
    field_id: Optional[int] = None
    user_id: int
    plant_tag: str
    crop_type: str
    latest_health_score: float
    notes: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

# --- Diagnosis & Prediction Schemas ---
class TopKPrediction(BaseModel):
    disease_name: str
    confidence: float
    is_healthy: bool

class DiagnosisOut(BaseModel):
    id: int
    user_id: int
    field_id: Optional[int] = None
    plant_id: Optional[int] = None
    original_image_path: str
    heatmap_image_path: Optional[str] = None
    crop_name: str
    predicted_disease_name: str
    is_healthy: bool
    confidence: float
    confidence_level: str
    severity_estimate: str
    plant_health_score: float
    image_quality_status: str
    image_quality_reason: Optional[str] = None
    top_k_json: Optional[List[Dict[str, Any]]] = None
    recommendations_json: Optional[List[str]] = None
    model_version: str
    notes: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class FeedbackCreate(BaseModel):
    diagnosis_id: int
    is_correct: bool
    suggested_class: Optional[str] = None
    comments: Optional[str] = None

# --- Admin & Model Metrics Schemas ---
class ModelVersionOut(BaseModel):
    id: int
    version_tag: str
    architecture: str
    dataset_version: str
    accuracy: float
    precision: float
    recall: float
    f1_score: float
    confusion_matrix_json: Optional[Dict[str, Any]] = None
    per_class_metrics_json: Optional[Dict[str, Any]] = None
    status: str
    trained_at: datetime

    class Config:
        from_attributes = True

class DashboardSummary(BaseModel):
    total_scans: int
    healthy_count: int
    diseased_count: int
    avg_confidence: float
    plant_health_score: float
    recent_diagnoses: List[DiagnosisOut]
    disease_distribution: Dict[str, int]
    health_trends: List[Dict[str, Any]]
    most_detected_disease: Optional[str] = None

import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from app.core.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(255), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(50), default="Farmer")  # Farmer, Student, Researcher, Agronomist, Administrator
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    diagnoses = relationship("Diagnosis", back_populates="user", cascade="all, delete-orphan")
    fields = relationship("Field", back_populates="user", cascade="all, delete-orphan")
    feedbacks = relationship("UserFeedback", back_populates="user")


class Crop(Base):
    __tablename__ = "crops"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False) # e.g. Tomato, Potato, Pepper
    scientific_name = Column(String(150), nullable=True)
    description = Column(Text, nullable=True)
    icon_name = Column(String(50), default="Sprout")

    diseases = relationship("Disease", back_populates="crop", cascade="all, delete-orphan")


class Disease(Base):
    __tablename__ = "diseases"

    id = Column(Integer, primary_key=True, index=True)
    crop_id = Column(Integer, ForeignKey("crops.id"), nullable=False)
    name = Column(String(150), nullable=False) # e.g. Early Blight
    scientific_name = Column(String(150), nullable=True) # e.g. Alternaria solani
    is_healthy = Column(Boolean, default=False)
    category = Column(String(50), default="Fungal") # Fungal, Bacterial, Viral, Nutrient, Healthy
    description = Column(Text, nullable=False)
    symptoms = Column(JSON, nullable=False) # List of bullet points
    prevention = Column(JSON, nullable=False) # List of actions
    treatment = Column(JSON, nullable=False) # List of management actions
    severity_level = Column(String(50), default="Moderate") # Mild, Moderate, Severe, None

    crop = relationship("Crop", back_populates="diseases")


class Field(Base):
    __tablename__ = "fields"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    name = Column(String(150), nullable=False) # e.g. North Field Tomato
    crop_type = Column(String(100), nullable=False)
    location = Column(String(255), nullable=True)
    area_hectares = Column(Float, default=1.0)
    planting_date = Column(String(50), nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="fields")
    diagnoses = relationship("Diagnosis", back_populates="field")


class Plant(Base):
    __tablename__ = "plants"

    id = Column(Integer, primary_key=True, index=True)
    field_id = Column(Integer, ForeignKey("fields.id"), nullable=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    plant_tag = Column(String(100), nullable=False) # e.g. Row 3 - Plant #12
    crop_type = Column(String(100), nullable=False)
    latest_health_score = Column(Float, default=100.0)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    diagnoses = relationship("Diagnosis", back_populates="plant")


class Diagnosis(Base):
    __tablename__ = "diagnoses"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    field_id = Column(Integer, ForeignKey("fields.id"), nullable=True)
    plant_id = Column(Integer, ForeignKey("plants.id"), nullable=True)
    
    original_image_path = Column(String(500), nullable=False)
    heatmap_image_path = Column(String(500), nullable=True)
    
    crop_name = Column(String(100), nullable=False)
    predicted_disease_name = Column(String(150), nullable=False)
    is_healthy = Column(Boolean, default=False)
    confidence = Column(Float, nullable=False) # e.g. 94.8
    confidence_level = Column(String(50), default="High") # High, Medium, Low
    severity_estimate = Column(String(50), default="Moderate") # Mild, Moderate, Severe, Healthy
    plant_health_score = Column(Float, default=75.0) # 0 to 100
    
    image_quality_status = Column(String(50), default="Good") # Good, Warning, Poor
    image_quality_reason = Column(Text, nullable=True)
    
    top_k_json = Column(JSON, nullable=True) # list of {class_name, confidence}
    recommendations_json = Column(JSON, nullable=True) # list of actionable recommendations
    
    model_version = Column(String(100), default="AgroVision-CNN-v1.0")
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="diagnoses")
    field = relationship("Field", back_populates="diagnoses")
    plant = relationship("Plant", back_populates="diagnoses")
    feedbacks = relationship("UserFeedback", back_populates="diagnosis", cascade="all, delete-orphan")


class ModelVersion(Base):
    __tablename__ = "model_versions"

    id = Column(Integer, primary_key=True, index=True)
    version_tag = Column(String(100), unique=True, nullable=False) # e.g. AgroVision-CNN-v1.0
    architecture = Column(String(100), default="MobileNetV3-Pathology")
    dataset_version = Column(String(100), default="AgroVision-Leafs-2026.1")
    accuracy = Column(Float, default=94.6)
    precision = Column(Float, default=93.8)
    recall = Column(Float, default=92.9)
    f1_score = Column(Float, default=93.3)
    confusion_matrix_json = Column(JSON, nullable=True)
    per_class_metrics_json = Column(JSON, nullable=True)
    status = Column(String(50), default="Active") # Active, Deprecated, Staging
    trained_at = Column(DateTime, default=datetime.datetime.utcnow)


class UserFeedback(Base):
    __tablename__ = "user_feedbacks"

    id = Column(Integer, primary_key=True, index=True)
    diagnosis_id = Column(Integer, ForeignKey("diagnoses.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    is_correct = Column(Boolean, nullable=False)
    suggested_class = Column(String(150), nullable=True)
    comments = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    diagnosis = relationship("Diagnosis", back_populates="feedbacks")
    user = relationship("User", back_populates="feedbacks")


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=True)
    action = Column(String(100), nullable=False)
    details = Column(Text, nullable=True)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)

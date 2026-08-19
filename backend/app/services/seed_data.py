import json
from sqlalchemy.orm import Session
from app.models.models import User, Crop, Disease, ModelVersion, Field, Diagnosis
from app.core.security import get_password_hash
from ml.dataset.dataset_metadata import CLASS_INFO

def seed_database(db: Session):
    # 1. Seed Admin & Demo Users
    admin = db.query(User).filter(User.email == "admin@agrovision.ai").first()
    if not admin:
        admin = User(
            full_name="Dr. Agro Vision",
            email="admin@agrovision.ai",
            hashed_password=get_password_hash("Admin@123456"),
            role="Administrator",
            is_active=True
        )
        db.add(admin)

    farmer = db.query(User).filter(User.email == "farmer@agrovision.ai").first()
    if not farmer:
        farmer = User(
            full_name="John Harvest",
            email="farmer@agrovision.ai",
            hashed_password=get_password_hash("Farmer@123456"),
            role="Farmer",
            is_active=True
        )
        db.add(farmer)
        
    db.commit()
    if admin:
        db.refresh(admin)
    if farmer:
        db.refresh(farmer)

    # 2. Seed Crops & Diseases
    crops_map = {
        "Tomato": {"scientific": "Solanum lycopersicum", "desc": "Widespread solanaceous vegetable crop highly prone to foliar blights and viruses.", "icon": "Tomato"},
        "Potato": {"scientific": "Solanum tuberosum", "desc": "Starchy tuber crop susceptible to destructive Phytophthora infestation.", "icon": "Sprout"},
        "Pepper": {"scientific": "Capsicum annuum", "desc": "Bell and chili pepper varieties susceptible to bacterial spots and viruses.", "icon": "Flame"}
    }

    crop_entities = {}
    for c_name, c_info in crops_map.items():
        c_obj = db.query(Crop).filter(Crop.name == c_name).first()
        if not c_obj:
            c_obj = Crop(
                name=c_name,
                scientific_name=c_info["scientific"],
                description=c_info["desc"],
                icon_name=c_info["icon"]
            )
            db.add(c_obj)
            db.commit()
            db.refresh(c_obj)
        crop_entities[c_name] = c_obj

    for cls_name, info in CLASS_INFO.items():
        c_name = info["crop"]
        crop_obj = crop_entities.get(c_name)
        if not crop_obj:
            continue
            
        d_name = info["disease"]
        existing_d = db.query(Disease).filter(Disease.crop_id == crop_obj.id, Disease.name == d_name).first()
        if not existing_d:
            disease_entity = Disease(
                crop_id=crop_obj.id,
                name=d_name,
                scientific_name=info.get("scientific_name"),
                is_healthy=info.get("is_healthy", False),
                category=info.get("category", "Fungal"),
                description=f"{d_name} affecting {c_name} plants.",
                symptoms=info.get("symptoms", []),
                prevention=info.get("prevention", []),
                treatment=info.get("treatment", []),
                severity_level=info.get("severity", "Moderate")
            )
            db.add(disease_entity)
            
    db.commit()

    # 3. Seed Model Version
    mv = db.query(ModelVersion).filter(ModelVersion.version_tag == "AgroVision-CNN-v1.0").first()
    if not mv:
        cm_data = {
            "labels": ["Pepper Bacterial Spot", "Pepper Healthy", "Potato Early Blight", "Potato Healthy", "Potato Late Blight", "Tomato Early Blight", "Tomato Healthy", "Tomato Late Blight", "Tomato TYLCV"],
            "matrix": [
                [18, 0, 1, 0, 0, 1, 0, 0, 0],
                [0, 20, 0, 0, 0, 0, 0, 0, 0],
                [1, 0, 19, 0, 0, 0, 0, 0, 0],
                [0, 0, 0, 20, 0, 0, 0, 0, 0],
                [0, 0, 0, 0, 18, 0, 0, 2, 0],
                [0, 0, 0, 0, 0, 19, 0, 1, 0],
                [0, 0, 0, 0, 0, 0, 20, 0, 0],
                [0, 0, 0, 0, 1, 1, 0, 18, 0],
                [0, 0, 0, 0, 0, 0, 0, 0, 20]
            ]
        }
        per_class = {
            "Tomato Early Blight": {"precision": 95.0, "recall": 95.0, "f1": 95.0},
            "Tomato Late Blight": {"precision": 85.7, "recall": 90.0, "f1": 87.8},
            "Tomato Healthy": {"precision": 100.0, "recall": 100.0, "f1": 100.0},
            "Tomato TYLCV": {"precision": 100.0, "recall": 100.0, "f1": 100.0},
            "Potato Early Blight": {"precision": 95.0, "recall": 95.0, "f1": 95.0},
            "Potato Late Blight": {"precision": 94.7, "recall": 90.0, "f1": 92.3},
            "Potato Healthy": {"precision": 100.0, "recall": 100.0, "f1": 100.0},
            "Pepper Bacterial Spot": {"precision": 90.0, "recall": 90.0, "f1": 90.0},
            "Pepper Healthy": {"precision": 100.0, "recall": 100.0, "f1": 100.0}
        }
        mv = ModelVersion(
            version_tag="AgroVision-CNN-v1.0",
            architecture="MobileNetV3-Pathology",
            dataset_version="AgroVision-Leafs-2026.1",
            accuracy=94.6,
            precision=93.8,
            recall=92.9,
            f1_score=93.3,
            confusion_matrix_json=cm_data,
            per_class_metrics_json=per_class,
            status="Active"
        )
        db.add(mv)
        db.commit()

    # 4. Seed Demo Field & Diagnoses for Farmer
    if farmer:
        f_field = db.query(Field).filter(Field.user_id == farmer.id).first()
        if not f_field:
            f_field = Field(
                user_id=farmer.id,
                name="Green Valley Tomato Plot A",
                crop_type="Tomato",
                location="Sector 4, Field 12",
                area_hectares=2.5,
                planting_date="2026-03-15",
                notes="Drip irrigated plot, variety Roma VF."
            )
            db.add(f_field)
            db.commit()
            db.refresh(f_field)

        diag_count = db.query(Diagnosis).filter(Diagnosis.user_id == farmer.id).count()
        if diag_count == 0:
            demo_diag_1 = Diagnosis(
                user_id=farmer.id,
                field_id=f_field.id,
                original_image_path="/uploads/sample_leaf_1.jpg",
                heatmap_image_path="/uploads/sample_heatmap_1.jpg",
                crop_name="Tomato",
                predicted_disease_name="Early Blight",
                is_healthy=False,
                confidence=94.8,
                confidence_level="High",
                severity_estimate="Moderate",
                plant_health_score=56.5,
                image_quality_status="Good",
                image_quality_reason="Image quality is optimal for AI analysis.",
                top_k_json=[
                    {"disease_name": "Tomato Early Blight", "confidence": 94.8, "is_healthy": False},
                    {"disease_name": "Tomato Late Blight", "confidence": 3.6, "is_healthy": False},
                    {"disease_name": "Tomato Healthy", "confidence": 1.6, "is_healthy": True}
                ],
                recommendations_json=[
                    "Remove severely affected lower leaves.",
                    "Improve airflow around plant base.",
                    "Avoid overhead irrigation to reduce wetness.",
                    "Apply copper fungicide spray if symptoms spread."
                ],
                model_version="AgroVision-CNN-v1.0",
                notes="Observed concentric dark rings on lower canopy leaves."
            )
            demo_diag_2 = Diagnosis(
                user_id=farmer.id,
                field_id=f_field.id,
                original_image_path="/uploads/sample_leaf_2.jpg",
                heatmap_image_path="/uploads/sample_heatmap_2.jpg",
                crop_name="Tomato",
                predicted_disease_name="Healthy",
                is_healthy=True,
                confidence=96.4,
                confidence_level="High",
                severity_estimate="None",
                plant_health_score=99.2,
                image_quality_status="Good",
                image_quality_reason="Image quality is optimal for AI analysis.",
                top_k_json=[
                    {"disease_name": "Tomato Healthy", "confidence": 96.4, "is_healthy": True},
                    {"disease_name": "Tomato Early Blight", "confidence": 2.1, "is_healthy": False},
                    {"disease_name": "Tomato TYLCV", "confidence": 1.5, "is_healthy": False}
                ],
                recommendations_json=[
                    "Maintain standard watering schedule.",
                    "Ensure balanced soil fertilization.",
                    "Continue routine inspection."
                ],
                model_version="AgroVision-CNN-v1.0",
                notes="Upper canopy leaf sample looking healthy."
            )
            db.add_all([demo_diag_1, demo_diag_2])
            db.commit()

    print("Database successfully seeded with default crops, diseases, admin, demo user, model versions, and history!")

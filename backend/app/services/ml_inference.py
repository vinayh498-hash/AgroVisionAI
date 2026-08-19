import os
import sys
import torch
import torch.nn as nn
import torch.nn.functional as F
from torchvision import transforms, models
from PIL import Image
import io
import uuid
import numpy as np

from app.core.config import settings
from app.services.gradcam import generate_gradcam_overlay
from ml.dataset.dataset_metadata import CLASS_NAMES, CLASS_INFO

class PathologyPredictor:
    def __init__(self):
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        self.model = None
        self.transform = transforms.Compose([
            transforms.Resize((224, 224)),
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
        ])
        self._load_model()

    def _load_model(self):
        try:
            model = models.mobilenet_v3_small(weights=None)
            in_features = model.classifier[3].in_features
            model.classifier[3] = nn.Linear(in_features, len(CLASS_NAMES))

            if os.path.exists(settings.ML_MODEL_PATH):
                state_dict = torch.load(settings.ML_MODEL_PATH, map_location=self.device)
                model.load_state_dict(state_dict)
                print(f"Successfully loaded trained PyTorch model from {settings.ML_MODEL_PATH}")
            else:
                print(f"Warning: Model file not found at {settings.ML_MODEL_PATH}. Using initialized weights.")

            model.to(self.device)
            model.eval()
            self.model = model
        except Exception as e:
            print(f"Error loading PyTorch model: {e}")
            self.model = None

    def predict(self, image_bytes: bytes, original_filename: str) -> dict:
        if self.model is None:
            self._load_model()

        # Load PIL Image
        pil_img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        
        # Save original image to uploads
        ext = os.path.splitext(original_filename)[1] or ".jpg"
        file_id = str(uuid.uuid4())
        orig_filename = f"leaf_{file_id}{ext}"
        orig_file_path = os.path.join(settings.UPLOAD_DIR, orig_filename)
        pil_img.save(orig_file_path)

        # Preprocess for model
        input_tensor = self.transform(pil_img).unsqueeze(0).to(self.device)

        with torch.no_grad():
            outputs = self.model(input_tensor)
            probabilities = F.softmax(outputs, dim=1)[0]

        # Top-K probabilities
        top_probs, top_indices = torch.topk(probabilities, k=min(3, len(CLASS_NAMES)))
        top_k = []
        for prob, idx in zip(top_probs, top_indices):
            cls_name = CLASS_NAMES[idx.item()]
            info = CLASS_INFO.get(cls_name, {})
            top_k.append({
                "class_name": cls_name,
                "crop": info.get("crop", "Unknown"),
                "disease": info.get("disease", cls_name),
                "confidence": float(round(prob.item() * 100, 2)),
                "is_healthy": info.get("is_healthy", False)
            })

        top_pred = top_k[0]
        top_idx = top_indices[0].item()
        predicted_class_name = top_pred["class_name"]
        info = CLASS_INFO.get(predicted_class_name, {})

        confidence = top_pred["confidence"]
        if confidence >= 80.0:
            confidence_level = "High"
        elif confidence >= 60.0:
            confidence_level = "Medium"
        else:
            confidence_level = "Low"

        is_healthy = info.get("is_healthy", False)
        severity = info.get("severity", "None" if is_healthy else "Moderate")

        # Health score calculation
        if is_healthy:
            health_score = float(round(min(100.0, 80.0 + (confidence * 0.2)), 1))
        else:
            if severity == "Severe":
                health_score = float(round(max(10.0, 50.0 - (confidence * 0.4)), 1))
            else:
                health_score = float(round(max(25.0, 70.0 - (confidence * 0.3)), 1))

        # Generate Grad-CAM heatmap overlay
        heatmap_filename = f"gradcam_{file_id}.jpg"
        heatmap_file_path = os.path.join(settings.UPLOAD_DIR, heatmap_filename)
        generate_gradcam_overlay(self.model, pil_img, top_idx, heatmap_file_path)

        # Build recommendations list
        recommendations = []
        if is_healthy:
            recommendations = [
                "Maintain standard watering schedule.",
                "Ensure balanced soil fertilization.",
                "Continue routine inspection for early signs of pests or lesions."
            ]
        else:
            recommendations.extend(info.get("treatment", []))
            recommendations.extend(info.get("prevention", []))

        return {
            "original_image_path": f"/uploads/{orig_filename}",
            "heatmap_image_path": f"/uploads/{heatmap_filename}",
            "crop_name": info.get("crop", "Unknown"),
            "predicted_disease_name": info.get("disease", predicted_class_name),
            "full_class_name": predicted_class_name,
            "is_healthy": is_healthy,
            "confidence": confidence,
            "confidence_level": confidence_level,
            "severity_estimate": severity,
            "plant_health_score": health_score,
            "top_k": top_k,
            "recommendations": recommendations,
            "disease_details": {
                "category": info.get("category", "Unknown"),
                "scientific_name": info.get("scientific_name", ""),
                "symptoms": info.get("symptoms", []),
                "prevention": info.get("prevention", []),
                "treatment": info.get("treatment", [])
            }
        }

# Singleton instance
predictor = PathologyPredictor()

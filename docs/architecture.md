# AgroVision AI — System Architecture & Design Specification

## Overview

AgroVision AI is a production-quality AI-powered plant pathology intelligence platform built using a clean layered microservice/modular architecture.

```
[ Frontend (React + Vite + Tailwind) ]
                │
                ▼ (REST API / JWT Auth)
[ Backend Gateway (FastAPI) ]
    ├── Auth & Role Management (Farmer, Agronomist, Researcher, Admin)
    ├── OpenCV Image Quality Checker (Blur, Brightness, Resolution)
    ├── PyTorch Deep Learning Model (MobileNetV3 Pathology Classifier)
    ├── Grad-CAM Heatmap Engine (Layer Activation Hook)
    ├── Recommendation & Health Index Engine
    ├── ReportLab PDF Generator
    └── SQLAlchemy Database Layer (SQLite / PostgreSQL)
```

## Computer Vision Pipeline Architecture

1. **Upload & File Validation**:
   - Accepts JPG, JPEG, PNG, WEBP files up to 10MB.
   - Rejects corrupted or non-supported file signatures.

2. **OpenCV Quality Gate (`quality_checker.py`)**:
   - **Blur Check**: Computes Laplacian variance ($\text{Var}(\Delta I)$). Thresholds $<35.0$ flag blurry out-of-focus images.
   - **Brightness Check**: Computes mean luminance ($\mu_{I}$). Thresholds $<35.0$ flag dark underexposed images and $>230.0$ flag overexposed images.
   - **Resolution Check**: Enforces minimum $150 \times 150$ pixel resolution.

3. **PyTorch Model Inference (`ml_inference.py`)**:
   - MobileNetV3 Small fine-tuned for 9 pathology classes across Tomato, Potato, and Pepper.
   - Softmax normalization produces Top-K probability distribution.
   - Confidence thresholding: High ($\ge 80\%$), Medium ($60-79\%$), Low ($<60\%$).

4. **Grad-CAM Explainability (`gradcam.py`)**:
   - Backward pass gradient hooks on `model.features[-1]`.
   - Global average pooling of gradients yields layer weights.
   - Generates 2D activation heatmap overlayed with JET colormap onto the original leaf scan.

5. **Plant Health Index ($H$)**:
   $$H = \begin{cases}
   \min(100.0, 80.0 + 0.2 \cdot C) & \text{if Healthy} \\
   \max(10.0, 50.0 - 0.4 \cdot C) & \text{if Severe Disease} \\
   \max(25.0, 70.0 - 0.3 \cdot C) & \text{if Moderate Disease}
   \end{cases}$$
   where $C$ is the prediction confidence percentage.

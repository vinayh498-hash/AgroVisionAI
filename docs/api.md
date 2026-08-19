# AgroVision AI — REST API Documentation

## Authentication Endpoints (`/api/auth`)

- `POST /api/auth/register`: Register user account (`Farmer`, `Student`, `Researcher`, `Agronomist`, `Administrator`).
- `POST /api/auth/login`: Authenticate and receive JWT access token.
- `GET /api/auth/me`: Fetch authenticated user profile.

## Leaf Diagnosis & Computer Vision (`/api/diagnosis`)

- `POST /api/diagnosis/analyze`: Upload leaf image -> Runs OpenCV quality checker -> Executes PyTorch MobileNetV3 -> Returns prediction, Top-K list, Grad-CAM heatmap path, health score index, and recommendations.
- `POST /api/diagnosis/batch-analyze`: Batch upload up to 10 leaf images for field screening.
- `GET /api/diagnosis/history`: Fetch paginated diagnosis history (filterable by crop, status, search term).
- `GET /api/diagnosis/{id}`: Fetch single diagnosis details.
- `GET /api/diagnosis/{id}/pdf`: Download official diagnosis PDF report.
- `DELETE /api/diagnosis/{id}`: Delete diagnosis record.

## Disease & Crop Library (`/api/diseases`)

- `GET /api/diseases/crops`: List supported crops.
- `GET /api/diseases`: List all diseases, symptoms, prevention, and treatment guides.

## User & Admin Analytics (`/api/dashboard` & `/api/admin`)

- `GET /api/dashboard/summary`: Personal dashboard statistics and health score trends.
- `GET /api/dashboard/weather-risk`: Contextual environmental disease risk assessment.
- `GET /api/admin/analytics`: Platform-wide analytics summary.
- `GET /api/admin/model-metrics`: Model version registry and evaluated confusion matrix.
- `GET /api/admin/failure-cases`: Empirical failure case breakdown.
- `GET /api/admin/users`: User role management.

import os
import sys
sys.path.append(os.path.abspath("backend"))

import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_disease_library_endpoint():
    res = client.get("/api/diseases/crops")
    assert res.status_code == 200
    crops = res.data if hasattr(res, 'data') else res.json()
    assert len(crops) >= 3
    crop_names = [c["name"] for c in crops]
    assert "Tomato" in crop_names
    assert "Potato" in crop_names
    assert "Pepper" in crop_names

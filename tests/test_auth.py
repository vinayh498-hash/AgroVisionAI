import os
import sys
sys.path.append(os.path.abspath("backend"))

import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_register_and_login():
    email = "test_farmer_2026@agrovision.ai"
    password = "Farmer@123456"

    # Register
    reg_response = client.post("/api/auth/register", json={
        "full_name": "Test Farmer",
        "email": email,
        "password": password,
        "confirm_password": password,
        "role": "Farmer",
        "accept_terms": True
    })
    assert reg_response.status_code in [201, 400] # 400 if already exists

    # Login
    login_response = client.post("/api/auth/login", json={
        "email": email,
        "password": password
    })
    assert login_response.status_code == 200
    data = login_response.json()
    assert "access_token" in data
    assert data["user"]["email"] == email

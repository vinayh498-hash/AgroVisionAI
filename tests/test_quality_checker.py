import os
import sys
sys.path.append(os.path.abspath("backend"))

import pytest
from app.services.quality_checker import analyze_image_quality
import numpy as np
import cv2

def test_corrupted_image_bytes():
    status, reason, metrics = analyze_image_quality(b"invalid image bytes")
    assert status == "Poor"
    assert "Corrupted" in reason or "unreadable" in reason

def test_valid_image_bytes():
    # Create a synthetic solid green image in BGR format
    img = np.ones((250, 250, 3), dtype=np.uint8) * 100
    img[:, :, 1] = 200 # Green channel high
    # Add some texture/gradient for Laplacian variance
    cv2.circle(img, (125, 125), 40, (20, 80, 20), -1)
    
    _, encoded = cv2.imencode(".jpg", img)
    status, reason, metrics = analyze_image_quality(encoded.tobytes())
    
    assert status in ["Good", "Warning"]
    assert metrics["width"] == 250
    assert metrics["height"] == 250

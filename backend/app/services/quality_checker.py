import cv2
import numpy as np
from typing import Dict, Any, Tuple

def analyze_image_quality(image_bytes: bytes) -> Tuple[str, str, Dict[str, Any]]:
    """
    Analyzes an image for quality metrics:
    - Blur (Laplacian variance)
    - Darkness / Excessive Brightness (mean pixel intensity)
    - Low resolution
    - Corrupted format
    
    Returns:
    (status, reason, metrics) where status is 'Good', 'Warning', or 'Poor'
    """
    try:
        # Decode image from bytes
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if img is None:
            return ("Poor", "Corrupted or unreadable image file format.", {})

        height, width, _ = img.shape
        metrics = {
            "width": width,
            "height": height,
        }

        # 1. Check Resolution
        if width < 150 or height < 150:
            return ("Poor", f"Image resolution ({width}x{height}) is too low for accurate AI classification. Minimum 150x150 required.", metrics)

        # 2. Check Blur using Laplacian Variance
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        laplacian_var = cv2.Laplacian(gray, cv2.CV_64F).var()
        metrics["blur_score"] = float(round(laplacian_var, 2))

        # 3. Check Brightness Distribution
        mean_brightness = float(gray.mean())
        metrics["brightness_score"] = float(round(mean_brightness, 2))

        # Evaluate threshold rules
        reasons = []

        if laplacian_var < 35.0:
            reasons.append("Leaf image is too blurry or out of focus.")
        
        if mean_brightness < 35.0:
            reasons.append("Lighting is too dark.")
        elif mean_brightness > 230.0:
            reasons.append("Lighting is overexposed/too bright.")

        if reasons:
            if laplacian_var < 15.0 or mean_brightness < 20.0 or mean_brightness > 245.0:
                return ("Poor", " ".join(reasons) + " Please capture a closer image in well-lit conditions.", metrics)
            return ("Warning", " ".join(reasons) + " Results may be less confident.", metrics)

        return ("Good", "Image quality is optimal for AI analysis.", metrics)

    except Exception as e:
        return ("Poor", f"Unable to parse image quality: {str(e)}", {})

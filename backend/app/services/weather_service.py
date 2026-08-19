import random
from typing import Dict, Any

def get_contextual_weather_risk(crop_name: str = "Tomato", location: str = "Default Region") -> Dict[str, Any]:
    """
    Simulates / provides environmental risk insights for agricultural pathology.
    Fungal spores (e.g. Early/Late Blight) thrive in 80%+ humidity and temperatures 18-26°C.
    """
    # Deterministic or realistic weather simulation based on location string hash
    seed = sum(ord(c) for c in location)
    random.seed(seed)
    
    temperature_c = round(random.uniform(18.0, 32.0), 1)
    humidity_pct = round(random.uniform(50.0, 92.0), 1)
    rainfall_mm = round(random.uniform(0.0, 15.0), 1)
    leaf_wetness_hours = round(random.uniform(1.0, 12.0), 1)

    risk_level = "Low"
    risk_reasons = []

    if humidity_pct >= 80.0 and leaf_wetness_hours >= 6.0:
        risk_level = "High"
        risk_reasons.append("High ambient humidity combined with extended leaf wetness strongly favors fungal spore germination (Early/Late Blight).")
    elif humidity_pct >= 65.0 or rainfall_mm >= 5.0:
        risk_level = "Moderate"
        risk_reasons.append("Moderate humidity and rainfall create favorable conditions for leaf spot pathogens.")
    else:
        risk_reasons.append("Current warm and dry atmospheric conditions discourage rapid foliar fungal spread.")

    return {
        "location": location,
        "temperature_c": temperature_c,
        "humidity_pct": humidity_pct,
        "rainfall_mm": rainfall_mm,
        "leaf_wetness_hours": leaf_wetness_hours,
        "risk_level": risk_level,
        "reasons": risk_reasons,
        "recommendation": "Increase field monitoring frequency" if risk_level == "High" else "Maintain normal scouting routine."
    }

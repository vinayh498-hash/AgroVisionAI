import os
import json

CLASS_NAMES = [
    "Pepper___Bacterial_Spot",
    "Pepper___Healthy",
    "Potato___Early_Blight",
    "Potato___Healthy",
    "Potato___Late_Blight",
    "Tomato___Early_Blight",
    "Tomato___Healthy",
    "Tomato___Late_Blight",
    "Tomato___Yellow_Leaf_Curl_Virus"
]

CLASS_INFO = {
    "Pepper___Bacterial_Spot": {
        "crop": "Pepper",
        "disease": "Bacterial Spot",
        "scientific_name": "Xanthomonas campestris pv. vesicatoria",
        "is_healthy": False,
        "category": "Bacterial",
        "severity": "Moderate",
        "symptoms": ["Small, water-soaked dark spots on leaves", "Lesions dry up and leave irregular holes", "Premature leaf drop"],
        "prevention": ["Use disease-free certified seeds", "Avoid overhead irrigation", "Rotate crops every 2 years"],
        "treatment": ["Apply copper-based bactericides early", "Remove severely infected foliage", "Improve row spacing"]
    },
    "Pepper___Healthy": {
        "crop": "Pepper",
        "disease": "Healthy",
        "scientific_name": "Capsicum annuum",
        "is_healthy": True,
        "category": "Healthy",
        "severity": "None",
        "symptoms": ["Vibrant green foliage", "Smooth leaf margins", "No spots or discoloration"],
        "prevention": ["Maintain balanced fertilization", "Ensure proper soil drainage", "Monitor regularly"],
        "treatment": ["Continue routine care", "Ensure proper sunshine and water"]
    },
    "Potato___Early_Blight": {
        "crop": "Potato",
        "disease": "Early Blight",
        "scientific_name": "Alternaria solani",
        "is_healthy": False,
        "category": "Fungal",
        "severity": "Moderate",
        "symptoms": ["Dark brown to black spots with concentric rings ('target' appearance)", "Yellow halos surrounding spots", "Lower leaves affected first"],
        "prevention": ["Mulch around plant base to prevent soil splash", "Avoid working in wet fields", "Plant resistant cultivars"],
        "treatment": ["Apply chlorothalonil or copper fungicides", "Prune lower infected leaves", "Avoid sprinkler wetness"]
    },
    "Potato___Healthy": {
        "crop": "Potato",
        "disease": "Healthy",
        "scientific_name": "Solanum tuberosum",
        "is_healthy": True,
        "category": "Healthy",
        "severity": "None",
        "symptoms": ["Robust green leaves", "No necrotic spots or yellowing"],
        "prevention": ["Crop rotation with non-solanaceous crops", "Optimal moisture management"],
        "treatment": ["Maintain current agricultural management"]
    },
    "Potato___Late_Blight": {
        "crop": "Potato",
        "disease": "Late Blight",
        "scientific_name": "Phytophthora infestans",
        "is_healthy": False,
        "category": "Fungal",
        "severity": "Severe",
        "symptoms": ["Large, dark water-soaked patches on leaf tips", "White mildew fuzz under moist conditions", "Rapid wilting and leaf destruction"],
        "prevention": ["Eliminate cull piles", "Plant certified disease-free seed tubers", "Use weather warning tools"],
        "treatment": ["Apply systemic fungicides immediately", "Destroy heavily infected plants", "Ensure rapid canopy drying"]
    },
    "Tomato___Early_Blight": {
        "crop": "Tomato",
        "disease": "Early Blight",
        "scientific_name": "Alternaria solani",
        "is_healthy": False,
        "category": "Fungal",
        "severity": "Moderate",
        "symptoms": ["Concentric dark brown rings on older leaves", "Yellowing leaf tissue surrounding lesions", "Defoliation starting from plant bottom"],
        "prevention": ["Drip irrigation instead of overhead spray", "Staking and pruning lower branches", "3-year crop rotation"],
        "treatment": ["Prune infected lower foliage", "Apply bio-fungicides or copper spray", "Keep foliage dry"]
    },
    "Tomato___Healthy": {
        "crop": "Tomato",
        "disease": "Healthy",
        "scientific_name": "Solanum lycopersicum",
        "is_healthy": True,
        "category": "Healthy",
        "severity": "None",
        "symptoms": ["Uniform green leaves", "Sturdy stem", "No spots, curling, or lesions"],
        "prevention": ["Balanced N-P-K nutrient intake", "Consistent watering routine", "Routine scouting"],
        "treatment": ["Maintain optimal growth environment"]
    },
    "Tomato___Late_Blight": {
        "crop": "Tomato",
        "disease": "Late Blight",
        "scientific_name": "Phytophthora infestans",
        "is_healthy": False,
        "category": "Fungal",
        "severity": "Severe",
        "symptoms": ["Dark water-soaked leaf spots turning brown", "White moldy growth on leaf undersides", "Rapid collapse of foliage"],
        "prevention": ["Provide wide plant spacing for airflow", "Avoid foliage wetness overnight", "Use protective fungicide sprays"],
        "treatment": ["Immediate application of copper or systemic fungicide", "Remove and bag infected vines"]
    },
    "Tomato___Yellow_Leaf_Curl_Virus": {
        "crop": "Tomato",
        "disease": "Yellow Leaf Curl Virus",
        "scientific_name": "Begomovirus (TYLCV)",
        "is_healthy": False,
        "category": "Viral",
        "severity": "Severe",
        "symptoms": ["Upward leaf curling and cupping", "Yellowing along leaf margins and veins", "Severe plant stunting and small leaves"],
        "prevention": ["Control whitefly vector with insect nets", "Use reflective mulches", "Plant TYLCV-resistant hybrids"],
        "treatment": ["Remove virus-infected host plants", "Spray neem oil or insecticidal soap for whiteflies", "Use yellow sticky traps"]
    }
}

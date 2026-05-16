"""
HealthGuard ML Microservice
Disease Outbreak Prediction using Random Forest
Version: 1.0.0 | healthguard.in
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
import logging

logging.basicConfig(level=logging.INFO,
                    format='%(asctime)s [%(levelname)s] %(message)s')
logger = logging.getLogger("HealthGuard-ML")

app = Flask(__name__)
CORS(app)

# ── Synthetic training data ─────────────────────────────────────────────────
# Features: [reported_cases, water_quality_index, rainfall_mm,
#            temperature, population_density]
# Labels  : 0=LOW, 1=MEDIUM, 2=HIGH, 3=CRITICAL

TRAINING_DATA = [
    # cases, wqi,  rain, temp, density, label
    [1,  90, 10, 25, 200,   0],  # LOW
    [2,  85, 12, 26, 250,   0],
    [3,  80, 15, 27, 300,   0],
    [4,  75, 8,  28, 200,   1],  # MEDIUM
    [6,  65, 20, 30, 400,   1],
    [8,  60, 25, 31, 450,   1],
    [10, 50, 35, 32, 500,   2],  # HIGH
    [12, 45, 40, 33, 600,   2],
    [15, 40, 45, 34, 700,   2],
    [18, 35, 50, 35, 800,   2],
    [20, 25, 60, 36, 900,   3],  # CRITICAL
    [25, 20, 70, 37, 1000,  3],
    [30, 15, 80, 38, 1200,  3],
    [35, 10, 90, 39, 1500,  3],
    [5,  70, 18, 29, 350,   1],
    [7,  55, 30, 31, 480,   2],
    [22, 22, 65, 37, 950,   3],
    [2,  88, 11, 26, 220,   0],
    [9,  52, 38, 32, 520,   2],
    [14, 42, 48, 34, 680,   2],
    [1,  95, 5,  24, 150,   0],
    [3,  78, 14, 27, 280,   0],
    [11, 48, 42, 33, 550,   2],
    [28, 12, 85, 38, 1300,  3],
    [6,  62, 22, 30, 420,   1],
]

X = np.array([row[:5] for row in TRAINING_DATA])
y = np.array([row[5] for row in TRAINING_DATA])

LABELS = ["LOW", "MEDIUM", "HIGH", "CRITICAL"]
ACTIONS = {
    "LOW": "Continue regular monitoring and community awareness campaigns",
    "MEDIUM": "Increase water quality testing frequency and public health awareness",
    "HIGH": "Issue boil water advisory and deploy mobile health units immediately",
    "CRITICAL": "Declare public health emergency — deploy medical teams, issue mandatory boil water advisory, and initiate mass testing"
}

# ── Train model ──────────────────────────────────────────────────────────────
model = RandomForestClassifier(n_estimators=100, random_state=42, max_depth=10)
model.fit(X, y)
logger.info("✅ Random Forest model trained on %d samples", len(TRAINING_DATA))


# ── Helper ───────────────────────────────────────────────────────────────────
def probability_to_confidence(proba_array, predicted_class):
    """Return confidence for the predicted class."""
    return float(round(proba_array[0][predicted_class], 4))


# ── Routes ───────────────────────────────────────────────────────────────────
@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "UP", "service": "HealthGuard ML", "version": "1.0.0"})


@app.route("/predict", methods=["POST"])
def predict():
    data = request.get_json()

    if not data:
        return jsonify({"error": "Request body is required"}), 400

    try:
        features = np.array([[
            float(data.get("reported_cases", 1)),
            float(data.get("water_quality_index", 70)),
            float(data.get("rainfall_mm", 20)),
            float(data.get("temperature", 28)),
            float(data.get("population_density", 500))
        ]])

        prediction = model.predict(features)[0]
        proba = model.predict_proba(features)
        confidence = probability_to_confidence(proba, prediction)

        risk_level = LABELS[prediction]
        suggested_action = ACTIONS[risk_level]

        logger.info(
            "Prediction for '%s': risk=%s, probability=%.2f",
            data.get("location", "unknown"), risk_level, confidence
        )

        return jsonify({
            "risk_level": risk_level,
            "predicted_outbreak_probability": confidence,
            "suggested_action": suggested_action,
            "location": data.get("location", ""),
            "model": "RandomForest",
            "version": "1.0.0"
        })

    except (ValueError, TypeError) as e:
        logger.error("Prediction error: %s", str(e))
        return jsonify({"error": "Invalid input data: " + str(e)}), 400


@app.route("/batch-predict", methods=["POST"])
def batch_predict():
    """Predict for multiple locations at once."""
    data = request.get_json()
    if not isinstance(data, list):
        return jsonify({"error": "Expected a list of prediction requests"}), 400

    results = []
    for item in data:
        features = np.array([[
            float(item.get("reported_cases", 1)),
            float(item.get("water_quality_index", 70)),
            float(item.get("rainfall_mm", 20)),
            float(item.get("temperature", 28)),
            float(item.get("population_density", 500))
        ]])
        pred = model.predict(features)[0]
        proba = model.predict_proba(features)
        risk = LABELS[pred]
        results.append({
            "location": item.get("location", ""),
            "risk_level": risk,
            "predicted_outbreak_probability": probability_to_confidence(proba, pred),
            "suggested_action": ACTIONS[risk]
        })

    return jsonify(results)


@app.route("/model/info", methods=["GET"])
def model_info():
    return jsonify({
        "model_type": "RandomForestClassifier",
        "n_estimators": 100,
        "features": ["reported_cases", "water_quality_index", "rainfall_mm",
                     "temperature", "population_density"],
        "classes": LABELS,
        "training_samples": len(TRAINING_DATA),
        "version": "1.0.0"
    })


if __name__ == "__main__":
    logger.info("🚀 HealthGuard ML Service starting on port 5000")
    app.run(host="0.0.0.0", port=5000, debug=False)

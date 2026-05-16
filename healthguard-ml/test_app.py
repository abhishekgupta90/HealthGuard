"""
HealthGuard ML — pytest test suite
Run: pytest test_app.py -v
"""
import pytest
import json
from app import app


@pytest.fixture
def client():
    app.config['TESTING'] = True
    with app.test_client() as client:
        yield client


def test_health_check(client):
    """GET /health should return status UP."""
    response = client.get('/health')
    assert response.status_code == 200
    data = json.loads(response.data)
    assert data['status'] == 'UP'
    assert data['service'] == 'HealthGuard ML'


def test_predict_low_risk(client):
    """Low cases + high water quality → LOW risk."""
    payload = {
        "location": "Bhopal Zone 1",
        "reported_cases": 1,
        "water_quality_index": 90,
        "rainfall_mm": 5,
        "temperature": 25,
        "population_density": 200
    }
    response = client.post('/predict', json=payload)
    assert response.status_code == 200
    data = json.loads(response.data)
    assert data['risk_level'] in ['LOW', 'MEDIUM']
    assert 0.0 <= data['predicted_outbreak_probability'] <= 1.0
    assert 'suggested_action' in data


def test_predict_high_risk(client):
    """Many cases + poor water quality → HIGH or CRITICAL risk."""
    payload = {
        "location": "Bhopal Zone 5",
        "reported_cases": 25,
        "water_quality_index": 15,
        "rainfall_mm": 80,
        "temperature": 38,
        "population_density": 1200
    }
    response = client.post('/predict', json=payload)
    assert response.status_code == 200
    data = json.loads(response.data)
    assert data['risk_level'] in ['HIGH', 'CRITICAL']
    assert data['predicted_outbreak_probability'] > 0.5


def test_predict_missing_body(client):
    """Request with no JSON body should return 400."""
    response = client.post('/predict', data="not-json",
                           content_type='text/plain')
    assert response.status_code == 400


def test_batch_predict(client):
    """Batch prediction should return a list of results."""
    payload = [
        {"location": "Zone A", "reported_cases": 2,  "water_quality_index": 85,
         "rainfall_mm": 10, "temperature": 26, "population_density": 300},
        {"location": "Zone B", "reported_cases": 18, "water_quality_index": 30,
         "rainfall_mm": 60, "temperature": 36, "population_density": 900},
    ]
    response = client.post('/batch-predict', json=payload)
    assert response.status_code == 200
    data = json.loads(response.data)
    assert isinstance(data, list)
    assert len(data) == 2
    for item in data:
        assert 'risk_level' in item
        assert 'location'   in item


def test_model_info(client):
    """GET /model/info should return model metadata."""
    response = client.get('/model/info')
    assert response.status_code == 200
    data = json.loads(response.data)
    assert data['model_type'] == 'RandomForestClassifier'
    assert 'features' in data
    assert 'classes'  in data

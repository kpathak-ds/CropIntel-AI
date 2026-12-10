import requests
import json

base_url = "http://127.0.0.1:8000"

def test_coordinate(lat, lng):
    print(f"\n--- Testing Coordinate lat={lat}, lng={lng} ---")
    payload = {
        "lat": lat,
        "lng": lng,
        "coordinates": [
            {"lat": lat - 0.001, "lng": lng - 0.001},
            {"lat": lat + 0.001, "lng": lng - 0.001},
            {"lat": lat + 0.001, "lng": lng + 0.001},
            {"lat": lat - 0.001, "lng": lng + 0.001},
            {"lat": lat - 0.001, "lng": lng - 0.001}
        ]
    }
    res = requests.post(f"{base_url}/api/satellite/analyze", json=payload)
    if res.status_code == 200:
        data = res.json()
        print(f"Status: {data.get('status')}")
        print(f"NDVI (vegetation_density): {data.get('vegetation_density'):.4f}")
        print(f"Crop Health Score: {data.get('crop_health_score'):.1f}%")
        print(f"Water Stress: {data.get('water_stress'):.1f}")
        print(f"Expected Yield: {data.get('expected_yield'):.1f} T/Ha")
        print(f"Disease Probability: {data.get('disease_probability') * 100:.1f}%")
        print(f"Cloud Cover: {data.get('cloud_cover')}%")
    else:
        print("Failed:", res.status_code, res.text)

try:
    test_coordinate(21.1254, 79.0504)
    test_coordinate(25.3212, 82.9015)
except Exception as e:
    print("Error:", e)

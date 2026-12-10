import requests
import json

base_url = "http://127.0.0.1:8000"

def test_weather(lat, lng):
    print(f"\nTesting Weather: lat={lat}, lng={lng}")
    res = requests.get(f"{base_url}/api/satellite/weather?lat={lat}&lng={lng}")
    print(res.status_code, res.json())

try:
    test_weather(21.1254, 79.0504)
    test_weather(25.3212, 82.9015)
except Exception as e:
    print("Error:", e)

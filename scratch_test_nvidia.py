import requests

payload = {
  "nodes": [
    {"id": "node_1", "type": "database", "data": {"label": "DB"}}
  ],
  "edges": []
}

try:
    response = requests.post("http://localhost:8000/api/chaos-eval", json=payload)
    print("Status Code:", response.status_code)
    print("Response JSON:", response.json())
except Exception as e:
    print("Error:", e)

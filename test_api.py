import urllib.request
import json
import urllib.error

API_KEY = "AIzaSyD7vnK3DHvfo3mup6YGflnAGogjMIp1ao0"
# Changed model to gemini-flash-latest
URL = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key={API_KEY}"

data = {
    "contents": [{
        "parts": [{
            "text": "Explain how AI works in one sentence."
        }]
    }]
}

headers = {
    "Content-Type": "application/json"
}

req = urllib.request.Request(URL, data=json.dumps(data).encode('utf-8'), headers=headers, method='POST')

try:
    with urllib.request.urlopen(req) as response:
        print(f"Status Code: {response.getcode()}")
        print(f"Response: {response.read().decode('utf-8')}")
except urllib.error.HTTPError as e:
    print(f"HTTP Error: {e.code}")
    print(f"Error Response: {e.read().decode('utf-8')}")
except Exception as e:
    print(f"Error: {e}")

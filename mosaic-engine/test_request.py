import urllib.request
import urllib.error
import json

req = urllib.request.Request("http://127.0.0.1:8000/api/from-url", data=b'{"url": "https://example.com"}', headers={'Content-Type': 'application/json', 'Authorization': 'Bearer None'})
try:
    urllib.request.urlopen(req)
except urllib.error.HTTPError as e:
    print(f"Status: {e.code}")
    print(f"Body: {e.read().decode('utf-8')}")

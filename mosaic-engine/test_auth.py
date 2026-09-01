import urllib.request
import urllib.error

req = urllib.request.Request("http://127.0.0.1:8000/api/from-url", data=b'{"url": "https://example.com"}', headers={'Content-Type': 'application/json'})
try:
    urllib.request.urlopen(req)
except urllib.error.HTTPError as e:
    print(f"Status no auth: {e.code}")

req = urllib.request.Request("http://127.0.0.1:8000/api/from-url", data=b'{"url": "https://example.com"}', headers={'Content-Type': 'application/json', 'Authorization': 'Bearer invalid'})
try:
    urllib.request.urlopen(req)
except urllib.error.HTTPError as e:
    print(f"Status invalid auth: {e.code}")


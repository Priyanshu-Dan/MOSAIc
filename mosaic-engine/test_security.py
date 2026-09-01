import asyncio
from services.security import is_safe_url

def test_security():
    # SSRF Tests
    assert is_safe_url("http://127.0.0.1:8000") == False
    assert is_safe_url("http://localhost:8000") == False
    assert is_safe_url("file:///etc/passwd") == False
    assert is_safe_url("https://10.0.0.1") == False
    assert is_safe_url("https://192.168.1.5") == False
    assert is_safe_url("https://en.wikipedia.org") == True

if __name__ == "__main__":
    test_security()
    print("Security tests passed!")

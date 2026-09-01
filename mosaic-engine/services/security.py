import re
import urllib.parse
import ipaddress
import socket

SENSITIVE_PATTERNS = [
    re.compile(r"-----BEGIN(?: [A-Z ]+)? PRIVATE KEY-----"),
    re.compile(r"(?i)(api[_-]?key|secret[_-]?key|access[_-]?token|password)\s*[:=]\s*\S+"),
    re.compile(r"Bearer\s+[A-Za-z0-9\-\._~\+\/]+=*"),
    re.compile(r"(sk-[a-zA-Z0-9]{20,})")
]

def scan_for_secrets(text: str) -> bool:
    if not text:
        return False
    for pattern in SENSITIVE_PATTERNS:
        if pattern.search(text):
            return True
    return False

def is_safe_url(url: str) -> bool:
    try:
        parsed = urllib.parse.urlparse(url)
        if parsed.scheme not in ("http", "https"):
            return False
        hostname = parsed.hostname
        if not hostname:
            return False
        ip_addr = socket.gethostbyname(hostname)
        ip = ipaddress.ip_address(ip_addr)
        if ip.is_loopback or ip.is_private or ip.is_reserved:
            return False
        return True
    except Exception:
        return False

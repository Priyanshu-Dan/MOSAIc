import os
import json
import urllib.request
from fastapi import Request, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import jwt
from typing import Dict, Any

security = HTTPBearer()

# We need the Clerk Publishable Key or standard Issuer URL to fetch the JWKS.
# But actually, the backend should use CLERK_SECRET_KEY or CLERK_PUBLISHABLE_KEY to know the domain.
# Let's require CLERK_ISSUER or CLERK_PUBLISHABLE_KEY in the backend.

def get_clerk_jwks_url():
    publishable_key = os.getenv("CLERK_PUBLISHABLE_KEY")
    if publishable_key:
        import base64
        try:
            # pk_...
            # The clerk publishable key contains the domain in base64 if it starts with pk_test_ or pk_live_
            if publishable_key.startswith("pk_"):
                # Strip prefix
                parts = publishable_key.split("_")
                if len(parts) >= 3:
                    b64_domain = parts[2]
                    # Add padding if necessary
                    b64_domain += "=" * ((4 - len(b64_domain) % 4) % 4)
                    domain = base64.b64decode(b64_domain).decode("utf-8")
                    if domain.endswith("$"):
                        domain = domain[:-1]
                    return f"https://{domain}/.well-known/jwks.json"
        except Exception as e:
            pass
            
    # Fallback to issuer env var
    issuer = os.getenv("CLERK_ISSUER")
    if issuer:
        return f"{issuer.rstrip('/')}/.well-known/jwks.json"
        
    raise ValueError("CLERK_PUBLISHABLE_KEY or CLERK_ISSUER must be set in the backend environment.")

def fetch_jwks() -> Dict[str, Any]:
    url = get_clerk_jwks_url()
    req = urllib.request.Request(url)
    try:
        with urllib.request.urlopen(req) as response:
            return json.loads(response.read().decode())
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Could not fetch JWKS: {e}")

async def verify_clerk_token(credentials: HTTPAuthorizationCredentials = Depends(security)) -> str:
    """Verifies the Clerk JWT and returns the user_id."""
    token = credentials.credentials
    
    try:
        # 1. Decode header to get the 'kid'
        unverified_header = jwt.get_unverified_header(token)
        kid = unverified_header.get('kid')
        if not kid:
            raise HTTPException(status_code=401, detail="Invalid token header. No kid found.")
            
        # 2. Fetch JWKS and find the matching key
        jwks = fetch_jwks()
        rsa_key = None
        for key in jwks.get("keys", []):
            if key["kid"] == kid:
                rsa_key = {
                    "kty": key["kty"],
                    "kid": key["kid"],
                    "use": key["use"],
                    "n": key["n"],
                    "e": key["e"]
                }
                break
                
        if not rsa_key:
            raise HTTPException(status_code=401, detail="Unable to find appropriate key.")
            
        # 3. Construct public key and verify token
        public_key = jwt.algorithms.RSAAlgorithm.from_jwk(json.dumps(rsa_key))
        
        # Verify the token
        payload = jwt.decode(
            token,
            public_key,
            algorithms=["RS256"],
            # Clerk tokens usually do not have a strict audience unless configured.
            options={"verify_aud": False}
        )
        
        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Token does not contain a subject (user_id).")
            
        return user_id
        
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired.")
    except jwt.InvalidTokenError as e:
        raise HTTPException(status_code=401, detail=f"Invalid token: {str(e)}")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=401, detail="Could not validate credentials.")


import os
from dotenv import load_dotenv

load_dotenv("mosaic-web/.env.local")
print("Frontend NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY:", "YES" if os.getenv("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY") else "NO")
print("Frontend CLERK_SECRET_KEY:", "YES" if os.getenv("CLERK_SECRET_KEY") else "NO")

load_dotenv("mosaic-engine/.env")
print("Backend CLERK_PUBLISHABLE_KEY:", "YES" if os.getenv("CLERK_PUBLISHABLE_KEY") else "NO")
print("Backend CLERK_ISSUER:", "YES" if os.getenv("CLERK_ISSUER") else "NO")

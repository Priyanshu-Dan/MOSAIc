from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from routers import ingestion, chat
from dotenv import load_dotenv
from contextlib import asynccontextmanager
from services.database import init_db, is_database_available, DatabaseUnavailableError, DatabaseConfigurationError
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

load_dotenv()

@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield

app = FastAPI(title="mosAIc Engine", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ingestion.router, prefix="/api")
app.include_router(chat.router, prefix="/api")

@app.exception_handler(DatabaseUnavailableError)
async def db_unavailable_handler(request: Request, exc: DatabaseUnavailableError):
    return JSONResponse(
        status_code=503,
        content={
            "error": {
                "code": "DATABASE_UNAVAILABLE",
                "message": str(exc)
            }
        }
    )
    
@app.exception_handler(DatabaseConfigurationError)
async def db_config_handler(request: Request, exc: DatabaseConfigurationError):
    return JSONResponse(
        status_code=500,
        content={
            "error": {
                "code": "DATABASE_CONFIGURATION_ERROR",
                "message": "Invalid database configuration."
            }
        }
    )

@app.get("/health")
def health_check():
    if is_database_available():
        return {"status": "ok", "database": "connected"}
    else:
        # 503 Service Unavailable is appropriate when a vital backend resource is down
        return JSONResponse(
            status_code=503,
            content={"status": "degraded", "database": "unavailable"}
        )

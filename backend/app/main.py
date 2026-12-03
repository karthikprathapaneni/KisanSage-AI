import os
from pathlib import Path
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from backend.app.core.config import settings
from backend.app.core.database import Base, engine, SessionLocal
from backend.app.api.router import api_router
from backend.app.services.seed_demo import seed_demo_datasets

# Create all database tables
Base.metadata.create_all(bind=engine)

def initialize_seed_data():
    """
    Seeds realistic farm profiles, crops, AI diagnoses, tasks, expenses,
    and PDF health reports if missing, ensuring zero blank pages for demos.
    """
    db = SessionLocal()
    try:
        seed_demo_datasets(db, reset=False)
    except Exception as e:
        print(f"Startup initialization note: {e}")
    finally:
        db.close()

@asynccontextmanager
async def lifespan(app: FastAPI):
    initialize_seed_data()
    yield

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Intelligent Multimodal Generative AI Framework for Precision Agriculture, Crop Risk Intelligence, and Evidence-Based Decision Support.",
    lifespan=lifespan
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount Static Directories for Images and Reports
settings.UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
settings.REPORTS_DIR.mkdir(parents=True, exist_ok=True)

app.mount("/uploads", StaticFiles(directory=str(settings.UPLOAD_DIR)), name="uploads")
app.mount("/download-reports", StaticFiles(directory=str(settings.REPORTS_DIR)), name="reports")

# Include Routers
app.include_router(api_router, prefix="/api")
app.include_router(api_router, prefix="/api/v1")

@app.get("/api/health")
@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "database": "SQLite Connected",
        "vision_ai_provider": settings.AI_MODEL_NAME,
        "demo_mode_allowed": settings.ALLOW_DEMO_FALLBACK
    }

# Serve built React frontend when available (single-service production deployment)
FRONTEND_DIST_DIR = settings.BASE_DIR.parent / "frontend" / "dist"
if FRONTEND_DIST_DIR.exists() and (FRONTEND_DIST_DIR / "index.html").is_file():
    assets_dir = FRONTEND_DIST_DIR / "assets"
    if assets_dir.is_dir():
        app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="frontend_assets")

    @app.get("/{full_path:path}", include_in_schema=False)
    def serve_frontend_spa(full_path: str):
        if full_path.startswith("api/") or full_path == "api" or full_path.startswith("uploads/") or full_path.startswith("download-reports/"):
            raise HTTPException(status_code=404, detail="Not Found")

        dist_root = FRONTEND_DIST_DIR.resolve()
        candidate = (dist_root / full_path).resolve()
        if full_path and candidate.is_relative_to(dist_root) and candidate.is_file():
            return FileResponse(candidate)
        return FileResponse(dist_root / "index.html")

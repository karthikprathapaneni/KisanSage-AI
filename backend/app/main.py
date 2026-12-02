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
from backend.app.models.entities import Farm, Crop, Task

# Create all database tables
Base.metadata.create_all(bind=engine)

def initialize_seed_data():
    """
    Seeds initial realistic farm profile if empty, ensuring zero blank pages for the user.
    """
    db = SessionLocal()
    try:
        farm_count = db.query(Farm).count()
        if farm_count == 0:
            farm = Farm(
                farmer_name="Ramesh Reddy",
                phone="9876543210",
                preferred_language="te",
                farm_name="Amaravati Precision Agro Farm",
                village="Thullur",
                district="Guntur",
                state="Andhra Pradesh",
                latitude=16.5062,
                longitude=80.6480,
                total_area_acres=6.5,
                soil_type="Black Alluvial Soil",
                irrigation_type="Drip & Furrow Irrigation"
            )
            db.add(farm)
            db.commit()
            db.refresh(farm)

            crop1 = Crop(
                farm_id=farm.id,
                crop_name="Rice / Paddy",
                variety="BPT 5204 (Samba Mahsuri)",
                field_name="North Field Block A",
                area_acres=3.5,
                growth_stage="Vegetative",
                health_status="At Risk",
                soil_moisture_level="Optimal",
                notes="Planted in kharif season; currently at tillering vegetative stage."
            )
            crop2 = Crop(
                farm_id=farm.id,
                crop_name="Chilli",
                variety="LCA 334 (Teja)",
                field_name="South Field Block B",
                area_acres=2.0,
                growth_stage="Flowering",
                health_status="Healthy",
                soil_moisture_level="Optimal",
                notes="Fertigated with 19-19-19 water soluble nutrients."
            )
            db.add_all([crop1, crop2])
            db.commit()
            db.refresh(crop1)

            task1 = Task(
                crop_id=crop1.id,
                title="Scout lower canopy for Rice Blast spindle lesions",
                description="Check leaf collars and lower sheath for early gray lesions due to recent high humidity.",
                category="Crop Inspection",
                due_date=farm.created_at.date(),
                priority="High"
            )
            task2 = Task(
                crop_id=crop1.id,
                title="Prepare field drainage channels before rainfall",
                description="Ensure excess rainwater can flow out freely to prevent bacterial waterlogging.",
                category="Irrigation",
                due_date=farm.created_at.date(),
                priority="Urgent"
            )
            db.add_all([task1, task2])
            db.commit()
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

import uuid
import datetime
from pathlib import Path
from typing import Optional
from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException, status
from sqlalchemy.orm import Session

from backend.app.core.config import settings
from backend.app.core.database import get_db
from backend.app.models.entities import Observation, Crop, Farm, Task
from backend.app.schemas.schemas import ImageQualityCheckOut, CropAnalysisResult, ObservationOut
from backend.app.services.vision.image_processor import ImageProcessor
from backend.app.services.crop_analysis.diagnostic_engine import CropDiagnosisService
from backend.app.services.weather.weather_service import WeatherService
from backend.app.services.risk.risk_engine import CropRiskEngine

router = APIRouter()

def _clean_val(val, default=None):
    if val is None:
        return default
    if hasattr(val, "default"):
        return val.default if val.default is not ... else default
    return val

@router.post("/check-image-quality", response_model=ImageQualityCheckOut)
def check_image_quality(file: UploadFile = File(...)):
    """
    Validates uploaded photograph for blur, brightness, contrast, and resolution.
    """
    file_bytes = file.file.read()
    temp_path = settings.UPLOAD_DIR / f"temp_{uuid.uuid4().hex[:8]}.jpg"
    is_usable, quality_info = ImageProcessor.inspect_and_preprocess(file_bytes, temp_path)
    if temp_path.exists():
        temp_path.unlink()
    return quality_info

@router.post("/analyze", response_model=ObservationOut)
def analyze_crop(
    file: Optional[UploadFile] = File(None),
    crop_type: str = Form("Rice / Paddy"),
    growth_stage: str = Form("Vegetative"),
    plant_part: str = Form("Leaf"),
    farmer_symptoms: Optional[str] = Form(""),
    symptoms_started_days: int = Form(3),
    recent_treatments: Optional[str] = Form(""),
    irrigation_status: Optional[str] = Form("Normal"),
    farm_id: Optional[int] = Form(None),
    crop_id: Optional[int] = Form(None),
    latitude: Optional[float] = Form(None),
    longitude: Optional[float] = Form(None),
    location_name: Optional[str] = Form("Vijayawada / Amaravati, AP"),
    is_demo_mode: bool = Form(False),
    db: Session = Depends(get_db)
):
    """
    Multimodal Crop Health Diagnosis:
    Processes image + symptom inputs + weather context + agronomic rules + RAG citations.
    """
    # Sanitize and extract values when called either via FastAPI or directly
    crop_type = str(_clean_val(crop_type, "Rice / Paddy"))
    growth_stage = str(_clean_val(growth_stage, "Vegetative"))
    plant_part = str(_clean_val(plant_part, "Leaf"))
    farmer_symptoms = str(_clean_val(farmer_symptoms, "") or "")
    raw_days = _clean_val(symptoms_started_days, 3)
    symptoms_started_days = int(raw_days) if str(raw_days).isdigit() else 3
    recent_treatments = str(_clean_val(recent_treatments, "") or "")
    irrigation_status = str(_clean_val(irrigation_status, "Normal") or "Normal")
    farm_id = _clean_val(farm_id, None)
    crop_id = _clean_val(crop_id, None)
    latitude = _clean_val(latitude, None)
    longitude = _clean_val(longitude, None)
    location_name = str(_clean_val(location_name, "Vijayawada / Amaravati, AP") or "Vijayawada / Amaravati, AP")
    is_demo_mode = bool(_clean_val(is_demo_mode, False))

    saved_filename = None
    saved_img_path = None
    thumbnail_path = None
    quality_info = None

    if file and file.filename:
        file_bytes = file.file.read()
        unique_id = uuid.uuid4().hex[:10]
        ext = Path(file.filename).suffix or ".jpg"
        saved_filename = f"crop_{unique_id}{ext}"
        saved_img_path = settings.UPLOAD_DIR / saved_filename
        thumbnail_path = settings.UPLOAD_DIR / f"thumb_{unique_id}{ext}"
        
        is_usable, quality_info = ImageProcessor.inspect_and_preprocess(
            file_bytes, saved_img_path, thumbnail_path
        )
        if not is_usable and not is_demo_mode:
            # Still process with an alert note or allow demo
            pass

    # Fetch live weather context for the field (or baseline if demo mode)
    if is_demo_mode or settings.OFFLINE_MODE:
        weather_data = WeatherService._get_fallback_weather(
            location_name=location_name or settings.DEFAULT_LOCATION_NAME,
            lat=latitude if latitude is not None else settings.DEFAULT_LATITUDE,
            lon=longitude if longitude is not None else settings.DEFAULT_LONGITUDE
        )
    else:
        weather_data = WeatherService.get_weather(
            latitude=latitude, longitude=longitude, location_name=location_name
        )

    # Execute Diagnostic Engine
    diag_result = CropDiagnosisService.diagnose_crop(
        crop_type=crop_type,
        growth_stage=growth_stage,
        plant_part=plant_part,
        farmer_symptoms=farmer_symptoms,
        symptoms_started_days=symptoms_started_days,
        recent_treatments=recent_treatments,
        irrigation_status=irrigation_status,
        image_path=saved_img_path,
        weather_data=weather_data,
        is_demo_requested=is_demo_mode
    )

    # Compute risk intelligence
    risk_info = CropRiskEngine.assess_risk(
        crop_name=crop_type,
        growth_stage=growth_stage,
        weather_data=weather_data,
        diagnosis_data=diag_result,
        soil_moisture=irrigation_status
    )
    diag_result["risk_assessment"] = risk_info

    # Save observation to Database
    image_url = f"/uploads/{saved_filename}" if saved_filename else None
    valid_crop_id = crop_id if isinstance(crop_id, int) else None
    
    db_observation = Observation(
        crop_id=valid_crop_id,
        image_url=image_url,
        crop_type=crop_type,
        growth_stage=growth_stage,
        plant_part=plant_part,
        farmer_symptoms=farmer_symptoms,
        symptoms_started_days=symptoms_started_days,
        recent_treatments=recent_treatments,
        irrigation_status=irrigation_status,
        disease_name=diag_result.get("disease_name", "Undetermined"),
        scientific_name=diag_result.get("scientific_name"),
        alternative_possibilities=diag_result.get("alternative_possibilities", []),
        confidence_score=diag_result.get("confidence_score", 0.85),
        confidence_label=diag_result.get("confidence_label", "High"),
        severity_level=diag_result.get("severity_level", "Moderate"),
        symptoms_observed=diag_result.get("symptoms_observed", []),
        probable_cause=diag_result.get("probable_cause"),
        diagnosis_type=diag_result.get("diagnosis_type", "PROBABLE_DIAGNOSIS"),
        immediate_actions=diag_result.get("immediate_actions", []),
        organic_methods=diag_result.get("organic_methods", []),
        scientific_treatment=diag_result.get("scientific_treatment", {}),
        prevention_methods=diag_result.get("prevention_methods", []),
        recovery_plan=diag_result.get("recovery_plan", {}),
        evidence_reasoning=diag_result.get("evidence_reasoning", {}),
        citations=diag_result.get("citations", []),
        weather_context=weather_data.get("current", {}),
        risk_assessment=risk_info,
        is_demo_mode=diag_result.get("is_demo_mode", False),
        notes=diag_result.get("notes")
    )
    db.add(db_observation)
    db.commit()
    db.refresh(db_observation)

    # Automatically generate follow-up inspection task
    new_task = Task(
        crop_id=valid_crop_id,
        observation_id=db_observation.id,
        title=f"Field Treatment Follow-up: {db_observation.disease_name}",
        description=f"Inspect crop {crop_type} for lesion drying and response to applied immediate actions.",
        category="Treatment Follow-up",
        due_date=datetime.date.today() + datetime.timedelta(days=3),
        priority="High" if db_observation.severity_level in ["High", "Critical"] else "Medium"
    )
    db.add(new_task)
    db.commit()

    return db_observation

@router.get("/observations", response_model=list[ObservationOut])
def get_all_observations(crop_id: Optional[int] = None, db: Session = Depends(get_db)):
    query = db.query(Observation)
    if crop_id:
        query = query.filter(Observation.crop_id == crop_id)
    return query.order_by(Observation.created_at.desc()).all()

@router.get("/observations/{obs_id}", response_model=ObservationOut)
def get_observation_by_id(obs_id: int, db: Session = Depends(get_db)):
    obs = db.query(Observation).filter(Observation.id == obs_id).first()
    if not obs:
        raise HTTPException(status_code=404, detail="Observation not found")
    return obs

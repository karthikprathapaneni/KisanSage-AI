from pathlib import Path
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.models.entities import Observation, Report, Farm, Crop
from backend.app.schemas.schemas import ReportOut
from backend.app.services.reports.pdf_generator import CropReportGenerator

router = APIRouter()

@router.get("", response_model=List[ReportOut])
def get_all_reports(db: Session = Depends(get_db)):
    reports = db.query(Report).order_by(Report.created_at.desc()).all()
    out = []
    for r in reports:
        out.append({
            "id": r.id,
            "observation_id": r.observation_id,
            "report_number": r.report_number,
            "title": r.title,
            "file_path": r.file_path,
            "download_url": f"/api/reports/download/{r.id}",
            "created_at": r.created_at
        })
    return out

@router.post("/generate/{observation_id}", response_model=ReportOut)
def generate_pdf_report(observation_id: int, db: Session = Depends(get_db)):
    obs = db.query(Observation).filter(Observation.id == observation_id).first()
    if not obs:
        raise HTTPException(status_code=404, detail="Observation record not found")
        
    farm_dict = None
    crop_dict = None
    if obs.crop:
        crop_dict = {
            "crop_name": obs.crop.crop_name,
            "variety": obs.crop.variety,
            "growth_stage": obs.crop.growth_stage,
            "field_name": obs.crop.field_name
        }
        if obs.crop.farm:
            farm_dict = {
                "farmer_name": obs.crop.farm.farmer_name,
                "village": obs.crop.farm.village,
                "district": obs.crop.farm.district,
                "farm_name": obs.crop.farm.farm_name
            }
            
    # Serialize observation data
    obs_dict = {
        "crop_identified": obs.crop_type,
        "growth_stage": obs.growth_stage,
        "affected_plant_part": obs.plant_part,
        "disease_name": obs.disease_name,
        "scientific_name": obs.scientific_name,
        "confidence_score": obs.confidence_score,
        "confidence_label": obs.confidence_label,
        "severity_level": obs.severity_level,
        "diagnosis_type": obs.diagnosis_type,
        "symptoms_observed": obs.symptoms_observed or [],
        "probable_cause": obs.probable_cause,
        "immediate_actions": obs.immediate_actions or [],
        "organic_methods": obs.organic_methods or [],
        "scientific_treatment": obs.scientific_treatment or {},
        "recovery_plan": obs.recovery_plan or {},
        "citations": obs.citations or []
    }
    
    pdf_path = CropReportGenerator.generate_crop_health_report(
        observation=obs_dict,
        farm=farm_dict,
        crop=crop_dict
    )
    
    report_num = pdf_path.stem
    report_record = Report(
        observation_id=obs.id,
        report_number=report_num,
        title=f"Crop Health Advisory: {obs.crop_type} ({obs.disease_name})",
        file_path=str(pdf_path)
    )
    db.add(report_record)
    db.commit()
    db.refresh(report_record)
    
    return {
        "id": report_record.id,
        "observation_id": report_record.observation_id,
        "report_number": report_record.report_number,
        "title": report_record.title,
        "file_path": report_record.file_path,
        "download_url": f"/api/reports/download/{report_record.id}",
        "created_at": report_record.created_at
    }

@router.get("/download/{report_id}")
def download_report_file(report_id: int, db: Session = Depends(get_db)):
    rep = db.query(Report).filter(Report.id == report_id).first()
    if not rep:
        raise HTTPException(status_code=404, detail="Report not found")

    file_path = Path(rep.file_path)
    if not file_path.exists() and rep.observation:
        obs = rep.observation
        obs_dict = {
            "crop_identified": obs.crop_type,
            "growth_stage": obs.growth_stage,
            "affected_plant_part": obs.plant_part,
            "disease_name": obs.disease_name,
            "scientific_name": obs.scientific_name,
            "confidence_score": obs.confidence_score,
            "confidence_label": obs.confidence_label,
            "severity_level": obs.severity_level,
            "diagnosis_type": obs.diagnosis_type,
            "symptoms_observed": obs.symptoms_observed or [],
            "probable_cause": obs.probable_cause,
            "immediate_actions": obs.immediate_actions or [],
            "organic_methods": obs.organic_methods or [],
            "scientific_treatment": obs.scientific_treatment or {},
            "recovery_plan": obs.recovery_plan or {},
            "citations": obs.citations or []
        }
        regenerated = CropReportGenerator.generate_crop_health_report(observation=obs_dict)
        rep.file_path = str(regenerated)
        db.commit()
        file_path = regenerated

    return FileResponse(
        path=str(file_path),
        filename=f"{rep.report_number}.pdf",
        media_type="application/pdf"
    )

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.models.entities import Crop, Observation
from backend.app.schemas.schemas import CropCreate, CropOut, ObservationOut

router = APIRouter()

@router.get("", response_model=List[CropOut])
def get_all_crops(farm_id: Optional[int] = None, db: Session = Depends(get_db)):
    query = db.query(Crop)
    if farm_id:
        query = query.filter(Crop.farm_id == farm_id)
    return query.all()

@router.post("", response_model=CropOut, status_code=status.HTTP_201_CREATED)
def create_crop(crop_in: CropCreate, db: Session = Depends(get_db)):
    crop = Crop(**crop_in.model_dump())
    db.add(crop)
    db.commit()
    db.refresh(crop)
    return crop

@router.get("/{crop_id}", response_model=CropOut)
def get_crop_details(crop_id: int, db: Session = Depends(get_db)):
    crop = db.query(Crop).filter(Crop.id == crop_id).first()
    if not crop:
        raise HTTPException(status_code=404, detail="Crop not found")
    return crop

@router.get("/{crop_id}/timeline", response_model=List[ObservationOut])
def get_crop_monitoring_timeline(crop_id: int, db: Session = Depends(get_db)):
    """
    Returns chronological health diagnoses and visual observations for tracking crop condition over time.
    """
    return db.query(Observation).filter(Observation.crop_id == crop_id).order_by(Observation.created_at.desc()).all()

from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.models.entities import Farm, Crop
from backend.app.schemas.schemas import FarmCreate, FarmOut, CropCreate, CropOut

router = APIRouter()

@router.get("", response_model=List[FarmOut])
def get_all_farms(db: Session = Depends(get_db)):
    farms = db.query(Farm).all()
    # If no farms exist, seed a realistic default farm profile so demo works immediately
    if not farms:
        default_farm = Farm(
            farmer_name="Ramesh Reddy",
            phone="9876543210",
            preferred_language="te",
            farm_name="Amaravati Green Acres",
            village="Thullur",
            district="Guntur",
            state="Andhra Pradesh",
            latitude=16.5062,
            longitude=80.6480,
            total_area_acres=6.5,
            soil_type="Black Cotton / Alluvial",
            irrigation_type="Drip & Borewell Canal"
        )
        db.add(default_farm)
        db.commit()
        db.refresh(default_farm)
        
        # Add default crops
        crop1 = Crop(
            farm_id=default_farm.id,
            crop_name="Rice / Paddy",
            variety="BPT 5204 (Samba Mahsuri)",
            field_name="North Field Plot A",
            area_acres=3.5,
            growth_stage="Vegetative",
            health_status="At Risk",
            soil_moisture_level="Optimal",
            notes="Transplanted 35 days ago. High humidity conditions."
        )
        crop2 = Crop(
            farm_id=default_farm.id,
            crop_name="Chilli",
            variety="LCA 334 (Teja)",
            field_name="South Field Plot B",
            area_acres=2.0,
            growth_stage="Flowering",
            health_status="Healthy",
            soil_moisture_level="Optimal",
            notes="Drip fertigation applied yesterday."
        )
        db.add_all([crop1, crop2])
        db.commit()
        farms = [default_farm]
        
    return farms

@router.post("", response_model=FarmOut, status_code=status.HTTP_201_CREATED)
def create_farm(farm_in: FarmCreate, db: Session = Depends(get_db)):
    farm = Farm(**farm_in.model_dump())
    db.add(farm)
    db.commit()
    db.refresh(farm)
    return farm

@router.get("/{farm_id}", response_model=FarmOut)
def get_farm(farm_id: int, db: Session = Depends(get_db)):
    farm = db.query(Farm).filter(Farm.id == farm_id).first()
    if not farm:
        raise HTTPException(status_code=404, detail="Farm not found")
    return farm

@router.get("/{farm_id}/crops", response_model=List[CropOut])
def get_farm_crops(farm_id: int, db: Session = Depends(get_db)):
    return db.query(Crop).filter(Crop.farm_id == farm_id).all()

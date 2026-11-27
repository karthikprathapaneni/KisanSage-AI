from typing import Optional
from fastapi import APIRouter, Query, Body
from backend.app.schemas.schemas import CropRiskResponse
from backend.app.services.weather.weather_service import WeatherService
from backend.app.services.risk.risk_engine import CropRiskEngine

router = APIRouter()

@router.post("/assess", response_model=CropRiskResponse)
def assess_crop_risk(
    crop_name: str = Body("Rice / Paddy"),
    growth_stage: str = Body("Vegetative"),
    soil_moisture: str = Body("Optimal"),
    latitude: Optional[float] = Body(None),
    longitude: Optional[float] = Body(None),
    location_name: Optional[str] = Body("Vijayawada / Amaravati, AP")
):
    """
    Direct endpoint for evaluating multi-factor crop risk (disease, pest, weather, water, nutrient).
    """
    weather_data = WeatherService.get_weather(
        latitude=latitude, longitude=longitude, location_name=location_name
    )
    return CropRiskEngine.assess_risk(
        crop_name=crop_name,
        growth_stage=growth_stage,
        weather_data=weather_data,
        soil_moisture=soil_moisture
    )

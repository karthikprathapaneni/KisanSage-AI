from typing import Optional
from fastapi import APIRouter, Query
from backend.app.schemas.schemas import WeatherDataResponse
from backend.app.services.weather.weather_service import WeatherService

router = APIRouter()

@router.get("", response_model=WeatherDataResponse)
def get_current_weather_and_forecast(
    latitude: Optional[float] = Query(None, description="Field latitude"),
    longitude: Optional[float] = Query(None, description="Field longitude"),
    location_name: Optional[str] = Query("Vijayawada / Amaravati, AP")
):
    """
    Returns live weather telemetry, 7-day agricultural forecast, and operational advisories from Open-Meteo.
    """
    return WeatherService.get_weather(
        latitude=latitude,
        longitude=longitude,
        location_name=location_name
    )

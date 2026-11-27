from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.models.entities import Crop, Observation, Farm
from backend.app.schemas.schemas import ChatMessageRequest, ChatMessageResponse
from backend.app.services.chat.farmer_assistant import FarmerChatService
from backend.app.services.weather.weather_service import WeatherService

router = APIRouter()

@router.post("/message", response_model=ChatMessageResponse)
async def chat_with_assistant(
    request: ChatMessageRequest,
    db: Session = Depends(get_db)
):
    """
    Multimodal Farmer Assistant endpoint:
    Supports Telugu & English with context from selected crop, previous diagnoses, and weather.
    """
    crop_context = None
    observation_context = None
    farm_context = None
    weather_context = None

    if request.crop_id:
        crop_obj = db.query(Crop).filter(Crop.id == request.crop_id).first()
        if crop_obj:
            crop_context = {
                "crop_name": crop_obj.crop_name,
                "variety": crop_obj.variety,
                "growth_stage": crop_obj.growth_stage,
                "field_name": crop_obj.field_name,
                "health_status": crop_obj.health_status
            }
            if crop_obj.farm:
                farm_context = {
                    "farm_name": crop_obj.farm.farm_name,
                    "farmer_name": crop_obj.farm.farmer_name,
                    "village": crop_obj.farm.village,
                    "district": crop_obj.farm.district
                }
                # Fetch weather
                weather_context = await WeatherService.get_weather(
                    latitude=crop_obj.farm.latitude,
                    longitude=crop_obj.farm.longitude,
                    location_name=f"{crop_obj.farm.village}, {crop_obj.farm.district}"
                )

    if request.observation_id:
        obs_obj = db.query(Observation).filter(Observation.id == request.observation_id).first()
        if obs_obj:
            observation_context = {
                "disease_name": obs_obj.disease_name,
                "scientific_name": obs_obj.scientific_name,
                "severity_level": obs_obj.severity_level,
                "symptoms_observed": obs_obj.symptoms_observed,
                "probable_cause": obs_obj.probable_cause
            }

    if not weather_context:
        weather_context = await WeatherService.get_weather()

    res = await FarmerChatService.process_message(
        message=request.message,
        language=request.language,
        crop_context=crop_context,
        observation_context=observation_context,
        weather_context=weather_context,
        farm_context=farm_context,
        conversation_history=request.conversation_history
    )
    return res

from fastapi import APIRouter
from backend.app.api.endpoints import (
    crop_analysis,
    weather,
    risk,
    chat,
    farms,
    crops,
    tasks,
    expenses,
    reports,
    knowledge,
    evaluation,
    demo
)

api_router = APIRouter()

api_router.include_router(crop_analysis.router, prefix="/crop", tags=["AI Crop Doctor"])
api_router.include_router(weather.router, prefix="/weather", tags=["Weather Intelligence"])
api_router.include_router(risk.router, prefix="/risk", tags=["Crop Risk Intelligence"])
api_router.include_router(chat.router, prefix="/chat", tags=["Farmer Assistant"])
api_router.include_router(farms.router, prefix="/farms", tags=["Farm Management"])
api_router.include_router(crops.router, prefix="/crops", tags=["Crop Management"])
api_router.include_router(tasks.router, prefix="/tasks", tags=["Farming Tasks & Reminders"])
api_router.include_router(expenses.router, prefix="/expenses", tags=["Resource & Cost Planning"])
api_router.include_router(reports.router, prefix="/reports", tags=["Crop Health Reports"])
api_router.include_router(knowledge.router, prefix="/knowledge", tags=["RAG Agricultural Knowledge"])
api_router.include_router(evaluation.router, prefix="/evaluation", tags=["Examiner & Research Evaluation"])
api_router.include_router(demo.router, prefix="/demo", tags=["Demo Dataset Seeding"])

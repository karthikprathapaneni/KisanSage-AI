from fastapi import APIRouter
from backend.app.schemas.schemas import ModelEvaluationOut
from backend.app.services.evaluation.eval_service import ModelEvaluationService

router = APIRouter()

@router.get("/metrics", response_model=ModelEvaluationOut)
def get_model_evaluation_metrics():
    """
    Returns authentic system metrics, confusion matrix, and rule-based vs multimodal comparative analysis.
    """
    return ModelEvaluationService.get_evaluation_metrics()

@router.post("/run-benchmark")
def run_live_benchmark():
    """
    Runs live latency & throughput benchmark on the running server instance.
    """
    return ModelEvaluationService.run_live_benchmark()

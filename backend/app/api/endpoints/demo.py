from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.models.entities import Farm, Crop, Observation, Task, Expense, Report
from backend.app.services.seed_demo import seed_demo_datasets

router = APIRouter()


@router.get("/status")
def get_demo_dataset_status(db: Session = Depends(get_db)):
    return {
        "farms": db.query(Farm).count(),
        "crops": db.query(Crop).count(),
        "observations": db.query(Observation).count(),
        "tasks": db.query(Task).count(),
        "expenses": db.query(Expense).count(),
        "reports": db.query(Report).count(),
    }


@router.post("/seed")
def trigger_demo_seed(reset: bool = False, db: Session = Depends(get_db)):
    """
    Populates or resets the rich academic demo datasets across Farms, Crops,
    Observations, Tasks, Expenses, and PDF Reports.
    """
    return seed_demo_datasets(db, reset=reset)

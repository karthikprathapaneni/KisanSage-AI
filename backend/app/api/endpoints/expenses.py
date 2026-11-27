from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.models.entities import Expense
from backend.app.schemas.schemas import ExpenseCreate, ExpenseOut

router = APIRouter()

@router.get("", response_model=List[ExpenseOut])
def get_all_expenses(crop_id: Optional[int] = None, db: Session = Depends(get_db)):
    query = db.query(Expense)
    if crop_id:
        query = query.filter(Expense.crop_id == crop_id)
    return query.order_by(Expense.expense_date.desc()).all()

@router.post("", response_model=ExpenseOut, status_code=status.HTTP_201_CREATED)
def create_expense(expense_in: ExpenseCreate, db: Session = Depends(get_db)):
    expense = Expense(**expense_in.model_dump())
    db.add(expense)
    db.commit()
    db.refresh(expense)
    return expense

@router.get("/summary")
def get_expense_summary(crop_id: Optional[int] = None, db: Session = Depends(get_db)):
    query = db.query(Expense)
    if crop_id:
        query = query.filter(Expense.crop_id == crop_id)
    expenses = query.all()
    
    total_cost = sum(e.cost for e in expenses)
    by_category = {}
    for e in expenses:
        by_category[e.category] = by_category.get(e.category, 0.0) + e.cost
        
    return {
        "total_cost": total_cost,
        "by_category": by_category,
        "entry_count": len(expenses)
    }

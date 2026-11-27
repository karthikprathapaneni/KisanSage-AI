import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.models.entities import Task
from backend.app.schemas.schemas import TaskCreate, TaskUpdate, TaskOut

router = APIRouter()

@router.get("", response_model=List[TaskOut])
def get_all_tasks(crop_id: Optional[int] = None, db: Session = Depends(get_db)):
    query = db.query(Task)
    if crop_id:
        query = query.filter(Task.crop_id == crop_id)
    return query.order_by(Task.due_date.asc(), Task.priority.desc()).all()

@router.post("", response_model=TaskOut, status_code=status.HTTP_201_CREATED)
def create_task(task_in: TaskCreate, db: Session = Depends(get_db)):
    task = Task(**task_in.model_dump())
    db.add(task)
    db.commit()
    db.refresh(task)
    return task

@router.patch("/{task_id}", response_model=TaskOut)
def update_task(task_id: int, task_update: TaskUpdate, db: Session = Depends(get_db)):
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
        
    update_data = task_update.model_dump(exclude_unset=True)
    if "is_completed" in update_data and update_data["is_completed"]:
        task.completed_at = datetime.datetime.utcnow()
    elif "is_completed" in update_data and not update_data["is_completed"]:
        task.completed_at = None
        
    for k, v in update_data.items():
        setattr(task, k, v)
        
    db.commit()
    db.refresh(task)
    return task

@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(task_id: int, db: Session = Depends(get_db)):
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    db.delete(task)
    db.commit()
    return None

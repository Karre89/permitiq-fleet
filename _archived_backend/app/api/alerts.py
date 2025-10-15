from typing import List
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, get_current_user
from app.models.user import User
from app.models.alert import Alert
from app.schemas.alert import AlertCreate, AlertUpdate, AlertResponse

router = APIRouter(prefix="/api/alerts", tags=["alerts"])


@router.post("", response_model=AlertResponse, status_code=status.HTTP_201_CREATED)
def create_alert(
    alert_data: AlertCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a new alert."""
    if not current_user.company_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User must belong to a company to create alerts"
        )

    alert = Alert(**alert_data.model_dump(), company_id=current_user.company_id)
    db.add(alert)
    db.commit()
    db.refresh(alert)

    return alert


@router.get("", response_model=List[AlertResponse])
def list_alerts(
    skip: int = 0,
    limit: int = 100,
    unread_only: bool = Query(False),
    priority: str = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List all alerts for user's company."""
    if not current_user.company_id:
        return []

    query = db.query(Alert).filter(Alert.company_id == current_user.company_id)

    if unread_only:
        query = query.filter(Alert.is_read == False)

    if priority:
        query = query.filter(Alert.priority == priority)

    alerts = query.order_by(Alert.created_at.desc()).offset(skip).limit(limit).all()

    return alerts


@router.get("/{alert_id}", response_model=AlertResponse)
def get_alert(
    alert_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get a specific alert."""
    alert = db.query(Alert).filter(Alert.id == alert_id).first()

    if not alert:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Alert not found"
        )

    if current_user.company_id != alert.company_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this alert"
        )

    return alert


@router.patch("/{alert_id}", response_model=AlertResponse)
def update_alert(
    alert_id: int,
    alert_data: AlertUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update an alert (typically to mark as read)."""
    alert = db.query(Alert).filter(Alert.id == alert_id).first()

    if not alert:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Alert not found"
        )

    if current_user.company_id != alert.company_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to update this alert"
        )

    update_data = alert_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(alert, field, value)

    db.commit()
    db.refresh(alert)

    return alert


@router.delete("/{alert_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_alert(
    alert_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete an alert."""
    alert = db.query(Alert).filter(Alert.id == alert_id).first()

    if not alert:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Alert not found"
        )

    if current_user.company_id != alert.company_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete this alert"
        )

    db.delete(alert)
    db.commit()

    return None


@router.post("/mark-all-read", status_code=status.HTTP_200_OK)
def mark_all_alerts_read(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Mark all alerts as read for the user's company."""
    if not current_user.company_id:
        return {"marked": 0}

    alerts = db.query(Alert).filter(
        Alert.company_id == current_user.company_id,
        Alert.is_read == False
    ).all()

    for alert in alerts:
        alert.is_read = True

    db.commit()

    return {"marked": len(alerts)}


@router.get("/stats/overview", response_model=dict)
def get_alert_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get alert statistics overview."""
    if not current_user.company_id:
        return {
            "total": 0,
            "unread": 0,
            "critical": 0,
            "high": 0
        }

    alerts = db.query(Alert).filter(Alert.company_id == current_user.company_id).all()

    stats = {
        "total": len(alerts),
        "unread": sum(1 for a in alerts if not a.is_read),
        "critical": sum(1 for a in alerts if a.priority == "critical"),
        "high": sum(1 for a in alerts if a.priority == "high")
    }

    return stats
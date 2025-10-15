from datetime import datetime
from typing import Optional
from pydantic import BaseModel
from enum import Enum


class AlertType(str, Enum):
    FILING_DUE = "filing_due"
    FILING_OVERDUE = "filing_overdue"
    EXPIRATION_WARNING = "expiration_warning"
    CUSTOM = "custom"


class AlertPriority(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


class AlertBase(BaseModel):
    alert_type: AlertType
    filing_id: Optional[int] = None
    truck_id: Optional[int] = None
    priority: AlertPriority = AlertPriority.MEDIUM
    title: str
    message: str
    is_read: bool = False


class AlertCreate(AlertBase):
    pass


class AlertUpdate(BaseModel):
    is_read: Optional[bool] = None
    priority: Optional[AlertPriority] = None


class AlertResponse(AlertBase):
    id: int
    company_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True
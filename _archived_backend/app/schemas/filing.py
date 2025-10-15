from datetime import datetime, date
from typing import Optional
from pydantic import BaseModel
from enum import Enum


class FilingType(str, Enum):
    UCR = "UCR"
    IFTA = "IFTA"
    IRP = "IRP"
    BOC3 = "BOC3"
    MEDICAL = "MEDICAL"
    INSURANCE = "INSURANCE"
    OTHER = "OTHER"


class FilingStatus(str, Enum):
    PENDING = "pending"
    FILED = "filed"
    EXPIRED = "expired"
    EXPIRING_SOON = "expiring_soon"


class FilingBase(BaseModel):
    filing_type: FilingType
    truck_id: Optional[int] = None
    due_date: date
    filed_date: Optional[date] = None
    expiration_date: Optional[date] = None
    status: FilingStatus = FilingStatus.PENDING
    amount: Optional[float] = None
    confirmation_number: Optional[str] = None
    notes: Optional[str] = None


class FilingCreate(FilingBase):
    pass


class FilingUpdate(BaseModel):
    filing_type: Optional[FilingType] = None
    truck_id: Optional[int] = None
    due_date: Optional[date] = None
    filed_date: Optional[date] = None
    expiration_date: Optional[date] = None
    status: Optional[FilingStatus] = None
    amount: Optional[float] = None
    confirmation_number: Optional[str] = None
    notes: Optional[str] = None


class FilingResponse(FilingBase):
    id: int
    company_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True
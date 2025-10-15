from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class TruckBase(BaseModel):
    vin: str
    license_plate: str
    state: str
    year: int
    make: str
    model: str
    status: str = "active"  # active, maintenance, retired


class TruckCreate(TruckBase):
    pass


class TruckUpdate(BaseModel):
    vin: Optional[str] = None
    license_plate: Optional[str] = None
    state: Optional[str] = None
    year: Optional[int] = None
    make: Optional[str] = None
    model: Optional[str] = None
    status: Optional[str] = None


class TruckResponse(TruckBase):
    id: int
    company_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True
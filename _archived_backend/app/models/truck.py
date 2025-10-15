from sqlalchemy import Column, Integer, String, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..core.database import Base


class Truck(Base):
    """Truck model for fleet vehicles."""

    __tablename__ = "trucks"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=False, index=True)
    vin = Column(String(17), unique=True, nullable=False)
    license_plate = Column(String, nullable=False)
    state = Column(String(2), nullable=False)
    year = Column(Integer, nullable=False)
    make = Column(String, nullable=False)
    model = Column(String, nullable=False)
    status = Column(String, nullable=False, default="active")  # active/inactive/maintenance
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    company = relationship("Company", back_populates="trucks")
    filings = relationship("Filing", back_populates="truck", cascade="all, delete-orphan")
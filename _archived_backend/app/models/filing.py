from sqlalchemy import Column, Integer, String, Date, Numeric, Text, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..core.database import Base


class Filing(Base):
    """Filing model for compliance filings."""

    __tablename__ = "filings"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=False, index=True)
    truck_id = Column(Integer, ForeignKey("trucks.id"), nullable=True)
    filing_type = Column(String, nullable=False)  # UCR/IFTA/IRP/BOC3/MEDICAL/INSURANCE
    filing_date = Column(Date, nullable=False, index=True)
    expiration_date = Column(Date, nullable=False, index=True)
    status = Column(String, nullable=False, default="pending", index=True)  # pending/filed/expired
    amount = Column(Numeric(10, 2), nullable=True)
    confirmation_number = Column(String, nullable=True)
    document_url = Column(String, nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    company = relationship("Company", back_populates="filings")
    truck = relationship("Truck", back_populates="filings")
    alerts = relationship("Alert", back_populates="filing", cascade="all, delete-orphan")
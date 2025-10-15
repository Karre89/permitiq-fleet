from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Text, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..core.database import Base


class Alert(Base):
    """Alert model for compliance notifications."""

    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=False, index=True)
    filing_id = Column(Integer, ForeignKey("filings.id"), nullable=True)
    alert_type = Column(String, nullable=False)  # expiration/filing/compliance
    priority = Column(String, nullable=False, default="medium")  # low/medium/high/critical
    message = Column(Text, nullable=False)
    is_read = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    company = relationship("Company", back_populates="alerts")
    filing = relationship("Filing", back_populates="alerts")
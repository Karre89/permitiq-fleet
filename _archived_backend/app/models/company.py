from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..core.database import Base


class Company(Base):
    """Company model for trucking companies."""

    __tablename__ = "companies"

    id = Column(Integer, primary_key=True, index=True)
    usdot_number = Column(String, unique=True, index=True, nullable=False)
    mc_number = Column(String, nullable=True)
    name = Column(String, nullable=False)
    address = Column(String, nullable=True)
    city = Column(String, nullable=False)
    state = Column(String(2), nullable=False)
    zip_code = Column(String(10), nullable=False)
    phone = Column(String, nullable=False)
    email = Column(String, nullable=False)
    subscription_tier = Column(String, nullable=False, default="starter")  # starter/pro/enterprise
    subscription_status = Column(String, nullable=False, default="active")  # active/cancelled/past_due
    stripe_customer_id = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    users = relationship("User", back_populates="company", cascade="all, delete-orphan")
    trucks = relationship("Truck", back_populates="company", cascade="all, delete-orphan")
    filings = relationship("Filing", back_populates="company", cascade="all, delete-orphan")
    alerts = relationship("Alert", back_populates="company", cascade="all, delete-orphan")
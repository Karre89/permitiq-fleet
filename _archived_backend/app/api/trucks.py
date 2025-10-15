from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, get_current_user
from app.models.user import User
from app.models.truck import Truck
from app.schemas.truck import TruckCreate, TruckUpdate, TruckResponse

router = APIRouter(prefix="/api/trucks", tags=["trucks"])


@router.post("", response_model=TruckResponse, status_code=status.HTTP_201_CREATED)
def create_truck(
    truck_data: TruckCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a new truck."""
    if not current_user.company_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User must belong to a company to create trucks"
        )

    # Check for duplicate VIN within company
    existing_truck = db.query(Truck).filter(
        Truck.company_id == current_user.company_id,
        Truck.vin == truck_data.vin
    ).first()

    if existing_truck:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Truck with this VIN already exists in your company"
        )

    truck = Truck(**truck_data.model_dump(), company_id=current_user.company_id)
    db.add(truck)
    db.commit()
    db.refresh(truck)

    return truck


@router.get("", response_model=List[TruckResponse])
def list_trucks(
    skip: int = 0,
    limit: int = 100,
    status_filter: str = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List all trucks for user's company."""
    if not current_user.company_id:
        return []

    query = db.query(Truck).filter(Truck.company_id == current_user.company_id)

    if status_filter:
        query = query.filter(Truck.status == status_filter)

    trucks = query.offset(skip).limit(limit).all()

    return trucks


@router.get("/{truck_id}", response_model=TruckResponse)
def get_truck(
    truck_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get a specific truck."""
    truck = db.query(Truck).filter(Truck.id == truck_id).first()

    if not truck:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Truck not found"
        )

    # Check permissions
    if current_user.company_id != truck.company_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this truck"
        )

    return truck


@router.put("/{truck_id}", response_model=TruckResponse)
def update_truck(
    truck_id: int,
    truck_data: TruckUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update a truck."""
    truck = db.query(Truck).filter(Truck.id == truck_id).first()

    if not truck:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Truck not found"
        )

    # Check permissions
    if current_user.company_id != truck.company_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to update this truck"
        )

    # Update fields
    update_data = truck_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(truck, field, value)

    db.commit()
    db.refresh(truck)

    return truck


@router.delete("/{truck_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_truck(
    truck_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete a truck."""
    truck = db.query(Truck).filter(Truck.id == truck_id).first()

    if not truck:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Truck not found"
        )

    # Check permissions
    if current_user.company_id != truck.company_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete this truck"
        )

    db.delete(truck)
    db.commit()

    return None
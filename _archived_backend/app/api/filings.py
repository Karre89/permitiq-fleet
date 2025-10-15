from typing import List
from datetime import date, timedelta
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, get_current_user
from app.models.user import User
from app.models.filing import Filing
from app.schemas.filing import FilingCreate, FilingUpdate, FilingResponse, FilingStatus

router = APIRouter(prefix="/api/filings", tags=["filings"])


def update_filing_status(filing: Filing) -> Filing:
    """Auto-update filing status based on dates."""
    today = date.today()

    if filing.expiration_date:
        days_until_expiration = (filing.expiration_date - today).days

        if filing.expiration_date < today:
            filing.status = FilingStatus.EXPIRED
        elif days_until_expiration <= 30:
            filing.status = FilingStatus.EXPIRING_SOON
        elif filing.filed_date:
            filing.status = FilingStatus.FILED
    elif filing.due_date < today and not filing.filed_date:
        filing.status = FilingStatus.EXPIRED
    elif filing.filed_date:
        filing.status = FilingStatus.FILED

    return filing


@router.post("", response_model=FilingResponse, status_code=status.HTTP_201_CREATED)
def create_filing(
    filing_data: FilingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a new filing."""
    if not current_user.company_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User must belong to a company to create filings"
        )

    filing = Filing(**filing_data.model_dump(), company_id=current_user.company_id)
    filing = update_filing_status(filing)

    db.add(filing)
    db.commit()
    db.refresh(filing)

    return filing


@router.get("", response_model=List[FilingResponse])
def list_filings(
    skip: int = 0,
    limit: int = 100,
    filing_type: str = Query(None),
    status_filter: str = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List all filings for user's company."""
    if not current_user.company_id:
        return []

    query = db.query(Filing).filter(Filing.company_id == current_user.company_id)

    if filing_type:
        query = query.filter(Filing.filing_type == filing_type)

    if status_filter:
        query = query.filter(Filing.status == status_filter)

    filings = query.offset(skip).limit(limit).all()

    # Update statuses
    for filing in filings:
        update_filing_status(filing)

    db.commit()

    return filings


@router.get("/{filing_id}", response_model=FilingResponse)
def get_filing(
    filing_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get a specific filing."""
    filing = db.query(Filing).filter(Filing.id == filing_id).first()

    if not filing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Filing not found"
        )

    if current_user.company_id != filing.company_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this filing"
        )

    filing = update_filing_status(filing)
    db.commit()

    return filing


@router.put("/{filing_id}", response_model=FilingResponse)
def update_filing(
    filing_id: int,
    filing_data: FilingUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update a filing."""
    filing = db.query(Filing).filter(Filing.id == filing_id).first()

    if not filing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Filing not found"
        )

    if current_user.company_id != filing.company_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to update this filing"
        )

    update_data = filing_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(filing, field, value)

    filing = update_filing_status(filing)
    db.commit()
    db.refresh(filing)

    return filing


@router.delete("/{filing_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_filing(
    filing_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete a filing."""
    filing = db.query(Filing).filter(Filing.id == filing_id).first()

    if not filing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Filing not found"
        )

    if current_user.company_id != filing.company_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete this filing"
        )

    db.delete(filing)
    db.commit()

    return None


@router.get("/stats/overview", response_model=dict)
def get_filing_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get filing statistics overview."""
    if not current_user.company_id:
        return {
            "total": 0,
            "pending": 0,
            "filed": 0,
            "expired": 0,
            "expiring_soon": 0
        }

    filings = db.query(Filing).filter(Filing.company_id == current_user.company_id).all()

    # Update all statuses
    for filing in filings:
        update_filing_status(filing)
    db.commit()

    stats = {
        "total": len(filings),
        "pending": sum(1 for f in filings if f.status == FilingStatus.PENDING),
        "filed": sum(1 for f in filings if f.status == FilingStatus.FILED),
        "expired": sum(1 for f in filings if f.status == FilingStatus.EXPIRED),
        "expiring_soon": sum(1 for f in filings if f.status == FilingStatus.EXPIRING_SOON)
    }

    return stats
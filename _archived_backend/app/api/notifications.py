"""API endpoints for notifications."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.services.notifications import notification_service

router = APIRouter(prefix="/api/notifications", tags=["notifications"])


@router.post("/check-expirations")
def check_expiration_alerts(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Check for expiring filings and send email alerts.

    This endpoint checks all filings expiring in 30, 15, and 7 days
    and sends email notifications to company admins.

    Requires admin role.
    """
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")

    try:
        results = notification_service.check_and_send_expiration_alerts(db)
        return {
            "success": True,
            "message": "Expiration check completed",
            "results": results,
        }
    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"Failed to check expirations: {str(e)}"
        )


@router.post("/test-email")
def send_test_email(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Send a test email notification to the current user.

    This is useful for testing email configuration.
    """
    if not current_user.company_id:
        raise HTTPException(
            status_code=400, detail="User must belong to a company"
        )

    try:
        success = notification_service.send_test_email(
            db, current_user.email, current_user.company_id
        )

        if success:
            return {
                "success": True,
                "message": f"Test email sent to {current_user.email}",
            }
        else:
            return {
                "success": False,
                "message": "Failed to send test email. Check SendGrid configuration.",
            }

    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"Failed to send test email: {str(e)}"
        )

"""Notification service for checking and sending expiration alerts."""
import logging
from datetime import date, timedelta
from typing import List
from sqlalchemy.orm import Session
from app.models.filing import Filing
from app.models.company import Company
from app.models.user import User
from app.models.alert import Alert
from app.services.email import email_service

logger = logging.getLogger(__name__)


class NotificationService:
    """Service for managing filing expiration notifications."""

    def check_and_send_expiration_alerts(self, db: Session) -> dict:
        """
        Check for expiring filings and send email alerts.

        Checks for filings expiring in 30, 15, and 7 days and sends
        email notifications to company admin users.

        Args:
            db: Database session

        Returns:
            Dictionary with results summary
        """
        today = date.today()
        thresholds = [30, 15, 7]
        results = {
            "checked": 0,
            "alerts_created": 0,
            "emails_sent": 0,
            "errors": 0,
        }

        try:
            for days in thresholds:
                expiration_date = today + timedelta(days=days)

                # Find filings expiring on this date
                filings = (
                    db.query(Filing)
                    .filter(
                        Filing.expiration_date == expiration_date,
                        Filing.status.in_(["pending", "filed"]),
                    )
                    .all()
                )

                results["checked"] += len(filings)

                for filing in filings:
                    try:
                        # Check if alert already exists for this filing and threshold
                        existing_alert = (
                            db.query(Alert)
                            .filter(
                                Alert.filing_id == filing.id,
                                Alert.alert_type == "expiration",
                                Alert.message.contains(f"{days} days"),
                            )
                            .first()
                        )

                        if existing_alert:
                            logger.info(
                                f"Alert already exists for filing {filing.id} ({days} days)"
                            )
                            continue

                        # Get company and admin users
                        company = (
                            db.query(Company)
                            .filter(Company.id == filing.company_id)
                            .first()
                        )

                        if not company:
                            logger.warning(
                                f"Company not found for filing {filing.id}"
                            )
                            continue

                        admin_users = (
                            db.query(User)
                            .filter(
                                User.company_id == company.id,
                                User.role == "admin",
                                User.is_active == True,
                            )
                            .all()
                        )

                        if not admin_users:
                            logger.warning(
                                f"No admin users found for company {company.id}"
                            )
                            continue

                        # Create alert in database
                        priority = "critical" if days <= 7 else "high" if days <= 15 else "medium"
                        alert_message = (
                            f"{filing.filing_type} filing expires in {days} days "
                            f"(on {filing.expiration_date.strftime('%Y-%m-%d')})"
                        )

                        alert = Alert(
                            company_id=company.id,
                            filing_id=filing.id,
                            alert_type="expiration",
                            priority=priority,
                            message=alert_message,
                            is_read=False,
                        )
                        db.add(alert)
                        db.commit()
                        results["alerts_created"] += 1

                        # Send email to admin users
                        for user in admin_users:
                            try:
                                success = email_service.send_expiration_alert(
                                    to_email=user.email,
                                    filing_type=filing.filing_type,
                                    expiration_date=filing.expiration_date.strftime(
                                        "%B %d, %Y"
                                    ),
                                    days_until_expiration=days,
                                    company_name=company.name,
                                )

                                if success:
                                    results["emails_sent"] += 1
                                    logger.info(
                                        f"Expiration alert sent to {user.email} for filing {filing.id}"
                                    )
                                else:
                                    results["errors"] += 1
                                    logger.error(
                                        f"Failed to send email to {user.email}"
                                    )

                            except Exception as e:
                                results["errors"] += 1
                                logger.error(
                                    f"Error sending email to {user.email}: {e}"
                                )

                    except Exception as e:
                        results["errors"] += 1
                        logger.error(
                            f"Error processing filing {filing.id}: {e}"
                        )

        except Exception as e:
            logger.error(f"Error in check_and_send_expiration_alerts: {e}")
            results["errors"] += 1

        logger.info(f"Expiration check completed: {results}")
        return results

    def send_test_email(
        self, db: Session, user_email: str, company_id: int
    ) -> bool:
        """
        Send a test expiration email.

        Args:
            db: Database session
            user_email: Email address to send test to
            company_id: Company ID

        Returns:
            True if email sent successfully
        """
        try:
            company = db.query(Company).filter(Company.id == company_id).first()
            if not company:
                logger.error(f"Company {company_id} not found")
                return False

            # Send test email with sample data
            success = email_service.send_expiration_alert(
                to_email=user_email,
                filing_type="UCR",
                expiration_date=(date.today() + timedelta(days=30)).strftime(
                    "%B %d, %Y"
                ),
                days_until_expiration=30,
                company_name=company.name,
            )

            return success

        except Exception as e:
            logger.error(f"Error sending test email: {e}")
            return False


# Global notification service instance
notification_service = NotificationService()

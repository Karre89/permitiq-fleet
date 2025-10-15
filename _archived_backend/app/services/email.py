"""Email service using SendGrid."""
import logging
from typing import List, Optional
from sendgrid import SendGridAPIClient
from sendgrid.helpers.mail import Mail, Email, To, Content
from app.core.config import settings

logger = logging.getLogger(__name__)


class EmailService:
    """Service for sending emails via SendGrid."""

    def __init__(self):
        self.api_key = settings.SENDGRID_API_KEY
        self.from_email = settings.SENDGRID_FROM_EMAIL
        self.from_name = settings.SENDGRID_FROM_NAME
        self.client = None
        if self.api_key:
            try:
                self.client = SendGridAPIClient(self.api_key)
            except Exception as e:
                logger.error(f"Failed to initialize SendGrid client: {e}")

    def send_email(
        self,
        to_email: str,
        subject: str,
        html_content: str,
        text_content: Optional[str] = None,
    ) -> bool:
        """
        Send an email via SendGrid.

        Args:
            to_email: Recipient email address
            subject: Email subject
            html_content: HTML email content
            text_content: Plain text email content (optional)

        Returns:
            True if email sent successfully, False otherwise
        """
        if not self.client:
            logger.warning("SendGrid client not initialized. Email not sent.")
            logger.info(f"Would send email to {to_email}: {subject}")
            return False

        try:
            message = Mail(
                from_email=Email(self.from_email, self.from_name),
                to_emails=To(to_email),
                subject=subject,
                html_content=Content("text/html", html_content),
            )

            if text_content:
                message.plain_text_content = Content("text/plain", text_content)

            response = self.client.send(message)

            if response.status_code >= 200 and response.status_code < 300:
                logger.info(f"Email sent successfully to {to_email}")
                return True
            else:
                logger.error(f"Failed to send email. Status: {response.status_code}")
                return False

        except Exception as e:
            logger.error(f"Error sending email to {to_email}: {e}")
            return False

    def send_expiration_alert(
        self,
        to_email: str,
        filing_type: str,
        expiration_date: str,
        days_until_expiration: int,
        company_name: str,
    ) -> bool:
        """
        Send filing expiration alert email.

        Args:
            to_email: Recipient email address
            filing_type: Type of filing (UCR, IFTA, etc.)
            expiration_date: Filing expiration date
            days_until_expiration: Days remaining until expiration
            company_name: Company name

        Returns:
            True if email sent successfully, False otherwise
        """
        subject = f"⚠️ {filing_type} Filing Expires in {days_until_expiration} Days"

        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>{subject}</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px; margin-bottom: 20px;">
                <h1 style="color: #dc3545; margin: 0;">Filing Expiration Alert</h1>
            </div>

            <div style="background-color: #fff; padding: 20px; border: 1px solid #dee2e6; border-radius: 5px;">
                <p style="font-size: 16px; margin-bottom: 15px;">
                    Hello,
                </p>

                <p style="font-size: 16px; margin-bottom: 15px;">
                    This is a reminder that your <strong>{filing_type}</strong> filing for <strong>{company_name}</strong> is expiring soon.
                </p>

                <div style="background-color: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0;">
                    <p style="margin: 0; font-size: 14px;">
                        <strong>Expiration Date:</strong> {expiration_date}<br>
                        <strong>Days Remaining:</strong> {days_until_expiration} days
                    </p>
                </div>

                <p style="font-size: 16px; margin-bottom: 15px;">
                    Please take action to renew this filing before it expires to maintain compliance.
                </p>

                <div style="margin: 30px 0; text-align: center;">
                    <a href="http://localhost:3003/dashboard/filings"
                       style="display: inline-block; padding: 12px 30px; background-color: #007bff; color: #fff; text-decoration: none; border-radius: 5px; font-weight: bold;">
                        View Filings Dashboard
                    </a>
                </div>

                <p style="font-size: 14px; color: #6c757d; margin-top: 30px; padding-top: 20px; border-top: 1px solid #dee2e6;">
                    Best regards,<br>
                    <strong>PermitIQ Fleet Team</strong>
                </p>
            </div>

            <div style="text-align: center; margin-top: 20px; padding: 20px; font-size: 12px; color: #6c757d;">
                <p>
                    This is an automated notification from PermitIQ Fleet.<br>
                    To manage your notification preferences, visit your dashboard.
                </p>
            </div>
        </body>
        </html>
        """

        text_content = f"""
        Filing Expiration Alert

        Hello,

        This is a reminder that your {filing_type} filing for {company_name} is expiring soon.

        Expiration Date: {expiration_date}
        Days Remaining: {days_until_expiration} days

        Please take action to renew this filing before it expires to maintain compliance.

        Visit your dashboard: http://localhost:3003/dashboard/filings

        Best regards,
        PermitIQ Fleet Team
        """

        return self.send_email(to_email, subject, html_content, text_content)

    def send_filing_renewal_reminder(
        self,
        to_email: str,
        filing_type: str,
        expiration_date: str,
        company_name: str,
    ) -> bool:
        """
        Send filing renewal reminder (7 days before expiration).

        Args:
            to_email: Recipient email address
            filing_type: Type of filing
            expiration_date: Filing expiration date
            company_name: Company name

        Returns:
            True if email sent successfully, False otherwise
        """
        subject = f"🔔 Reminder: {filing_type} Filing Renewal Due Soon"

        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>{subject}</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px; margin-bottom: 20px;">
                <h1 style="color: #0066cc; margin: 0;">Filing Renewal Reminder</h1>
            </div>

            <div style="background-color: #fff; padding: 20px; border: 1px solid #dee2e6; border-radius: 5px;">
                <p style="font-size: 16px; margin-bottom: 15px;">
                    Hello,
                </p>

                <p style="font-size: 16px; margin-bottom: 15px;">
                    Your <strong>{filing_type}</strong> filing for <strong>{company_name}</strong> expires on <strong>{expiration_date}</strong>.
                </p>

                <p style="font-size: 16px; margin-bottom: 15px;">
                    We recommend renewing your filing as soon as possible to avoid any compliance issues.
                </p>

                <div style="margin: 30px 0; text-align: center;">
                    <a href="http://localhost:3003/dashboard/filings"
                       style="display: inline-block; padding: 12px 30px; background-color: #28a745; color: #fff; text-decoration: none; border-radius: 5px; font-weight: bold;">
                        Renew Filing
                    </a>
                </div>

                <p style="font-size: 14px; color: #6c757d; margin-top: 30px; padding-top: 20px; border-top: 1px solid #dee2e6;">
                    Best regards,<br>
                    <strong>PermitIQ Fleet Team</strong>
                </p>
            </div>
        </body>
        </html>
        """

        text_content = f"""
        Filing Renewal Reminder

        Hello,

        Your {filing_type} filing for {company_name} expires on {expiration_date}.

        We recommend renewing your filing as soon as possible to avoid any compliance issues.

        Visit your dashboard: http://localhost:3003/dashboard/filings

        Best regards,
        PermitIQ Fleet Team
        """

        return self.send_email(to_email, subject, html_content, text_content)


# Global email service instance
email_service = EmailService()

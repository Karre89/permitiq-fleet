# Email & SMS Notifications Setup Guide

This guide explains how to set up automated email and SMS notifications for expiring documents and filings in PermitIQ Fleet.

## Overview

The notification system consists of:
1. **Email Alerts** - Sent via SendGrid for all expiring items (30-day, 14-day, 7-day warnings)
2. **SMS Alerts** - Sent via Twilio for urgent items (7 days or less)
3. **Supabase Edge Functions** - Serverless functions that check for expiring items and send notifications
4. **Cron Jobs** - Scheduled tasks that trigger the Edge Functions daily

## Architecture

```
Daily Cron Job (6am)
    ↓
Supabase Edge Function
    ↓
Query Database (filings + documents)
    ↓
Group by User
    ↓
Send Emails (SendGrid) + SMS (Twilio)
    ↓
Create Alert Records in Database
```

## Prerequisites

1. **Supabase Account** - You already have this (project: mlryqvcxikfkxoucixjv)
2. **SendGrid Account** - Free tier: 100 emails/day
3. **Twilio Account** - Pay-as-you-go: $0.0079/SMS (US)
4. **Supabase CLI** - For deploying Edge Functions

---

## Part 1: SendGrid Setup (Email)

### Step 1: Create SendGrid Account

1. Sign up at: https://signup.sendgrid.com/
2. Verify your email address
3. Complete sender authentication

### Step 2: Create API Key

1. Go to: Settings > API Keys
2. Click "Create API Key"
3. Name: `permitiq-fleet-production`
4. Permissions: **Full Access** (or at minimum: Mail Send)
5. Copy the API key (starts with `SG.`)

### Step 3: Verify Sender Email

1. Go to: Settings > Sender Authentication > Single Sender Verification
2. Add sender:
   - **From Name:** PermitIQ Fleet Alerts
   - **From Email:** alerts@permitiq.com (or your verified domain email)
   - **Reply To:** support@permitiq.com
3. Verify the email address via the confirmation link

### Step 4: (Optional) Set Up Domain Authentication

For better deliverability:
1. Go to: Settings > Sender Authentication > Authenticate Your Domain
2. Add your domain (e.g., `permitiq.com`)
3. Add DNS records provided by SendGrid to your domain registrar
4. Wait for verification (may take 24-48 hours)

### Step 5: Add to Supabase Environment

1. Go to: https://supabase.com/dashboard/project/mlryqvcxikfkxoucixjv/settings/functions
2. Add these secrets:
   - `SENDGRID_API_KEY` = your SendGrid API key
   - `SENDGRID_FROM_EMAIL` = alerts@permitiq.com (or your verified email)

---

## Part 2: Twilio Setup (SMS)

### Step 1: Create Twilio Account

1. Sign up at: https://www.twilio.com/try-twilio
2. Verify your phone number
3. Complete the onboarding wizard

### Step 2: Get a Phone Number

1. Go to: Phone Numbers > Manage > Buy a number
2. Search for a number in your desired area code
3. Capabilities needed: ✅ SMS
4. Purchase number (~$1/month)

### Step 3: Get API Credentials

1. Go to: Console > Account Info
2. Copy:
   - **Account SID** (starts with `AC`)
   - **Auth Token** (click "View" to reveal)

### Step 4: Add to Supabase Environment

1. Go to: https://supabase.com/dashboard/project/mlryqvcxikfkxoucixjv/settings/functions
2. Add these secrets:
   - `TWILIO_ACCOUNT_SID` = your Account SID
   - `TWILIO_AUTH_TOKEN` = your Auth Token
   - `TWILIO_PHONE_NUMBER` = your Twilio phone (e.g., +15551234567)

---

## Part 3: Deploy Edge Functions

### Step 1: Install Supabase CLI

**Windows (PowerShell):**
```powershell
scoop install supabase
```

**Or via npm:**
```bash
npm install -g supabase
```

### Step 2: Login to Supabase

```bash
supabase login
```

This will open a browser for authentication.

### Step 3: Link to Your Project

```bash
cd C:\Users\kayse\projects\permitiq-fleet
supabase link --project-ref mlryqvcxikfkxoucixjv
```

### Step 4: Deploy Email Function

```bash
supabase functions deploy send-expiration-alerts
```

### Step 5: Deploy SMS Function

```bash
supabase functions deploy send-sms-alerts
```

### Step 6: Verify Deployment

1. Go to: https://supabase.com/dashboard/project/mlryqvcxikfkxoucixjv/functions
2. You should see both functions listed

---

## Part 4: Set Up Cron Jobs

Supabase doesn't have built-in cron scheduling yet, so you have two options:

### Option A: GitHub Actions (Recommended - Free)

Create `.github/workflows/daily-alerts.yml`:

```yaml
name: Daily Expiration Alerts

on:
  schedule:
    # Run at 6:00 AM UTC every day (adjust timezone as needed)
    - cron: '0 6 * * *'
  workflow_dispatch: # Allow manual trigger

jobs:
  send-alerts:
    runs-on: ubuntu-latest
    steps:
      - name: Trigger Email Alerts
        run: |
          curl -X POST \
            'https://mlryqvcxikfkxoucixjv.supabase.co/functions/v1/send-expiration-alerts' \
            -H 'Authorization: Bearer ${{ secrets.SUPABASE_SERVICE_ROLE_KEY }}' \
            -H 'Content-Type: application/json'

      - name: Trigger SMS Alerts
        run: |
          curl -X POST \
            'https://mlryqvcxikfkxoucixjv.supabase.co/functions/v1/send-sms-alerts' \
            -H 'Authorization: Bearer ${{ secrets.SUPABASE_SERVICE_ROLE_KEY }}' \
            -H 'Content-Type: application/json'
```

**Setup:**
1. Create the file in your repo
2. Add `SUPABASE_SERVICE_ROLE_KEY` to GitHub Secrets:
   - Go to: Repository > Settings > Secrets and variables > Actions
   - Add secret: `SUPABASE_SERVICE_ROLE_KEY` with your service role key
3. Commit and push to GitHub

### Option B: External Cron Service (EasyCron, Cron-Job.org)

1. Sign up at https://www.easycron.com/ (free tier: 100 jobs/month)
2. Create cron job for email alerts:
   - **URL:** `https://mlryqvcxikfkxoucixjv.supabase.co/functions/v1/send-expiration-alerts`
   - **Schedule:** Every day at 6:00 AM
   - **HTTP Method:** POST
   - **Headers:**
     - `Authorization: Bearer YOUR_SERVICE_ROLE_KEY`
     - `Content-Type: application/json`
3. Create cron job for SMS alerts (same URL pattern)

### Option C: Vercel Cron Jobs (If deploying frontend to Vercel)

Add to `vercel.json`:

```json
{
  "crons": [
    {
      "path": "/api/cron/send-alerts",
      "schedule": "0 6 * * *"
    }
  ]
}
```

Create `app/api/cron/send-alerts/route.ts`:

```typescript
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  // Verify cron secret
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Trigger email alerts
  await fetch(
    `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/send-expiration-alerts`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
        "Content-Type": "application/json",
      },
    }
  );

  // Trigger SMS alerts
  await fetch(
    `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/send-sms-alerts`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
        "Content-Type": "application/json",
      },
    }
  );

  return NextResponse.json({ success: true });
}
```

---

## Part 5: Testing

### Test Email Alerts Manually

```bash
curl -X POST \
  'https://mlryqvcxikfkxoucixjv.supabase.co/functions/v1/send-expiration-alerts' \
  -H 'Authorization: Bearer YOUR_SERVICE_ROLE_KEY' \
  -H 'Content-Type: application/json'
```

### Test SMS Alerts Manually

```bash
curl -X POST \
  'https://mlryqvcxikfkxoucixjv.supabase.co/functions/v1/send-sms-alerts' \
  -H 'Authorization: Bearer YOUR_SERVICE_ROLE_KEY' \
  -H 'Content-Type: application/json'
```

### Create Test Data

Add a test filing expiring in 5 days:

```sql
-- Run in Supabase SQL Editor
INSERT INTO filings (company_id, filing_type, filing_date, expiration_date, status)
VALUES (
  (SELECT company_id FROM profiles WHERE email = 'your-email@example.com' LIMIT 1),
  'IFTA',
  CURRENT_DATE,
  CURRENT_DATE + INTERVAL '5 days',
  'pending'
);
```

Then manually trigger the functions to verify emails/SMS are sent.

---

## Email Template Preview

The email includes:
- 🚨 **Urgent section** (≤7 days) - Red alert box
- ⚠️ **Warning section** (8-14 days) - Yellow warning box
- 📅 **Upcoming section** (15-30 days) - Blue info box
- Button to view dashboard
- Professional gradient header (purple/pink)
- Mobile-responsive design

## SMS Template Preview

```
PermitIQ Alert: Your IFTA expires in 5 days! (01/30/2025) Login to take action.
```

Or for multiple items:
```
PermitIQ Alert: You have 3 compliance items expiring soon. Most urgent: IFTA (5d). Login to view all.
```

---

## Notification Schedule

| Days Until Expiration | Email | SMS | Priority |
|------------------------|-------|-----|----------|
| 30 days | ✅ Yes | ❌ No | Low (blue) |
| 14 days | ✅ Yes | ❌ No | Medium (yellow) |
| 7 days | ✅ Yes | ✅ Yes | High (red) |
| 3 days | ✅ Yes | ✅ Yes | Critical (red) |
| 1 day | ✅ Yes | ✅ Yes | Critical (red) |
| Expired | ✅ Yes | ✅ Yes | Critical (red) |

**Email:** Sent once per day (6am) with all items grouped together
**SMS:** Sent once per day (6am) only for items ≤7 days until expiration

---

## Cost Estimates

### SendGrid (Email)
- **Free Tier:** 100 emails/day = 3,000 emails/month
- **Essentials Plan:** $19.95/month = 50,000 emails/month
- **Pro Plan:** $89.95/month = 100,000 emails/month

**For 100 companies with 2 users each:**
- 200 users × 1 email/day = 200 emails/day
- 6,000 emails/month = **FREE** (within free tier)

### Twilio (SMS)
- **Pay-as-you-go:** $0.0079/SMS (US)
- **No monthly fee**

**For 100 companies with 2 users each (assuming 20% get urgent alerts):**
- 40 users × 1 SMS/day × 5 days/month = 200 SMS/month
- 200 × $0.0079 = **$1.58/month**

### Total Monthly Cost
- **Emails:** $0 (free tier)
- **SMS:** ~$1.58
- **Total:** **~$1.58/month** for 100 companies

---

## User Settings (Future Enhancement)

Add to user profile settings page:

```typescript
interface NotificationSettings {
  email_enabled: boolean;
  sms_enabled: boolean;
  notification_days: number[]; // [30, 14, 7, 3, 1]
  quiet_hours_start?: string; // "22:00"
  quiet_hours_end?: string; // "08:00"
}
```

This allows users to:
- Enable/disable email notifications
- Enable/disable SMS notifications
- Choose which days to be notified (30, 14, 7, 3, 1 day warnings)
- Set quiet hours (no SMS during sleep hours)

---

## Monitoring & Logs

### View Edge Function Logs

1. Go to: https://supabase.com/dashboard/project/mlryqvcxikfkxoucixjv/functions
2. Click on function name
3. Click "Logs" tab
4. View real-time logs and errors

### Check Email Delivery (SendGrid)

1. Go to: https://app.sendgrid.com/
2. Click "Activity"
3. Filter by date/email to see delivery status

### Check SMS Delivery (Twilio)

1. Go to: https://console.twilio.com/
2. Click "Monitor" > "Logs" > "Messaging"
3. View delivery status for each SMS

---

## Troubleshooting

### Email not sending

1. **Check SendGrid API Key:**
   - Verify key is correct in Supabase secrets
   - Check key has "Mail Send" permission

2. **Check Sender Email:**
   - Verify email is verified in SendGrid
   - Check `SENDGRID_FROM_EMAIL` environment variable

3. **Check Edge Function Logs:**
   - Look for errors in Supabase dashboard
   - Common error: "Sender email not verified"

### SMS not sending

1. **Check Twilio Credentials:**
   - Verify Account SID and Auth Token are correct
   - Check phone number format (must include country code: +1)

2. **Check Phone Number:**
   - User must have phone number in profile
   - Phone must be valid format

3. **Trial Account Limitations:**
   - Twilio trial accounts can only send to verified numbers
   - Upgrade to pay-as-you-go to send to any number

### Cron Job not running

1. **GitHub Actions:**
   - Check workflow runs in Actions tab
   - Verify `SUPABASE_SERVICE_ROLE_KEY` secret is set

2. **External Cron:**
   - Check execution history in cron service dashboard
   - Verify URL is correct

---

## Production Checklist

- [ ] SendGrid account created and sender email verified
- [ ] SendGrid API key added to Supabase secrets
- [ ] Twilio account created and phone number purchased
- [ ] Twilio credentials added to Supabase secrets
- [ ] Supabase CLI installed
- [ ] Edge Functions deployed successfully
- [ ] Cron job set up (GitHub Actions or external service)
- [ ] Test email sent and received
- [ ] Test SMS sent and received
- [ ] Logs monitored for errors
- [ ] Cost monitoring enabled (SendGrid + Twilio dashboards)

---

## Next Steps

After notifications are set up:

1. **Add user notification preferences** to settings page
2. **Create notification history** table to track sent notifications
3. **Add notification metrics** to dashboard (emails sent, SMS sent, open rate)
4. **Implement digest emails** (weekly summary instead of daily)
5. **Add WhatsApp notifications** via Twilio (international users)
6. **Create notification templates** for different alert types

---

**Need Help?**
- SendGrid Docs: https://docs.sendgrid.com/
- Twilio Docs: https://www.twilio.com/docs/sms
- Supabase Edge Functions: https://supabase.com/docs/guides/functions
- PermitIQ Support: support@permitiq.com

-- Add Stripe payment tracking to filing_requests
ALTER TABLE filing_requests
ADD COLUMN IF NOT EXISTS stripe_payment_intent_id VARCHAR(255);

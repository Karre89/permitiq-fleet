-- Create test company and link to test user
-- Run this in Supabase SQL Editor

-- First, create a company
INSERT INTO companies (
  usdot_number,
  mc_number,
  name,
  address,
  city,
  state,
  zip_code,
  phone,
  email
) VALUES (
  '123456',
  'MC123456',
  'Test Transport Company',
  '123 Main Street',
  'Seattle',
  'WA',
  '98101',
  '2069903664',
  'test@permitiq.com'
)
RETURNING id;

-- Note: Copy the company ID from the result above, then run this:
-- UPDATE profiles
-- SET company_id = 'PASTE_COMPANY_ID_HERE'
-- WHERE email = 'test@permitiq.com';

-- OR run this all-in-one version:
WITH new_company AS (
  INSERT INTO companies (
    usdot_number,
    mc_number,
    name,
    address,
    city,
    state,
    zip_code,
    phone,
    email
  ) VALUES (
    '123456',
    'MC123456',
    'Test Transport Company',
    '123 Main Street',
    'Seattle',
    'WA',
    '98101',
    '2069903664',
    'test@permitiq.com'
  )
  ON CONFLICT (usdot_number) DO UPDATE SET name = EXCLUDED.name
  RETURNING id
)
UPDATE profiles
SET company_id = (SELECT id FROM new_company)
WHERE email = 'test@permitiq.com';

-- Create a test truck
INSERT INTO trucks (
  company_id,
  vin,
  license_plate,
  state,
  year,
  make,
  model,
  status
) VALUES (
  (SELECT company_id FROM profiles WHERE email = 'test@permitiq.com'),
  '1HGCM82633A123456',
  'TEST123',
  'WA',
  2020,
  'Freightliner',
  'Cascadia',
  'active'
);

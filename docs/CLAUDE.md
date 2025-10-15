# Claude AI Assistant — Developer Context

**Purpose:** This document provides context for Claude Code (or any AI assistant) working on PermitIQ Fleet. Use this to speed up development, generate boilerplate, and validate logic.

**Last Updated:** October 6, 2025

---

## Project Overview for AI

**PermitIQ Fleet** is a trucking compliance automation platform built with:
- **Backend:** FastAPI (Python 3.11+) + SQLAlchemy + PostgreSQL
- **Frontend:** Next.js 14 (App Router) + TypeScript + TailwindCSS
- **Database:** Supabase (PostgreSQL with Row-Level Security)
- **Auth:** Supabase Auth
- **Storage:** Supabase Storage (for PDFs, images)

**Core Business Logic:**
- Automate IFTA/IRP permit filings for trucking companies
- Track deadlines (30-day countdown with alerts)
- Manage driver qualification files (DQF)
- Store compliance documents (insurance, medical cards)
- "Done-for-you" filing service for Pro tier users

---

## File Organization

### Backend (FastAPI)
```
backend/app/
├── main.py              # FastAPI app initialization
├── core/
│   ├── config.py        # Settings (env vars, secrets)
│   ├── database.py      # SQLAlchemy engine, session
│   ├── security.py      # Auth utilities (JWT → Supabase)
│   └── dependencies.py  # Dependency injection (get_db, get_current_user)
├── models/              # SQLAlchemy ORM models
│   ├── company.py       # Company model
│   ├── user.py          # User model
│   ├── truck.py         # Truck model
│   ├── filing.py        # Filing model (IFTA, IRP, etc.)
│   └── alert.py         # Alert model
├── schemas/             # Pydantic validation schemas
│   ├── auth.py          # Login, Register, Token
│   ├── company.py       # CompanyCreate, CompanyUpdate, CompanyResponse
│   ├── truck.py         # TruckCreate, TruckUpdate, TruckResponse
│   ├── filing.py        # FilingCreate, FilingUpdate, FilingResponse
│   └── alert.py         # AlertCreate, AlertResponse
├── api/                 # API route handlers
│   ├── auth.py          # /auth/register, /auth/login, /auth/logout
│   ├── companies.py     # /companies (CRUD)
│   ├── trucks.py        # /trucks (CRUD)
│   ├── filings.py       # /filings (CRUD + CSV import)
│   ├── alerts.py        # /alerts (CRUD)
│   └── notifications.py # /notifications (send email/SMS)
└── services/            # Business logic
    ├── email.py         # SendGrid integration
    └── notifications.py # Alert generation logic
```

### Frontend (Next.js)
```
frontend/
├── app/
│   ├── page.tsx                    # Landing page
│   ├── layout.tsx                  # Root layout (providers)
│   ├── (auth)/
│   │   ├── login/page.tsx          # Login form
│   │   └── register/page.tsx       # Registration form
│   ├── dashboard/
│   │   ├── layout.tsx              # Dashboard shell (sidebar, nav)
│   │   ├── page.tsx                # Main dashboard (KPIs, timeline)
│   │   ├── company/page.tsx        # Company profile
│   │   ├── trucks/
│   │   │   ├── page.tsx            # Truck list
│   │   │   ├── new/page.tsx        # Add truck form
│   │   │   └── [id]/edit/page.tsx  # Edit truck form
│   │   ├── filings/
│   │   │   ├── page.tsx            # Filing list
│   │   │   ├── new/page.tsx        # Add filing form
│   │   │   └── [id]/page.tsx       # Filing detail
│   │   ├── alerts/page.tsx         # Alert inbox
│   │   └── settings/page.tsx       # User settings
│   └── pricing/page.tsx            # Pricing tiers
├── components/
│   ├── ui/                         # shadcn/ui primitives
│   ├── auth/                       # Auth components (ProtectedRoute)
│   ├── dashboard/                  # Dashboard widgets
│   ├── compliance-chart.tsx        # Doughnut chart for compliance %
│   ├── onboarding-tour.tsx         # First-time user tour
│   └── success-confetti.tsx        # Celebration animation
├── lib/
│   ├── supabase.ts                 # Supabase client
│   ├── api.ts                      # FastAPI client (fetch wrapper)
│   ├── auth-context.tsx            # Auth provider
│   ├── utils.ts                    # Utility functions (cn, formatDate)
│   └── validators.ts               # Zod schemas for forms
└── types/
    └── index.ts                    # TypeScript interfaces
```

---

## Common Patterns

### Backend: Creating a CRUD Endpoint

**Example: `/api/trucks`**

```python
# backend/app/api/trucks.py
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.core.dependencies import get_db, get_current_user
from app.models.truck import Truck
from app.models.user import User
from app.schemas.truck import TruckCreate, TruckUpdate, TruckResponse

router = APIRouter(prefix="/trucks", tags=["trucks"])

@router.get("/", response_model=List[TruckResponse])
def get_trucks(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all trucks for current user's company."""
    trucks = db.query(Truck).filter(
        Truck.company_id == current_user.company_id
    ).all()
    return trucks

@router.post("/", response_model=TruckResponse, status_code=201)
def create_truck(
    truck_in: TruckCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create new truck."""
    # Validate VIN is unique
    existing = db.query(Truck).filter(Truck.vin == truck_in.vin).first()
    if existing:
        raise HTTPException(status_code=400, detail="VIN already exists")

    truck = Truck(
        **truck_in.dict(),
        company_id=current_user.company_id
    )
    db.add(truck)
    db.commit()
    db.refresh(truck)
    return truck

@router.put("/{truck_id}", response_model=TruckResponse)
def update_truck(
    truck_id: int,
    truck_in: TruckUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update truck."""
    truck = db.query(Truck).filter(
        Truck.id == truck_id,
        Truck.company_id == current_user.company_id
    ).first()

    if not truck:
        raise HTTPException(status_code=404, detail="Truck not found")

    for field, value in truck_in.dict(exclude_unset=True).items():
        setattr(truck, field, value)

    db.commit()
    db.refresh(truck)
    return truck

@router.delete("/{truck_id}", status_code=204)
def delete_truck(
    truck_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete truck."""
    truck = db.query(Truck).filter(
        Truck.id == truck_id,
        Truck.company_id == current_user.company_id
    ).first()

    if not truck:
        raise HTTPException(status_code=404, detail="Truck not found")

    db.delete(truck)
    db.commit()
```

---

### Frontend: Creating a Form with React Hook Form + Zod

**Example: Add Truck Form**

```typescript
// frontend/app/dashboard/trucks/new/page.tsx
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const truckSchema = z.object({
  vin: z.string().length(17, "VIN must be exactly 17 characters"),
  license_plate: z.string().min(1, "License plate required"),
  state: z.string().length(2, "State must be 2 letters"),
  year: z.number().min(1980).max(2030),
  make: z.string().min(1, "Make required"),
  model: z.string().min(1, "Model required"),
});

type TruckFormValues = z.infer<typeof truckSchema>;

export default function NewTruckPage() {
  const router = useRouter();
  const form = useForm<TruckFormValues>({
    resolver: zodResolver(truckSchema),
    defaultValues: {
      vin: "",
      license_plate: "",
      state: "",
      year: new Date().getFullYear(),
      make: "",
      model: "",
    },
  });

  const onSubmit = async (data: TruckFormValues) => {
    try {
      const { error } = await supabase
        .from("trucks")
        .insert([data]);

      if (error) throw error;

      router.push("/dashboard/trucks");
      // Show success toast
    } catch (error) {
      console.error(error);
      // Show error toast
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8">
      <h1 className="text-3xl font-bold mb-6">Add New Truck</h1>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="vin"
            render={({ field }) => (
              <FormItem>
                <FormLabel>VIN</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="1HGBH41JXMN109186" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="license_plate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>License Plate</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="ABC1234" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Add other fields similarly */}

          <Button type="submit">Add Truck</Button>
        </form>
      </Form>
    </div>
  );
}
```

---

## Suggested AI Prompts

### Backend Development

1. **Generate API Endpoint**
   ```
   Claude, create a FastAPI endpoint at /filings/ifta/import that:
   - Accepts CSV file upload (multipart/form-data)
   - Parses CSV with columns: date, vin, state, miles, fuel
   - Validates all VINs exist in trucks table
   - Aggregates miles/fuel by state
   - Returns validation errors as JSON array
   - Saves to filings table if valid
   ```

2. **Create Database Migration**
   ```
   Claude, generate an Alembic migration to add a "documents" table with:
   - id (UUID primary key)
   - company_id (foreign key to companies)
   - truck_id (nullable foreign key to trucks)
   - driver_id (nullable foreign key to drivers)
   - file_url (text)
   - file_type (varchar: insurance, registration, medical_card)
   - expiration_date (date)
   - created_at (timestamp)
   ```

3. **Background Job for Alerts**
   ```
   Claude, create a Python script /backend/app/tasks/send_alerts.py that:
   - Runs daily at 9 AM
   - Queries filings expiring in 30/14/7/3/1 days
   - Sends email via SendGrid to company email
   - Marks alert as sent in alerts table (avoid duplicates)
   - Uses Celery for scheduling
   ```

---

### Frontend Development

1. **Create React Component**
   ```
   Claude, create a React component ComplianceTimeline that:
   - Fetches filings from /api/filings/timeline
   - Displays cards sorted by expiration_date
   - Color-codes by urgency (green > 30 days, yellow 7-30, red < 7)
   - Shows "File Now" button on each card
   - Uses Framer Motion for fade-in animation
   - Responsive (mobile-first)
   ```

2. **Generate TypeScript Types**
   ```
   Claude, create TypeScript interfaces in /frontend/types/index.ts for:
   - Company (id, usdot_number, name, address, subscription_tier)
   - Truck (id, vin, license_plate, year, make, model, status)
   - Filing (id, filing_type, filing_date, expiration_date, status)
   - Alert (id, message, priority, is_read, created_at)
   Match these to the Supabase schema in supabase_migration.sql
   ```

3. **Create API Client Hook**
   ```
   Claude, create a React Query hook useFilings in /frontend/hooks/useFilings.ts that:
   - Fetches from /api/filings
   - Caches data for 5 minutes
   - Refetches on window focus
   - Returns { data, isLoading, error, refetch }
   - Uses Supabase client
   ```

---

### Data Processing

1. **CSV Parser**
   ```
   Claude, write a Python function parse_eld_csv(file_path) that:
   - Accepts Samsara CSV format (columns: Date, VIN, State, Miles, Fuel)
   - Converts to pandas DataFrame
   - Validates:
     - All dates are valid (YYYY-MM-DD)
     - VINs are 17 chars
     - States are valid 2-letter codes
     - Miles and Fuel are positive numbers
   - Returns dict: { "data": [...], "errors": [...] }
   ```

2. **OCR with Claude API**
   ```
   Claude, create a function extract_expiration_date(image_bytes) that:
   - Sends image to Anthropic Claude Vision API
   - Prompts: "Extract expiration date from this insurance certificate"
   - Parses response (expected format: YYYY-MM-DD)
   - Returns date object or None if not found
   - Handles API errors gracefully
   ```

---

## Testing Helpers

### Sample Test Data

```python
# backend/tests/fixtures.py
import pytest
from app.models.company import Company
from app.models.truck import Truck
from app.models.filing import Filing

@pytest.fixture
def sample_company(db_session):
    company = Company(
        usdot_number="1234567",
        name="Test Trucking LLC",
        city="Los Angeles",
        state="CA",
        zip_code="90001",
        phone="555-0100",
        email="test@trucking.com"
    )
    db_session.add(company)
    db_session.commit()
    return company

@pytest.fixture
def sample_truck(db_session, sample_company):
    truck = Truck(
        company_id=sample_company.id,
        vin="1HGBH41JXMN109186",
        license_plate="CA12345",
        state="CA",
        year=2020,
        make="Freightliner",
        model="Cascadia"
    )
    db_session.add(truck)
    db_session.commit()
    return truck
```

### Test Prompt
```
Claude, write pytest tests for /api/trucks endpoint:
- Test GET /trucks returns empty list for new user
- Test POST /trucks creates truck successfully
- Test POST /trucks rejects duplicate VIN
- Test PUT /trucks/{id} updates truck
- Test DELETE /trucks/{id} removes truck
- Test users can't see other companies' trucks (RLS)
Use fixtures from tests/fixtures.py
```

---

## Database Queries

### Common Supabase Queries (Frontend)

```typescript
// Get upcoming filings
const { data: filings } = await supabase
  .from('filings')
  .select('*')
  .eq('company_id', companyId)
  .gte('expiration_date', new Date().toISOString())
  .order('expiration_date', { ascending: true })
  .limit(5);

// Get trucks with filing counts
const { data: trucks } = await supabase
  .from('trucks')
  .select(`
    *,
    filings:filings(count)
  `)
  .eq('company_id', companyId);

// Get unread alerts
const { data: alerts } = await supabase
  .from('alerts')
  .select('*')
  .eq('company_id', companyId)
  .eq('is_read', false)
  .order('created_at', { ascending: false });
```

---

## Conventions

### Code Style
- **Python:** Black formatter, PEP 8
- **TypeScript:** Prettier, ESLint (Next.js config)
- **Naming:**
  - Database tables: plural snake_case (`companies`, `filing_types`)
  - Models: singular PascalCase (`Company`, `FilingType`)
  - API routes: plural kebab-case (`/api/companies`, `/api/filing-types`)

### Git Commits
- Format: `type(scope): message`
- Types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`
- Examples:
  - `feat(api): add CSV import endpoint for IFTA`
  - `fix(dashboard): correct filing status badge colors`
  - `docs(readme): update setup instructions`

### Environment Variables
- Prefix frontend vars with `NEXT_PUBLIC_`
- Never commit `.env` files (use `.env.example`)
- Store secrets in Vercel/Fly.io environment settings

---

## Common Issues & Solutions

### Issue: "Row-Level Security policy violated"
**Cause:** User trying to access data from another company
**Solution:** Ensure all queries filter by `company_id = current_user.company_id`

### Issue: "CORS error when calling backend API"
**Cause:** CORS_ORIGINS not set correctly
**Solution:** Add `http://localhost:3000` to backend `.env` CORS_ORIGINS

### Issue: "Supabase client returns null user"
**Cause:** User not authenticated
**Solution:** Check session with `supabase.auth.getSession()`, redirect to /login if null

### Issue: "Framer Motion animations not working"
**Cause:** Missing `"use client"` directive
**Solution:** Add `"use client"` at top of component file

---

## Quick Reference Commands

### Backend
```bash
# Start server
uvicorn app.main:app --reload --port 8000

# Create migration
alembic revision --autogenerate -m "Add documents table"

# Run migration
alembic upgrade head

# Run tests
pytest

# Check coverage
pytest --cov=app
```

### Frontend
```bash
# Start dev server
npm run dev

# Build production
npm run build

# Lint
npm run lint

# Type check
npx tsc --noEmit
```

---

## AI Workflow Tips

1. **When generating code, always:**
   - Match existing project structure
   - Use TypeScript (strict mode) for frontend
   - Use type hints in Python backend
   - Include error handling
   - Add comments for complex logic

2. **Before suggesting a library:**
   - Check if similar functionality exists in codebase
   - Prefer built-in Next.js/FastAPI features
   - Verify compatibility with existing stack

3. **When debugging:**
   - Ask for error logs/stack traces
   - Check environment variables first
   - Verify database migrations are up to date

---

**Last Updated:** October 6, 2025
**Maintained by:** Development Team

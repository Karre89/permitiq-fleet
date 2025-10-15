from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .core.config import settings
from .api import auth_router
from .api.companies import router as companies_router
from .api.trucks import router as trucks_router
from .api.filings import router as filings_router
from .api.alerts import router as alerts_router
from .api.notifications import router as notifications_router

# Initialize FastAPI app
app = FastAPI(
    title=settings.APP_NAME,
    debug=settings.DEBUG,
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth_router)
app.include_router(companies_router)
app.include_router(trucks_router)
app.include_router(filings_router)
app.include_router(alerts_router)
app.include_router(notifications_router)


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "app": settings.APP_NAME,
        "environment": settings.APP_ENV
    }


@app.get("/")
async def root():
    """Root endpoint."""
    return {
        "message": "Welcome to PermitIQ Fleet API",
        "docs": "/docs",
        "health": "/health"
    }
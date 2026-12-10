"""
Main FastAPI Application Entry Point.
Initializes the FastAPI application, configures CORS middleware, and registers all API routers.
"""
from app.schemas.common_schema import HealthOut
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.routes import (
    auth_router,
    ticket_router,
    article_router,
    ai_router,
    lookup_router,
    help_router,
    copilot_router,
    notification_router,
    admin_router,
)

# Initialize FastAPI application
app = FastAPI(
    title="AI Support Desk",
    description="AI-Assisted Support Desk & Knowledge Base Platform",
    version="1.0.0",
)

from app.core.errors import ApplicationError
from app.core.error_handlers import application_error_handler

app.add_exception_handler(ApplicationError, application_error_handler)

# Configure CORS - allow the frontend to interact with the backend
# credentials=True is required for HttpOnly cookies to work cross-origin
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.ALLOWED_ORIGIN],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register all route modules
app.include_router(auth_router)      # /api/auth/*
app.include_router(ticket_router)    # /api/tickets/*
app.include_router(article_router)   # /api/articles/*
app.include_router(ai_router)        # /api/tickets/{id}/ai/*
app.include_router(lookup_router)    # /api/lookup/*
app.include_router(help_router)      # /api/help/*
app.include_router(copilot_router)   # /api/ai/*
app.include_router(notification_router)  # /api/notifications/*
app.include_router(admin_router)  # /api/admin/*


@app.get("/api/health", response_model=HealthOut)
def health_check():
    """
    Health check endpoint to verify that the API is up and running.
    """
    return {"status": "ok"}

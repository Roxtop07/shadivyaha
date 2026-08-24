"""FastAPI Application entry point for Shaddi Vivah Platform."""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import engine
from app.models.base import Base
import app.models # register all models
from app.routers import (
    auth,
    admin_events,
    admin_guests,
    admin_travel,
    admin_rooms,
    admin_notifications,
    admin_whatsapp,
    webhook_whatsapp,
    portal,
)

logger = logging.getLogger("shaddi_vivah")

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application startup & shutdown events."""
    logger.info("Initializing Shaddi Vivah API...")
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    logger.info("Database schemas verified.")
    yield
    logger.info("Shaddi Vivah API shutting down...")

app = FastAPI(
    title="Shaddi Vivah API",
    description="Backend API for high-stakes Indian wedding planning, guest logistics, travel ops, and hospitality coordination.",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

# Configure CORS for Frontend Development & Production
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount Routers
app.include_router(auth.router)
app.include_router(admin_events.router)
app.include_router(admin_guests.router)
app.include_router(admin_travel.router)
app.include_router(admin_rooms.router)
app.include_router(admin_notifications.router)
app.include_router(admin_whatsapp.router)
app.include_router(webhook_whatsapp.router)
app.include_router(portal.router)

@app.get("/health", tags=["system"])
async def health_check():
    """Health check endpoint."""
    return {"status": "ok", "app": "Shaddi Vivah API", "environment": settings.app_env}

@app.get("/", tags=["system"])
async def root():
    """Root redirect / information."""
    return {
        "message": "Welcome to Shaddi Vivah Wedding Operations Platform API",
        "docs": "/docs",
        "health": "/health",
    }

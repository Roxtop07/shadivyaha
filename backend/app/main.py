"""FastAPI Application entry point for ShadiVyaha Platform."""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from sqlalchemy import text
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import engine, schema_engine
from app.logging_config import configure_logging
from app.middleware import PrincipalGuardMiddleware, RequestContextMiddleware
from app.middleware.rate_limit import AuthRateLimitMiddleware
from app.services.bootstrap import bootstrap_owner
from app.models.base import Base
import app.models # register all models
from app.routers import (
    auth,
    admin_events,
    admin_guests,
    admin_travel,
    admin_fleet,
    admin_planning,
    admin_team,
    admin_vendors,
    admin_rooms,
    admin_notifications,
    admin_audit,
    admin_whatsapp,
    webhook_whatsapp,
    portal,
)

#: Columns added after first release (no Alembic migrations in this project yet).
_COLUMN_UPGRADES = (
    "ALTER TABLE vehicle ADD COLUMN IF NOT EXISTS has_luggage_carrier BOOLEAN NOT NULL DEFAULT false",
    "ALTER TABLE task ADD COLUMN IF NOT EXISTS department_id UUID REFERENCES wedding_department(id) ON DELETE SET NULL",
)

configure_logging()
logger = logging.getLogger("shaddi_vivah")

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application startup & shutdown events."""
    logger.info("Initializing ShadiVyaha API...")
    if settings.is_production:
        problems = settings.production_problems()
        if problems:
            raise RuntimeError("Refusing to start in production: " + "; ".join(problems))
        for problem in settings.whatsapp_problems():
            logger.warning("WhatsApp not ready: %s", problem)
    # Table creation is DDL: run it on the direct address, not through a pooler.
    ddl_engine = schema_engine()
    async with ddl_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        # create_all never adds columns to existing tables; add the few that
        # arrived after a database was first created. Safe to run every start.
        if conn.dialect.name == "postgresql":
            for ddl in _COLUMN_UPGRADES:
                await conn.execute(text(ddl))
    if ddl_engine is not engine:
        await ddl_engine.dispose()
    logger.info("Database schemas verified.")
    await bootstrap_owner()
    yield
    logger.info("ShadiVyaha API shutting down...")

app = FastAPI(
    title="ShadiVyaha API",
    description="Backend API for high-stakes Indian wedding planning, guest logistics, travel ops, and hospitality coordination.",
    version="1.0.0",
    lifespan=lifespan,
    # The schema documents every endpoint; don't publish it in production.
    docs_url=None if settings.is_production else "/docs",
    redoc_url=None if settings.is_production else "/redoc",
    openapi_url=None if settings.is_production else "/openapi.json",
)

# Middleware runs outermost-last: CORS wraps everything so error responses
# still carry CORS headers, and the guard sees requests after rate limiting.
app.add_middleware(PrincipalGuardMiddleware)
app.add_middleware(AuthRateLimitMiddleware, per_minute=settings.auth_rate_limit_per_minute)
app.add_middleware(RequestContextMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

# Mount Routers
app.include_router(auth.router)
app.include_router(admin_events.router)
app.include_router(admin_guests.router)
app.include_router(admin_travel.router)
app.include_router(admin_fleet.router)
app.include_router(admin_planning.router)
app.include_router(admin_team.router)
app.include_router(admin_vendors.router)
app.include_router(admin_vendors.event_router)
app.include_router(admin_rooms.router)
app.include_router(admin_notifications.router)
app.include_router(admin_audit.router)
app.include_router(admin_whatsapp.router)
app.include_router(webhook_whatsapp.router)
app.include_router(portal.router)

@app.get("/health", tags=["system"])
async def health_check():
    """Health check endpoint."""
    return {"status": "ok", "app": "ShadiVyaha API", "environment": settings.app_env}

@app.get("/", tags=["system"])
async def root():
    """Root redirect / information."""
    return {
        "message": "Welcome to ShadiVyaha Wedding Operations Platform API",
        "docs": "/docs",
        "health": "/health",
    }

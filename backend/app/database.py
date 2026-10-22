"""Async SQLAlchemy 2.0 engine / session wiring."""

from __future__ import annotations

import uuid
from collections.abc import AsyncGenerator

from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.config import settings

_connect_args: dict = {}
if settings.database_is_pooled:
    # PgBouncer in transaction mode hands each transaction any server
    # connection, so asyncpg must not reuse prepared statements across them.
    _connect_args = {
        "statement_cache_size": 0,
        "prepared_statement_cache_size": 0,
        "prepared_statement_name_func": lambda: f"__asyncpg_{uuid.uuid4()}__",
    }

#: Application traffic: the pooled address when one is configured.
engine = create_async_engine(
    settings.database_url,
    echo=settings.db_echo,
    pool_pre_ping=True,
    future=True,
    connect_args=_connect_args,
)


def schema_engine():
    """A short-lived engine on the direct address, for start-up DDL."""
    if settings.schema_database_url == settings.database_url:
        return engine
    return create_async_engine(settings.schema_database_url, echo=settings.db_echo, future=True)

SessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False,
)


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """FastAPI dependency yielding a session with commit/rollback bookkeeping."""
    async with SessionLocal() as session:
        try:
            yield session
        except Exception:
            await session.rollback()
            raise

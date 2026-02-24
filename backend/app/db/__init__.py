"""Database connection pool and utilities."""

import asyncpg
from contextlib import asynccontextmanager
from typing import Optional
import os

_pool: Optional[asyncpg.Pool] = None


async def init_db():
    """Initialize the database connection pool."""
    global _pool
    database_url = os.getenv("DATABASE_URL", "postgresql://demo:demo@localhost:5432/cortex_demo")
    _pool = await asyncpg.create_pool(database_url, min_size=2, max_size=10)


async def close_db():
    """Close the database connection pool."""
    global _pool
    if _pool:
        await _pool.close()
        _pool = None


def get_pool() -> asyncpg.Pool:
    """Get the database connection pool."""
    if _pool is None:
        raise RuntimeError("Database pool not initialized")
    return _pool


@asynccontextmanager
async def get_connection():
    """Get a database connection from the pool."""
    pool = get_pool()
    async with pool.acquire() as conn:
        yield conn

"""
Configuration module that loads settings from environment variables.

CONCEPT: Snow CLI Connection
----------------------------
Instead of managing credentials directly, we leverage the Snow CLI's 
connection configuration stored in ~/.snowflake/connections.toml.

This approach:
1. Avoids credential management in the application
2. Uses the same connection as your CLI workflows  
3. Works seamlessly with SSO/MFA when configured
"""

import os
from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    # The name of the Snow CLI connection to use
    # Run `snow connection list` to see available connections
    snowflake_connection_name: str = "default"
    
    # CORS configuration
    frontend_url: str = "http://localhost:3000"
    
    # API settings
    api_timeout_seconds: int = 60
    
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


@lru_cache()
def get_settings() -> Settings:
    """
    Cached settings loader.
    
    Using @lru_cache ensures we only read environment variables once,
    improving performance for repeated access.
    """
    return Settings()

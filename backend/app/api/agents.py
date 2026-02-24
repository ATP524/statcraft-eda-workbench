"""
API endpoints for listing Cortex Agents.

CONCEPT: Discovering Agents with Snowpark
-----------------------------------------
Rather than hardcoding agent names, we use Snowpark to query
the SHOW AGENTS command and list available agents dynamically.

This allows users to:
1. See all agents they have access to
2. Select an agent from a dropdown
3. Switch between agents without configuration changes
"""

from fastapi import APIRouter, HTTPException
from typing import List, Optional

from app.auth.snowflake import get_session
from app.models.schemas import AgentInfo, AgentListResponse


router = APIRouter(prefix="/api/agents", tags=["agents"])


@router.get("", response_model=AgentListResponse)
async def list_agents(
    database: Optional[str] = None,
    schema: Optional[str] = None,
    connection: Optional[str] = None
) -> AgentListResponse:
    """
    List available Cortex Agents.
    
    CONCEPT: SHOW AGENTS Command
    ----------------------------
    Snowflake provides SHOW AGENTS to list agents the user has access to.
    We can optionally filter by database/schema.
    
    Example:
        SHOW AGENTS;
        SHOW AGENTS IN SCHEMA mydb.myschema;
    
    Args:
        database: Optional database filter
        schema: Optional schema filter (requires database)
        connection: Snow CLI connection name to use
        
    Returns:
        AgentListResponse: List of agents with metadata
    """
    session = None
    try:
        session = get_session(connection)
        
        # Build the SHOW AGENTS query
        if database and schema:
            query = f"SHOW AGENTS IN SCHEMA {database}.{schema}"
        elif database:
            query = f"SHOW AGENTS IN DATABASE {database}"
        else:
            query = "SHOW AGENTS"
        
        # Execute and collect results
        result = session.sql(query).collect()
        
        agents = []
        for row in result:
            agents.append(AgentInfo(
                name=row["name"],
                database=row["database_name"],
                schema=row["schema_name"],
                comment=row["comment"] if "comment" in row.asDict() else None,
                created_on=str(row["created_on"]) if "created_on" in row.asDict() else None
            ))
        
        return AgentListResponse(agents=agents)
        
    except Exception as e:
        import traceback
        print(f"ERROR listing agents: {str(e)}")
        print(traceback.format_exc())
        raise HTTPException(
            status_code=500,
            detail=f"Failed to list agents: {str(e)}"
        )
    finally:
        if session:
            session.close()


@router.get("/{database}/{schema}/{name}")
async def get_agent_details(
    database: str,
    schema: str,
    name: str,
    connection: Optional[str] = None
) -> dict:
    """
    Get detailed information about a specific agent.
    
    CONCEPT: DESCRIBE AGENT
    -----------------------
    Use DESCRIBE AGENT to get the full specification including:
    - Tools configured
    - Instructions
    - Model configuration
    
    Args:
        database: Agent's database
        schema: Agent's schema
        name: Agent name
        connection: Snow CLI connection name to use
        
    Returns:
        dict: Agent specification details
    """
    session = None
    try:
        session = get_session(connection)
        
        # Get agent specification
        query = f"DESCRIBE AGENT {database}.{schema}.{name}"
        result = session.sql(query).collect()
        
        if not result:
            raise HTTPException(status_code=404, detail="Agent not found")
        
        # Parse the result into a structured response
        # DESCRIBE AGENT returns specification details
        return {
            "database": database,
            "schema": schema,
            "name": name,
            "specification": [dict(row) for row in result]
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to describe agent: {str(e)}"
        )
    finally:
        if session:
            session.close()

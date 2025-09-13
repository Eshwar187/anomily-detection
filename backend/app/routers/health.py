"""
Health check endpoint.
"""
from fastapi import APIRouter
from app.models.schemas import HealthResponse

router = APIRouter()

@router.get("/healthz", response_model=HealthResponse)
async def health_check():
    """Check the health of the service."""
    return HealthResponse()
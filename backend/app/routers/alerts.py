"""
Alert and IP blocking endpoints.
"""
from typing import List
from fastapi import APIRouter, HTTPException
from app.models.schemas import Alert, AlertResponse, BlockIPRequest
from app.utils.state import state

router = APIRouter()

@router.get("/alerts", response_model=AlertResponse)
async def get_alerts(limit: int = 100):
    """Get recent alerts with optional limit."""
    if limit < 1:
        raise HTTPException(status_code=400, detail="Limit must be positive")
    alerts = state.get_alerts(limit=limit)
    return AlertResponse(alerts=alerts, total=len(alerts))

@router.post("/block_ip")
async def block_ip(request: BlockIPRequest):
    """Add an IP address to the blocklist."""
    try:
        state.block_ip(request.ip)
        return {"status": "IP blocked successfully", "ip": request.ip}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
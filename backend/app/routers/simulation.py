"""
Simulation control endpoints.
"""
from fastapi import APIRouter, HTTPException
from app.utils.traffic import TrafficGenerator
from app.utils.state import state

router = APIRouter()

# Global traffic generator instance
traffic_gen = TrafficGenerator()

@router.post("/start_attack")
async def start_simulation():
    """Start generating attack traffic."""
    try:
        traffic_gen.set_attack_mode(True)
        return {"status": "Attack simulation started"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/stop_attack")
async def stop_simulation():
    """Stop generating attack traffic."""
    try:
        traffic_gen.set_attack_mode(False)
        return {"status": "Attack simulation stopped"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
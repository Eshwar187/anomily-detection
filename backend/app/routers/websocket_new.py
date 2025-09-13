"""
WebSocket endpoint for streaming network events.
"""
import asyncio
import json
import uuid
from datetime import datetime
from typing import Set
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from app.utils.traffic import TrafficGenerator
from app.utils.ml import MLService
from app.utils.state import state
from app.models.schemas import NetworkEvent, Alert
from app.config import WS_UPDATE_INTERVAL

router = APIRouter()

# Initialize services
traffic_gen = TrafficGenerator()
ml_service = MLService()

# Keep track of active connections
active_connections: Set[WebSocket] = set()

async def send_event(websocket: WebSocket):
    """Generate and send a network event."""
    try:
        # Generate network event
        event_data = traffic_gen.generate_event()
        
        # Convert datetime to string before validation or sending
        event_data["ts"] = event_data["ts"].isoformat()
        
        # Get ML prediction
        features = traffic_gen.get_feature_vector(event_data)
        is_anomaly, score = ml_service.predict(features)
        
        # Update event with ML results
        event_data["model_score"] = float(score)
        event_data["is_anomaly"] = int(is_anomaly)
        
        # Create NetworkEvent instance for validation
        event = NetworkEvent(**event_data)
        
        # If anomaly detected, create alert
        if is_anomaly:
            alert = Alert(
                event=event,
                alert_id=str(uuid.uuid4()),
                timestamp=datetime.now().isoformat(),  # Convert to string immediately
                severity="high" if score < -0.8 else "medium" if score < -0.5 else "low"
            )
            state.add_alert(alert)
        
        # Send event to client
        await websocket.send_json(event_data)
        return True
    except WebSocketDisconnect:
        return False
    except Exception as e:
        print(f"Error sending event: {str(e)}")
        return False

@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    """WebSocket endpoint for streaming network events."""
    await websocket.accept()
    active_connections.add(websocket)
    
    try:
        while websocket in active_connections:
            success = await send_event(websocket)
            if not success:
                break
            await asyncio.sleep(WS_UPDATE_INTERVAL)
    except WebSocketDisconnect:
        print("Client disconnected")
    except Exception as e:
        print(f"WebSocket error: {str(e)}")
    finally:
        active_connections.discard(websocket)
        try:
            await websocket.close()
        except:
            pass
"""
Pydantic models for request/response data validation.
"""
from datetime import datetime
from typing import List
from pydantic import BaseModel, IPvAnyAddress, Field, ConfigDict

class NetworkEvent(BaseModel):
    """Network traffic event model."""
    model_config = ConfigDict(protected_namespaces=())  # Disable protected namespace warning
    
    ts: str = Field(default_factory=lambda: datetime.now().isoformat())
    src_ip: str = Field(..., examples=["192.168.1.5"])
    dst_ip: str = Field(..., examples=["10.0.0.3"])
    pkt_count: int = Field(..., gt=0)
    avg_pkt_size: float = Field(..., gt=0)
    entropy: float = Field(..., ge=0, le=1)
    tcp_flags: int = Field(..., ge=0)
    model_score: float = Field(..., description="Anomaly score from ML model")
    is_anomaly: int = Field(..., ge=0, le=1)

class Alert(BaseModel):
    """Alert model for anomaly detections."""
    model_config = ConfigDict(protected_namespaces=())  # Disable protected namespace warning
    
    event: NetworkEvent
    alert_id: str
    timestamp: str = Field(default_factory=lambda: datetime.now().isoformat())
    severity: str = Field(..., pattern="^(low|medium|high)$")

class AlertResponse(BaseModel):
    """Response model for alerts endpoint."""
    alerts: List[Alert]
    total: int

class BlockIPRequest(BaseModel):
    """Request model for blocking an IP address."""
    ip: str = Field(..., examples=["192.168.1.100"])

class HealthResponse(BaseModel):
    """Response model for health check endpoint."""
    status: str = "ok"
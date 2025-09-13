"""
Main FastAPI application module.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import health, simulation, alerts
from app.routers import websocket_new as websocket

# Create FastAPI app instance
app = FastAPI(
    title="Network Threat Detection System",
    description="AI-powered network traffic analysis and threat detection",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Modify this in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(health.router)
app.include_router(simulation.router)
app.include_router(alerts.router)
app.include_router(websocket.router)
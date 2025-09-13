"""
Configuration file for application settings.
"""
from pathlib import Path

# Project root directory
ROOT_DIR = Path(__file__).parent.parent.absolute()

# Model settings
MODEL_PATH = ROOT_DIR / "model.pkl"
MAX_ALERTS = 100  # Maximum number of alerts to store in memory

# WebSocket settings
WS_UPDATE_INTERVAL = 1.0  # seconds between traffic updates
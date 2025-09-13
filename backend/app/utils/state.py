"""
In-memory state management for the application.
"""
from collections import deque
from typing import Set, List
from app.models.schemas import Alert
from app.config import MAX_ALERTS

class StateManager:
    """Manages application state including blocklist and alert history."""
    
    def __init__(self):
        """Initialize state storage."""
        self._blocked_ips: Set[str] = set()
        self._alerts: deque = deque(maxlen=MAX_ALERTS)
    
    def block_ip(self, ip: str) -> None:
        """Add IP address to blocklist."""
        self._blocked_ips.add(ip)
    
    def unblock_ip(self, ip: str) -> None:
        """Remove IP address from blocklist."""
        self._blocked_ips.discard(ip)
    
    def is_ip_blocked(self, ip: str) -> bool:
        """Check if IP address is blocked."""
        return ip in self._blocked_ips
    
    def get_blocked_ips(self) -> List[str]:
        """Get list of all blocked IPs."""
        return list(self._blocked_ips)
    
    def add_alert(self, alert: Alert) -> None:
        """Add new alert to history."""
        self._alerts.append(alert)
    
    def get_alerts(self, limit: int = None) -> List[Alert]:
        """
        Get recent alerts, optionally limited to specified count.
        
        Args:
            limit: Maximum number of alerts to return
        """
        alerts = list(self._alerts)
        if limit is not None:
            alerts = alerts[-limit:]
        return alerts

# Global state instance
state = StateManager()
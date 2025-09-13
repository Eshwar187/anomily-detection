"""
Network traffic gene        # Attack traffic parameters
        self.attack_params = {
            "pkt_count": (20000, 100000),  # Very high packet count (obvious DDoS)
            "avg_pkt_size": (20, 60),  # Very small packets
            "entropy": (0.01, 0.2),  # Very low entropy (highly repetitive)
            "tcp_flags": [41, 43, 45]  # Unusual flag combinations
        }tility.
"""
import random
import numpy as np
from datetime import datetime
from typing import Dict, Any

class TrafficGenerator:
    """Generates simulated network traffic events."""

    def __init__(self):
        """Initialize traffic generator with default parameters."""
        self.attack_mode = False
        self.src_ips = [f"192.168.1.{i}" for i in range(1, 255)]
        self.dst_ips = [f"10.0.0.{i}" for i in range(1, 255)]
        
        # Normal traffic parameters
        self.normal_params = {
            "pkt_count": (100, 1000),  # min, max
            "avg_pkt_size": (64, 1500),  # min, max
            "entropy": (0.6, 1.0),  # min, max
            "tcp_flags": [2, 16, 24]  # SYN, ACK, PSH+ACK
        }
        
        # Attack traffic parameters
        self.attack_params = {
            "pkt_count": (5000, 50000),  # DDoS-like
            "avg_pkt_size": (40, 100),  # Small packets
            "entropy": (0.1, 0.4),  # Low entropy (repetitive)
            "tcp_flags": [1, 3, 41]  # FIN, FIN+SYN, RST+SYN+FIN
        }

    def generate_event(self) -> Dict[str, Any]:
        """Generate a single network traffic event."""
        # Select parameters based on mode
        params = self.attack_params if self.attack_mode else self.normal_params
        
        # Generate event data
        event = {
            "ts": datetime.now(),
            "src_ip": random.choice(self.src_ips),
            "dst_ip": random.choice(self.dst_ips),
            "pkt_count": random.randint(*params["pkt_count"]),
            "avg_pkt_size": round(random.uniform(*params["avg_pkt_size"]), 2),
            "entropy": round(random.uniform(*params["entropy"]), 3),
            "tcp_flags": random.choice(params["tcp_flags"]),
            "model_score": 0.0,  # Will be set by ML model
            "is_anomaly": 0  # Will be set by ML model
        }
        
        return event

    def get_feature_vector(self, event: Dict[str, Any]) -> np.ndarray:
        """Convert event to feature vector for ML model."""
        return np.array([
            event["pkt_count"],
            event["avg_pkt_size"],
            event["entropy"],
            event["tcp_flags"]
        ]).reshape(1, -1)

    def set_attack_mode(self, enabled: bool) -> None:
        """Enable or disable attack traffic generation."""
        self.attack_mode = enabled
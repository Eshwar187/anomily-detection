"""
Machine learning model service for anomaly detection.
"""
import joblib
from pathlib import Path
import numpy as np
from typing import Tuple
from app.config import MODEL_PATH
from app.utils.traffic import TrafficGenerator

class MLService:
    """Service for loading and using the anomaly detection model."""

    def __init__(self, model_path: Path = MODEL_PATH):
        """Initialize ML service and load or create and train model."""
        # Create a new IsolationForest
        from sklearn.ensemble import IsolationForest
        print("Creating and training new IsolationForest model...")
        
        self.model = IsolationForest(
            n_estimators=100,
            contamination=0.1,
            random_state=42
        )
        
        # Generate training data
        traffic_gen = TrafficGenerator()
        training_data = []
        
        # Generate normal traffic data
        print("Generating normal traffic data...")
        for _ in range(1000):
            event = traffic_gen.generate_event()
            features = traffic_gen.get_feature_vector(event)
            training_data.append(features[0])
        
        # Generate some attack traffic data
        print("Generating attack traffic data...")
        traffic_gen.set_attack_mode(True)
        for _ in range(100):
            event = traffic_gen.generate_event()
            features = traffic_gen.get_feature_vector(event)
            training_data.append(features[0])
        
        # Reset to normal mode
        traffic_gen.set_attack_mode(False)
        
        # Convert to numpy array
        training_data = np.array(training_data)
        
        # Fit the model
        print("Fitting model on training data...")
        self.model.fit(training_data)
        print("Model training complete!")

    def predict(self, features: np.ndarray) -> Tuple[int, float]:
        """
        Predict whether an event is anomalous and return anomaly score.
        
        Args:
            features: numpy array of shape (1, n_features)
        
        Returns:
            Tuple of (is_anomaly, anomaly_score)
            is_anomaly: 1 for anomaly, 0 for normal
            anomaly_score: negative score where more negative = more anomalous
        """
        # Get prediction (-1 for anomaly, 1 for normal)
        prediction = self.model.predict(features)[0]
        
        # Get anomaly score (more negative = more anomalous)
        score = self.model.score_samples(features)[0]
        
        # Convert prediction to binary (0 for normal, 1 for anomaly)
        is_anomaly = 1 if prediction == -1 else 0
        
        return is_anomaly, score
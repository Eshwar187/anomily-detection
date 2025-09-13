import { useEffect, useRef } from 'react';
import { useThreatStore, TrafficData } from '@/store/threatStore';
import { toast } from '@/hooks/use-toast';

export const useWebSocket = () => {
  const ws = useRef<WebSocket | null>(null);
  const { addTrafficData, addAlert, setConnected } = useThreatStore();
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 5;

  const connect = () => {
    try {
      ws.current = new WebSocket('ws://localhost:8000/ws');
      
      ws.current.onopen = () => {
        console.log('WebSocket connected');
        setConnected(true);
        reconnectAttempts.current = 0;
        toast({
          title: "Connected",
          description: "WebSocket connection established",
          variant: "default",
        });
      };

      ws.current.onmessage = (event) => {
        try {
          const data: TrafficData = JSON.parse(event.data);
          addTrafficData(data);
          
          // If it's an anomaly, create an alert
          if (data.is_anomaly === 1) {
            const alert = {
              ...data,
              id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
              status: 'active' as const,
              timestamp: new Date().toISOString(),
            };
            addAlert(alert);
            
            toast({
              title: "⚠️ Anomaly Detected",
              description: `Suspicious traffic from ${data.src_ip}`,
              variant: "destructive",
            });
          }
        } catch (error) {
          console.error('Failed to parse WebSocket message:', error);
        }
      };

      ws.current.onclose = () => {
        console.log('WebSocket disconnected');
        setConnected(false);
        
        // Attempt to reconnect
        if (reconnectAttempts.current < maxReconnectAttempts) {
          reconnectAttempts.current++;
          setTimeout(() => {
            connect();
          }, 2000 * reconnectAttempts.current);
        } else {
          toast({
            title: "Connection Lost",
            description: "Failed to connect to threat detection server",
            variant: "destructive",
          });
        }
      };

      ws.current.onerror = (error) => {
        console.error('WebSocket error:', error);
        toast({
          title: "Connection Error",
          description: "WebSocket connection failed",
          variant: "destructive",
        });
      };
    } catch (error) {
      console.error('Failed to create WebSocket connection:', error);
    }
  };

  useEffect(() => {
    connect();

    return () => {
      if (ws.current) {
        ws.current.close();
      }
    };
  }, []);

  return {
    isConnected: ws.current?.readyState === WebSocket.OPEN,
    reconnect: connect,
  };
};
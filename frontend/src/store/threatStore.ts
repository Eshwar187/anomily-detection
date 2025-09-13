import { create } from 'zustand';

export interface TrafficData {
  ts: number;
  src_ip: string;
  dst_ip: string;
  pkt_count: number;
  avg_pkt_size: number;
  entropy: number;
  tcp_flags: number;
  model_score: number;
  is_anomaly: number;
}

export interface Alert extends TrafficData {
  id: string;
  status: 'active' | 'resolved' | 'blocked';
  timestamp: string;
}

interface ThreatStore {
  trafficData: TrafficData[];
  alerts: Alert[];
  isAttackRunning: boolean;
  isConnected: boolean;
  addTrafficData: (data: TrafficData) => void;
  addAlert: (alert: Alert) => void;
  updateAlertStatus: (id: string, status: Alert['status']) => void;
  setAttackRunning: (running: boolean) => void;
  setConnected: (connected: boolean) => void;
  clearData: () => void;
}

export const useThreatStore = create<ThreatStore>((set, get) => ({
  trafficData: [],
  alerts: [],
  isAttackRunning: false,
  isConnected: false,

  addTrafficData: (data) =>
    set((state) => ({
      trafficData: [...state.trafficData.slice(-100), data], // Keep last 100 points
    })),

  addAlert: (alert) =>
    set((state) => ({
      alerts: [alert, ...state.alerts.slice(0, 49)], // Keep last 50 alerts
    })),

  updateAlertStatus: (id, status) =>
    set((state) => ({
      alerts: state.alerts.map((alert) =>
        alert.id === id ? { ...alert, status } : alert
      ),
    })),

  setAttackRunning: (running) => set({ isAttackRunning: running }),
  setConnected: (connected) => set({ isConnected: connected }),
  clearData: () => set({ trafficData: [], alerts: [] }),
}));
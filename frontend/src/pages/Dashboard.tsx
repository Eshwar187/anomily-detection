import { useEffect } from 'react';
import { LiveChart } from '@/components/dashboard/LiveChart';
import { RecentAlerts } from '@/components/dashboard/RecentAlerts';
import { AttackSimulation } from '@/components/dashboard/AttackSimulation';
import { useWebSocket } from '@/hooks/useWebSocket';

export default function Dashboard() {
  const { isConnected } = useWebSocket();

  useEffect(() => {
    document.title = 'Live Dashboard - AI Threat Detection';
  }, []);

  return (
    <div className="flex-1 space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Live Network Dashboard</h1>
        <div className="text-sm text-muted-foreground">
          Real-time threat detection and analysis
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <LiveChart />
          <RecentAlerts />
        </div>
        
        <div className="space-y-6">
          <AttackSimulation />
        </div>
      </div>
    </div>
  );
}
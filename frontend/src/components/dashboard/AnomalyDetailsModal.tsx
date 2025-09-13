import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert } from '@/store/threatStore';
import { AlertTriangle, Network, Layers, Activity } from 'lucide-react';

interface AnomalyDetailsModalProps {
  alert: Alert | null;
  isOpen: boolean;
  onClose: () => void;
}

export function AnomalyDetailsModal({ alert, isOpen, onClose }: AnomalyDetailsModalProps) {
  if (!alert) return null;

  const formatValue = (value: number, unit?: string) => {
    return `${value.toFixed(3)}${unit || ''}`;
  };

  const getAnomalyLevel = (score: number) => {
    const absScore = Math.abs(score);
    if (absScore > 0.5) return { level: 'Critical', color: 'destructive' };
    if (absScore > 0.2) return { level: 'High', color: 'warning' };
    if (absScore > 0.1) return { level: 'Medium', color: 'secondary' };
    return { level: 'Low', color: 'default' };
  };

  const anomalyLevel = getAnomalyLevel(alert.model_score);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-cyber-red" />
            Anomaly Detection Details
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Basic Info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <h3 className="font-semibold flex items-center gap-2">
                <Network className="h-4 w-4 text-cyber-blue" />
                Network Information
              </h3>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Source IP:</span>
                  <span className="font-mono">{alert.src_ip}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Destination IP:</span>
                  <span className="font-mono">{alert.dst_ip}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Timestamp:</span>
                  <span className="font-mono">{new Date(alert.timestamp).toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold flex items-center gap-2">
                <Activity className="h-4 w-4 text-cyber-purple" />
                Threat Assessment
              </h3>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground text-sm">Anomaly Score:</span>
                  <Badge variant="outline" className="font-mono text-cyber-red border-cyber-red">
                    {formatValue(alert.model_score)}
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground text-sm">Threat Level:</span>
                  <Badge variant={anomalyLevel.color as any}>
                    {anomalyLevel.level}
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground text-sm">Status:</span>
                  <Badge variant={alert.status === 'active' ? 'destructive' : 'secondary'}>
                    {alert.status}
                  </Badge>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Technical Details */}
          <div className="space-y-3">
            <h3 className="font-semibold flex items-center gap-2">
              <Layers className="h-4 w-4 text-cyber-green" />
              Traffic Analysis Features
            </h3>
            
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="space-y-2">
                <div className="flex justify-between p-2 bg-muted/30 rounded">
                  <span className="text-muted-foreground">Packet Count:</span>
                  <span className="font-mono">{alert.pkt_count.toLocaleString()}</span>
                </div>
                <div className="flex justify-between p-2 bg-muted/30 rounded">
                  <span className="text-muted-foreground">Avg Packet Size:</span>
                  <span className="font-mono">{formatValue(alert.avg_pkt_size, ' bytes')}</span>
                </div>
                <div className="flex justify-between p-2 bg-muted/30 rounded">
                  <span className="text-muted-foreground">TCP Flags:</span>
                  <span className="font-mono">{alert.tcp_flags}</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between p-2 bg-muted/30 rounded">
                  <span className="text-muted-foreground">Entropy Score:</span>
                  <span className="font-mono">{formatValue(alert.entropy)}</span>
                </div>
                <div className="flex justify-between p-2 bg-muted/30 rounded">
                  <span className="text-muted-foreground">Model Score:</span>
                  <span className="font-mono text-cyber-red">{formatValue(alert.model_score)}</span>
                </div>
                <div className="flex justify-between p-2 bg-muted/30 rounded">
                  <span className="text-muted-foreground">Is Anomaly:</span>
                  <Badge variant={alert.is_anomaly === 1 ? 'destructive' : 'default'}>
                    {alert.is_anomaly === 1 ? 'YES' : 'NO'}
                  </Badge>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Raw JSON */}
          <div className="space-y-2">
            <h3 className="font-semibold text-sm">Raw Event Data</h3>
            <pre className="bg-muted p-3 rounded-md text-xs overflow-x-auto font-mono">
              {JSON.stringify(alert, null, 2)}
            </pre>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
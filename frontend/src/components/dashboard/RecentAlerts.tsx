import { useState } from 'react';
import { Eye, Shield, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useThreatStore, Alert } from '@/store/threatStore';
import { AnomalyDetailsModal } from './AnomalyDetailsModal';
import { toast } from '@/hooks/use-toast';

export function RecentAlerts() {
  const { alerts, updateAlertStatus } = useThreatStore();
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);

  const handleBlockIP = async (alert: Alert) => {
    try {
      const response = await fetch('http://localhost:8000/block_ip', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ip: alert.src_ip }),
      });

      if (response.ok) {
        updateAlertStatus(alert.id, 'blocked');
        toast({
          title: "IP Blocked",
          description: `Successfully blocked ${alert.src_ip}`,
          variant: "default",
        });
      } else {
        throw new Error('Failed to block IP');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to block IP address",
        variant: "destructive",
      });
    }
  };

  const getStatusColor = (status: Alert['status']) => {
    switch (status) {
      case 'active':
        return 'destructive';
      case 'blocked':
        return 'secondary';
      case 'resolved':
        return 'default';
      default:
        return 'default';
    }
  };

  const getStatusIcon = (status: Alert['status']) => {
    switch (status) {
      case 'active':
        return <AlertTriangle className="h-3 w-3" />;
      case 'blocked':
        return <Shield className="h-3 w-3" />;
      case 'resolved':
        return <div className="h-3 w-3 rounded-full bg-success" />;
      default:
        return null;
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-cyber-red" />
            Recent Security Alerts
            <Badge variant="outline" className="ml-auto">
              {alerts.length} alerts
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Source IP</TableHead>
                  <TableHead>Destination IP</TableHead>
                  <TableHead>Threat Score</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {alerts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                      No security alerts detected
                    </TableCell>
                  </TableRow>
                ) : (
                  alerts.map((alert) => (
                    <TableRow key={alert.id}>
                      <TableCell className="font-mono text-sm">
                        {new Date(alert.timestamp).toLocaleTimeString()}
                      </TableCell>
                      <TableCell className="font-mono">
                        {alert.src_ip}
                      </TableCell>
                      <TableCell className="font-mono">
                        {alert.dst_ip}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-cyber-red border-cyber-red">
                          {Math.abs(alert.model_score).toFixed(3)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusColor(alert.status)} className="flex items-center gap-1 w-fit">
                          {getStatusIcon(alert.status)}
                          {alert.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setSelectedAlert(alert)}
                          >
                            <Eye className="h-3 w-3 mr-1" />
                            Details
                          </Button>
                          {alert.status === 'active' && (
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleBlockIP(alert)}
                            >
                              <Shield className="h-3 w-3 mr-1" />
                              Block IP
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <AnomalyDetailsModal
        alert={selectedAlert}
        isOpen={!!selectedAlert}
        onClose={() => setSelectedAlert(null)}
      />
    </>
  );
}
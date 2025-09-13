import { useEffect, useState } from 'react';
import { History as HistoryIcon, Filter, Download, Search } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useThreatStore, Alert } from '@/store/threatStore';
import { AnomalyDetailsModal } from '@/components/dashboard/AnomalyDetailsModal';

export default function History() {
  const { alerts } = useThreatStore();
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('timestamp');

  useEffect(() => {
    document.title = 'Anomaly History - AI Threat Detection';
  }, []);

  const filteredAlerts = alerts
    .filter(alert => {
      const matchesSearch = searchTerm === '' || 
        alert.src_ip.includes(searchTerm) || 
        alert.dst_ip.includes(searchTerm);
      const matchesStatus = statusFilter === 'all' || alert.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'timestamp':
          return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
        case 'score':
          return Math.abs(b.model_score) - Math.abs(a.model_score);
        case 'src_ip':
          return a.src_ip.localeCompare(b.src_ip);
        default:
          return 0;
      }
    });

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

  const exportData = () => {
    const csvContent = [
      ['Timestamp', 'Source IP', 'Destination IP', 'Threat Score', 'Status', 'Packet Count', 'Avg Packet Size', 'Entropy'].join(','),
      ...filteredAlerts.map(alert => [
        alert.timestamp,
        alert.src_ip,
        alert.dst_ip,
        alert.model_score,
        alert.status,
        alert.pkt_count,
        alert.avg_pkt_size,
        alert.entropy
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `threat-history-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <>
      <div className="flex-1 space-y-6 p-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight">Anomaly History</h1>
          <Badge variant="outline" className="px-3 py-1">
            {filteredAlerts.length} records
          </Badge>
        </div>

        {/* Filters and Controls */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5 text-cyber-blue" />
              Filters & Search
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by IP address..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="blocked">Blocked</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger>
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="timestamp">Timestamp</SelectItem>
                  <SelectItem value="score">Threat Score</SelectItem>
                  <SelectItem value="src_ip">Source IP</SelectItem>
                </SelectContent>
              </Select>

              <Button onClick={exportData} variant="outline" className="flex items-center gap-2">
                <Download className="h-4 w-4" />
                Export CSV
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* History Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HistoryIcon className="h-5 w-5 text-cyber-green" />
              Historical Anomalies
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
                    <TableHead>Packets</TableHead>
                    <TableHead>Entropy</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAlerts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                        No anomalies found matching your criteria
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredAlerts.map((alert) => (
                      <TableRow key={alert.id}>
                        <TableCell className="font-mono text-sm">
                          {new Date(alert.timestamp).toLocaleString()}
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
                        <TableCell className="font-mono">
                          {alert.pkt_count.toLocaleString()}
                        </TableCell>
                        <TableCell className="font-mono">
                          {alert.entropy.toFixed(3)}
                        </TableCell>
                        <TableCell>
                          <Badge variant={getStatusColor(alert.status)}>
                            {alert.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setSelectedAlert(alert)}
                          >
                            View Details
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Statistics Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">Total Anomalies</span>
                <Badge variant="outline">{alerts.length}</Badge>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">Active Threats</span>
                <Badge variant="destructive">{alerts.filter(a => a.status === 'active').length}</Badge>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">Blocked IPs</span>
                <Badge variant="secondary">{alerts.filter(a => a.status === 'blocked').length}</Badge>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">Resolved</span>
                <Badge variant="default">{alerts.filter(a => a.status === 'resolved').length}</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <AnomalyDetailsModal
        alert={selectedAlert}
        isOpen={!!selectedAlert}
        onClose={() => setSelectedAlert(null)}
      />
    </>
  );
}
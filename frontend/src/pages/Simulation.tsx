import { useEffect, useState } from 'react';
import { Play, Square, Zap, Settings, BarChart3 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useThreatStore } from '@/store/threatStore';
import { toast } from '@/hooks/use-toast';

export default function Simulation() {
  const { isAttackRunning, setAttackRunning, trafficData, alerts } = useThreatStore();
  const [attackType, setAttackType] = useState('ddos');
  const [intensity, setIntensity] = useState('medium');

  useEffect(() => {
    document.title = 'Attack Simulation - AI Threat Detection';
  }, []);

  const handleStartAttack = async () => {
    try {
      const response = await fetch('http://localhost:8000/start_attack', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          attack_type: attackType,
          intensity: intensity,
        }),
      });

      if (response.ok) {
        setAttackRunning(true);
        toast({
          title: "Attack Simulation Started",
          description: `${attackType.toUpperCase()} attack with ${intensity} intensity`,
          variant: "default",
        });
      } else {
        throw new Error('Failed to start attack simulation');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to start attack simulation",
        variant: "destructive",
      });
    }
  };

  const handleStopAttack = async () => {
    try {
      const response = await fetch('http://localhost:8000/stop_attack', {
        method: 'POST',
      });

      if (response.ok) {
        setAttackRunning(false);
        toast({
          title: "Attack Simulation Stopped",
          description: "Attack pattern generation stopped",
          variant: "default",
        });
      } else {
        throw new Error('Failed to stop attack simulation');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to stop attack simulation",
        variant: "destructive",
      });
    }
  };

  const attackTypes = [
    { value: 'ddos', label: 'DDoS Attack', description: 'Distributed Denial of Service' },
    { value: 'port_scan', label: 'Port Scanning', description: 'Network reconnaissance' },
    { value: 'brute_force', label: 'Brute Force', description: 'Password cracking attempts' },
    { value: 'sql_injection', label: 'SQL Injection', description: 'Database exploitation' },
  ];

  const intensityLevels = [
    { value: 'low', label: 'Low', description: 'Subtle attack patterns' },
    { value: 'medium', label: 'Medium', description: 'Moderate attack intensity' },
    { value: 'high', label: 'High', description: 'Aggressive attack patterns' },
  ];

  return (
    <div className="flex-1 space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Attack Simulation</h1>
        <Badge 
          variant={isAttackRunning ? "destructive" : "secondary"} 
          className="px-3 py-1"
        >
          {isAttackRunning ? "SIMULATION ACTIVE" : "SIMULATION INACTIVE"}
        </Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {/* Simulation Controls */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5 text-cyber-purple" />
                Simulation Configuration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="attack-type">Attack Type</Label>
                  <Select value={attackType} onValueChange={setAttackType} disabled={isAttackRunning}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select attack type" />
                    </SelectTrigger>
                    <SelectContent>
                      {attackTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          <div>
                            <div className="font-medium">{type.label}</div>
                            <div className="text-xs text-muted-foreground">{type.description}</div>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="intensity">Intensity Level</Label>
                  <Select value={intensity} onValueChange={setIntensity} disabled={isAttackRunning}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select intensity" />
                    </SelectTrigger>
                    <SelectContent>
                      {intensityLevels.map((level) => (
                        <SelectItem key={level.value} value={level.value}>
                          <div>
                            <div className="font-medium">{level.label}</div>
                            <div className="text-xs text-muted-foreground">{level.description}</div>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Separator />

              <div className="flex gap-3">
                {!isAttackRunning ? (
                  <Button
                    onClick={handleStartAttack}
                    className="bg-cyber-red hover:bg-cyber-red/80 text-white flex items-center gap-2"
                  >
                    <Play className="h-4 w-4" />
                    Start Simulation
                  </Button>
                ) : (
                  <Button
                    onClick={handleStopAttack}
                    variant="outline"
                    className="border-cyber-red text-cyber-red hover:bg-cyber-red hover:text-white flex items-center gap-2"
                  >
                    <Square className="h-4 w-4" />
                    Stop Simulation
                  </Button>
                )}
              </div>

              {isAttackRunning && (
                <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-md">
                  <div className="flex items-center gap-3">
                    <div className="h-3 w-3 bg-destructive rounded-full animate-pulse" />
                    <div>
                      <div className="font-medium text-destructive">
                        {attackTypes.find(t => t.value === attackType)?.label} simulation active
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Running at {intensity} intensity level
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Current Attack Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-cyber-blue" />
                Current Attack Profile
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="space-y-3">
                  <div className="flex justify-between p-3 bg-muted/30 rounded">
                    <span className="text-muted-foreground">Attack Type:</span>
                    <span className="font-medium">
                      {attackTypes.find(t => t.value === attackType)?.label || 'None'}
                    </span>
                  </div>
                  <div className="flex justify-between p-3 bg-muted/30 rounded">
                    <span className="text-muted-foreground">Intensity:</span>
                    <Badge variant="outline" className="capitalize">{intensity}</Badge>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between p-3 bg-muted/30 rounded">
                    <span className="text-muted-foreground">Status:</span>
                    <Badge variant={isAttackRunning ? "destructive" : "secondary"}>
                      {isAttackRunning ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <div className="flex justify-between p-3 bg-muted/30 rounded">
                    <span className="text-muted-foreground">Duration:</span>
                    <span className="font-mono">
                      {isAttackRunning ? "Running..." : "Stopped"}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Stats Panel */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-cyber-green" />
                Detection Statistics
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Total Traffic Events</span>
                  <Badge variant="outline">{trafficData.length}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Anomalies Detected</span>
                  <Badge variant="outline" className="text-cyber-red border-cyber-red">
                    {trafficData.filter(d => d.is_anomaly === 1).length}
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Active Alerts</span>
                  <Badge variant="outline" className="text-cyber-red border-cyber-red">
                    {alerts.filter(a => a.status === 'active').length}
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Detection Rate</span>
                  <Badge variant="outline" className="text-cyber-green border-cyber-green">
                    {trafficData.length > 0 ? 
                      Math.round((trafficData.filter(d => d.is_anomaly === 1).length / trafficData.length) * 100) + '%' 
                      : '0%'}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
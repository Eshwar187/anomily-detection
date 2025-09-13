import { useEffect, useState } from 'react';
import { Settings as SettingsIcon, Network, Bell, Shield, Database, Save } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { useThreatStore } from '@/store/threatStore';
import { toast } from '@/hooks/use-toast';

export default function Settings() {
  const { clearData } = useThreatStore();
  const [settings, setSettings] = useState({
    websocketUrl: 'ws://localhost:8000/ws',
    apiEndpoint: 'http://localhost:8000',
    alertThreshold: 0.1,
    maxAlerts: 50,
    enableNotifications: true,
    enableAutoBlock: false,
    detectionSensitivity: 'medium',
    refreshInterval: 1000,
  });

  useEffect(() => {
    document.title = 'Settings - AI Threat Detection';
  }, []);

  const handleSaveSettings = () => {
    // In a real app, these would be saved to localStorage or backend
    toast({
      title: "Settings Saved",
      description: "Configuration has been updated successfully",
      variant: "default",
    });
  };

  const handleClearData = () => {
    clearData();
    toast({
      title: "Data Cleared",
      description: "All traffic data and alerts have been cleared",
      variant: "default",
    });
  };

  const handleUpdateSetting = (key: string, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="flex-1 space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">System Settings</h1>
        <Badge variant="outline" className="px-3 py-1">
          Configuration
        </Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Connection Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Network className="h-5 w-5 text-cyber-blue" />
              Connection Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="websocket-url">WebSocket URL</Label>
              <Input
                id="websocket-url"
                value={settings.websocketUrl}
                onChange={(e) => handleUpdateSetting('websocketUrl', e.target.value)}
                placeholder="ws://localhost:8000/ws"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="api-endpoint">API Endpoint</Label>
              <Input
                id="api-endpoint"
                value={settings.apiEndpoint}
                onChange={(e) => handleUpdateSetting('apiEndpoint', e.target.value)}
                placeholder="http://localhost:8000"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="refresh-interval">Refresh Interval (ms)</Label>
              <Input
                id="refresh-interval"
                type="number"
                value={settings.refreshInterval}
                onChange={(e) => handleUpdateSetting('refreshInterval', parseInt(e.target.value))}
                min="100"
                max="10000"
                step="100"
              />
            </div>
          </CardContent>
        </Card>

        {/* Detection Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-cyber-red" />
              Detection Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="alert-threshold">Alert Threshold</Label>
              <Input
                id="alert-threshold"
                type="number"
                value={settings.alertThreshold}
                onChange={(e) => handleUpdateSetting('alertThreshold', parseFloat(e.target.value))}
                min="0"
                max="1"
                step="0.01"
              />
              <p className="text-xs text-muted-foreground">
                Minimum anomaly score to trigger an alert (0.0 - 1.0)
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="sensitivity">Detection Sensitivity</Label>
              <Select 
                value={settings.detectionSensitivity} 
                onValueChange={(value) => handleUpdateSetting('detectionSensitivity', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select sensitivity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low - Fewer false positives</SelectItem>
                  <SelectItem value="medium">Medium - Balanced detection</SelectItem>
                  <SelectItem value="high">High - Maximum sensitivity</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="max-alerts">Maximum Alerts to Keep</Label>
              <Input
                id="max-alerts"
                type="number"
                value={settings.maxAlerts}
                onChange={(e) => handleUpdateSetting('maxAlerts', parseInt(e.target.value))}
                min="10"
                max="1000"
                step="10"
              />
            </div>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-cyber-purple" />
              Notification Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="notifications">Enable Notifications</Label>
                <p className="text-xs text-muted-foreground">
                  Show toast notifications for new threats
                </p>
              </div>
              <Switch
                id="notifications"
                checked={settings.enableNotifications}
                onCheckedChange={(checked) => handleUpdateSetting('enableNotifications', checked)}
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="auto-block">Auto-Block Threats</Label>
                <p className="text-xs text-muted-foreground">
                  Automatically block high-risk IP addresses
                </p>
              </div>
              <Switch
                id="auto-block"
                checked={settings.enableAutoBlock}
                onCheckedChange={(checked) => handleUpdateSetting('enableAutoBlock', checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Data Management */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5 text-cyber-green" />
              Data Management
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Clear Historical Data</Label>
              <p className="text-xs text-muted-foreground">
                Remove all stored traffic data and alerts from memory
              </p>
              <Button 
                variant="destructive" 
                onClick={handleClearData}
                className="w-full"
              >
                Clear All Data
              </Button>
            </div>

            <Separator />

            <div className="space-y-2">
              <Label>Export Configuration</Label>
              <p className="text-xs text-muted-foreground">
                Download current settings as a JSON file
              </p>
              <Button 
                variant="outline" 
                onClick={() => {
                  const blob = new Blob([JSON.stringify(settings, null, 2)], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'threat-detection-settings.json';
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="w-full"
              >
                Export Settings
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Save Button */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold">Save Configuration</h3>
              <p className="text-sm text-muted-foreground">
                Apply all changes to the system settings
              </p>
            </div>
            <Button onClick={handleSaveSettings} className="flex items-center gap-2">
              <Save className="h-4 w-4" />
              Save Settings
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
import { Play, Square, Zap } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useThreatStore } from '@/store/threatStore';
import { toast } from '@/hooks/use-toast';

export function AttackSimulation() {
  const { isAttackRunning, setAttackRunning } = useThreatStore();

  const handleStartAttack = async () => {
    try {
      const response = await fetch('http://localhost:8000/start_attack', {
        method: 'POST',
      });

      if (response.ok) {
        setAttackRunning(true);
        toast({
          title: "Attack Simulation Started",
          description: "Generating synthetic attack patterns",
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

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="h-5 w-5 text-cyber-purple" />
          Attack Simulation Controls
          <Badge 
            variant={isAttackRunning ? "destructive" : "secondary"} 
            className="ml-auto"
          >
            {isAttackRunning ? "RUNNING" : "STOPPED"}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-sm text-muted-foreground">
          Simulate various network attack patterns to test the AI detection system's performance and response capabilities.
        </div>
        
        <div className="flex gap-3">
          {!isAttackRunning ? (
            <Button
              onClick={handleStartAttack}
              className="bg-cyber-red hover:bg-cyber-red/80 text-white flex items-center gap-2"
            >
              <Play className="h-4 w-4" />
              Start Attack Simulation
            </Button>
          ) : (
            <Button
              onClick={handleStopAttack}
              variant="outline"
              className="border-cyber-red text-cyber-red hover:bg-cyber-red hover:text-white flex items-center gap-2"
            >
              <Square className="h-4 w-4" />
              Stop Attack Simulation
            </Button>
          )}
        </div>

        {isAttackRunning && (
          <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md">
            <div className="flex items-center gap-2 text-sm">
              <div className="h-2 w-2 bg-destructive rounded-full animate-pulse" />
              <span className="text-destructive font-medium">
                Attack simulation in progress...
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
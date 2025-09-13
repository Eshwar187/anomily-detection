import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useThreatStore } from '@/store/threatStore';
import { Badge } from '@/components/ui/badge';

export function LiveChart() {
  const { trafficData } = useThreatStore();

  const chartData = trafficData.map((data, index) => ({
    time: index,
    normal: data.is_anomaly === 0 ? data.model_score * -1 : null,
    anomaly: data.is_anomaly === 1 ? Math.abs(data.model_score) * 10 : null,
    entropy: data.entropy,
  }));

  const anomalyCount = trafficData.filter(d => d.is_anomaly === 1).length;
  const normalCount = trafficData.filter(d => d.is_anomaly === 0).length;

  return (
    <Card className="h-[400px]">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle>Live Network Traffic Analysis</CardTitle>
        <div className="flex gap-2">
          <Badge variant="outline" className="text-cyber-blue border-cyber-blue">
            Normal: {normalCount}
          </Badge>
          <Badge variant="outline" className="text-cyber-red border-cyber-red">
            Anomalies: {anomalyCount}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis 
              dataKey="time" 
              className="text-muted-foreground"
              tick={{ fontSize: 12 }}
            />
            <YAxis 
              className="text-muted-foreground"
              tick={{ fontSize: 12 }}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '6px',
                color: 'hsl(var(--foreground))'
              }}
            />
            <Line
              type="monotone"
              dataKey="normal"
              stroke="hsl(var(--cyber-blue))"
              strokeWidth={2}
              dot={{ fill: 'hsl(var(--cyber-blue))', strokeWidth: 0, r: 3 }}
              connectNulls={false}
              name="Normal Traffic"
            />
            <Line
              type="monotone"
              dataKey="anomaly"
              stroke="hsl(var(--cyber-red))"
              strokeWidth={3}
              dot={{ fill: 'hsl(var(--cyber-red))', strokeWidth: 0, r: 5 }}
              connectNulls={false}
              name="Anomalies"
            />
            <Line
              type="monotone"
              dataKey="entropy"
              stroke="hsl(var(--cyber-purple))"
              strokeWidth={1}
              dot={false}
              connectNulls={false}
              name="Entropy"
              opacity={0.6}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
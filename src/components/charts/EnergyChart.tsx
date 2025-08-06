import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend 
} from 'recharts';
import { EVChargingData } from "@/hooks/useSimulation";
import { Sun } from "lucide-react";

interface EnergyChartProps {
  data: EVChargingData[];
}

const formatHour = (hour: number): string => {
  const period = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  return `${displayHour} ${period}`;
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card border border-border rounded-lg p-3 shadow-elegant">
        <p className="font-medium">{formatHour(label)} IST</p>
        <div className="space-y-1">
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.name}: {entry.value?.toFixed(1)} kW
            </p>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

export const EnergyChart = ({ data }: EnergyChartProps) => {
  return (
    <Card className="shadow-elegant">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sun className="h-5 w-5 text-solar" />
          Solar Generation vs EV Demand
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis 
              dataKey="hour" 
              stroke="hsl(var(--muted-foreground))"
              tickFormatter={formatHour}
            />
            <YAxis 
              stroke="hsl(var(--muted-foreground))"
              label={{ value: 'Power (kW)', angle: -90, position: 'insideLeft' }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Line
              type="monotone"
              dataKey="solarGeneration"
              stroke="hsl(var(--solar))"
              strokeWidth={3}
              name="Solar Generation"
              dot={{ fill: "hsl(var(--solar))", strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: "hsl(var(--solar))", strokeWidth: 2 }}
            />
            <Line
              type="monotone"
              dataKey="evDemand"
              stroke="hsl(var(--secondary))"
              strokeWidth={3}
              name="EV Demand"
              dot={{ fill: "hsl(var(--secondary))", strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: "hsl(var(--secondary))", strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};
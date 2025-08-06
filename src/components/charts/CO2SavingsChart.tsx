import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { EVChargingData } from "@/hooks/useSimulation";
import { Leaf } from "lucide-react";

interface CO2SavingsChartProps {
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
        <p className="text-success">
          CO₂ Saved: {payload[0].value?.toFixed(2)} kg
        </p>
        <p className="text-sm text-muted-foreground">
          Equivalent to {(payload[0].value / 22)?.toFixed(1)} trees
        </p>
      </div>
    );
  }
  return null;
};

export const CO2SavingsChart = ({ data }: CO2SavingsChartProps) => {
  if (data.length === 0) {
    return (
      <Card className="shadow-elegant">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Leaf className="h-5 w-5 text-success" />
            Cumulative CO₂ Savings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64 text-muted-foreground">
            No data available yet. Start the simulation to see environmental impact.
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-elegant">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Leaf className="h-5 w-5 text-success" />
          Cumulative CO₂ Savings Over Time
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="co2Gradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--success))" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="hsl(var(--success))" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis 
              dataKey="hour" 
              stroke="hsl(var(--muted-foreground))"
              tickFormatter={formatHour}
            />
            <YAxis 
              stroke="hsl(var(--muted-foreground))"
              label={{ value: 'CO₂ Saved (kg)', angle: -90, position: 'insideLeft' }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="co2Saved"
              stroke="hsl(var(--success))"
              strokeWidth={2}
              fill="url(#co2Gradient)"
              dot={{ fill: "hsl(var(--success))", strokeWidth: 2, r: 3 }}
            />
          </AreaChart>
        </ResponsiveContainer>
        
        {/* Environmental Impact Summary */}
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-muted rounded-lg">
          <div className="text-center">
            <div className="text-2xl font-bold text-success">
              {data[data.length - 1]?.co2Saved?.toFixed(1) || '0.0'}
            </div>
            <div className="text-sm text-muted-foreground">kg CO₂ Saved</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-success">
              {((data[data.length - 1]?.co2Saved || 0) / 22).toFixed(1)}
            </div>
            <div className="text-sm text-muted-foreground">Trees Equivalent</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-success">
              {((data[data.length - 1]?.co2Saved || 0) * 2.3).toFixed(0)}
            </div>
            <div className="text-sm text-muted-foreground">km Driven Offset</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
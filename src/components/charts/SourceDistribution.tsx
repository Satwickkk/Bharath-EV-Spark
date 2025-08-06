import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip, 
  Legend 
} from 'recharts';
import { EVChargingData } from "@/hooks/useSimulation";
import { Zap } from "lucide-react";

interface SourceDistributionProps {
  data: EVChargingData[];
}

const COLORS = {
  solar: 'hsl(var(--solar))',
  battery: 'hsl(var(--battery))',
  grid: 'hsl(var(--grid))',
};

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-card border border-border rounded-lg p-3 shadow-elegant">
        <p className="font-medium">{data.name}</p>
        <p>{data.value.toFixed(1)} kWh ({data.percentage.toFixed(1)}%)</p>
      </div>
    );
  }
  return null;
};

export const SourceDistribution = ({ data }: SourceDistributionProps) => {
  // Calculate total energy from each source
  const sourceData = data.reduce((acc, curr) => {
    acc[curr.energySource] += curr.evDemand;
    return acc;
  }, { solar: 0, battery: 0, grid: 0 });

  const total = Object.values(sourceData).reduce((sum, val) => sum + val, 0);

  const pieData = Object.entries(sourceData)
    .filter(([_, value]) => value > 0)
    .map(([key, value]) => ({
      name: key.charAt(0).toUpperCase() + key.slice(1),
      value: value,
      percentage: (value / total) * 100,
      color: COLORS[key as keyof typeof COLORS],
    }));

  if (pieData.length === 0) {
    return (
      <Card className="shadow-elegant">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Energy Source Distribution
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64 text-muted-foreground">
            No data available yet. Start the simulation to see energy distribution.
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-elegant">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="h-5 w-5" />
          Energy Source Distribution
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={5}
              dataKey="value"
            >
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              formatter={(value, entry) => (
                <span style={{ color: entry.color }}>
                  {value}: {entry.payload?.value?.toFixed(1)} kWh
                </span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
        
        {/* Additional Stats */}
        <div className="mt-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span>Clean Energy %:</span>
            <span className="font-medium text-success">
              {(((sourceData.solar + sourceData.battery) / total) * 100).toFixed(1)}%
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span>Grid Dependency:</span>
            <span className="font-medium text-grid">
              {((sourceData.grid / total) * 100).toFixed(1)}%
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
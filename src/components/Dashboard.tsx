import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Sun, 
  Battery, 
  Zap, 
  Car, 
  Leaf, 
  Clock, 
  Play, 
  Pause, 
  RotateCcw,
  TrendingUp,
  IndianRupee
} from "lucide-react";
import { useSimulation } from "@/hooks/useSimulation";
import { EnergyChart } from "./charts/EnergyChart";
import { SourceDistribution } from "./charts/SourceDistribution";
import { CO2SavingsChart } from "./charts/CO2SavingsChart";

const formatIST = (hour: number): string => {
  const period = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  return `${displayHour}:00 ${period} IST`;
};

const getEnergySourceIcon = (source: string) => {
  switch (source) {
    case 'solar':
      return <Sun className="h-4 w-4" />;
    case 'battery':
      return <Battery className="h-4 w-4" />;
    case 'grid':
      return <Zap className="h-4 w-4" />;
    default:
      return <Zap className="h-4 w-4" />;
  }
};

const getEnergySourceColor = (source: string): string => {
  switch (source) {
    case 'solar':
      return 'bg-solar text-solar-foreground';
    case 'battery':
      return 'bg-battery text-battery-foreground';
    case 'grid':
      return 'bg-grid text-grid-foreground';
    default:
      return 'bg-muted text-muted-foreground';
  }
};

export const Dashboard = () => {
  const {
    currentHour,
    currentData,
    data,
    isRunning,
    speed,
    startSimulation,
    pauseSimulation,
    resetSimulation,
    setSpeed,
  } = useSimulation();

  const currentSource = currentData?.energySource || 'grid';
  const batteryPercentage = currentData ? (currentData.batterySoC / 50) * 100 : 50;

  return (
    <div className="min-h-screen bg-background p-4 space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-bold bg-gradient-eco bg-clip-text text-transparent">
          🇮🇳 Verdevolt EV Charging Station
        </h1>
        <p className="text-muted-foreground">
          AI-Powered Solar Energy Management for Indian Electric Vehicles
        </p>
      </div>

      {/* Control Panel */}
      <Card className="shadow-elegant">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Simulation Control - {formatIST(currentHour)}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-4 items-center">
          <div className="flex gap-2">
            <Button
              onClick={startSimulation}
              disabled={isRunning}
              className="bg-gradient-solar"
            >
              <Play className="h-4 w-4 mr-2" />
              Start
            </Button>
            <Button
              onClick={pauseSimulation}
              disabled={!isRunning}
              variant="outline"
            >
              <Pause className="h-4 w-4 mr-2" />
              Pause
            </Button>
            <Button onClick={resetSimulation} variant="outline">
              <RotateCcw className="h-4 w-4 mr-2" />
              Reset
            </Button>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Speed:</span>
            {[1, 2, 4].map((s) => (
              <Button
                key={s}
                size="sm"
                variant={speed === s ? "default" : "outline"}
                onClick={() => setSpeed(s)}
              >
                {s}x
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Live Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Current Energy Source */}
        <Card className={`shadow-elegant animate-pulse-glow ${currentData ? '' : 'opacity-50'}`}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Current Source</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <Badge className={`${getEnergySourceColor(currentSource)} flex items-center gap-2`}>
                {getEnergySourceIcon(currentSource)}
                {currentSource.toUpperCase()}
              </Badge>
              <div className="text-right">
                <div className="text-2xl font-bold">
                  {currentData?.evDemand.toFixed(1) || '0.0'}
                </div>
                <div className="text-xs text-muted-foreground">kW</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Solar Generation */}
        <Card className="shadow-solar">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Sun className="h-4 w-4 text-solar" />
              Solar Output
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-solar">
              {currentData?.solarGeneration.toFixed(1) || '0.0'}
            </div>
            <div className="text-xs text-muted-foreground">kW</div>
          </CardContent>
        </Card>

        {/* Battery Status */}
        <Card className="shadow-battery">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Battery className="h-4 w-4 text-battery" />
              Battery SoC
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-2xl font-bold text-battery">
                  {batteryPercentage.toFixed(0)}%
                </span>
                <span className="text-sm text-muted-foreground">
                  {currentData?.batterySoC.toFixed(1) || '25.0'} kWh
                </span>
              </div>
              <Progress value={batteryPercentage} className="h-2" />
            </div>
          </CardContent>
        </Card>

        {/* Active EVs */}
        <Card className="shadow-elegant">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Car className="h-4 w-4" />
              Charging EVs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-secondary">
              {currentData?.vehiclesCharging || 0}
            </div>
            <div className="text-xs text-muted-foreground">vehicles</div>
          </CardContent>
        </Card>
      </div>

      {/* Environmental Impact */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Leaf className="h-5 w-5 text-success" />
              Environmental Impact
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">CO₂ Saved Today</span>
                <span className="text-lg font-bold text-success">
                  {currentData?.co2Saved.toFixed(1) || '0.0'} kg
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Equivalent Trees</span>
                <span className="text-lg font-bold text-success">
                  {((currentData?.co2Saved || 0) / 22).toFixed(1)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <IndianRupee className="h-5 w-5 text-warning" />
              Cost Savings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Traditional Cost</span>
                <span className="text-lg font-bold text-destructive line-through">
                  ₹{data.reduce((sum, d) => sum + (d.evDemand * 12), 0).toFixed(0)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Verdevolt Cost</span>
                <span className="text-lg font-bold text-grid">
                  ₹{data.reduce((sum, d) => sum + d.gridCost, 0).toFixed(0)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Total Savings Today</span>
                <span className="text-xl font-bold text-success">
                  ₹{(data.reduce((sum, d) => sum + (d.evDemand * 12), 0) - data.reduce((sum, d) => sum + d.gridCost, 0)).toFixed(0)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t pt-2">
                <span className="text-sm font-medium text-success">Monthly Savings*</span>
                <span className="text-2xl font-bold text-success">
                  ₹{((data.reduce((sum, d) => sum + (d.evDemand * 12), 0) - data.reduce((sum, d) => sum + d.gridCost, 0)) * 30).toFixed(0)}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">*Estimated based on daily usage</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <EnergyChart data={data} />
        <SourceDistribution data={data} />
      </div>

      <div className="grid grid-cols-1 gap-6">
        <CO2SavingsChart data={data} />
      </div>

      {/* Smart Recommendations */}
      {currentData && (
        <Card className="shadow-elegant border-l-4 border-l-primary">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              AI Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {currentData.solarGeneration > currentData.evDemand && (
                <p className="text-success">✅ Optimal charging time - using clean solar energy!</p>
              )}
              {currentData.batterySoC < 10 && (
                <p className="text-warning">⚠️ Battery running low - consider charging during peak solar hours (11 AM - 3 PM)</p>
              )}
              {currentHour >= 18 && currentHour <= 21 && (
                <p className="text-muted-foreground">💡 Peak demand period - consider delaying non-urgent charging</p>
              )}
              {currentData.solarGeneration > 5 && currentData.batterySoC < 80 && (
                <p className="text-primary">🔋 Excess solar available - great time to charge battery storage</p>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
import { useState, useEffect, useCallback } from 'react';

export interface EVChargingData {
  hour: number;
  solarGeneration: number;
  evDemand: number;
  energySource: 'solar' | 'battery' | 'grid';
  batterySoC: number;
  co2Saved: number;
  vehiclesCharging: number;
  gridCost: number;
}

export interface SimulationSettings {
  location: string;
  sunlightHours: number;
  chargingSlots: number;
  vehicleType: '2W' | '3W' | '4W';
  batteryCapacity: number;
}

const DEFAULT_SETTINGS: SimulationSettings = {
  location: 'Delhi',
  sunlightHours: 8,
  chargingSlots: 4,
  vehicleType: '2W',
  batteryCapacity: 50,
};

// Indian IST hour (0-23)
const getCurrentISTHour = (): number => {
  const now = new Date();
  const istOffset = 5.5 * 60 * 60 * 1000; // IST is UTC+5:30
  const istTime = new Date(now.getTime() + istOffset);
  return istTime.getHours();
};

// Solar generation simulation based on Indian conditions
const simulateSolarGeneration = (hour: number, sunlightHours: number): number => {
  // Peak solar hours in India: 10 AM to 3 PM
  if (hour < 6 || hour > 18) return 0;
  
  const peakHour = 12.5; // 12:30 PM peak
  const maxOutput = 8; // kW peak capacity
  
  // Gaussian-like curve for realistic solar generation
  const efficiency = Math.exp(-Math.pow(hour - peakHour, 2) / (2 * Math.pow(sunlightHours / 3, 2)));
  return Math.max(0, maxOutput * efficiency);
};

// EV demand simulation based on Indian usage patterns
const simulateEVDemand = (hour: number, vehicleType: string): { demand: number; vehicles: number } => {
  // Peak charging times in India: 8-11 AM and 6-9 PM
  let peakMultiplier = 1;
  
  if ((hour >= 8 && hour <= 11) || (hour >= 18 && hour <= 21)) {
    peakMultiplier = 3; // Peak hours
  } else if ((hour >= 12 && hour <= 14) || (hour >= 15 && hour <= 17)) {
    peakMultiplier = 2; // Moderate hours
  }
  
  const baseVehicles = Math.floor(Math.random() * 2) + 1;
  const vehicles = Math.min(4, baseVehicles * peakMultiplier);
  
  // Energy per vehicle type (kWh)
  const energyPerVehicle = {
    '2W': 1.5, // Two-wheeler (scooter)
    '3W': 3.0, // Three-wheeler (auto-rickshaw)
    '4W': 8.0, // Four-wheeler (car)
  };
  
  return {
    demand: vehicles * energyPerVehicle[vehicleType as keyof typeof energyPerVehicle],
    vehicles,
  };
};

// Smart charging scheduler
const determineEnergySource = (
  solarAvailable: number,
  demand: number,
  batterySoC: number,
  batteryCapacity: number
): { source: 'solar' | 'battery' | 'grid'; newBatterySoC: number } => {
  let newBatterySoC = batterySoC;
  
  // Priority: Solar > Battery > Grid
  if (solarAvailable >= demand) {
    // Use solar, charge battery with excess
    const excess = solarAvailable - demand;
    const batteryChargeSpace = batteryCapacity - batterySoC;
    const batteryCharge = Math.min(excess * 0.8, batteryChargeSpace); // 80% efficiency
    newBatterySoC = batterySoC + batteryCharge;
    
    return { source: 'solar', newBatterySoC };
  } else if (batterySoC >= demand) {
    // Use battery
    newBatterySoC = batterySoC - demand;
    return { source: 'battery', newBatterySoC };
  } else {
    // Use grid (and charge battery if solar available)
    if (solarAvailable > 0) {
      const batteryChargeSpace = batteryCapacity - batterySoC;
      const batteryCharge = Math.min(solarAvailable * 0.8, batteryChargeSpace);
      newBatterySoC = batterySoC + batteryCharge;
    }
    return { source: 'grid', newBatterySoC };
  }
};

// Calculate CO2 savings (compared to grid electricity)
const calculateCO2Savings = (
  energySource: string,
  energyUsed: number,
  totalCO2: number
): number => {
  // Indian grid CO2 emission factor: ~0.82 kg CO2/kWh
  const gridEmissionFactor = 0.82;
  
  if (energySource === 'solar' || energySource === 'battery') {
    return totalCO2 + (energyUsed * gridEmissionFactor);
  }
  return totalCO2;
};

// Calculate grid cost in Indian Rupees
const calculateGridCost = (energyUsed: number, isGrid: boolean): number => {
  // Average commercial electricity rate in India: ₹8/kWh
  return isGrid ? energyUsed * 8 : 0;
};

export const useSimulation = (settings: SimulationSettings = DEFAULT_SETTINGS) => {
  const [currentHour, setCurrentHour] = useState(getCurrentISTHour());
  const [isRunning, setIsRunning] = useState(false);
  const [speed, setSpeed] = useState(1); // 1x, 2x, 4x speed
  const [data, setData] = useState<EVChargingData[]>([]);
  const [currentData, setCurrentData] = useState<EVChargingData | null>(null);
  const [batterySoC, setBatterySoC] = useState(settings.batteryCapacity * 0.5); // Start at 50%
  const [totalCO2Saved, setTotalCO2Saved] = useState(0);

  const simulateHour = useCallback((hour: number) => {
    const solar = simulateSolarGeneration(hour, settings.sunlightHours);
    const { demand, vehicles } = simulateEVDemand(hour, settings.vehicleType);
    
    const { source, newBatterySoC } = determineEnergySource(
      solar,
      demand,
      batterySoC,
      settings.batteryCapacity
    );
    
    const newCO2Total = calculateCO2Savings(source, demand, totalCO2Saved);
    const gridCost = calculateGridCost(demand, source === 'grid');
    
    const hourData: EVChargingData = {
      hour,
      solarGeneration: solar,
      evDemand: demand,
      energySource: source,
      batterySoC: newBatterySoC,
      co2Saved: newCO2Total,
      vehiclesCharging: vehicles,
      gridCost,
    };
    
    setBatterySoC(newBatterySoC);
    setTotalCO2Saved(newCO2Total);
    setCurrentData(hourData);
    setData(prev => [...prev.slice(-23), hourData]); // Keep last 24 hours
    
    return hourData;
  }, [batterySoC, totalCO2Saved, settings]);

  useEffect(() => {
    if (!isRunning) return;
    
    const interval = setInterval(() => {
      setCurrentHour(prev => {
        const nextHour = (prev + 1) % 24;
        simulateHour(nextHour);
        return nextHour;
      });
    }, 2000 / speed); // Base speed: 2 seconds per hour
    
    return () => clearInterval(interval);
  }, [isRunning, speed, simulateHour]);

  const startSimulation = () => {
    setIsRunning(true);
    if (!currentData) {
      simulateHour(currentHour);
    }
  };

  const pauseSimulation = () => setIsRunning(false);

  const resetSimulation = () => {
    setIsRunning(false);
    setCurrentHour(getCurrentISTHour());
    setData([]);
    setCurrentData(null);
    setBatterySoC(settings.batteryCapacity * 0.5);
    setTotalCO2Saved(0);
  };

  const jumpToHour = (hour: number) => {
    setCurrentHour(hour);
    simulateHour(hour);
  };

  return {
    currentHour,
    currentData,
    data,
    isRunning,
    speed,
    settings,
    startSimulation,
    pauseSimulation,
    resetSimulation,
    setSpeed,
    jumpToHour,
  };
};
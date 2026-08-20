/**
 * Single Mock Data Service Module
 * Implements the Firestore schema exactly and provides state management,
 * initial data seeding with all 4 node states, and reactive listeners.
 */

import {
  Farm,
  House,
  SensorNode,
  Reading,
  BioacousticEvent,
  WelfareScore,
  Alert,
  Recommendation,
  AIPrediction,
  UserProfile,
  SystemDiagnostics,
  ParameterType,
} from '../types.ts';

// Initial Seed Data
const INITIAL_FARMS: Farm[] = [
  {
    farmId: 'farm-emerald-ridge',
    ownerId: 'user-default-1',
    name: 'Emerald Ridge Poultry Estate',
    location: 'Bulusan Valley, Region V',
    timezone: 'Asia/Manila (UTC+8)',
  },
  {
    farmId: 'farm-highland-valley',
    ownerId: 'user-default-1',
    name: 'Highland Crest Agro Broilers',
    location: 'Lipata Foothills, Sector 3',
    timezone: 'Asia/Manila (UTC+8)',
  },
];

const INITIAL_HOUSES: House[] = [
  {
    houseId: 'house-01',
    farmId: 'farm-emerald-ridge',
    name: 'Broiler House 01 (Tunnel Vent)',
    dimensions: '120m × 16m (1,920 m²)',
    flockAgeDays: 24,
    birdCount: 22500,
    breed: 'Cobb 500 Fast Feeder',
  },
  {
    houseId: 'house-02',
    farmId: 'farm-emerald-ridge',
    name: 'Broiler House 02 (Cross Vent)',
    dimensions: '100m × 14m (1,400 m²)',
    flockAgeDays: 12,
    birdCount: 16000,
    breed: 'Ross 308 Hardy',
  },
  {
    houseId: 'house-03',
    farmId: 'farm-highland-valley',
    name: 'House Alpha - Breeder Pen',
    dimensions: '80m × 12m (960 m²)',
    flockAgeDays: 38,
    birdCount: 8500,
    breed: 'Hubbard Classic',
  },
];

// Seed nodes with all 4 states: live, stale, offline, error
const INITIAL_NODES: SensorNode[] = [
  {
    nodeId: 'node-h1-01',
    houseId: 'house-01',
    zone: 'Zone 1 — Inlet & Brooder Front',
    hardwareVersion: 'CG-EdgeNode v2.4 (LoRaWAN)',
    deviceKey: '0x7E3A-99B1-2041',
    lastSeen: new Date(Date.now() - 1000 * 30).toISOString(), // 30s ago -> Live
    status: 'live',
    batteryLevel: 94,
    signalStrengthDbm: -64,
    coordinates: { x: 18, y: 35 },
    sensorHealth: {
      tempHumidity: 'healthy',
      gasSensors: 'healthy',
      litterProbe: 'healthy',
      bioacousticMic: 'healthy',
    },
  },
  {
    nodeId: 'node-h1-02',
    houseId: 'house-01',
    zone: 'Zone 2 — Mid-House Tunnel Core',
    hardwareVersion: 'CG-EdgeNode v2.4 (LoRaWAN)',
    deviceKey: '0x7E3A-99B1-2042',
    lastSeen: new Date(Date.now() - 1000 * 60 * 18).toISOString(), // 18m ago -> Stale
    status: 'stale',
    batteryLevel: 68,
    signalStrengthDbm: -79,
    coordinates: { x: 50, y: 48 },
    sensorHealth: {
      tempHumidity: 'healthy',
      gasSensors: 'warning',
      litterProbe: 'healthy',
      bioacousticMic: 'healthy',
    },
  },
  {
    nodeId: 'node-h1-03',
    houseId: 'house-01',
    zone: 'Zone 3 — Exhaust Exhaust Wall (South)',
    hardwareVersion: 'CG-EdgeNode v2.4 (LoRaWAN)',
    deviceKey: '0x7E3A-99B1-2043',
    lastSeen: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(), // 4h ago -> Offline
    status: 'offline',
    batteryLevel: 12,
    signalStrengthDbm: -98,
    coordinates: { x: 82, y: 62 },
    sensorHealth: {
      tempHumidity: 'fault',
      gasSensors: 'fault',
      litterProbe: 'fault',
      bioacousticMic: 'fault',
    },
  },
  {
    nodeId: 'node-h1-04',
    houseId: 'house-01',
    zone: 'Zone 4 — Feed Line & Drinker West',
    hardwareVersion: 'CG-EdgeNode v2.4 (LoRaWAN)',
    deviceKey: '0x7E3A-99B1-2044',
    lastSeen: new Date(Date.now() - 1000 * 45).toISOString(),
    status: 'error', // Hardware Error / Calibration Fault
    batteryLevel: 88,
    signalStrengthDbm: -72,
    coordinates: { x: 45, y: 80 },
    sensorHealth: {
      tempHumidity: 'healthy',
      gasSensors: 'fault',
      litterProbe: 'warning',
      bioacousticMic: 'healthy',
    },
  },
  {
    nodeId: 'node-h2-01',
    houseId: 'house-02',
    zone: 'Zone A — Main Pen Center',
    hardwareVersion: 'CG-EdgeNode v2.4 (LoRaWAN)',
    deviceKey: '0x88F1-44C2-1011',
    lastSeen: new Date(Date.now() - 1000 * 20).toISOString(),
    status: 'live',
    batteryLevel: 98,
    signalStrengthDbm: -58,
    coordinates: { x: 30, y: 50 },
    sensorHealth: {
      tempHumidity: 'healthy',
      gasSensors: 'healthy',
      litterProbe: 'healthy',
      bioacousticMic: 'healthy',
    },
  },
  {
    nodeId: 'node-h2-02',
    houseId: 'house-02',
    zone: 'Zone B — Rear Evaporative Pad',
    hardwareVersion: 'CG-EdgeNode v2.4 (LoRaWAN)',
    deviceKey: '0x88F1-44C2-1012',
    lastSeen: new Date(Date.now() - 1000 * 40).toISOString(),
    status: 'live',
    batteryLevel: 85,
    signalStrengthDbm: -69,
    coordinates: { x: 75, y: 50 },
    sensorHealth: {
      tempHumidity: 'healthy',
      gasSensors: 'healthy',
      litterProbe: 'healthy',
      bioacousticMic: 'healthy',
    },
  },
];

// Initial Readings
const INITIAL_READINGS: Reading[] = [
  // House 01 - Node 01 (Live)
  { id: 'r1', nodeId: 'node-h1-01', houseId: 'house-01', parameter: 'temperature', value: 29.4, unit: '°C', timestamp: new Date(Date.now() - 1000 * 30).toISOString() },
  { id: 'r2', nodeId: 'node-h1-01', houseId: 'house-01', parameter: 'humidity', value: 68.2, unit: '%', timestamp: new Date(Date.now() - 1000 * 30).toISOString() },
  { id: 'r3', nodeId: 'node-h1-01', houseId: 'house-01', parameter: 'nh3', value: 16.8, unit: 'ppm', timestamp: new Date(Date.now() - 1000 * 30).toISOString() },
  { id: 'r4', nodeId: 'node-h1-01', houseId: 'house-01', parameter: 'co2', value: 2150, unit: 'ppm', timestamp: new Date(Date.now() - 1000 * 30).toISOString() },
  { id: 'r5', nodeId: 'node-h1-01', houseId: 'house-01', parameter: 'moisture', value: 34.5, unit: '%', timestamp: new Date(Date.now() - 1000 * 30).toISOString() },

  // House 01 - Node 02 (Stale - last reported 18m ago)
  { id: 'r6', nodeId: 'node-h1-02', houseId: 'house-01', parameter: 'temperature', value: 31.8, unit: '°C', timestamp: new Date(Date.now() - 1000 * 60 * 18).toISOString() },
  { id: 'r7', nodeId: 'node-h1-02', houseId: 'house-01', parameter: 'humidity', value: 74.0, unit: '%', timestamp: new Date(Date.now() - 1000 * 60 * 18).toISOString() },
  { id: 'r8', nodeId: 'node-h1-02', houseId: 'house-01', parameter: 'nh3', value: 21.4, unit: 'ppm', timestamp: new Date(Date.now() - 1000 * 60 * 18).toISOString() },
  { id: 'r9', nodeId: 'node-h1-02', houseId: 'house-01', parameter: 'co2', value: 2840, unit: 'ppm', timestamp: new Date(Date.now() - 1000 * 60 * 18).toISOString() },
  { id: 'r10', nodeId: 'node-h1-02', houseId: 'house-01', parameter: 'moisture', value: 46.2, unit: '%', timestamp: new Date(Date.now() - 1000 * 60 * 18).toISOString() },

  // House 01 - Node 04 (Error state)
  { id: 'r11', nodeId: 'node-h1-04', houseId: 'house-01', parameter: 'temperature', value: 28.9, unit: '°C', timestamp: new Date(Date.now() - 1000 * 45).toISOString() },
  { id: 'r12', nodeId: 'node-h1-04', houseId: 'house-01', parameter: 'humidity', value: 65.1, unit: '%', timestamp: new Date(Date.now() - 1000 * 45).toISOString() },

  // House 02 - Node 01
  { id: 'r13', nodeId: 'node-h2-01', houseId: 'house-02', parameter: 'temperature', value: 27.2, unit: '°C', timestamp: new Date(Date.now() - 1000 * 20).toISOString() },
  { id: 'r14', nodeId: 'node-h2-01', houseId: 'house-02', parameter: 'humidity', value: 58.6, unit: '%', timestamp: new Date(Date.now() - 1000 * 20).toISOString() },
  { id: 'r15', nodeId: 'node-h2-01', houseId: 'house-02', parameter: 'nh3', value: 9.1, unit: 'ppm', timestamp: new Date(Date.now() - 1000 * 20).toISOString() },
  { id: 'r16', nodeId: 'node-h2-01', houseId: 'house-02', parameter: 'co2', value: 1420, unit: 'ppm', timestamp: new Date(Date.now() - 1000 * 20).toISOString() },
  { id: 'r17', nodeId: 'node-h2-01', houseId: 'house-02', parameter: 'moisture', value: 24.0, unit: '%', timestamp: new Date(Date.now() - 1000 * 20).toISOString() },
];

const INITIAL_BIOACOUSTIC_EVENTS: BioacousticEvent[] = [
  {
    id: 'bio-1',
    nodeId: 'node-h1-01',
    houseId: 'house-01',
    classification: 'normal',
    confidence: 0.94,
    frequencyHz: 3100,
    amplitudeDb: 58,
    timestamp: new Date(Date.now() - 1000 * 60 * 2).toISOString(),
    note: 'Uniform feeding & resting vocalizations detected',
  },
  {
    id: 'bio-2',
    nodeId: 'node-h1-02',
    houseId: 'house-01',
    classification: 'distress',
    confidence: 0.81,
    frequencyHz: 4200,
    amplitudeDb: 73,
    timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    note: 'Elevated vocalization cluster indicating thermal discomfort',
  },
  {
    id: 'bio-3',
    nodeId: 'node-h2-01',
    houseId: 'house-02',
    classification: 'normal',
    confidence: 0.97,
    frequencyHz: 2900,
    amplitudeDb: 54,
    timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    note: 'Stable baseline chirping',
  },
];

const INITIAL_WELFARE_SCORES: WelfareScore[] = [
  {
    id: 'ws-h1',
    houseId: 'house-01',
    score: 76,
    breakdown: {
      environmental: 72, // 60%
      bioacoustic: 81,   // 25%
      visual: 84,        // 15%
    },
    statusLevel: 'moderate',
    summary: 'Moderate Thermal Discomfort — NH₃ elevated in Zone 2',
    timestamp: new Date(Date.now() - 1000 * 60 * 3).toISOString(),
  },
  {
    id: 'ws-h2',
    houseId: 'house-02',
    score: 92,
    breakdown: {
      environmental: 94,
      bioacoustic: 90,
      visual: 88,
    },
    statusLevel: 'optimal',
    summary: 'Flock Environment is within Ideal Comfort Envelope',
    timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
  },
  {
    id: 'ws-h3',
    houseId: 'house-03',
    score: 61,
    breakdown: {
      environmental: 58,
      bioacoustic: 64,
      visual: 68,
    },
    statusLevel: 'critical',
    summary: 'High Heat & Ammonia Warning in Rear Perimeter',
    timestamp: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
  },
];

const INITIAL_ALERTS: Alert[] = [
  {
    alertId: 'alt-101',
    houseId: 'house-01',
    type: 'emergency',
    severity: 'high',
    title: 'Elevated NH₃ (Ammonia) in Zone 2',
    message: 'NH₃ concentration reached 21.4 ppm in Zone 2. Prolonged exposure causes respiratory stress in birds.',
    sourceNodeId: 'node-h1-02',
    timestamp: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
    acknowledged: false,
    relatedParameter: 'nh3',
    triggerValue: '21.4 ppm',
    relatedRecId: 'rec-01',
  },
  {
    alertId: 'alt-102',
    houseId: 'house-01',
    type: 'early-warning',
    severity: 'medium',
    title: 'Rising CO₂ Accumulation Near Inlets',
    message: 'CO₂ levels climbing at +180 ppm/hr in Zone 1. Approaching recommended upper bound of 2,200 ppm.',
    sourceNodeId: 'node-h1-01',
    timestamp: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
    acknowledged: false,
    relatedParameter: 'co2',
    triggerValue: '2,150 ppm',
    relatedRecId: 'rec-02',
  },
  {
    alertId: 'alt-103',
    houseId: 'house-01',
    type: 'emergency',
    severity: 'critical',
    title: 'Sensor Node Disconnected (Exhaust Wall)',
    message: 'Node-H1-03 telemetry missing for over 4 hours. Battery depleted or LoRa packet drop.',
    sourceNodeId: 'node-h1-03',
    timestamp: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
    acknowledged: true,
  },
  {
    alertId: 'alt-104',
    houseId: 'house-01',
    type: 'early-warning',
    severity: 'low',
    title: 'Litter Moisture Approaching Wet Threshold',
    message: 'Moisture in Zone 2 measured at 46.2%. Risk of footpad dermatitis if moisture exceeds 50%.',
    sourceNodeId: 'node-h1-02',
    timestamp: new Date(Date.now() - 1000 * 60 * 320).toISOString(),
    acknowledged: true,
    relatedParameter: 'moisture',
    triggerValue: '46.2%',
  },
];

// Note: Recommendations must be zone/node-based only (never reference physical actuators like "Fan 2")
const INITIAL_RECOMMENDATIONS: Recommendation[] = [
  {
    recId: 'rec-01',
    houseId: 'house-01',
    text: 'Increase cross-ventilation exchange in Zone 2 to disperse trapped ammonia gas and refresh litter air layer.',
    triggerReading: 'Triggered by rising NH₃ (21.4 ppm) near Node 2',
    zone: 'Zone 2 (Mid-House)',
    impact: 'high',
    timestamp: new Date(Date.now() - 1000 * 60 * 17).toISOString(),
    status: 'pending',
  },
  {
    recId: 'rec-02',
    houseId: 'house-01',
    text: 'Adjust inlet baffle opening angles near Zone 1 to enhance air throw toward center floor and reduce CO₂ stratification.',
    triggerReading: 'Triggered by steady CO₂ rise (2,150 ppm) near Node 1',
    zone: 'Zone 1 (Brooder Front)',
    impact: 'medium',
    timestamp: new Date(Date.now() - 1000 * 60 * 40).toISOString(),
    status: 'pending',
  },
  {
    recId: 'rec-03',
    houseId: 'house-01',
    text: 'Inspect water drinker nipple pressure along Zone 4 to prevent localized litter dampening.',
    triggerReading: 'Triggered by increasing moisture gradient (46.2%) in Zone 2/4',
    zone: 'Zone 4 (Feed & Drinker Line)',
    impact: 'low',
    timestamp: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    status: 'done',
  },
];

const INITIAL_AI_PREDICTIONS: AIPrediction[] = [
  {
    id: 'pred-1',
    houseId: 'house-01',
    title: 'Elevated Heat-Stress Risk Expected This Afternoon',
    description: 'Ambient external temperature trend indicates a 3.5°C peak between 13:00 - 15:30. Combined indoor humidity will elevate THI index into moderate stress zone.',
    severity: 'elevated',
    timeframe: 'Next 3-5 Hours',
    confidenceScore: 89,
    recommendedZone: 'Zone 2 & Zone 3 (Exhaust End)',
  },
  {
    id: 'pred-2',
    houseId: 'house-01',
    title: 'Litter Ammonia Volatilization Window',
    description: 'Current relative humidity (68%) coupled with rising pen floor warmth will accelerate uric acid microbial breakdown unless air exchange is stepped up.',
    severity: 'moderate',
    timeframe: 'Next 2 Hours',
    confidenceScore: 84,
    recommendedZone: 'Zone 2 (Mid-Pen)',
  },
  {
    id: 'pred-3',
    houseId: 'house-01',
    title: 'Flock Acoustic Activity Nominal for Day 24',
    description: 'Vocalization frequency curve matches healthy baseline feed/water foraging rhythm with no respiratory rales or distress wheezing detected.',
    severity: 'advisory',
    timeframe: '24-Hour Horizon',
    confidenceScore: 95,
    recommendedZone: 'All Monitored Zones',
  },
];

const INITIAL_USER: UserProfile = {
  uid: 'user-default-1',
  name: 'Rodrigo Mendoza',
  email: 'rodrigo.mendoza@emeraldagro.ph',
  farmIds: ['farm-emerald-ridge', 'farm-highland-valley'],
  role: 'Farmer',
  phone: '+63 917 554 9081',
  notificationsEnabled: true,
  smsAlertsEnabled: true,
};

const INITIAL_DIAGNOSTICS: SystemDiagnostics = {
  sensorHealth: 'warning',
  networkHealth: 'healthy',
  edgeAiHealth: 'healthy',
  lastChecked: new Date(Date.now() - 1000 * 60 * 4).toISOString(),
  loraMeshGateway: 'Gateway GW-SX1302 (Ch 915.2 MHz - RSSI -67 dBm)',
  activeSensorsCount: 3,
  totalSensorsCount: 4,
  edgeInferenceLatencyMs: 42,
};

// Historical generation helper
export function generateHistoricalReadings(houseId: string, hours: number = 24) {
  const points: Array<{ time: string; temp: number; humidity: number; nh3: number; co2: number; moisture: number }> = [];
  const now = Date.now();
  const step = (hours * 3600 * 1000) / 20;

  for (let i = 20; i >= 0; i--) {
    const t = new Date(now - i * step);
    const hour = t.getHours();
    
    // Natural diurnal curve
    const dayCurve = Math.sin(((hour - 6) / 24) * Math.PI * 2);
    const temp = Number((28.5 + dayCurve * 4.2 + (Math.random() * 0.8 - 0.4)).toFixed(1));
    const humidity = Number((66 - dayCurve * 12 + (Math.random() * 2 - 1)).toFixed(1));
    const nh3 = Number((14 + (20 - i) * 0.35 + (Math.random() * 1.5 - 0.75)).toFixed(1));
    const co2 = Math.round(1800 + (20 - i) * 35 + (Math.random() * 150 - 75));
    const moisture = Number((32 + (20 - i) * 0.2 + (Math.random() * 0.6 - 0.3)).toFixed(1));

    const timeLabel = t.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    points.push({
      time: timeLabel,
      temp: Math.max(21, Math.min(38, temp)),
      humidity: Math.max(40, Math.min(85, humidity)),
      nh3: Math.max(2, Math.min(25, nh3)),
      co2: Math.max(400, Math.min(4800, co2)),
      moisture: Math.max(10, Math.min(60, moisture)),
    });
  }
  return points;
}

// Service State
class MockDataService {
  private farms: Farm[] = [...INITIAL_FARMS];
  private houses: House[] = [...INITIAL_HOUSES];
  private nodes: SensorNode[] = [...INITIAL_NODES];
  private readings: Reading[] = [...INITIAL_READINGS];
  private bioacousticEvents: BioacousticEvent[] = [...INITIAL_BIOACOUSTIC_EVENTS];
  private welfareScores: WelfareScore[] = [...INITIAL_WELFARE_SCORES];
  private alerts: Alert[] = [...INITIAL_ALERTS];
  private recommendations: Recommendation[] = [...INITIAL_RECOMMENDATIONS];
  private predictions: AIPrediction[] = [...INITIAL_AI_PREDICTIONS];
  private user: UserProfile = { ...INITIAL_USER };
  private diagnostics: SystemDiagnostics = { ...INITIAL_DIAGNOSTICS };
  
  private activeFarmId: string = 'farm-emerald-ridge';
  private activeHouseId: string = 'house-01';
  private isOnline: boolean = true;
  private dataSourceMode: 'simulated' | 'live' = 'simulated';
  private lastSyncedTime: Date = new Date();

  private listeners: Set<() => void> = new Set();
  private liveTickerInterval: any = null;

  constructor() {
    this.startLiveSimulation();
  }

  // Subscription pattern for React state syncing
  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.listeners.forEach((fn) => fn());
  }

  // Live simulation background loop
  public startLiveSimulation() {
    if (this.liveTickerInterval) return;
    this.liveTickerInterval = setInterval(() => {
      if (!this.isOnline) return;

      // Jitter live node values slightly
      this.readings = this.readings.map((r) => {
        if (r.nodeId === 'node-h1-01' || r.nodeId === 'node-h2-01') {
          let delta = 0;
          if (r.parameter === 'temperature') delta = (Math.random() * 0.4 - 0.2);
          else if (r.parameter === 'humidity') delta = (Math.random() * 0.8 - 0.4);
          else if (r.parameter === 'nh3') delta = (Math.random() * 0.3 - 0.15);
          else if (r.parameter === 'co2') delta = Math.round(Math.random() * 20 - 10);
          else if (r.parameter === 'moisture') delta = (Math.random() * 0.2 - 0.1);

          let newVal = Number((r.value + delta).toFixed(1));
          if (r.parameter === 'co2') newVal = Math.round(newVal);
          return {
            ...r,
            value: newVal,
            timestamp: new Date().toISOString(),
          };
        }
        return r;
      });

      // Update node last seen for live nodes
      this.nodes = this.nodes.map((n) => {
        if (n.status === 'live') {
          return { ...n, lastSeen: new Date().toISOString() };
        }
        return n;
      });

      this.lastSyncedTime = new Date();
      this.notify();
    }, 4000);
  }

  public stopLiveSimulation() {
    if (this.liveTickerInterval) {
      clearInterval(this.liveTickerInterval);
      this.liveTickerInterval = null;
    }
  }

  // Getters
  public getFarms(): Farm[] {
    return [...this.farms];
  }

  public getHouses(farmId?: string): House[] {
    const targetFarm = farmId || this.activeFarmId;
    return this.houses.filter((h) => h.farmId === targetFarm);
  }

  public getAllHouses(): House[] {
    return [...this.houses];
  }

  public getActiveFarm(): Farm {
    return this.farms.find((f) => f.farmId === this.activeFarmId) || this.farms[0];
  }

  public getActiveHouse(): House {
    return this.houses.find((h) => h.houseId === this.activeHouseId) || this.houses[0];
  }

  public getNodes(houseId?: string): SensorNode[] {
    const targetHouse = houseId || this.activeHouseId;
    return this.nodes.filter((n) => n.houseId === targetHouse);
  }

  public getNodeById(nodeId: string): SensorNode | undefined {
    return this.nodes.find((n) => n.nodeId === nodeId);
  }

  public getReadings(houseId?: string): Reading[] {
    const targetHouse = houseId || this.activeHouseId;
    return this.readings.filter((r) => r.houseId === targetHouse);
  }

  public getReadingsByNode(nodeId: string): Reading[] {
    return this.readings.filter((r) => r.nodeId === nodeId);
  }

  public getWelfareScore(houseId?: string): WelfareScore {
    const targetHouse = houseId || this.activeHouseId;
    const ws = this.welfareScores.find((w) => w.houseId === targetHouse);
    return (
      ws || {
        houseId: targetHouse,
        score: 85,
        breakdown: { environmental: 88, bioacoustic: 85, visual: 80 },
        statusLevel: 'optimal',
        summary: 'Flock Environment is within Safe Parameters',
        timestamp: new Date().toISOString(),
      }
    );
  }

  public getBioacousticEvents(houseId?: string): BioacousticEvent[] {
    const targetHouse = houseId || this.activeHouseId;
    return this.bioacousticEvents.filter((b) => b.houseId === targetHouse);
  }

  public getAlerts(houseId?: string): Alert[] {
    const targetHouse = houseId || this.activeHouseId;
    return this.alerts.filter((a) => a.houseId === targetHouse);
  }

  public getUnacknowledgedAlertsCount(houseId?: string): number {
    const alerts = this.getAlerts(houseId);
    return alerts.filter((a) => !a.acknowledged).length;
  }

  public getRecommendations(houseId?: string): Recommendation[] {
    const targetHouse = houseId || this.activeHouseId;
    return this.recommendations.filter((r) => r.houseId === targetHouse);
  }

  public getPredictions(houseId?: string): AIPrediction[] {
    const targetHouse = houseId || this.activeHouseId;
    return this.predictions.filter((p) => p.houseId === targetHouse);
  }

  public getUser(): UserProfile {
    return { ...this.user };
  }

  public getDiagnostics(): SystemDiagnostics {
    return { ...this.diagnostics };
  }

  public getIsOnline(): boolean {
    return this.isOnline;
  }

  public getDataSourceMode(): 'simulated' | 'live' {
    return this.dataSourceMode;
  }

  public getLastSyncedTime(): Date {
    return this.lastSyncedTime;
  }

  // Actions / Mutations
  public setActiveFarm(farmId: string) {
    this.activeFarmId = farmId;
    const availableHouses = this.getHouses(farmId);
    if (availableHouses.length > 0) {
      this.activeHouseId = availableHouses[0].houseId;
    }
    this.notify();
  }

  public setActiveHouse(houseId: string) {
    this.activeHouseId = houseId;
    this.notify();
  }

  public toggleOnlineStatus(forceState?: boolean) {
    this.isOnline = typeof forceState === 'boolean' ? forceState : !this.isOnline;
    if (this.isOnline) {
      this.lastSyncedTime = new Date();
    }
    this.notify();
  }

  public setDataSourceMode(mode: 'simulated' | 'live') {
    this.dataSourceMode = mode;
    this.notify();
  }

  public acknowledgeAlert(alertId: string) {
    this.alerts = this.alerts.map((a) => (a.alertId === alertId ? { ...a, acknowledged: true } : a));
    this.notify();
  }

  public acknowledgeAllAlerts() {
    this.alerts = this.alerts.map((a) => ({ ...a, acknowledged: true }));
    this.notify();
  }

  public markRecommendationDone(recId: string) {
    this.recommendations = this.recommendations.map((r) => (r.recId === recId ? { ...r, status: 'done' } : r));
    this.notify();
  }

  public calibrateNode(nodeId: string) {
    this.nodes = this.nodes.map((n) => {
      if (n.nodeId === nodeId) {
        return {
          ...n,
          status: 'live',
          lastSeen: new Date().toISOString(),
          sensorHealth: {
            tempHumidity: 'healthy',
            gasSensors: 'healthy',
            litterProbe: 'healthy',
            bioacousticMic: 'healthy',
          },
        };
      }
      return n;
    });
    this.notify();
  }

  public runNodeDiagnostic(nodeId: string): Promise<boolean> {
    return new Promise((resolve) => {
      setTimeout(() => {
        this.nodes = this.nodes.map((n) => {
          if (n.nodeId === nodeId) {
            return {
              ...n,
              lastSeen: new Date().toISOString(),
              status: n.status === 'offline' ? 'stale' : n.status === 'error' ? 'live' : n.status,
            };
          }
          return n;
        });
        this.notify();
        resolve(true);
      }, 1200);
    });
  }

  public runSystemDiagnostic(): Promise<SystemDiagnostics> {
    return new Promise((resolve) => {
      setTimeout(() => {
        this.diagnostics = {
          sensorHealth: 'healthy',
          networkHealth: 'healthy',
          edgeAiHealth: 'healthy',
          lastChecked: new Date().toISOString(),
          loraMeshGateway: 'Gateway GW-SX1302 (Ch 915.2 MHz - RSSI -62 dBm)',
          activeSensorsCount: this.nodes.filter((n) => n.status === 'live').length + 1,
          totalSensorsCount: this.nodes.length,
          edgeInferenceLatencyMs: Math.floor(35 + Math.random() * 15),
        };
        this.notify();
        resolve(this.diagnostics);
      }, 1500);
    });
  }

  public addHouse(house: Omit<House, 'houseId'>): House {
    const newHouse: House = {
      ...house,
      houseId: `house-${Date.now().toString().slice(-4)}`,
    };
    this.houses.push(newHouse);
    this.setActiveHouse(newHouse.houseId);
    this.notify();
    return newHouse;
  }

  public updateHouse(houseId: string, updates: Partial<House>) {
    this.houses = this.houses.map((h) => (h.houseId === houseId ? { ...h, ...updates } : h));
    this.notify();
  }

  public removeHouse(houseId: string) {
    this.houses = this.houses.filter((h) => h.houseId !== houseId);
    if (this.activeHouseId === houseId) {
      const remaining = this.getHouses();
      if (remaining.length > 0) {
        this.activeHouseId = remaining[0].houseId;
      }
    }
    this.notify();
  }

  public updateUserProfile(updates: Partial<UserProfile>) {
    this.user = { ...this.user, ...updates };
    this.notify();
  }
}

export const mockDataService = new MockDataService();

/**
 * CoopGuard - Poultry Farm IoT Monitor Data Types
 * Mirrors the Firestore Data Model schema exactly.
 */

export interface Farm {
  farmId: string;
  ownerId: string;
  name: string;
  location: string;
  timezone?: string;
}

export interface House {
  houseId: string;
  farmId: string;
  name: string;
  dimensions: string; // e.g., "120m x 15m" or "500ft x 50ft"
  flockAgeDays?: number;
  birdCount?: number;
  breed?: string;
}

export type NodeStatus = 'live' | 'stale' | 'offline' | 'error';

export interface SensorNode {
  nodeId: string;
  houseId: string;
  zone: string; // e.g., "Zone A - Brooder North"
  hardwareVersion: string;
  deviceKey: string;
  lastSeen: string; // ISO string
  status: NodeStatus;
  batteryLevel?: number; // percentage
  signalStrengthDbm?: number; // e.g. -68 dBm
  coordinates: { x: number; y: number }; // percentage on top-down house map (0-100)
  sensorHealth: {
    tempHumidity: 'healthy' | 'warning' | 'fault';
    gasSensors: 'healthy' | 'warning' | 'fault';
    litterProbe: 'healthy' | 'warning' | 'fault';
    bioacousticMic: 'healthy' | 'warning' | 'fault';
  };
}

export type ParameterType = 'temperature' | 'humidity' | 'nh3' | 'co2' | 'moisture';

export interface Reading {
  id?: string;
  nodeId: string;
  houseId: string;
  parameter: ParameterType;
  value: number;
  unit: string;
  timestamp: string; // ISO string
}

export type BioacousticClassification = 'normal' | 'distress' | 'disease-indicator';

export interface BioacousticEvent {
  id: string;
  nodeId: string;
  houseId: string;
  classification: BioacousticClassification;
  confidence: number; // 0.0 - 1.0
  frequencyHz?: number;
  amplitudeDb?: number;
  timestamp: string;
  note?: string;
}

export interface WelfareBreakdown {
  environmental: number; // 0 - 100 (60% weight)
  bioacoustic: number;   // 0 - 100 (25% weight)
  visual: number;        // 0 - 100 (15% weight)
}

export interface WelfareScore {
  id?: string;
  houseId: string;
  score: number; // 0 - 100 weighted
  breakdown: WelfareBreakdown;
  statusLevel: 'optimal' | 'moderate' | 'critical';
  summary: string;
  timestamp: string;
}

export type AlertType = 'early-warning' | 'emergency';
export type AlertSeverity = 'low' | 'medium' | 'high' | 'critical';

export interface Alert {
  alertId: string;
  houseId: string;
  type: AlertType;
  severity: AlertSeverity;
  title: string;
  message: string;
  sourceNodeId: string;
  timestamp: string;
  acknowledged: boolean;
  relatedParameter?: ParameterType;
  triggerValue?: string;
  relatedRecId?: string;
}

export type RecommendationStatus = 'pending' | 'done';

export interface Recommendation {
  recId: string;
  houseId: string;
  text: string;
  triggerReading: string;
  zone: string;
  impact: 'high' | 'medium' | 'low';
  timestamp: string;
  status: RecommendationStatus;
}

export interface AIPrediction {
  id: string;
  houseId: string;
  title: string;
  description: string;
  severity: 'advisory' | 'moderate' | 'elevated' | 'critical';
  timeframe: string; // e.g. "Next 2-4 hours", "This afternoon"
  confidenceScore: number; // 0-100%
  recommendedZone: string;
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  farmIds: string[];
  role: 'Farmer' | 'Farm Owner' | 'Agritech Specialist';
  phone?: string;
  notificationsEnabled: boolean;
  smsAlertsEnabled: boolean;
}

export interface SystemDiagnostics {
  sensorHealth: 'healthy' | 'warning' | 'degraded';
  networkHealth: 'healthy' | 'warning' | 'degraded';
  edgeAiHealth: 'healthy' | 'warning' | 'degraded';
  lastChecked: string;
  loraMeshGateway: string;
  activeSensorsCount: number;
  totalSensorsCount: number;
  edgeInferenceLatencyMs: number;
}

import React, { useState } from 'react';
import {
  Thermometer,
  Droplets,
  Wind,
  CloudFog,
  Layers,
  Volume2,
  TrendingUp,
  TrendingDown,
  Minus,
  AlertTriangle,
  MapPin,
  RefreshCw,
  Clock,
  ShieldCheck,
  AlertOctagon,
  ClipboardList,
  CheckCircle2,
  X,
  BellRing,
  ChevronRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { ParameterType, NodeStatus } from '../types.ts';

export const HomeScreen: React.FC = () => {
  const {
    activeHouse,
    welfareScore,
    nodes,
    readings,
    alerts,
    unreadAlertsCount,
    isOnline,
    lastSyncedTime,
    setActiveTab,
    setAnalyticsSubTab,
    navigateToAnalyticsParameter,
  } = useApp();

  // Barn Walk Logger Modal State
  const [isBarnWalkModalOpen, setIsBarnWalkModalOpen] = useState<boolean>(false);
  const [mortalityCount, setMortalityCount] = useState<number>(2);
  const [litterQuality, setLitterQuality] = useState<'dry-friable' | 'moderate' | 'caked'>('dry-friable');
  const [drinkerLineStatus, setDrinkerLineStatus] = useState<'normal' | 'dripping' | 'low-pressure'>('normal');
  const [barnWalkSaved, setBarnWalkSaved] = useState<boolean>(false);

  // Siren / Alarm Test state
  const [isAlarmTesting, setIsAlarmTesting] = useState<boolean>(false);

  // Pick representative reading per parameter for the active house
  const getParamInfo = (param: ParameterType) => {
    const paramReadings = readings.filter((r) => r.parameter === param);
    if (paramReadings.length === 0) {
      return { value: '--', unit: '', status: 'offline' as NodeStatus, trend: 'steady' as const };
    }

    const firstReading = paramReadings[0];
    const sourceNode = nodes.find((n) => n.nodeId === firstReading.nodeId);
    const nodeStatus: NodeStatus = sourceNode ? sourceNode.status : 'live';

    return {
      value: firstReading.value,
      unit: firstReading.unit,
      status: nodeStatus,
      trend: param === 'nh3' || param === 'co2' ? ('up' as const) : param === 'temperature' ? ('up' as const) : ('steady' as const),
    };
  };

  const tempInfo = getParamInfo('temperature');
  const humInfo = getParamInfo('humidity');
  const nh3Info = getParamInfo('nh3');
  const co2Info = getParamInfo('co2');
  const moistInfo = getParamInfo('moisture');

  // Bioacoustic summary
  const distressedNodes = nodes.filter((n) => n.sensorHealth.bioacousticMic === 'warning' || n.sensorHealth.bioacousticMic === 'fault');
  const bioStatus = distressedNodes.length > 0 ? 'High Distress Calls' : 'Normal / Calm';

  // Format time since last sync
  const getSyncText = () => {
    if (!isOnline) {
      return 'Offline (local data cached)';
    }
    const diffSec = Math.floor((Date.now() - new Date(lastSyncedTime).getTime()) / 1000);
    if (diffSec < 10) return 'Updated just now';
    if (diffSec < 60) return `Updated ${diffSec}s ago`;
    const diffMin = Math.floor(diffSec / 60);
    return `Updated ${diffMin} min ago`;
  };

  // Welfare score styling (clean and simple)
  const getWelfareBadge = () => {
    const score = welfareScore.score;
    if (score >= 85) {
      return {
        badgeBg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        statusText: 'Optimal Comfort',
        icon: ShieldCheck,
      };
    }
    if (score >= 70) {
      return {
        badgeBg: 'bg-amber-50 text-amber-800 border-amber-200',
        statusText: 'Moderate Caution',
        icon: AlertTriangle,
      };
    }
    return {
      badgeBg: 'bg-red-50 text-red-800 border-red-200',
      statusText: 'Needs Attention',
      icon: AlertOctagon,
    };
  };

  const welfareConfig = getWelfareBadge();
  const WelfareIcon = welfareConfig.icon;

  // Unacknowledged top alert
  const unackAlert = alerts.find((a) => !a.acknowledged);

  const handleSaveBarnWalk = () => {
    setBarnWalkSaved(true);
    setTimeout(() => {
      setBarnWalkSaved(false);
      setIsBarnWalkModalOpen(false);
    }, 1000);
  };

  const handleTestAlarm = () => {
    setIsAlarmTesting(true);
    setTimeout(() => {
      setIsAlarmTesting(false);
    }, 2000);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 text-slate-800 p-3.5 space-y-3 pb-8">
      {/* 1. Flock & Barn Summary Card */}
      <section
        id="flock-vitality-card"
        className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3"
      >
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
              Active Flock
            </div>
            <h2 className="text-base font-bold text-slate-900">
              {activeHouse.breed || 'Broiler Flock'}
            </h2>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-xl bg-slate-100 text-slate-700 border border-slate-200">
            Day {activeHouse.flockAgeDays || 24} of 35
          </span>
        </div>

        {/* 3 Quick Stats */}
        <div className="grid grid-cols-3 gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-center">
          <div>
            <div className="text-[10px] text-slate-500 font-medium uppercase">Bird Count</div>
            <div className="text-xs font-bold text-slate-900 mt-0.5">
              {activeHouse.birdCount ? activeHouse.birdCount.toLocaleString() : '22,500'}
            </div>
          </div>
          <div className="border-x border-slate-200">
            <div className="text-[10px] text-slate-500 font-medium uppercase">Target Wt.</div>
            <div className="text-xs font-bold text-slate-900 mt-0.5">1.85 kg</div>
          </div>
          <div>
            <div className="text-[10px] text-slate-500 font-medium uppercase">Target Temp</div>
            <div className="text-xs font-bold text-emerald-700 mt-0.5">24 – 28°C</div>
          </div>
        </div>
      </section>

      {/* 2. Health & Welfare Score Card */}
      <section
        id="welfare-status-hero"
        onClick={() => setActiveTab('ai_insights')}
        className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs cursor-pointer hover:border-slate-300 transition-all space-y-2.5"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <WelfareIcon className="w-4 h-4 text-emerald-600" />
            <span>Flock Health Score</span>
          </div>
          <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${welfareConfig.badgeBg}`}>
            {welfareConfig.statusText}
          </span>
        </div>

        <div className="flex items-baseline gap-2">
          <div className="text-3xl font-extrabold text-slate-900">{welfareScore.score}</div>
          <div className="text-xs text-slate-500 font-medium">/ 100 points</div>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          {welfareScore.summary}
        </p>

        <div className="pt-1 flex items-center justify-between text-xs text-emerald-700 font-semibold border-t border-slate-100">
          <span>See ventilation advice & AI forecast</span>
          <ChevronRight className="w-4 h-4" />
        </div>
      </section>

      {/* 3. Active Alert Banner (If present) */}
      {unreadAlertsCount > 0 && unackAlert && (
        <section
          id="active-alerts-banner"
          onClick={() => setActiveTab('alerts')}
          className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 flex items-center gap-3 cursor-pointer hover:bg-amber-100/70 transition-colors shadow-xs"
        >
          <div className="w-8 h-8 rounded-xl bg-amber-600 flex items-center justify-center shrink-0 text-white shadow-xs">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-amber-900 uppercase">
                {unreadAlertsCount} Unresolved Alert{unreadAlertsCount > 1 ? 's' : ''}
              </span>
              <span className="text-xs text-amber-800 font-semibold underline">Check →</span>
            </div>
            <div className="text-xs font-bold text-slate-900 truncate">{unackAlert.title}</div>
            <div className="text-[11px] text-slate-600 truncate">{unackAlert.message}</div>
          </div>
        </section>
      )}

      {/* 4. Sync Status & Refresh */}
      <div className="flex items-center justify-between text-xs text-slate-500 px-1">
        <span className="flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          <span>{getSyncText()}</span>
        </span>
        <button
          onClick={() => window.location.reload()}
          className="flex items-center gap-1 text-emerald-700 hover:text-emerald-800 font-semibold"
          title="Refresh Data"
        >
          <RefreshCw className="w-3 h-3" />
          <span>Refresh</span>
        </button>
      </div>

      {/* 5. Live Sensor Grid (Simple, clean 2-column cards) */}
      <section id="live-sensor-grid" className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs font-bold uppercase tracking-wide text-slate-500">
            Current Barn Readings
          </h2>
          <button
            className="text-xs text-emerald-700 font-semibold hover:underline"
            onClick={() => setActiveTab('analytics')}
          >
            Charts & Map →
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {/* Temperature */}
          <SimpleSensorCard
            id="sensor-tile-temp"
            title="Temperature"
            icon={Thermometer}
            value={tempInfo.value}
            unit={tempInfo.unit}
            status={tempInfo.status}
            trend={tempInfo.trend}
            optimal="24–28°C"
            tag="Comfort Zone"
            onClick={() => navigateToAnalyticsParameter('temperature')}
          />

          {/* Humidity */}
          <SimpleSensorCard
            id="sensor-tile-humidity"
            title="Humidity"
            icon={Droplets}
            value={humInfo.value}
            unit={humInfo.unit}
            status={humInfo.status}
            trend={humInfo.trend}
            optimal="55–70%"
            tag="Normal"
            onClick={() => navigateToAnalyticsParameter('humidity')}
          />

          {/* Ammonia */}
          <SimpleSensorCard
            id="sensor-tile-nh3"
            title="Ammonia (NH₃)"
            icon={Wind}
            value={nh3Info.value}
            unit={nh3Info.unit}
            status={nh3Info.status}
            trend={nh3Info.trend}
            optimal="< 20 ppm"
            tag={typeof nh3Info.value === 'number' && nh3Info.value > 20 ? 'High' : 'Safe Air'}
            isWarning={typeof nh3Info.value === 'number' && nh3Info.value > 20}
            onClick={() => navigateToAnalyticsParameter('nh3')}
          />

          {/* CO2 */}
          <SimpleSensorCard
            id="sensor-tile-co2"
            title="Carbon Dioxide"
            icon={CloudFog}
            value={co2Info.value}
            unit={co2Info.unit}
            status={co2Info.status}
            trend={co2Info.trend}
            optimal="< 2,500 ppm"
            tag="Fresh Air"
            onClick={() => navigateToAnalyticsParameter('co2')}
          />

          {/* Litter Moisture */}
          <SimpleSensorCard
            id="sensor-tile-moisture"
            title="Litter Moisture"
            icon={Layers}
            value={moistInfo.value}
            unit={moistInfo.unit}
            status={moistInfo.status}
            trend={moistInfo.trend}
            optimal="20–35%"
            tag="Dry Litter"
            onClick={() => navigateToAnalyticsParameter('moisture')}
          />

          {/* Bird Vocal Sounds */}
          <div
            id="sensor-tile-bioacoustic"
            onClick={() => setActiveTab('ai_insights')}
            className="bg-white border border-slate-200 rounded-xl p-3 flex flex-col justify-between cursor-pointer hover:border-slate-300 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-slate-700 text-xs font-semibold">
                <Volume2 className="w-4 h-4 text-emerald-600" />
                <span>Flock Sounds</span>
              </div>
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
            </div>

            <div className="my-2">
              <div className="text-base font-bold text-slate-900">{bioStatus}</div>
              <div className="text-[11px] text-slate-500">Acoustic sensor</div>
            </div>

            <div className="text-[11px] text-emerald-700 font-semibold border-t border-slate-100 pt-1.5 flex items-center justify-between">
              <span>View audio info</span>
              <span>→</span>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Farmer Routine Quick Tools */}
      <section id="quick-actions-row" className="space-y-2">
        <h2 className="text-xs font-bold uppercase tracking-wide text-slate-500 px-1">
          Quick Tools
        </h2>
        <div className="grid grid-cols-3 gap-2">
          {/* Action 1: Log Barn Walk */}
          <button
            id="quick-action-barn-walk"
            onClick={() => setIsBarnWalkModalOpen(true)}
            className="bg-white hover:bg-slate-50 border border-slate-200 p-2.5 rounded-xl flex flex-col items-center justify-center text-center transition-colors shadow-xs"
          >
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center mb-1">
              <ClipboardList className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-slate-800">Daily Walk</span>
            <span className="text-[10px] text-slate-500">Record check</span>
          </button>

          {/* Action 2: Barn Floor Map */}
          <button
            id="quick-action-heatmap"
            onClick={() => {
              setAnalyticsSubTab('heatmap');
              setActiveTab('analytics');
            }}
            className="bg-white hover:bg-slate-50 border border-slate-200 p-2.5 rounded-xl flex flex-col items-center justify-center text-center transition-colors shadow-xs"
          >
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center mb-1">
              <MapPin className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-slate-800">Barn Map</span>
            <span className="text-[10px] text-slate-500">Zone layout</span>
          </button>

          {/* Action 3: Siren Test */}
          <button
            id="quick-action-alarm-test"
            onClick={handleTestAlarm}
            className="bg-white hover:bg-slate-50 border border-slate-200 p-2.5 rounded-xl flex flex-col items-center justify-center text-center transition-colors shadow-xs"
          >
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center mb-1">
              <BellRing className={`w-4 h-4 ${isAlarmTesting ? 'text-red-600 animate-bounce' : ''}`} />
            </div>
            <span className="text-xs font-bold text-slate-800">
              {isAlarmTesting ? 'Testing...' : 'Test Alarm'}
            </span>
            <span className="text-[10px] text-slate-500">Siren check</span>
          </button>
        </div>
      </section>

      {/* Barn Walk Logger Modal */}
      {isBarnWalkModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full p-4 shadow-xl space-y-3.5 animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-emerald-600" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Daily Barn Walk Inspection</h3>
                  <p className="text-xs text-slate-500">{activeHouse.name} • Day {activeHouse.flockAgeDays || 24}</p>
                </div>
              </div>
              <button
                onClick={() => setIsBarnWalkModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              {/* Mortality Count */}
              <div>
                <label className="text-xs font-semibold text-slate-700 mb-1 block">
                  Mortality / Culls Recorded:
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min={0}
                    max={200}
                    value={mortalityCount}
                    onChange={(e) => setMortalityCount(Number(e.target.value))}
                    className="w-24 bg-slate-50 border border-slate-300 rounded-xl px-3 py-1.5 text-base font-bold text-slate-900 focus:outline-hidden focus:border-emerald-500"
                  />
                  <span className="text-xs text-slate-500">
                    Normal range (&lt;0.05%/day)
                  </span>
                </div>
              </div>

              {/* Litter Condition */}
              <div>
                <label className="text-xs font-semibold text-slate-700 mb-1 block">
                  Litter Condition:
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'dry-friable', label: 'Dry & Crumbly' },
                      { id: 'moderate', label: 'Moderate' },
                      { id: 'caked', label: 'Wet / Caked' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => setLitterQuality(opt.id)}
                      className={`p-2 rounded-xl text-center border text-xs font-medium transition-all ${
                        litterQuality === opt.id
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Drinker Line */}
              <div>
                <label className="text-xs font-semibold text-slate-700 mb-1 block">
                  Drinker Lines Check:
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'normal', label: 'Optimal Flow' },
                      { id: 'dripping', label: 'Dripping Leak' },
                      { id: 'low-pressure', label: 'Low Pressure' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => setDrinkerLineStatus(opt.id)}
                      className={`p-2 rounded-xl text-center border text-xs font-medium transition-all ${
                        drinkerLineStatus === opt.id
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Save Button */}
            <div className="pt-2">
              <button
                onClick={handleSaveBarnWalk}
                disabled={barnWalkSaved}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-xs"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{barnWalkSaved ? '✓ Saved Inspection!' : 'Save Inspection Log'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Reusable Clean Sensor Card Component
interface SimpleSensorCardProps {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  value: number | string;
  unit: string;
  status: NodeStatus;
  trend: 'up' | 'down' | 'steady';
  optimal?: string;
  tag?: string;
  isWarning?: boolean;
  onClick: () => void;
}

const SimpleSensorCard: React.FC<SimpleSensorCardProps> = ({
  id,
  title,
  icon: Icon,
  value,
  unit,
  status,
  trend,
  optimal,
  tag,
  isWarning,
  onClick,
}) => {
  const isOffline = status === 'offline';

  return (
    <div
      id={id}
      onClick={onClick}
      className={`rounded-xl p-3 flex flex-col justify-between border cursor-pointer transition-all shadow-xs ${
        isWarning
          ? 'bg-red-50 border-red-200 text-red-900'
          : isOffline
          ? 'bg-slate-50 border-slate-200 text-slate-400'
          : 'bg-white border-slate-200 text-slate-800 hover:border-slate-300'
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-slate-700 text-xs font-semibold">
          <Icon className="w-4 h-4 text-emerald-600" />
          <span className="truncate max-w-[100px]">{title}</span>
        </div>
        <span
          className={`w-2 h-2 rounded-full ${
            isOffline ? 'bg-slate-400' : isWarning ? 'bg-red-500' : 'bg-emerald-500'
          }`}
        />
      </div>

      <div className="my-2">
        {isOffline ? (
          <div className="text-xs text-slate-400 font-medium">Offline</div>
        ) : (
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-extrabold text-slate-900">{value}</span>
              <span className="text-xs text-slate-500 font-bold">{unit}</span>
              {trend === 'up' && <TrendingUp className="w-3.5 h-3.5 text-slate-400 ml-1 inline" />}
              {trend === 'down' && <TrendingDown className="w-3.5 h-3.5 text-slate-400 ml-1 inline" />}
              {trend === 'steady' && <Minus className="w-3.5 h-3.5 text-slate-400 ml-1 inline" />}
            </div>
            {tag && (
              <div className="text-[11px] text-slate-500 font-medium mt-0.5">
                {tag}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-100 pt-1.5">
        <span>{optimal ? `Target: ${optimal}` : 'Standard'}</span>
      </div>
    </div>
  );
};

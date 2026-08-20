import React, { useState } from 'react';
import {
  Thermometer,
  Droplets,
  Wind,
  CloudFog,
  Layers,
  MapPin,
  Calendar,
  X,
  Radio,
  Clock,
  CheckCircle2,
  ChevronDown,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { ParameterType, SensorNode } from '../types.ts';

export const AnalyticsScreen: React.FC = () => {
  const {
    initialAnalyticsParam,
    initialAnalyticsSubTab,
    nodes,
    readings,
    activeHouse,
    historicalData,
    calibrateNode,
  } = useApp();

  const [subTab, setSubTab] = useState<'live' | 'heatmap' | 'history'>(initialAnalyticsSubTab || 'live');
  const [selectedParam, setSelectedParam] = useState<ParameterType>(initialAnalyticsParam || 'temperature');
  const [selectedNodeFilter, setSelectedNodeFilter] = useState<string>('all');
  const [historyRange, setHistoryRange] = useState<'24h' | '7d' | '30d'>('24h');
  const [activePinModalNode, setActivePinModalNode] = useState<SensorNode | null>(null);

  // Filtered readings
  const filteredReadings = readings.filter(
    (r) => r.parameter === selectedParam && (selectedNodeFilter === 'all' || r.nodeId === selectedNodeFilter)
  );

  const paramConfig: Record<
    ParameterType,
    { label: string; unit: string; icon: React.ComponentType<{ className?: string }>; color: string; optimal: string; farmTip: string }
  > = {
    temperature: { label: 'Temperature', unit: '°C', icon: Thermometer, color: '#16a34a', optimal: '24 - 28°C', farmTip: 'Prevents bird huddling & heat panting' },
    humidity: { label: 'Humidity', unit: '%', icon: Droplets, color: '#0284c7', optimal: '55 - 70%', farmTip: 'Maintains healthy lungs and airways' },
    nh3: { label: 'Ammonia (NH₃)', unit: 'ppm', icon: Wind, color: '#d97706', optimal: '< 20 ppm', farmTip: 'Protects broiler lung tissue & eyes' },
    co2: { label: 'Carbon Dioxide (CO₂)', unit: 'ppm', icon: CloudFog, color: '#7c3aed', optimal: '< 2,500 ppm', farmTip: 'Fresh air exchange rate indicator' },
    moisture: { label: 'Litter Moisture', unit: '%', icon: Layers, color: '#059669', optimal: '20 - 35%', farmTip: 'Prevents foot sores and breast blisters' },
  };

  const currentParamMeta = paramConfig[selectedParam];

  // SVG Chart points calculation for Live & History
  const chartPoints = historicalData.map((d) => {
    let val = d.temp;
    if (selectedParam === 'humidity') val = d.humidity;
    else if (selectedParam === 'nh3') val = d.nh3;
    else if (selectedParam === 'co2') val = d.co2;
    else if (selectedParam === 'moisture') val = d.moisture;
    return { time: d.time, value: val };
  });

  const values = chartPoints.map((p) => p.value);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const avgVal = (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1);
  const latestVal = values[values.length - 1];

  // SVG dimensions for chart
  const width = 340;
  const height = 140;
  const padding = 16;

  const getSvgCoordinates = () => {
    const valRange = maxVal - minVal || 1;
    return chartPoints.map((p, idx) => {
      const x = padding + (idx / (chartPoints.length - 1)) * (width - 2 * padding);
      const y = height - padding - ((p.value - minVal) / valRange) * (height - 2 * padding);
      return { x, y, ...p };
    });
  };

  const points = getSvgCoordinates();
  const pathD = points.reduce((acc, curr, idx) => `${acc} ${idx === 0 ? 'M' : 'L'} ${curr.x} ${curr.y}`, '');
  const areaD = `${pathD} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`;

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-slate-50 text-slate-800">
      {/* Sub-Tabs Bar */}
      <div className="bg-white border-b border-slate-200 p-2 select-none shrink-0">
        <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl">
          <button
            id="subtab-live"
            onClick={() => setSubTab('live')}
            className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all ${
              subTab === 'live'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Live Readings
          </button>
          <button
            id="subtab-heatmap"
            onClick={() => setSubTab('heatmap')}
            className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all ${
              subTab === 'heatmap'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Barn Map
          </button>
          <button
            id="subtab-history"
            onClick={() => setSubTab('history')}
            className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all ${
              subTab === 'history'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            History Log
          </button>
        </div>
      </div>

      {/* Screen Sub-Views */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3 pb-8">
        {/* ======================= SUBTAB 1: LIVE DATA ======================= */}
        {subTab === 'live' && (
          <div className="space-y-3">
            {/* Barn Node Selector Dropdown */}
            <div className="relative">
              <select
                id="node-selector-dropdown"
                value={selectedNodeFilter}
                onChange={(e) => setSelectedNodeFilter(e.target.value)}
                className="w-full bg-white border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2 font-medium appearance-none focus:outline-hidden focus:border-emerald-500 shadow-xs"
              >
                <option value="all">📍 Barn Average (All 4 Nodes)</option>
                {nodes.map((n) => (
                  <option key={n.nodeId} value={n.nodeId}>
                    {n.zone} ({n.nodeId})
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-2.5 pointer-events-none" />
            </div>

            {/* Parameter Selector Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {(['temperature', 'humidity', 'nh3', 'co2', 'moisture'] as ParameterType[]).map((param) => {
                const cfg = paramConfig[param];
                const Icon = cfg.icon;
                const isSelected = selectedParam === param;
                return (
                  <button
                    key={param}
                    onClick={() => setSelectedParam(param)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 border transition-all ${
                      isSelected
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900 shadow-xs'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{cfg.label.split(' ')[0]}</span>
                  </button>
                );
              })}
            </div>

            {/* Live Chart Card */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-wide">
                    {currentParamMeta.label}
                  </div>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="text-3xl font-extrabold text-slate-900">{latestVal}</span>
                    <span className="text-sm font-bold text-slate-500">{currentParamMeta.unit}</span>
                    <span className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-lg font-medium">
                      Target: {currentParamMeta.optimal}
                    </span>
                  </div>
                </div>
                <div className="text-right text-xs text-slate-500">
                  <span className="text-emerald-700 font-semibold flex items-center justify-end gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    Live
                  </span>
                </div>
              </div>

              {/* Farmer Tip */}
              <div className="text-xs text-slate-600 bg-slate-50 p-2 rounded-xl border border-slate-100 mb-3">
                <span className="font-semibold text-slate-800">Tip: </span>
                <span>{currentParamMeta.farmTip}</span>
              </div>

              {/* Line Chart */}
              <div className="w-full bg-slate-50 rounded-xl p-2 border border-slate-100">
                <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-36 overflow-visible">
                  <defs>
                    <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={currentParamMeta.color} stopOpacity="0.2" />
                      <stop offset="100%" stopColor={currentParamMeta.color} stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Clean Grid Lines */}
                  <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="#e2e8f0" strokeDasharray="3 3" strokeWidth="1" />
                  <line x1={padding} y1={height / 2} x2={width - padding} y2={height / 2} stroke="#e2e8f0" strokeDasharray="3 3" strokeWidth="1" />
                  <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#e2e8f0" strokeDasharray="3 3" strokeWidth="1" />

                  {/* Area Fill */}
                  <path d={areaD} fill="url(#chartGrad)" />

                  {/* Stroke Line */}
                  <path d={pathD} fill="none" stroke={currentParamMeta.color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

                  {/* Current Active Dot */}
                  {points.length > 0 && (
                    <circle
                      cx={points[points.length - 1].x}
                      cy={points[points.length - 1].y}
                      r="4.5"
                      fill={currentParamMeta.color}
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                  )}
                </svg>

                {/* X-Axis Timestamps */}
                <div className="flex justify-between text-[11px] text-slate-400 px-2 mt-1">
                  <span>{chartPoints[0]?.time}</span>
                  <span>{chartPoints[Math.floor(chartPoints.length / 2)]?.time}</span>
                  <span className="text-slate-600 font-semibold">Now ({chartPoints[chartPoints.length - 1]?.time})</span>
                </div>
              </div>

              {/* 3 Summary Numbers */}
              <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-slate-100 text-center">
                <div className="bg-slate-50 p-2 rounded-xl border border-slate-100">
                  <div className="text-[10px] text-slate-500 font-medium uppercase">Lowest</div>
                  <div className="text-sm font-bold text-slate-800">{minVal} {currentParamMeta.unit}</div>
                </div>
                <div className="bg-slate-50 p-2 rounded-xl border border-slate-100">
                  <div className="text-[10px] text-slate-500 font-medium uppercase">Average</div>
                  <div className="text-sm font-bold text-emerald-700">{avgVal} {currentParamMeta.unit}</div>
                </div>
                <div className="bg-slate-50 p-2 rounded-xl border border-slate-100">
                  <div className="text-[10px] text-slate-500 font-medium uppercase">Highest</div>
                  <div className="text-sm font-bold text-slate-800">{maxVal} {currentParamMeta.unit}</div>
                </div>
              </div>
            </div>

            {/* Zone-by-Zone Readings */}
            <div className="bg-white border border-slate-200 rounded-2xl p-3.5 shadow-xs space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Readings by Barn Zone
              </h3>
              <div className="space-y-1.5">
                {filteredReadings.map((r) => {
                  const node = nodes.find((n) => n.nodeId === r.nodeId);
                  return (
                    <div
                      key={r.id || r.nodeId}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${node?.status === 'live' ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                        <div>
                          <div className="font-semibold text-slate-800">{node?.zone || r.nodeId}</div>
                          <div className="text-[11px] text-slate-500">Node {r.nodeId}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-slate-900 text-sm">{r.value} {r.unit}</div>
                        <div className="text-[10px] text-emerald-700 font-medium">Normal</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ======================= SUBTAB 2: FLOOR HEAT MAP ======================= */}
        {subTab === 'heatmap' && (
          <div className="space-y-3">
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Barn Layout & Sensor Placement
                  </h3>
                  <p className="text-xs text-slate-500">
                    {activeHouse.name} ({activeHouse.dimensions})
                  </p>
                </div>
                <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded-lg font-medium">
                  {nodes.length} Nodes Online
                </span>
              </div>

              {/* Clean Map Legend */}
              <div className="flex items-center justify-between text-xs bg-slate-50 p-2 rounded-xl border border-slate-100 text-slate-600">
                <span className="font-semibold text-slate-700">Airflow:</span>
                <div className="flex items-center gap-2.5">
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500" /> Inlet</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Brood Area</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500" /> Exhaust Fans</span>
                </div>
              </div>

              {/* Clean Architectural Floor Map */}
              <div className="relative w-full aspect-[16/10] bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden select-none">
                <svg className="w-full h-full absolute inset-0" viewBox="0 0 400 250">
                  {/* Outer Walls */}
                  <rect x="15" y="15" width="370" height="220" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" rx="8" />

                  {/* Cooling Pads (Left) */}
                  <rect x="8" y="30" width="10" height="190" fill="#0284c7" rx="3" />
                  <text x="5" y="130" fill="#0369a1" fontSize="8" fontWeight="bold" transform="rotate(-90 8 130)">
                    COOLING PADS
                  </text>

                  {/* Exhaust Fans (Right) */}
                  <rect x="382" y="30" width="10" height="190" fill="#f59e0b" rx="3" />
                  <text x="395" y="130" fill="#b45309" fontSize="8" fontWeight="bold" transform="rotate(90 395 130)">
                    TUNNEL FANS
                  </text>

                  {/* Feeder & Drinker Lines */}
                  <line x1="30" y1="75" x2="370" y2="75" stroke="#e2e8f0" strokeWidth="2" strokeDasharray="6 4" />
                  <text x="35" y="70" fill="#64748b" fontSize="8">Drinker Line 1</text>

                  <line x1="30" y1="125" x2="370" y2="125" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="10 5" />
                  <text x="35" y="120" fill="#64748b" fontSize="8">Feeder Line</text>

                  <line x1="30" y1="175" x2="370" y2="175" stroke="#e2e8f0" strokeWidth="2" strokeDasharray="6 4" />
                  <text x="35" y="170" fill="#64748b" fontSize="8">Drinker Line 2</text>
                </svg>

                {/* Node Interactive Pins */}
                {nodes.map((node) => {
                  return (
                    <button
                      key={node.nodeId}
                      onClick={() => setActivePinModalNode(node)}
                      style={{
                        left: `${node.coordinates.x}%`,
                        top: `${node.coordinates.y}%`,
                        transform: 'translate(-50%, -50%)',
                      }}
                      className="absolute flex flex-col items-center group cursor-pointer z-20 focus:outline-hidden"
                    >
                      <div className="w-7 h-7 rounded-full flex items-center justify-center bg-emerald-600 text-white border-2 border-white shadow-sm transition-transform group-hover:scale-110">
                        <Radio className="w-3.5 h-3.5" />
                      </div>
                      <span className="bg-white text-slate-800 font-bold text-[10px] px-1.5 py-0.5 rounded border border-slate-200 mt-1 whitespace-nowrap shadow-xs">
                        {node.nodeId.replace('node-', 'Node ')}
                      </span>
                    </button>
                  );
                })}
              </div>

              <p className="text-xs text-slate-500 text-center">
                Tap any sensor pin on the map to inspect its live readings and battery level.
              </p>
            </div>
          </div>
        )}

        {/* ======================= SUBTAB 3: HISTORY ======================= */}
        {subTab === 'history' && (
          <div className="space-y-3">
            {/* Range Selector */}
            <div className="flex items-center justify-between bg-white p-2.5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-xs font-semibold text-slate-700 px-1">Log Timeframe</span>
              <div className="flex gap-1">
                {(['24h', '7d', '30d'] as const).map((r) => (
                  <button
                    key={r}
                    onClick={() => setHistoryRange(r)}
                    className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
                      historyRange === r
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {r.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* Historical Readings Log */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5 shadow-xs">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  Recent Log Entries ({historyRange.toUpperCase()})
                </h3>
                <span className="text-xs text-slate-400 font-medium">Logged Hourly</span>
              </div>

              <div className="space-y-1.5">
                {historicalData.slice(-6).map((point, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span className="font-semibold text-slate-800">{point.time}</span>
                    </div>
                    <div className="flex items-center gap-3 font-semibold text-xs">
                      <span className="text-slate-800">{point.temp}°C</span>
                      <span className="text-blue-700">{point.humidity}%</span>
                      <span className="text-amber-700">{point.nh3} ppm</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Node Popover Modal when pin is clicked */}
      {activePinModalNode && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full p-4 shadow-xl space-y-3 animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between border-b border-slate-100 pb-2">
              <div>
                <span className="text-[10px] uppercase font-bold text-emerald-700">
                  {activePinModalNode.nodeId}
                </span>
                <h4 className="text-sm font-bold text-slate-900">{activePinModalNode.zone}</h4>
              </div>
              <button
                onClick={() => setActivePinModalNode(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Status:</span>
                <span className="font-bold text-emerald-700 uppercase">{activePinModalNode.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Battery:</span>
                <span className="font-bold text-slate-800">{activePinModalNode.batteryLevel}%</span>
              </div>
            </div>

            {/* Readouts for this node */}
            <div>
              <div className="text-xs font-bold text-slate-700 mb-1.5">Live Zone Readings</div>
              <div className="grid grid-cols-2 gap-1.5 text-xs">
                {readings
                  .filter((r) => r.nodeId === activePinModalNode.nodeId)
                  .map((r, i) => (
                    <div key={i} className="bg-slate-50 p-2 rounded-xl border border-slate-100">
                      <div className="text-[10px] text-slate-500 capitalize font-medium">{r.parameter}</div>
                      <div className="font-bold text-slate-900 text-sm">{r.value} {r.unit}</div>
                    </div>
                  ))}
              </div>
            </div>

            <button
              onClick={() => {
                calibrateNode(activePinModalNode.nodeId);
                setActivePinModalNode(null);
              }}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-xs"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Calibrate Sensor Probe</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import {
  Radio,
  Wifi,
  Battery,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  RefreshCw,
  Cpu,
  Sliders,
  X,
  Stethoscope,
  Activity,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { SensorNode, NodeStatus } from '../types.ts';

export const DevicesScreen: React.FC = () => {
  const {
    nodes,
    readings,
    diagnostics,
    runSystemDiagnostic,
    runNodeDiagnostic,
    calibrateNode,
  } = useApp();

  const [selectedNode, setSelectedNode] = useState<SensorNode | null>(null);
  const [isRunningSystemDiag, setIsRunningSystemDiag] = useState<boolean>(false);
  const [isCalibratingWizard, setIsCalibratingWizard] = useState<boolean>(false);
  const [calibrationStep, setCalibrationStep] = useState<number>(1);
  const [isNodeDiagnosticRunning, setIsNodeDiagnosticRunning] = useState<boolean>(false);

  // System diagnostic runner
  const handleFullDiagnostic = async () => {
    setIsRunningSystemDiag(true);
    await runSystemDiagnostic();
    setIsRunningSystemDiag(false);
  };

  // Node specific diagnostic runner
  const handleNodeDiagnostic = async (nodeId: string) => {
    setIsNodeDiagnosticRunning(true);
    await runNodeDiagnostic(nodeId);
    setIsNodeDiagnosticRunning(false);
  };

  // Calibration guided flow
  const handleStartCalibration = () => {
    setCalibrationStep(1);
    setIsCalibratingWizard(true);
  };

  const handleNextCalibrationStep = () => {
    if (calibrationStep < 3) {
      setCalibrationStep(calibrationStep + 1);
    } else {
      if (selectedNode) {
        calibrateNode(selectedNode.nodeId);
      }
      setIsCalibratingWizard(false);
      setSelectedNode(null);
    }
  };

  const getStatusBadge = (status: NodeStatus) => {
    switch (status) {
      case 'live':
        return { label: 'Online', bg: 'bg-emerald-50 text-emerald-800 border-emerald-200' };
      case 'stale':
        return { label: 'Delayed', bg: 'bg-amber-50 text-amber-800 border-amber-200' };
      case 'offline':
        return { label: 'Offline', bg: 'bg-slate-100 text-slate-500 border-slate-200' };
      case 'error':
        return { label: 'Check Probe', bg: 'bg-red-50 text-red-800 border-red-200' };
    }
  };

  const getHealthPill = (health: 'healthy' | 'warning' | 'degraded') => {
    if (health === 'healthy') {
      return (
        <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200">
          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
          <span>Good</span>
        </span>
      );
    }
    if (health === 'warning') {
      return (
        <span className="flex items-center gap-1 text-xs font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-200">
          <AlertTriangle className="w-3 h-3 text-amber-600" />
          <span>Check</span>
        </span>
      );
    }
    return (
      <span className="flex items-center gap-1 text-xs font-semibold text-red-800 bg-red-50 px-2 py-0.5 rounded-lg border border-red-200">
        <AlertOctagon className="w-3 h-3 text-red-600" />
        <span>Action Needed</span>
      </span>
    );
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 text-slate-800 p-3.5 space-y-3.5 pb-8">
      {/* 1. System Diagnostics Panel */}
      <section id="system-diagnostics-panel" className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-emerald-600" />
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Sensors & Gateway Health
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-medium bg-slate-100 px-2 py-0.5 rounded-lg">
            Wireless Network
          </span>
        </div>

        {/* 3 Health Rows */}
        <div className="space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-100">
          {/* Row 1: Sensor Mesh Health */}
          <div className="flex items-center justify-between py-1 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <Activity className="w-3.5 h-3.5 text-emerald-600" />
              <div>
                <div className="text-xs font-bold text-slate-900">Barn Sensor Mesh</div>
                <div className="text-[11px] text-slate-500">
                  {diagnostics.activeSensorsCount} of {diagnostics.totalSensorsCount} sensor probes active
                </div>
              </div>
            </div>
            {getHealthPill(diagnostics.sensorHealth)}
          </div>

          {/* Row 2: Network Health */}
          <div className="flex items-center justify-between py-1 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <Wifi className="w-3.5 h-3.5 text-blue-600" />
              <div>
                <div className="text-xs font-bold text-slate-900">Barn Radio Signal</div>
                <div className="text-[11px] text-slate-500">Signal Strength: -67 dBm (Strong)</div>
              </div>
            </div>
            {getHealthPill(diagnostics.networkHealth)}
          </div>

          {/* Row 3: Edge-AI System Health */}
          <div className="flex items-center justify-between py-1">
            <div className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <div>
                <div className="text-xs font-bold text-slate-900">Edge-AI Hub</div>
                <div className="text-[11px] text-slate-500">Processing on-site without internet delays</div>
              </div>
            </div>
            {getHealthPill(diagnostics.edgeAiHealth)}
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500 px-1">
          <span>Checked at {new Date(diagnostics.lastChecked).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          <span className="text-emerald-700 font-semibold">● Connected</span>
        </div>
      </section>

      {/* 2. Sensor Node List */}
      <section id="sensor-node-list-section" className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-1.5">
            <Radio className="w-4 h-4 text-emerald-600" />
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Barn Sensor Probes ({nodes.length})
            </h3>
          </div>
          <span className="text-xs text-slate-500">Tap to calibrate</span>
        </div>

        <div className="space-y-2.5">
          {nodes.map((node) => {
            const badge = getStatusBadge(node.status);

            return (
              <div
                key={node.nodeId}
                id={`node-card-${node.nodeId}`}
                onClick={() => setSelectedNode(node)}
                className="bg-white border border-slate-200 rounded-2xl p-3.5 transition-all cursor-pointer hover:border-slate-300 shadow-xs space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">{node.nodeId}</span>
                      <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-md border ${badge.bg}`}>
                        {badge.label}
                      </span>
                    </div>
                    <h4 className="text-xs font-semibold text-slate-700 mt-0.5">{node.zone}</h4>
                  </div>

                  <div className="flex items-center gap-1 text-xs text-slate-600 bg-slate-50 px-2 py-1 rounded-lg border border-slate-100">
                    <Battery className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="font-semibold">{node.batteryLevel}%</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                  <span>
                    Last seen:{' '}
                    {node.status === 'offline'
                      ? '4h ago'
                      : new Date(node.lastSeen).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <span className="text-emerald-700 font-semibold">
                    Test & Calibrate →
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Run Full Diagnostic Primary Button */}
      <section id="full-diagnostic-button-section">
        <button
          id="run-full-diagnostic-btn"
          disabled={isRunningSystemDiag}
          onClick={handleFullDiagnostic}
          className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white rounded-2xl text-xs font-bold transition-colors shadow-xs flex items-center justify-center gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${isRunningSystemDiag ? 'animate-spin' : ''}`} />
          <span>{isRunningSystemDiag ? 'Running Test...' : 'Test All Barn Sensors'}</span>
        </button>
      </section>

      {/* Node Detail Modal */}
      {selectedNode && !isCalibratingWizard && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full p-4 shadow-xl space-y-3.5 animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between border-b border-slate-100 pb-2">
              <div>
                <span className="text-[10px] uppercase font-bold text-emerald-700">
                  {selectedNode.nodeId}
                </span>
                <h4 className="text-sm font-bold text-slate-900">{selectedNode.zone}</h4>
              </div>
              <button
                onClick={() => setSelectedNode(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Hardware specs */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Radio ID:</span>
                <span className="text-slate-800 font-mono">{selectedNode.deviceKey}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Firmware:</span>
                <span className="text-slate-800">{selectedNode.hardwareVersion}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Signal:</span>
                <span className="text-emerald-700 font-semibold">{selectedNode.signalStrengthDbm} dBm</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Status:</span>
                <span className="font-bold uppercase text-emerald-700">{selectedNode.status}</span>
              </div>
            </div>

            {/* Live Sensor readouts for this node */}
            <div>
              <div className="text-xs font-bold text-slate-700 mb-1.5">Current Readings</div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {readings
                  .filter((r) => r.nodeId === selectedNode.nodeId)
                  .map((r, idx) => (
                    <div key={idx} className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      <div className="text-[10px] text-slate-500 capitalize">{r.parameter}</div>
                      <div className="font-bold text-slate-900 text-sm">{r.value} {r.unit}</div>
                    </div>
                  ))}
              </div>
            </div>

            {/* Actions: Run Diagnostic & Calibrate */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                disabled={isNodeDiagnosticRunning}
                onClick={() => handleNodeDiagnostic(selectedNode.nodeId)}
                className="py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
              >
                <Stethoscope className={`w-3.5 h-3.5 ${isNodeDiagnosticRunning ? 'animate-spin' : ''}`} />
                <span>{isNodeDiagnosticRunning ? 'Checking...' : 'Probe Check'}</span>
              </button>

              <button
                onClick={handleStartCalibration}
                className="py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-xs"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Calibrate</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Calibration Wizard Modal */}
      {isCalibratingWizard && selectedNode && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full p-4 shadow-xl space-y-3.5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-emerald-600" />
                <h4 className="text-xs font-bold uppercase text-slate-800">
                  Sensor Calibration ({calibrationStep}/3)
                </h4>
              </div>
              <button
                onClick={() => setIsCalibratingWizard(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {calibrationStep === 1 && (
              <div className="space-y-2 text-xs text-slate-700">
                <div className="font-bold text-slate-900">Step 1: Fresh Air Baseline</div>
                <p className="bg-slate-50 p-3 rounded-xl border border-slate-100 leading-relaxed text-xs">
                  Place probe in clean ambient air away from ammonia puddles or direct ventilation exhaust while setting zero baseline.
                </p>
                <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-medium">
                  ✓ Optical CO₂ and electrochemical NH₃ zero calibrated
                </div>
              </div>
            )}

            {calibrationStep === 2 && (
              <div className="space-y-2 text-xs text-slate-700">
                <div className="font-bold text-slate-900">Step 2: Sound Microphone Filter</div>
                <p className="bg-slate-50 p-3 rounded-xl border border-slate-100 leading-relaxed text-xs">
                  Adjusting microphone to filter out motor fan background hum and focus on bird chirps.
                </p>
                <div className="p-2.5 bg-purple-50 border border-purple-200 rounded-xl text-purple-800 text-xs font-medium">
                  ✓ Vocal sound frequency filter locked
                </div>
              </div>
            )}

            {calibrationStep === 3 && (
              <div className="space-y-2 text-xs text-slate-700">
                <div className="font-bold text-slate-900">Step 3: Save to Sensor</div>
                <p className="bg-slate-50 p-3 rounded-xl border border-slate-100 leading-relaxed text-xs">
                  Saving new calibration values to the sensor node memory.
                </p>
                <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-bold">
                  ✓ Ready to synchronize
                </div>
              </div>
            )}

            <button
              onClick={handleNextCalibrationStep}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-xs"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{calibrationStep < 3 ? 'Next Step' : 'Finish & Save Calibration'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

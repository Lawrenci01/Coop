import React, { useState } from 'react';
import {
  AlertTriangle,
  AlertOctagon,
  Bell,
  MessageSquare,
  CheckCircle2,
  X,
  Radio,
  ArrowRight,
  ShieldCheck,
  CheckCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { Alert, AlertType } from '../types.ts';

type FilterType = 'all' | 'early-warning' | 'emergency' | 'acknowledged';

export const AlertsScreen: React.FC = () => {
  const {
    alerts,
    acknowledgeAlert,
    acknowledgeAllAlerts,
    setActiveTab,
  } = useApp();

  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [selectedAlertModal, setSelectedAlertModal] = useState<Alert | null>(null);

  // Filter logic
  const filteredAlerts = alerts.filter((alert) => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'early-warning') return alert.type === 'early-warning';
    if (activeFilter === 'emergency') return alert.type === 'emergency';
    if (activeFilter === 'acknowledged') return alert.acknowledged;
    return true;
  });

  const unacknowledgedCount = alerts.filter((a) => !a.acknowledged).length;

  const getSeverityStyle = (severity: string, type: AlertType) => {
    if (type === 'emergency' || severity === 'critical') {
      return {
        bg: 'bg-red-50 border-red-200 text-slate-900',
        badge: 'bg-red-600 text-white font-bold',
        icon: AlertOctagon,
        iconColor: 'text-red-600',
      };
    }
    if (severity === 'high') {
      return {
        bg: 'bg-amber-50 border-amber-200 text-slate-900',
        badge: 'bg-amber-600 text-white font-bold',
        icon: AlertTriangle,
        iconColor: 'text-amber-600',
      };
    }
    return {
      bg: 'bg-slate-50 border-slate-200 text-slate-900',
      badge: 'bg-emerald-600 text-white font-bold',
      icon: AlertTriangle,
      iconColor: 'text-emerald-600',
    };
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-slate-50 text-slate-800">
      {/* Top Filter Chips & Ack Bar */}
      <div className="bg-white border-b border-slate-200 p-3 space-y-2.5 select-none shrink-0 shadow-xs">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600 uppercase tracking-wide">
            <Bell className="w-3.5 h-3.5 text-slate-500" />
            <span>Barn Safety Alerts</span>
          </div>
          {unacknowledgedCount > 0 && (
            <button
              onClick={() => acknowledgeAllAlerts()}
              className="text-xs bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 px-2.5 py-1 rounded-xl font-semibold flex items-center gap-1.5 transition-colors"
            >
              <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Mark All Read ({unacknowledgedCount})</span>
            </button>
          )}
        </div>

        {/* Filter Chips Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          {(
            [
              { id: 'all', label: 'All Alerts' },
              { id: 'early-warning', label: '⚠️ Warning' },
              { id: 'emergency', label: '🚨 Emergency' },
              { id: 'acknowledged', label: '✓ Read' },
            ] as Array<{ id: FilterType; label: string }>
          ).map((chip) => {
            const isSelected = activeFilter === chip.id;
            return (
              <button
                key={chip.id}
                id={`filter-chip-${chip.id}`}
                onClick={() => setActiveFilter(chip.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border ${
                  isSelected
                    ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Alert List View */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 pb-8">
        {filteredAlerts.length === 0 ? (
          /* Empty state */
          <div className="flex flex-col items-center justify-center p-8 text-center bg-white border border-slate-200 rounded-2xl my-6 shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mb-3 text-emerald-600">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-slate-900">All Barn Conditions Normal</h4>
            <p className="text-xs text-slate-500 mt-1 max-w-xs leading-relaxed">
              No active warnings or emergencies in your poultry houses.
            </p>
          </div>
        ) : (
          filteredAlerts.map((alert) => {
            const style = getSeverityStyle(alert.severity, alert.type);
            const Icon = style.icon;

            return (
              <div
                key={alert.alertId}
                id={`alert-card-${alert.alertId}`}
                onClick={() => setSelectedAlertModal(alert)}
                className={`rounded-2xl p-3.5 border transition-all cursor-pointer shadow-xs ${
                  alert.acknowledged
                    ? 'bg-white border-slate-200 text-slate-500 opacity-80'
                    : `${style.bg} border hover:border-slate-300`
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2">
                    <Icon className={`w-4 h-4 ${style.iconColor} shrink-0`} />
                    <span className="text-xs font-bold text-slate-900 truncate max-w-[200px]">
                      {alert.title}
                    </span>
                  </div>

                  <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-md ${style.badge}`}>
                    {alert.type === 'emergency' ? 'EMERGENCY' : 'WARNING'}
                  </span>
                </div>

                <p className="text-xs text-slate-600 mb-2.5 line-clamp-2 leading-relaxed">
                  {alert.message}
                </p>

                <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-xs">
                  {/* Channels indicator & node */}
                  <div className="flex items-center gap-2 text-slate-500">
                    <span className="flex items-center gap-1 text-[11px] bg-white px-1.5 py-0.5 rounded-md border border-slate-200">
                      <Radio className="w-3 h-3 text-slate-400" />
                      <span>{alert.sourceNodeId}</span>
                    </span>
                    <div className="flex items-center gap-1 text-slate-400">
                      <Bell className="w-3 h-3 text-slate-400" />
                      <MessageSquare className="w-3 h-3 text-slate-400" />
                    </div>
                  </div>

                  {/* Acknowledge Button */}
                  {alert.acknowledged ? (
                    <span className="flex items-center gap-1 text-xs text-emerald-700 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Acknowledged</span>
                    </span>
                  ) : (
                    <button
                      id={`ack-btn-${alert.alertId}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        acknowledgeAlert(alert.alertId);
                      }}
                      className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors shadow-xs"
                    >
                      Acknowledge
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Alert Detail Modal */}
      {selectedAlertModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full p-4 shadow-xl space-y-3.5 animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between border-b border-slate-100 pb-2">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">
                  {selectedAlertModal.alertId}
                </span>
                <h4 className="text-sm font-bold text-slate-900 mt-0.5">{selectedAlertModal.title}</h4>
              </div>
              <button
                onClick={() => setSelectedAlertModal(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Alert Type:</span>
                <span className="font-bold uppercase text-slate-800">
                  {selectedAlertModal.type} ({selectedAlertModal.severity})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Reporting Node:</span>
                <span className="font-semibold text-emerald-700">{selectedAlertModal.sourceNodeId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Time:</span>
                <span className="text-slate-700">
                  {new Date(selectedAlertModal.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </span>
              </div>
              {selectedAlertModal.triggerValue && (
                <div className="flex justify-between border-t border-slate-200 pt-1.5">
                  <span className="text-slate-500">Trigger Reading:</span>
                  <span className="font-bold text-red-700">{selectedAlertModal.triggerValue}</span>
                </div>
              )}
            </div>

            <div>
              <div className="text-xs font-bold text-slate-700 mb-1">Details & Advice</div>
              <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                {selectedAlertModal.message}
              </p>
            </div>

            {/* Link to related recommendation if exists */}
            {selectedAlertModal.relatedRecId && (
              <button
                onClick={() => {
                  setSelectedAlertModal(null);
                  setActiveTab('ai_insights');
                }}
                className="w-full py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-xl text-xs font-bold border border-emerald-200 flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>View Ventilation Advice</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            {!selectedAlertModal.acknowledged && (
              <button
                onClick={() => {
                  acknowledgeAlert(selectedAlertModal.alertId);
                  setSelectedAlertModal(null);
                }}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-xs"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirm & Acknowledge</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

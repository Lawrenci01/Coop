import React from 'react';
import {
  BrainCircuit,
  Sparkles,
  CheckCircle2,
  Clock,
  Info,
  Thermometer,
  Volume2,
  Eye,
  AlertTriangle,
  Fan,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';

export const AiInsightsScreen: React.FC = () => {
  const { welfareScore, predictions, recommendations, markRecommendationDone, activeHouse } = useApp();

  const { breakdown } = welfareScore;

  // Clean, soft severity badges
  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-50 border-red-200 text-red-800';
      case 'elevated':
        return 'bg-amber-50 border-amber-200 text-amber-800';
      case 'moderate':
        return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      default:
        return 'bg-emerald-50 border-emerald-200 text-emerald-800';
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 text-slate-800 p-3.5 space-y-3.5 pb-8">
      {/* 1. Welfare Score Detail & Weighted Breakdown Formula (60% / 25% / 15%) */}
      <section id="ai-welfare-score-detail" className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
        <div className="flex items-start justify-between mb-3">
          <div>
            <div className="flex items-center gap-1.5 text-emerald-700 text-xs font-bold uppercase tracking-wide">
              <BrainCircuit className="w-4 h-4" />
              <span>Flock Welfare Assessment</span>
            </div>
            <h2 className="text-base font-bold text-slate-900 mt-0.5">
              {activeHouse.name} Overall Comfort
            </h2>
          </div>
          <div className="text-right">
            <div className="text-3xl font-extrabold text-slate-900">{welfareScore.score}</div>
            <div className="text-[10px] text-slate-500 font-medium uppercase">/ 100 points</div>
          </div>
        </div>

        {/* Breakdown Progress Bars */}
        <div className="space-y-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
          <div className="text-xs font-semibold text-slate-700 flex justify-between">
            <span>Score Factors</span>
            <span className="text-emerald-700 font-bold">Good Condition</span>
          </div>

          {/* Environmental (60% weight) */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="flex items-center gap-1.5 font-medium text-slate-700">
                <Thermometer className="w-3.5 h-3.5 text-emerald-600" />
                <span>Climate & Air Quality (60% Weight)</span>
              </span>
              <span className="font-bold text-slate-800">{breakdown.environmental} / 100</span>
            </div>
            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-600 rounded-full transition-all duration-500"
                style={{ width: `${breakdown.environmental}%` }}
              />
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Temperature, Humidity, Ammonia (NH₃), CO₂, Litter moisture
            </div>
          </div>

          {/* Bioacoustic (25% weight) */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="flex items-center gap-1.5 font-medium text-slate-700">
                <Volume2 className="w-3.5 h-3.5 text-purple-600" />
                <span>Flock Chirping & Sounds (25% Weight)</span>
              </span>
              <span className="font-bold text-slate-800">{breakdown.bioacoustic} / 100</span>
            </div>
            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-purple-600 rounded-full transition-all duration-500"
                style={{ width: `${breakdown.bioacoustic}%` }}
              />
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Audio mic: Thermal distress chirps & flock activity
            </div>
          </div>

          {/* Visual (15% weight) */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="flex items-center gap-1.5 font-medium text-slate-700">
                <Eye className="w-3.5 h-3.5 text-blue-600" />
                <span>Bird Spread & Uniformity (15% Weight)</span>
              </span>
              <span className="font-bold text-slate-800">{breakdown.visual} / 100</span>
            </div>
            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full transition-all duration-500"
                style={{ width: `${breakdown.visual}%` }}
              />
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Camera vision: Even distribution across feeding lines
            </div>
          </div>
        </div>
      </section>

      {/* 2. Predictive Alerts */}
      <section id="ai-predictions-section" className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Predictive Alerts
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-medium">Smart Forecast</span>
        </div>

        <div className="space-y-2.5">
          {predictions.map((pred) => (
            <div
              key={pred.id}
              className="bg-white border border-slate-200 rounded-2xl p-3.5 space-y-2 shadow-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>{pred.title}</span>
                </h4>
                <span
                  className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-md border shrink-0 ${getSeverityBadge(
                    pred.severity
                  )}`}
                >
                  {pred.severity}
                </span>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                {pred.description}
              </p>

              <div className="flex items-center justify-between text-xs text-slate-500 pt-0.5">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{pred.timeframe}</span>
                </span>
                <span className="text-emerald-700 font-medium">
                  {pred.recommendedZone}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Ventilation & Microclimate Recommendations */}
      <section id="ai-recommendations-section" className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-1.5">
            <Fan className="w-4 h-4 text-emerald-600" />
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Recommended Adjustments
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-medium">
            {recommendations.filter((r) => r.status === 'pending').length} Pending
          </span>
        </div>

        <div className="space-y-2.5">
          {recommendations.map((rec) => {
            const isDone = rec.status === 'done';
            return (
              <div
                key={rec.recId}
                className={`rounded-2xl p-3.5 border transition-all shadow-xs ${
                  isDone
                    ? 'bg-slate-50 border-slate-200 text-slate-500'
                    : 'bg-white border-slate-200 text-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                      📍 {rec.zone}
                    </span>
                    <div className="text-xs text-slate-500 mt-1">
                      Trigger: {rec.triggerReading}
                    </div>
                  </div>
                  <span
                    className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-md border ${
                      isDone
                        ? 'bg-slate-100 text-slate-500 border-slate-200'
                        : rec.impact === 'high'
                        ? 'bg-red-50 text-red-800 border-red-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}
                  >
                    {isDone ? 'Completed' : `${rec.impact} Priority`}
                  </span>
                </div>

                <p className="text-xs font-medium text-slate-700 mb-3 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  {rec.text}
                </p>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-slate-400">
                    Logged at {new Date(rec.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>

                  {isDone ? (
                    <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Adjusted & Done</span>
                    </span>
                  ) : (
                    <button
                      onClick={() => markRecommendationDone(rec.recId)}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 shadow-xs"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Mark Adjusted</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Advisory Footer Disclaimer */}
      <footer
        id="ai-scope-disclaimer"
        className="bg-white border border-slate-200 rounded-2xl p-3.5 flex items-start gap-2.5 text-slate-600 text-xs shadow-xs"
      >
        <Info className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
        <p className="text-xs leading-relaxed">
          <strong className="text-slate-800">Farmer Advisory:</strong> Recommendations provide guidance based on sensor readings. Always visually verify curtain openings, fans, and misting lines during your daily walk before making mechanical changes.
        </p>
      </footer>
    </div>
  );
};

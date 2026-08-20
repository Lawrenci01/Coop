import React, { useState, useEffect } from 'react';
import {
  Wifi,
  BatteryMedium,
  Maximize2,
  Minimize2,
  Radio,
  Clock,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';

interface AndroidFrameProps {
  children: React.ReactNode;
}

export const AndroidFrame: React.FC<AndroidFrameProps> = ({ children }) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<string>('09:41');
  const { isOnline, dataSourceMode } = useApp();

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
      );
    };
    updateClock();
    const interval = setInterval(updateClock, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-start sm:p-4 text-slate-800 font-sans antialiased select-none">
      {/* Top Simulator Utilities Bar */}
      <div className="w-full max-w-md hidden sm:flex items-center justify-between py-1.5 px-3.5 mb-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-600 shadow-xs">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 font-bold text-slate-800">
            <span className="text-sm">🐔</span>
            <span>CoopGuard</span>
          </span>
          <span className="text-slate-300">|</span>
          <span className="text-[11px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded font-medium">
            {dataSourceMode === 'simulated' ? 'Simulated Barn' : 'Live Cloud'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center gap-1 text-slate-600 hover:text-slate-900 px-2 py-0.5 rounded hover:bg-slate-100 transition-colors"
            title={isExpanded ? 'Switch to Phone View' : 'Expand View'}
          >
            {isExpanded ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                <span>Phone View</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Fullscreen</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Android Device Shell */}
      <div
        className={`w-full transition-all duration-300 flex flex-col bg-slate-50 overflow-hidden shadow-xl relative ${
          isExpanded
            ? 'max-w-4xl h-[95vh] rounded-2xl border border-slate-300'
            : 'max-w-md h-[100vh] sm:h-[880px] sm:rounded-[36px] sm:border-[8px] sm:border-slate-800 sm:ring-1 sm:ring-slate-300'
        }`}
      >
        {/* Android Status Bar */}
        <div className="bg-white text-slate-700 px-4 py-1.5 flex items-center justify-between text-xs font-medium select-none border-b border-slate-200 shrink-0 z-40">
          <div className="flex items-center gap-1.5">
            <Clock className="w-3 h-3 text-slate-500" />
            <span className="font-semibold text-xs text-slate-800">{currentTime}</span>
          </div>

          {/* Camera Notch simulation for phone frame */}
          {!isExpanded && (
            <div className="w-16 h-3 bg-slate-800 rounded-full hidden sm:block mx-auto" />
          )}

          {/* Status Icons */}
          <div className="flex items-center gap-2 text-slate-600 text-xs">
            <span className="flex items-center gap-0.5 text-[10px] text-emerald-700 font-medium bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
              <Radio className="w-3 h-3 text-emerald-600" />
              <span>LoRa Active</span>
            </span>
            <Wifi className={`w-3.5 h-3.5 ${isOnline ? 'text-emerald-600' : 'text-amber-500'}`} />
            <span className="text-[11px] font-medium text-slate-600">92%</span>
            <BatteryMedium className="w-4 h-4 text-emerald-600" />
          </div>
        </div>

        {/* Inner Screen Content */}
        <div className="flex-1 flex flex-col min-h-0 bg-slate-50 overflow-hidden relative">
          {children}
        </div>

        {/* Android Navigation Gesture Bar */}
        <div className="bg-white py-1 flex items-center justify-center shrink-0 border-t border-slate-200">
          <div className="w-32 h-1 bg-slate-300 rounded-full" />
        </div>
      </div>
    </div>
  );
};


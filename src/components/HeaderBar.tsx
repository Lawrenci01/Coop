import React, { useState } from 'react';
import {
  Wifi,
  WifiOff,
  Bell,
  Settings,
  ChevronDown,
  Warehouse,
  Check,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';

export const HeaderBar: React.FC = () => {
  const {
    activeFarm,
    activeHouse,
    farms,
    houses,
    setActiveFarm,
    setActiveHouse,
    isOnline,
    toggleOnlineStatus,
    unreadAlertsCount,
    setActiveTab,
    navigateToStack,
    stackScreen,
  } = useApp();

  const [isSelectorOpen, setIsSelectorOpen] = useState(false);

  return (
    <header className="bg-white border-b border-slate-200 text-slate-800 px-3.5 py-2.5 select-none relative z-30 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        {/* Brand & Context Selector */}
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div
            id="brand-logo"
            onClick={() => {
              if (stackScreen !== 'main') navigateToStack('main');
              setActiveTab('home');
            }}
            className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center shadow-xs cursor-pointer shrink-0 hover:bg-emerald-700 transition-colors"
            title="CoopGuard Farm Overview"
          >
            <span className="text-lg select-none">🐔</span>
          </div>

          {/* Farm/House Dropdown trigger */}
          <button
            id="farm-house-selector-btn"
            onClick={() => setIsSelectorOpen(!isSelectorOpen)}
            className="flex flex-col items-start text-left min-w-0 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl px-2.5 py-1 transition-all flex-1"
            aria-label="Select Farm or House"
          >
            <div className="flex items-center gap-1 w-full text-[10px] font-bold tracking-wide text-slate-500 uppercase truncate">
              <span className="truncate">{activeFarm.name}</span>
              <ChevronDown className={`w-3 h-3 text-slate-400 shrink-0 transition-transform ${isSelectorOpen ? 'rotate-180' : ''}`} />
            </div>
            <div className="text-xs font-bold text-slate-900 truncate w-full flex items-center gap-1.5 mt-0.5">
              <Warehouse className="w-3.5 h-3.5 text-emerald-600 shrink-0 inline" />
              <span className="truncate">{activeHouse.name}</span>
            </div>
          </button>
        </div>

        {/* Right side controls: Connectivity pill + Bell + Settings */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Connectivity Status Pill */}
          <button
            id="connectivity-pill"
            onClick={() => toggleOnlineStatus()}
            className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-xl border transition-all ${
              isOnline
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-amber-50 border-amber-200 text-amber-800'
            }`}
            title="Click to switch between Online and Offline mode"
          >
            {isOnline ? (
              <>
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                <Wifi className="w-3.5 h-3.5 text-emerald-600" />
                <span className="hidden sm:inline">Online</span>
              </>
            ) : (
              <>
                <WifiOff className="w-3.5 h-3.5 text-amber-600" />
                <span>Offline</span>
              </>
            )}
          </button>

          {/* Notification Bell */}
          <button
            id="header-notification-bell"
            onClick={() => {
              if (stackScreen !== 'main') navigateToStack('main');
              setActiveTab('alerts');
            }}
            className="relative p-2 rounded-xl hover:bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200 bg-white transition-colors"
            aria-label="Alerts"
          >
            <Bell className="w-4 h-4 text-slate-700" />
            {unreadAlertsCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-600 text-white font-bold text-[10px] min-w-4 h-4 rounded-full flex items-center justify-center px-1 shadow-xs">
                {unreadAlertsCount}
              </span>
            )}
          </button>

          {/* Profile / Settings Button */}
          <button
            id="header-settings-btn"
            onClick={() => navigateToStack(stackScreen === 'settings' ? 'main' : 'settings')}
            className={`p-2 rounded-xl border transition-colors ${
              stackScreen === 'settings'
                ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                : 'hover:bg-slate-100 text-slate-600 hover:text-slate-900 border-slate-200 bg-white'
            }`}
            aria-label="Settings"
            title="Settings & Farm Management"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Farm & House Dropdown Popover */}
      {isSelectorOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-xs"
            onClick={() => setIsSelectorOpen(false)}
          />
          <div className="absolute top-full left-3 right-3 sm:left-4 sm:w-84 mt-2 z-50 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden p-3.5 animate-in fade-in slide-in-from-top-2">
            <div className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-2 px-1 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <span>Select Barn</span>
              </span>
              <span className="text-[10px] text-emerald-700 font-medium bg-emerald-50 px-1.5 py-0.5 rounded">Active</span>
            </div>

            {/* Farm section */}
            <div className="mb-3">
              <label className="text-[10px] uppercase font-bold text-slate-400 px-1 mb-1 block">Farm Location</label>
              <div className="space-y-1.5">
                {farms.map((f) => (
                  <button
                    key={f.farmId}
                    onClick={() => {
                      setActiveFarm(f.farmId);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-between border transition-all ${
                      f.farmId === activeFarm.farmId
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-slate-900 flex items-center gap-1.5">
                        <span>🚜</span>
                        <span>{f.name}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 font-normal mt-0.5">{f.location}</div>
                    </div>
                    {f.farmId === activeFarm.farmId && <Check className="w-4 h-4 text-emerald-600 shrink-0" />}
                  </button>
                ))}
              </div>
            </div>

            {/* House section */}
            <div>
              <label className="text-[10px] uppercase font-bold text-slate-400 px-1 mb-1 block">Poultry Barn</label>
              <div className="space-y-1.5">
                {houses.map((h) => (
                  <button
                    key={h.houseId}
                    onClick={() => {
                      setActiveHouse(h.houseId);
                      setIsSelectorOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-between border transition-all ${
                      h.houseId === activeHouse.houseId
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 truncate flex items-center gap-1.5">
                        <Warehouse className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">{h.name}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 font-normal flex items-center gap-2 mt-0.5">
                        <span>{h.dimensions}</span>
                        {h.birdCount && <span>• {h.birdCount.toLocaleString()} birds</span>}
                        {h.flockAgeDays && <span>• Day {h.flockAgeDays}</span>}
                      </div>
                    </div>
                    {h.houseId === activeHouse.houseId && <Check className="w-4 h-4 text-emerald-600 shrink-0" />}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span className="text-emerald-700 font-medium">✓ Sensor Connected</span>
              <button
                onClick={() => {
                  setIsSelectorOpen(false);
                  navigateToStack('settings');
                }}
                className="text-emerald-700 hover:underline font-semibold"
              >
                + Add Barn
              </button>
            </div>
          </div>
        </>
      )}
    </header>
  );
};


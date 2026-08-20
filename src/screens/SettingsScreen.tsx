import React, { useState } from 'react';
import {
  ArrowLeft,
  Warehouse,
  Bell,
  Database,
  Wifi,
  LogOut,
  Plus,
  Trash2,
  Check,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { House } from '../types.ts';

export const SettingsScreen: React.FC = () => {
  const {
    user,
    houses,
    addHouse,
    removeHouse,
    dataSourceMode,
    setDataSourceMode,
    isOnline,
    toggleOnlineStatus,
    logout,
    navigateToStack,
    updateUserProfile,
  } = useApp();

  const [isAddHouseOpen, setIsAddHouseOpen] = useState<boolean>(false);
  const [newHouseName, setNewHouseName] = useState<string>('');
  const [newHouseDims, setNewHouseDims] = useState<string>('120m × 16m');
  const [newHouseBirds, setNewHouseBirds] = useState<string>('20000');

  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    action: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    action: () => {},
  });

  const handleCreateHouse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHouseName.trim()) return;
    addHouse({
      farmId: 'farm-emerald-ridge',
      name: newHouseName.trim(),
      dimensions: newHouseDims.trim(),
      birdCount: parseInt(newHouseBirds, 10) || 15000,
      flockAgeDays: 1,
      breed: 'Cobb 500 Broilers',
    });
    setNewHouseName('');
    setIsAddHouseOpen(false);
  };

  const handlePromptRemoveHouse = (house: House) => {
    setConfirmModal({
      isOpen: true,
      title: 'Remove Poultry Barn',
      message: `Are you sure you want to remove "${house.name}" from your farm list?`,
      action: () => {
        removeHouse(house.houseId);
        setConfirmModal((prev) => ({ ...prev, isOpen: false }));
      },
    });
  };

  const handlePromptLogout = () => {
    setConfirmModal({
      isOpen: true,
      title: 'Log Out',
      message: 'Are you sure you want to sign out? Your offline cache will be saved.',
      action: () => {
        setConfirmModal((prev) => ({ ...prev, isOpen: false }));
        logout();
      },
    });
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 text-slate-800 p-3.5 space-y-3.5 pb-8">
      {/* Header return */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
        <button
          id="back-to-main-btn"
          onClick={() => navigateToStack('main')}
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 transition-colors shadow-xs"
        >
          <ArrowLeft className="w-4 h-4 text-emerald-600" />
          <span>Back to Dashboard</span>
        </button>
        <span className="text-xs font-bold uppercase tracking-wide text-slate-400">Settings</span>
      </div>

      {/* 1. Account Info Section */}
      <section id="account-info-section" className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-600 flex items-center justify-center text-white font-bold text-xl shadow-xs">
            🐔
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-bold text-slate-900 truncate">{user.name}</h3>
            <div className="text-xs text-slate-500 truncate">{user.email}</div>
            <div className="text-[11px] text-emerald-700 font-semibold mt-0.5">
              Farm Operator • {user.role}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Data Pipeline Toggle */}
      <section id="data-source-section" className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-emerald-600" />
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Sensor Data Mode
            </h3>
          </div>
          <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-medium">
            Active
          </span>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          Select whether to run on simulated sensor mesh data or connect directly to live cloud feeds.
        </p>

        <div className="grid grid-cols-2 gap-2">
          <button
            id="data-source-sim-btn"
            onClick={() => setDataSourceMode('simulated')}
            className={`p-3 rounded-2xl border text-left transition-all ${
              dataSourceMode === 'simulated'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900 shadow-xs'
                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-slate-900">Simulated Mesh</span>
              {dataSourceMode === 'simulated' && <Check className="w-3.5 h-3.5 text-emerald-600" />}
            </div>
            <div className="text-[11px] text-slate-500">All 4 sensor nodes active</div>
          </button>

          <button
            id="data-source-live-btn"
            onClick={() => setDataSourceMode('live')}
            className={`p-3 rounded-2xl border text-left transition-all ${
              dataSourceMode === 'live'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900 shadow-xs'
                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-slate-900">Live Cloud Feed</span>
              {dataSourceMode === 'live' && <Check className="w-3.5 h-3.5 text-emerald-600" />}
            </div>
            <div className="text-[11px] text-slate-500">Cloud database listener</div>
          </button>
        </div>
      </section>

      {/* 3. Connectivity & Offline Mode */}
      <section id="connectivity-section" className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wifi className="w-4 h-4 text-emerald-600" />
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Connection Status
            </h3>
          </div>
          <button
            id="toggle-connection-btn"
            onClick={() => toggleOnlineStatus()}
            className={`px-3 py-1 rounded-xl text-xs font-bold border transition-colors ${
              isOnline
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-amber-50 border-amber-200 text-amber-800'
            }`}
          >
            {isOnline ? '● Online' : '○ Offline Mode'}
          </button>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          In Offline mode, local sensor data is cached securely without affecting barn sirens or alarms.
        </p>
      </section>

      {/* 4. House Management */}
      <section id="house-management-section" className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Warehouse className="w-4 h-4 text-emerald-600" />
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Poultry Barns ({houses.length})
            </h3>
          </div>
          <button
            id="add-house-btn"
            onClick={() => setIsAddHouseOpen(!isAddHouseOpen)}
            className="flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 px-2.5 py-1 rounded-xl bg-emerald-50 border border-emerald-200"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Barn</span>
          </button>
        </div>

        {/* Add House Form */}
        {isAddHouseOpen && (
          <form onSubmit={handleCreateHouse} className="bg-slate-50 p-3 rounded-2xl border border-slate-200 space-y-2 text-xs">
            <div className="font-bold text-slate-900 mb-1">New Barn Profile</div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Barn Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Barn 3 (Tunnel Ventilated)"
                value={newHouseName}
                onChange={(e) => setNewHouseName(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-2.5 py-1.5 text-slate-900 font-medium focus:outline-hidden focus:border-emerald-500"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Dimensions</label>
                <input
                  type="text"
                  placeholder="120m × 16m"
                  value={newHouseDims}
                  onChange={(e) => setNewHouseDims(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-2.5 py-1.5 text-slate-900 font-medium focus:outline-hidden focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Bird Population</label>
                <input
                  type="number"
                  placeholder="20000"
                  value={newHouseBirds}
                  onChange={(e) => setNewHouseBirds(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-2.5 py-1.5 text-slate-900 font-medium focus:outline-hidden focus:border-emerald-500"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsAddHouseOpen(false)}
                className="px-3 py-1.5 text-slate-500 hover:text-slate-800 font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-xs"
              >
                Save Barn
              </button>
            </div>
          </form>
        )}

        <div className="space-y-2">
          {houses.map((house) => (
            <div
              key={house.houseId}
              className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs"
            >
              <div>
                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                  <Warehouse className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{house.name}</span>
                </div>
                <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                  <span>{house.dimensions}</span>
                  <span>•</span>
                  <span>{house.birdCount?.toLocaleString()} birds</span>
                </div>
              </div>

              {houses.length > 1 && (
                <button
                  onClick={() => handlePromptRemoveHouse(house)}
                  className="p-2 text-slate-400 hover:text-red-600 hover:bg-slate-100 rounded-xl transition-colors"
                  title="Remove House"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 5. Notification Preferences */}
      <section id="notifications-settings-section" className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-emerald-600" />
          <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
            Alert Notifications
          </h3>
        </div>

        <div className="space-y-2 text-xs">
          <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 cursor-pointer">
            <div>
              <div className="font-bold text-slate-900">In-App Safety Alarms</div>
              <div className="text-[11px] text-slate-500">High heat, fan failure, and ammonia warnings</div>
            </div>
            <input
              type="checkbox"
              checked={user.notificationsEnabled}
              onChange={(e) => updateUserProfile({ notificationsEnabled: e.target.checked })}
              className="w-4 h-4 accent-emerald-600 rounded"
            />
          </label>

          <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 cursor-pointer">
            <div>
              <div className="font-bold text-slate-900">SMS Critical Alerts</div>
              <div className="text-[11px] text-slate-500">Sends text alert to +63 917 554 9081</div>
            </div>
            <input
              type="checkbox"
              checked={user.smsAlertsEnabled}
              onChange={(e) => updateUserProfile({ smsAlertsEnabled: e.target.checked })}
              className="w-4 h-4 accent-emerald-600 rounded"
            />
          </label>
        </div>
      </section>

      {/* 6. Log Out Button */}
      <section id="logout-section">
        <button
          id="settings-logout-btn"
          onClick={handlePromptLogout}
          className="w-full py-3 bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 rounded-2xl text-xs font-bold transition-colors flex items-center justify-center gap-2 shadow-xs"
        >
          <LogOut className="w-4 h-4 text-red-600" />
          <span>Log Out</span>
        </button>
      </section>

      {/* Confirmation Modal */}
      {confirmModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full p-4 shadow-xl space-y-3 animate-in fade-in zoom-in-95">
            <h4 className="text-sm font-bold text-slate-900">{confirmModal.title}</h4>
            <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
              {confirmModal.message}
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
                className="px-3.5 py-2 text-slate-500 hover:text-slate-800 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={confirmModal.action}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-xs"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React from 'react';
import {
  LayoutDashboard,
  LineChart,
  BrainCircuit,
  AlertTriangle,
  RadioTower,
} from 'lucide-react';
import { useApp, ActiveTab } from '../context/AppContext.tsx';

interface NavItem {
  id: ActiveTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

export const BottomNavBar: React.FC = () => {
  const { activeTab, setActiveTab, unreadAlertsCount, stackScreen, navigateToStack } = useApp();

  const navItems: NavItem[] = [
    { id: 'home', label: 'Home', icon: LayoutDashboard },
    { id: 'analytics', label: 'Sensors', icon: LineChart },
    { id: 'ai_insights', label: 'AI Advice', icon: BrainCircuit },
    { id: 'alerts', label: 'Alerts', icon: AlertTriangle, badge: unreadAlertsCount },
    { id: 'devices', label: 'Devices', icon: RadioTower },
  ];

  const handleTabPress = (tabId: ActiveTab) => {
    if (stackScreen !== 'main') {
      navigateToStack('main');
    }
    setActiveTab(tabId);
  };

  return (
    <nav
      id="bottom-tab-navigation"
      className="bg-white border-t border-slate-200 px-2 py-1.5 z-30 select-none shadow-xs shrink-0"
      role="navigation"
      aria-label="Bottom tab navigation"
    >
      <div className="grid grid-cols-5 gap-1 max-w-lg mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id && stackScreen === 'main';

          return (
            <button
              key={item.id}
              id={`tab-btn-${item.id}`}
              onClick={() => handleTabPress(item.id)}
              className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all relative ${
                isActive
                  ? 'text-emerald-700 bg-emerald-50 font-bold'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50 font-medium'
              }`}
              aria-selected={isActive}
              role="tab"
            >
              {/* Icon Container with optional notification badge */}
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'text-emerald-600' : 'text-slate-500'}`} />
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-red-600 text-white font-bold text-[9px] min-w-3.5 h-3.5 rounded-full flex items-center justify-center px-0.5 shadow-xs">
                    {item.badge}
                  </span>
                )}
              </div>

              {/* Single line label */}
              <span
                className={`text-[11px] mt-1 whitespace-nowrap tracking-tight ${
                  isActive ? 'text-emerald-700' : 'text-slate-500'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};


/**
 * CoopGuard - Native Android Mobile Dashboard for Climate-Smart Poultry Farms
 * Main Router and View Orchestrator
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext.tsx';
import { AndroidFrame } from './components/AndroidFrame.tsx';
import { HeaderBar } from './components/HeaderBar.tsx';
import { BottomNavBar } from './components/BottomNavBar.tsx';

import { HomeScreen } from './screens/HomeScreen.tsx';
import { AnalyticsScreen } from './screens/AnalyticsScreen.tsx';
import { AiInsightsScreen } from './screens/AiInsightsScreen.tsx';
import { AlertsScreen } from './screens/AlertsScreen.tsx';
import { DevicesScreen } from './screens/DevicesScreen.tsx';
import { SettingsScreen } from './screens/SettingsScreen.tsx';
import { AuthScreen } from './screens/AuthScreen.tsx';

const AppNavigator: React.FC = () => {
  const { isAuthenticated, stackScreen, activeTab } = useApp();

  // If unauthenticated, show Auth stack screen
  if (!isAuthenticated || stackScreen === 'auth') {
    return <AuthScreen />;
  }

  // If settings stack screen is opened
  if (stackScreen === 'settings') {
    return (
      <div className="flex-1 flex flex-col min-h-0 bg-slate-50 overflow-hidden">
        <HeaderBar />
        <SettingsScreen />
      </div>
    );
  }

  // Main 5-tab stack
  return (
    <div className="flex-1 flex flex-col min-h-0 bg-slate-50 overflow-hidden">
      {/* Top App Header Bar */}
      <HeaderBar />

      {/* Tab Screen Content Router */}
      <main className="flex-1 flex flex-col min-h-0 overflow-hidden relative" role="main">
        {activeTab === 'home' && <HomeScreen />}
        {activeTab === 'analytics' && <AnalyticsScreen />}
        {activeTab === 'ai_insights' && <AiInsightsScreen />}
        {activeTab === 'alerts' && <AlertsScreen />}
        {activeTab === 'devices' && <DevicesScreen />}
      </main>

      {/* Bottom 5-Tab Navigation Bar */}
      <BottomNavBar />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AndroidFrame>
        <AppNavigator />
      </AndroidFrame>
    </AppProvider>
  );
}

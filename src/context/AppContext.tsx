/**
 * AppContext provides global application state, navigation, active farm/house selection,
 * auth state, and actions wired to mockDataService.
 */

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import {
  Farm,
  House,
  SensorNode,
  Reading,
  WelfareScore,
  Alert,
  Recommendation,
  AIPrediction,
  UserProfile,
  SystemDiagnostics,
  ParameterType,
} from '../types.ts';
import { mockDataService, generateHistoricalReadings } from '../services/mockDataService.ts';

export type ActiveTab = 'home' | 'analytics' | 'ai_insights' | 'alerts' | 'devices';
export type StackScreen = 'main' | 'settings' | 'auth';

interface AppContextType {
  // Auth state
  isAuthenticated: boolean;
  user: UserProfile;
  login: (email: string, remember: boolean) => void;
  logout: () => void;
  register: (name: string, farmName: string, email: string) => void;

  // Navigation
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  stackScreen: StackScreen;
  navigateToStack: (screen: StackScreen) => void;
  navigateToAnalyticsParameter: (param: ParameterType) => void;
  initialAnalyticsParam: ParameterType;
  initialAnalyticsSubTab: 'live' | 'heatmap' | 'history';
  setAnalyticsSubTab: (subTab: 'live' | 'heatmap' | 'history') => void;

  // Farms and Houses
  farms: Farm[];
  houses: House[];
  activeFarm: Farm;
  activeHouse: House;
  setActiveFarm: (farmId: string) => void;
  setActiveHouse: (houseId: string) => void;
  addHouse: (house: Omit<House, 'houseId'>) => void;
  updateHouse: (houseId: string, updates: Partial<House>) => void;
  removeHouse: (houseId: string) => void;

  // Telemetry & Monitoring data
  nodes: SensorNode[];
  readings: Reading[];
  welfareScore: WelfareScore;
  alerts: Alert[];
  unreadAlertsCount: number;
  recommendations: Recommendation[];
  predictions: AIPrediction[];
  diagnostics: SystemDiagnostics;
  historicalData: Array<{ time: string; temp: number; humidity: number; nh3: number; co2: number; moisture: number }>;

  // System & Connection State
  isOnline: boolean;
  dataSourceMode: 'simulated' | 'live';
  lastSyncedTime: Date;
  toggleOnlineStatus: (force?: boolean) => void;
  setDataSourceMode: (mode: 'simulated' | 'live') => void;

  // Interactive Actions
  acknowledgeAlert: (alertId: string) => void;
  acknowledgeAllAlerts: () => void;
  markRecommendationDone: (recId: string) => void;
  calibrateNode: (nodeId: string) => void;
  runNodeDiagnostic: (nodeId: string) => Promise<boolean>;
  runSystemDiagnostic: () => Promise<SystemDiagnostics>;
  updateUserProfile: (updates: Partial<UserProfile>) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [, setTick] = useState<number>(0);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true); // Logged in by default for quick inspection, logout supported
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [stackScreen, setStackScreen] = useState<StackScreen>('main');
  const [initialAnalyticsParam, setInitialAnalyticsParam] = useState<ParameterType>('temperature');
  const [initialAnalyticsSubTab, setInitialAnalyticsSubTab] = useState<'live' | 'heatmap' | 'history'>('live');

  // Subscribe to mockDataService state changes
  useEffect(() => {
    const unsubscribe = mockDataService.subscribe(() => {
      setTick((prev) => prev + 1);
    });
    return unsubscribe;
  }, []);

  const farms = mockDataService.getFarms();
  const houses = mockDataService.getHouses();
  const activeFarm = mockDataService.getActiveFarm();
  const activeHouse = mockDataService.getActiveHouse();
  const nodes = mockDataService.getNodes();
  const readings = mockDataService.getReadings();
  const welfareScore = mockDataService.getWelfareScore();
  const alerts = mockDataService.getAlerts();
  const unreadAlertsCount = mockDataService.getUnacknowledgedAlertsCount();
  const recommendations = mockDataService.getRecommendations();
  const predictions = mockDataService.getPredictions();
  const user = mockDataService.getUser();
  const diagnostics = mockDataService.getDiagnostics();
  const isOnline = mockDataService.getIsOnline();
  const dataSourceMode = mockDataService.getDataSourceMode();
  const lastSyncedTime = mockDataService.getLastSyncedTime();
  const historicalData = generateHistoricalReadings(activeHouse.houseId, 24);

  const login = (email: string, _remember: boolean) => {
    mockDataService.updateUserProfile({ email });
    setIsAuthenticated(true);
    setStackScreen('main');
    setActiveTab('home');
  };

  const logout = () => {
    setIsAuthenticated(false);
    setStackScreen('auth');
  };

  const register = (name: string, farmName: string, email: string) => {
    mockDataService.updateUserProfile({ name, email });
    if (farmName) {
      const farms = mockDataService.getFarms();
      farms[0].name = farmName;
    }
    setIsAuthenticated(true);
    setStackScreen('main');
    setActiveTab('home');
  };

  const navigateToStack = (screen: StackScreen) => {
    setStackScreen(screen);
  };

  const navigateToAnalyticsParameter = (param: ParameterType) => {
    setInitialAnalyticsParam(param);
    setInitialAnalyticsSubTab('live');
    setActiveTab('analytics');
    setStackScreen('main');
  };

  const setAnalyticsSubTab = (subTab: 'live' | 'heatmap' | 'history') => {
    setInitialAnalyticsSubTab(subTab);
  };

  return (
    <AppContext.Provider
      value={{
        isAuthenticated,
        user,
        login,
        logout,
        register,
        activeTab,
        setActiveTab,
        stackScreen,
        navigateToStack,
        navigateToAnalyticsParameter,
        initialAnalyticsParam,
        initialAnalyticsSubTab,
        setAnalyticsSubTab,
        farms,
        houses,
        activeFarm,
        activeHouse,
        setActiveFarm: (id) => mockDataService.setActiveFarm(id),
        setActiveHouse: (id) => mockDataService.setActiveHouse(id),
        addHouse: (h) => mockDataService.addHouse(h),
        updateHouse: (id, u) => mockDataService.updateHouse(id, u),
        removeHouse: (id) => mockDataService.removeHouse(id),
        nodes,
        readings,
        welfareScore,
        alerts,
        unreadAlertsCount,
        recommendations,
        predictions,
        diagnostics,
        historicalData,
        isOnline,
        dataSourceMode,
        lastSyncedTime,
        toggleOnlineStatus: (force) => mockDataService.toggleOnlineStatus(force),
        setDataSourceMode: (mode) => mockDataService.setDataSourceMode(mode),
        acknowledgeAlert: (id) => mockDataService.acknowledgeAlert(id),
        acknowledgeAllAlerts: () => mockDataService.acknowledgeAllAlerts(),
        markRecommendationDone: (id) => mockDataService.markRecommendationDone(id),
        calibrateNode: (id) => mockDataService.calibrateNode(id),
        runNodeDiagnostic: (id) => mockDataService.runNodeDiagnostic(id),
        runSystemDiagnostic: () => mockDataService.runSystemDiagnostic(),
        updateUserProfile: (u) => mockDataService.updateUserProfile(u),
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

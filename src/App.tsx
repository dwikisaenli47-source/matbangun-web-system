import React from 'react';
import { useApp } from './context/AppContext';
import { RoleSelectionScreen } from './components/screens/RoleSelectionScreen';
import { HomeScreen } from './components/screens/HomeScreen';
import { DailyNeedsScreen } from './components/screens/DailyNeedsScreen';
import { AnalyticsScreen } from './components/screens/AnalyticsScreen';
import { NavigationBar } from './components/common/NavigationBar';
import { ToastNotification } from './components/common/ToastNotification';
import { AddPurchaseModal } from './components/modals/AddPurchaseModal';
import { AddDailyNeedModal } from './components/modals/AddDailyNeedModal';
import { MaterialDetailModal } from './components/modals/MaterialDetailModal';
import { AdminAuthModal } from './components/modals/AdminAuthModal';

export const AppContent: React.FC = () => {
  const { currentRole, currentNavIndex } = useApp();

  // If role is NONE, show clean Role Selection screen matching Android
  if (currentRole === 'NONE') {
    return (
      <>
        <RoleSelectionScreen />
        <AdminAuthModal />
        <ToastNotification />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-bg-slate flex flex-col antialiased">
      {/* Desktop Top Nav / Mobile Bottom Nav */}
      <NavigationBar />

      {/* Screen view based on current active tab */}
      <div className="flex-1">
        {currentNavIndex === 0 && <HomeScreen />}
        {currentNavIndex === 1 && <DailyNeedsScreen />}
        {currentNavIndex === 2 && <AnalyticsScreen />}
      </div>

      {/* Modals & Dialogs */}
      <AddPurchaseModal />
      <AddDailyNeedModal />
      <MaterialDetailModal />
      <AdminAuthModal />

      {/* Feedback Toast */}
      <ToastNotification />
    </div>
  );
};

export default function App() {
  return <AppContent />;
}

import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { DashboardView } from './components/views/DashboardView';
import { FarmerProfileView } from './components/views/FarmerProfileView';
import { CropRecommendationView } from './components/views/CropRecommendationView';
import { SoilHealthView } from './components/views/SoilHealthView';
import { WeatherSeasonsView } from './components/views/WeatherSeasonsView';
import { FertilizerAdvisorView } from './components/views/FertilizerAdvisorView';
import { PolicyManagementView } from './components/views/PolicyManagementView';
import { AnalyticsView } from './components/views/AnalyticsView';
import { CropsCatalogView } from './components/views/CropsCatalogView';
import { AuthView } from './components/views/AuthView';
import { FarmerProfile } from './types';

const MainApplication: React.FC = () => {
  const { user, loading, isAdmin } = useAuth();
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [activeProfile, setActiveProfile] = useState<FarmerProfile | undefined>(undefined);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center space-y-3">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent" />
        <p className="text-xs font-semibold text-slate-500">Initializing CropWise AI Expert System...</p>
      </div>
    );
  }

  if (!user) {
    return <AuthView />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 antialiased">
      <Navbar currentTab={currentTab} />

      <div className="flex-1 flex overflow-hidden">
        <Sidebar currentTab={currentTab} setCurrentTab={setCurrentTab} />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {currentTab === 'dashboard' && (
              <DashboardView onNavigate={(tab) => setCurrentTab(tab)} />
            )}

            {currentTab === 'farmer-profile' && (
              <FarmerProfileView
                onNavigateToRecommendation={() => setCurrentTab('recommendation')}
                onProfileUpdated={(p) => setActiveProfile(p)}
              />
            )}

            {currentTab === 'recommendation' && (
              <CropRecommendationView currentProfile={activeProfile} />
            )}

            {currentTab === 'soil-analysis' && <SoilHealthView />}

            {currentTab === 'weather-seasons' && <WeatherSeasonsView />}

            {currentTab === 'fertilizer-advisor' && <FertilizerAdvisorView />}

            {currentTab === 'policy-management' && isAdmin && (
              <PolicyManagementView />
            )}

            {currentTab === 'analytics' && <AnalyticsView />}

            {currentTab === 'crops-catalog' && <CropsCatalogView />}
          </div>
        </main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <MainApplication />
    </AuthProvider>
  );
}

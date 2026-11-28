import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Sprout, LogOut, Shield, User as UserIcon, Calendar, CloudSun } from 'lucide-react';

interface NavbarProps {
  currentTab: string;
}

export const Navbar: React.FC<NavbarProps> = ({ currentTab }) => {
  const { user, logout, isAdmin } = useAuth();

  const getPageTitle = (tab: string) => {
    switch (tab) {
      case 'dashboard': return 'Agricultural Dashboard';
      case 'farmer-profile': return 'Farmer & Soil Profile Configuration';
      case 'recommendation': return 'Policy-Based Crop Recommendation Engine';
      case 'soil-analysis': return 'Soil Health & Fertility Diagnostic';
      case 'weather-seasons': return 'Agro-Meteorology & Seasonal Forecasts';
      case 'fertilizer-advisor': return 'Fertilizer & Irrigation Advisor';
      case 'policy-management': return 'Agro-Policy Rules Management (Admin)';
      case 'analytics': return 'Decision Analytics & Agronomic Reports';
      case 'crops-catalog': return 'Agricultural Crops Directory';
      default: return 'CropWise AI';
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-emerald-100 bg-white/95 px-4 backdrop-blur shadow-xs sm:px-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-600 to-green-500 text-white shadow-xs">
          <Sprout className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-slate-800 leading-tight">
            {getPageTitle(currentTab)}
          </h1>
          <p className="text-xs text-slate-500 hidden sm:block">
            CropWise AI • Intelligent Policy-Based Crop Decision Support System
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Current Season Pill */}
        <div className="hidden md:flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 border border-emerald-200">
          <Calendar className="h-3.5 w-3.5 text-emerald-600" />
          <span>Active Season: <strong>Rabi 🌾</strong></span>
        </div>

        {/* User Badge */}
        <div className="flex items-center gap-2 rounded-lg bg-slate-50 border border-slate-200 px-3 py-1.5">
          <div className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
            isAdmin ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
          }`}>
            {isAdmin ? <Shield className="h-4 w-4" /> : <UserIcon className="h-4 w-4" />}
          </div>
          <div className="text-left hidden lg:block">
            <p className="text-xs font-bold text-slate-800 leading-none">{user?.full_name || user?.username}</p>
            <span className="text-[10px] uppercase font-semibold text-slate-500">
              {user?.role === 'admin' ? 'System Administrator' : 'Registered Farmer'}
            </span>
          </div>
        </div>

        {/* Logout Button */}
        <button
          onClick={logout}
          title="Sign Out"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition-colors"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
};

import React from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  User,
  Sparkles,
  FlaskConical,
  CloudSun,
  Layers,
  SlidersHorizontal,
  BarChart3,
  BookOpen,
  LogOut,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  isMobileOpen?: boolean;
  setIsMobileOpen?: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  setCurrentTab,
}) => {
  const { user, isAdmin, logout } = useAuth();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'farmer-profile', label: 'Farmer Profile', icon: User },
    { id: 'recommendation', label: 'Crop Recommendation', icon: Sparkles, highlight: true },
    { id: 'soil-analysis', label: 'Soil Analysis', icon: FlaskConical },
    { id: 'weather-seasons', label: 'Weather & Seasons', icon: CloudSun },
    { id: 'fertilizer-advisor', label: 'Fertilizer Advisor', icon: Layers },
    ...(isAdmin ? [{ id: 'policy-management', label: 'Policy Management', icon: SlidersHorizontal, adminBadge: true }] : []),
    { id: 'analytics', label: 'Analytics & Reports', icon: BarChart3 },
    { id: 'crops-catalog', label: 'Crops Catalog', icon: BookOpen },
  ];

  return (
    <aside className="w-64 shrink-0 border-r border-emerald-100 bg-white flex flex-col justify-between h-[calc(100vh-4rem)] sticky top-16 shadow-xs select-none">
      <div className="p-4 space-y-6">
        {/* Brand Banner */}
        <div className="rounded-2xl bg-gradient-to-br from-emerald-700 via-emerald-600 to-green-700 p-4 text-white shadow-sm">
          <div className="flex items-center gap-2 font-black text-lg tracking-tight">
            <span>🌱 CropWise AI</span>
          </div>
          <p className="mt-1 text-xs text-emerald-100 leading-relaxed font-medium">
            Policy-Based Decision Making for Optimal Agricultural Yields
          </p>
          <div className="mt-3 flex items-center gap-1.5 text-[11px] bg-emerald-800/60 rounded-lg px-2.5 py-1 text-emerald-100">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
            <span>Expert System Online</span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-150 ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-xs font-semibold'
                    : 'text-slate-600 hover:bg-emerald-50/70 hover:text-emerald-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`h-4.5 w-4.5 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                  <span>{item.label}</span>
                </div>
                {item.highlight && !isActive && (
                  <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                )}
                {item.adminBadge && (
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${
                    isActive ? 'bg-emerald-800 text-white' : 'bg-amber-100 text-amber-800'
                  }`}>
                    Admin
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* User Footer Card */}
      <div className="p-4 border-t border-slate-100 space-y-3">
        <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span>Logged in as:</span>
            <span className="font-semibold text-slate-700 capitalize">{user?.role}</span>
          </div>
          <p className="text-xs font-bold text-slate-800 truncate">{user?.full_name}</p>
          <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
        </div>

        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

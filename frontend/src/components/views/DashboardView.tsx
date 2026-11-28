import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import {
  Sprout,
  Sparkles,
  Layers,
  FlaskConical,
  CloudSun,
  TrendingUp,
  ArrowRight,
  ShieldCheck,
  Calendar,
  Droplets,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

interface DashboardViewProps {
  onNavigate: (tab: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate }) => {
  const { user, isAdmin } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>({
    total_crops: 14,
    total_recommendations: 0,
    active_policies: 12,
    current_season: 'Rabi',
    top_crops: [],
    seasonal_data: [],
    soil_fertility_data: [],
    recent_recommendations: []
  });

  useEffect(() => {
    async function fetchStats() {
      try {
        setLoading(true);
        const data = await api.getAnalyticsOverview();
        setStats(data);
      } catch (err) {
        console.error('Failed to load dashboard statistics:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  const COLORS = ['#10b981', '#0ea5e9', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6'];

  return (
    <div className="space-y-6">
      {/* Welcome Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-800 via-emerald-600 to-teal-700 p-8 text-white shadow-md">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-sm mb-3">
            <Sparkles className="h-3.5 w-3.5 text-yellow-300" />
            <span>Intelligent Agricultural Expert System</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Welcome to CropWise AI
          </h1>
          <p className="mt-2 text-sm sm:text-base text-emerald-50 leading-relaxed">
            Empowering farmers, agronomists, and agricultural students with policy-driven,
            rule-based decision intelligence for crop selection, soil conservation, and yield optimization.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={() => onNavigate('recommendation')}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-emerald-800 shadow-sm hover:bg-emerald-50 transition-all active:scale-95"
            >
              <Sparkles className="h-4 w-4 text-emerald-600" />
              <span>Get Crop Recommendation</span>
            </button>
            <button
              onClick={() => onNavigate('farmer-profile')}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-900/40 border border-white/30 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm hover:bg-emerald-900/60 transition-all"
            >
              <span>Update Soil & Farm Data</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute -bottom-8 -right-8 h-64 w-64 rounded-full bg-emerald-400/20 blur-3xl" />
        <div className="absolute top-0 right-16 hidden lg:block opacity-20">
          <Sprout className="h-56 w-56 text-white" />
        </div>
      </div>

      {/* Colourful KPI Statistic Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Available Crops */}
        <div className="rounded-2xl bg-white p-5 border border-emerald-100 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Crops</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <Sprout className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-black text-slate-800">{stats.total_crops}</p>
          <div className="mt-2 flex items-center text-xs text-emerald-700 font-medium">
            <span>Covering Cereals, Pulses, Oilseeds & Cash crops</span>
          </div>
        </div>

        {/* Card 2: Recommendations Generated */}
        <div className="rounded-2xl bg-white p-5 border border-sky-100 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Evaluations Generated</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
              <Sparkles className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-black text-slate-800">{stats.total_recommendations}</p>
          <div className="mt-2 flex items-center text-xs text-sky-700 font-medium">
            <span>Powered by IF-THEN Expert Rules</span>
          </div>
        </div>

        {/* Card 3: Active Policies */}
        <div className="rounded-2xl bg-white p-5 border border-amber-100 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Active Decision Policies</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <ShieldCheck className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-black text-slate-800">{stats.active_policies}</p>
          <div className="mt-2 flex items-center text-xs text-amber-700 font-medium">
            <span>Configurable agronomic constraints</span>
          </div>
        </div>

        {/* Card 4: Current Season & Water Availability */}
        <div className="rounded-2xl bg-white p-5 border border-teal-100 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Current Season</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-100 text-teal-700">
              <Calendar className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-800">Rabi Season</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-teal-100 text-teal-800 font-bold">Winter</span>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-teal-700 font-medium">
            <Droplets className="h-3.5 w-3.5" />
            <span>Water Status: Moderate to Assured</span>
          </div>
        </div>
      </div>

      {/* Middle Grid: Charts & Soil Health Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Recommended Crops Chart */}
        <div className="lg:col-span-2 rounded-2xl bg-white p-6 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-800">Top Recommended Crops in System</h2>
              <p className="text-xs text-slate-500">Frequency of highest-scoring crops evaluated across profiles</p>
            </div>
            <button
              onClick={() => onNavigate('analytics')}
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
            >
              <span>View Full Analytics</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="h-64 w-full">
            {stats.top_crops && stats.top_crops.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.top_crops} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="best_crop_name" tick={{ fontSize: 11, fill: '#64748b' }} angle={-15} textAnchor="end" />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', borderColor: '#e2e8f0', fontSize: '12px' }}
                  />
                  <Bar dataKey="count" name="Recommendation Count" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400">
                <Sprout className="h-10 w-10 text-slate-300 mb-2" />
                <p className="text-sm">Run your first crop evaluation to generate chart metrics.</p>
              </div>
            )}
          </div>
        </div>

        {/* Soil Health Overview & Quick Diagnostic */}
        <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-slate-800">Soil Health Quick Glance</h2>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <FlaskConical className="h-4 w-4" />
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Regional soil fertility distribution monitored across registered agricultural parcels.
            </p>

            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-600">Optimal pH Zone (6.0 - 7.5)</span>
                  <p className="text-[11px] text-slate-400">Nutrients fully bioavailable</p>
                </div>
                <span className="px-2 py-1 rounded bg-emerald-100 text-emerald-800 text-xs font-bold">Good</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-600">Available Nitrogen (N)</span>
                  <p className="text-[11px] text-slate-400">Crucial for vegetative canopy</p>
                </div>
                <span className="px-2 py-1 rounded bg-amber-100 text-amber-800 text-xs font-bold">Moderate</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-600">Organic Carbon (OC)</span>
                  <p className="text-[11px] text-slate-400">Microbial life and water retention</p>
                </div>
                <span className="px-2 py-1 rounded bg-sky-100 text-sky-800 text-xs font-bold">0.62% Avg</span>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100">
            <button
              onClick={() => onNavigate('soil-analysis')}
              className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors flex items-center justify-center gap-2"
            >
              <span>Explore Soil Health Diagnostic</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Section: Recent Crop Recommendations & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Recommendations Table */}
        <div className="lg:col-span-2 rounded-2xl bg-white p-6 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-800">Recent Crop Recommendations</h2>
              <p className="text-xs text-slate-500">Generated decision reports based on active policies</p>
            </div>
            <button
              onClick={() => onNavigate('recommendation')}
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
            >
              Run New Evaluation
            </button>
          </div>

          {stats.recent_recommendations && stats.recent_recommendations.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 uppercase tracking-wider font-semibold">
                    <th className="pb-3">Recommended Crop</th>
                    <th className="pb-3">Suitability Score</th>
                    <th className="pb-3">Season</th>
                    <th className="pb-3">Soil / Water</th>
                    <th className="pb-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-600">
                  {stats.recent_recommendations.map((rec: any) => (
                    <tr key={rec.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 font-bold text-slate-800 flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                        {rec.best_crop_name}
                      </td>
                      <td className="py-3">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {rec.suitability_score}%
                        </span>
                      </td>
                      <td className="py-3 font-medium">{rec.suitable_season}</td>
                      <td className="py-3 text-slate-500">{rec.soil_compatibility}</td>
                      <td className="py-3 text-right">
                        <button
                          onClick={() => onNavigate('recommendation')}
                          className="font-bold text-emerald-600 hover:underline"
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-8 text-center text-slate-400">
              <Sparkles className="h-8 w-8 mx-auto text-slate-300 mb-2" />
              <p className="text-xs">No recommendations recorded yet.</p>
              <button
                onClick={() => onNavigate('recommendation')}
                className="mt-3 px-4 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
              >
                Run First Recommendation
              </button>
            </div>
          )}
        </div>

        {/* Quick Action Cards */}
        <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-800">Quick Decision Shortcuts</h2>

          <div
            onClick={() => onNavigate('fertilizer-advisor')}
            className="group cursor-pointer rounded-xl bg-gradient-to-r from-emerald-50 to-green-50 p-4 border border-emerald-100 hover:border-emerald-300 transition-all flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-600 text-white shadow-xs">
                <Layers className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-800 group-hover:text-emerald-700">Fertilizer Calculator</p>
                <p className="text-[11px] text-slate-500">Calculate Urea, DAP & MOP bag needs</p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-emerald-600 group-hover:translate-x-1 transition-transform" />
          </div>

          <div
            onClick={() => onNavigate('weather-seasons')}
            className="group cursor-pointer rounded-xl bg-gradient-to-r from-sky-50 to-blue-50 p-4 border border-sky-100 hover:border-sky-300 transition-all flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-600 text-white shadow-xs">
                <CloudSun className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-800 group-hover:text-sky-700">Weather & Seasonal Guide</p>
                <p className="text-[11px] text-slate-500">Monsoon, Winter & Summer crop matrix</p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-sky-600 group-hover:translate-x-1 transition-transform" />
          </div>

          {isAdmin && (
            <div
              onClick={() => onNavigate('policy-management')}
              className="group cursor-pointer rounded-xl bg-gradient-to-r from-amber-50 to-yellow-50 p-4 border border-amber-100 hover:border-amber-300 transition-all flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-600 text-white shadow-xs">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800 group-hover:text-amber-700">Manage Decision Policies</p>
                  <p className="text-[11px] text-slate-500">Add, edit, or adjust rule priorities</p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-amber-600 group-hover:translate-x-1 transition-transform" />
            </div>
          )}

          <div
            onClick={() => onNavigate('crops-catalog')}
            className="group cursor-pointer rounded-xl bg-gradient-to-r from-purple-50 to-indigo-50 p-4 border border-purple-100 hover:border-purple-300 transition-all flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-600 text-white shadow-xs">
                <Sprout className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-800 group-hover:text-purple-700">Browse Crops Directory</p>
                <p className="text-[11px] text-slate-500">Explore 14+ agronomic profiles</p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-purple-600 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </div>
    </div>
  );
};

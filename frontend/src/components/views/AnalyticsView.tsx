import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import {
  BarChart3,
  TrendingUp,
  Calendar,
  Layers,
  Sprout,
  Droplets,
  Printer,
  Sparkles,
  FileText,
  Search,
  Filter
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
  Cell,
  Legend
} from 'recharts';

export const AnalyticsView: React.FC = () => {
  const [analytics, setAnalytics] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterText, setFilterText] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [overviewData, historyData] = await Promise.all([
          api.getAnalyticsOverview(),
          api.getRecommendationHistory()
        ]);
        setAnalytics(overviewData);
        setHistory(historyData);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const COLORS = ['#10b981', '#0ea5e9', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6', '#64748b'];

  const filteredHistory = history.filter(h =>
    h.best_crop_name.toLowerCase().includes(filterText.toLowerCase()) ||
    (h.farmer_user_name && h.farmer_user_name.toLowerCase().includes(filterText.toLowerCase())) ||
    (h.suitable_season && h.suitable_season.toLowerCase().includes(filterText.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800">
              <BarChart3 className="h-4 w-4" />
            </span>
            <h1 className="text-xl font-bold text-slate-800">Analytics & Decision Audit Reports</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Aggregated metrics on policy-driven crop recommendations, seasonal patterns, and soil fertility cohorts.
          </p>
        </div>

        <button
          onClick={() => window.print()}
          className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 shadow-xs"
        >
          <Printer className="h-3.5 w-3.5" />
          <span>Export Analytics PDF</span>
        </button>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Most Recommended Crops */}
        <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-800">Top Recommended Crops Frequency</h3>
            <span className="text-xs text-slate-400">Total Evaluations</span>
          </div>

          <div className="h-64 w-full">
            {analytics?.top_crops && analytics.top_crops.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.top_crops} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="best_crop_name" tick={{ fontSize: 11, fill: '#64748b' }} angle={-15} textAnchor="end" />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', borderColor: '#e2e8f0', fontSize: '12px' }}
                  />
                  <Bar dataKey="count" name="Evaluations" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-xs">
                No recommendation data yet.
              </div>
            )}
          </div>
        </div>

        {/* Chart 2: Soil Fertility Status Distribution */}
        <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-800">Regional Soil Fertility Distribution</h3>
            <span className="text-xs text-slate-400">Parcel Records</span>
          </div>

          <div className="h-64 w-full">
            {analytics?.soil_fertility_data && analytics.soil_fertility_data.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.soil_fertility_data}
                    dataKey="count"
                    nameKey="fertility_status"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label
                  >
                    {analytics.soil_fertility_data.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-xs">
                No soil records available.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Historical Recommendation Audit Trail Table */}
      <div className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-800">Crop Recommendation Historical Audit</h3>
            <p className="text-xs text-slate-500">Log of policy evaluations conducted across all farm parcels</p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder="Filter crop or farmer..."
                className="pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-400 uppercase font-semibold">
              <tr>
                <th className="py-3 px-4">Evaluation ID</th>
                <th className="py-3 px-4">Farmer / User</th>
                <th className="py-3 px-4">Recommended Crop</th>
                <th className="py-3 px-4">Suitability Score</th>
                <th className="py-3 px-4">Season</th>
                <th className="py-3 px-4">Rules Triggered</th>
                <th className="py-3 px-4">Date & Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredHistory.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-slate-800">#REC-{item.id}</td>
                  <td className="py-3 px-4 font-semibold text-slate-800">{item.farmer_user_name || 'Registered Farmer'}</td>
                  <td className="py-3 px-4 font-bold text-emerald-800">{item.best_crop_name}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded-full font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {item.suitability_score}%
                    </span>
                  </td>
                  <td className="py-3 px-4 font-medium">{item.suitable_season}</td>
                  <td className="py-3 px-4">
                    <span className="font-semibold text-slate-600">
                      {item.triggered_rules ? item.triggered_rules.length : 0} Policies
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-400">{item.created_at || 'Recent'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

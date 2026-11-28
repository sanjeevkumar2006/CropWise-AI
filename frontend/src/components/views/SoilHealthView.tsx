import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { SoilAnalysis } from '../../types';
import {
  FlaskConical,
  Sprout,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Info
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadialBarChart,
  RadialBar,
  PolarAngleAxis
} from 'recharts';

export const SoilHealthView: React.FC = () => {
  const [soilType, setSoilType] = useState('Loamy');
  const [ph, setPh] = useState(6.8);
  const [n, setN] = useState(140);
  const [p, setP] = useState(30);
  const [k, setK] = useState(180);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<SoilAnalysis | null>(null);

  const runAnalysis = async () => {
    setLoading(true);
    try {
      const res = await api.analyzeSoil({
        soil_type: soilType,
        ph,
        nitrogen: n,
        phosphorus: p,
        potassium: k
      });
      setAnalysis(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runAnalysis();
  }, [soilType, ph, n, p, k]);

  const npkChartData = [
    { name: 'Nitrogen (N)', value: n, benchmark: 200, unit: 'kg/ha', fill: '#10b981' },
    { name: 'Phosphorus (P)', value: p, benchmark: 40, unit: 'kg/ha', fill: '#0ea5e9' },
    { name: 'Potassium (K)', value: k, benchmark: 220, unit: 'kg/ha', fill: '#f59e0b' }
  ];

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800">
              <FlaskConical className="h-4 w-4" />
            </span>
            <h1 className="text-xl font-bold text-slate-800">Soil Health & Fertility Diagnostic</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time agrochemical assessment, pH categorization, and soil fertility improvement protocol.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
            analysis?.fertility_status === 'High' ? 'bg-emerald-100 text-emerald-800' :
            analysis?.fertility_status === 'Low' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
          }`}>
            Soil Fertility: {analysis?.fertility_status || 'Calculating'}
          </span>
        </div>
      </div>

      {/* Interactive Sliders / Inputs Bar */}
      <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-xs space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">Simulate Soil Laboratory Parameters</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 text-xs">
          <div>
            <label className="font-semibold text-slate-600 block mb-1">Soil Texture</label>
            <select
              value={soilType}
              onChange={(e) => setSoilType(e.target.value)}
              className="w-full rounded-xl border border-slate-200 p-2 font-medium"
            >
              <option value="Loamy">Loamy</option>
              <option value="Clay">Clay</option>
              <option value="Clay Loam">Clay Loam</option>
              <option value="Sandy">Sandy</option>
              <option value="Sandy Loam">Sandy Loam</option>
              <option value="Black">Black Soil</option>
            </select>
          </div>

          <div>
            <div className="flex justify-between font-semibold text-slate-600 mb-1">
              <span>pH Level:</span>
              <strong className="text-emerald-700">{ph}</strong>
            </div>
            <input
              type="range"
              min="4.0"
              max="9.5"
              step="0.1"
              value={ph}
              onChange={(e) => setPh(parseFloat(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
          </div>

          <div>
            <label className="font-semibold text-slate-600 block mb-1">Nitrogen: <strong>{n} kg/ha</strong></label>
            <input
              type="range"
              min="40"
              max="350"
              step="5"
              value={n}
              onChange={(e) => setN(parseInt(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
          </div>

          <div>
            <label className="font-semibold text-slate-600 block mb-1">Phosphorus: <strong>{p} kg/ha</strong></label>
            <input
              type="range"
              min="5"
              max="120"
              step="2"
              value={p}
              onChange={(e) => setP(parseInt(e.target.value))}
              className="w-full accent-sky-600 cursor-pointer"
            />
          </div>

          <div>
            <label className="font-semibold text-slate-600 block mb-1">Potassium: <strong>{k} kg/ha</strong></label>
            <input
              type="range"
              min="50"
              max="450"
              step="5"
              value={k}
              onChange={(e) => setK(parseInt(e.target.value))}
              className="w-full accent-amber-600 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* pH Spectrum & Metric Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* pH Diagnostic Card */}
        <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-800">Soil Reaction (pH Spectrum)</h3>
            <span className="text-xs font-black text-emerald-700 px-2 py-0.5 rounded-lg bg-emerald-50">
              pH {ph}
            </span>
          </div>

          <p className="text-xs text-slate-600">
            Current status: <strong className="text-slate-800">{analysis?.ph_status}</strong>
          </p>

          {/* Visual Color Scale for pH */}
          <div className="space-y-1.5">
            <div className="h-4 w-full rounded-full bg-gradient-to-r from-red-500 via-yellow-400 via-green-500 to-purple-600 shadow-inner relative">
              {/* Indicator needle */}
              <div
                className="absolute top-0 bottom-0 w-2 bg-slate-900 border-2 border-white rounded-full -translate-x-1 shadow-md"
                style={{ left: `${Math.min(100, Math.max(0, ((ph - 4.0) / (9.5 - 4.0)) * 100))}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-slate-400 font-bold">
              <span>Acidic (4.0)</span>
              <span className="text-emerald-700">Neutral (7.0)</span>
              <span>Alkaline (9.5)</span>
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600 border border-slate-100">
            <p className="font-semibold text-slate-700 mb-1">Nutrient Bioavailability Note:</p>
            <p className="text-[11px] leading-relaxed">
              {ph < 6.0
                ? 'Acidic pH fixes Phosphorus with Iron and Aluminum, making it unavailable to plants.'
                : ph > 8.0
                ? 'High alkalinity causes micronutrient lockup (Zinc, Manganese, Iron chlorosis).'
                : 'Neutral pH provides maximum availability of both macro and micro nutrients.'}
            </p>
          </div>
        </div>

        {/* NPK Macronutrient Comparison Bar Chart */}
        <div className="lg:col-span-2 rounded-2xl bg-white p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-800">Primary Macronutrients (NPK) vs Regional Benchmark</h3>
            <span className="text-xs text-slate-400">Values in kg/ha</span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={npkChartData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', borderColor: '#e2e8f0', fontSize: '12px' }}
                />
                <Bar dataKey="value" name="Current Soil Level" fill="#10b981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="benchmark" name="Optimum Target" fill="#cbd5e1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Soil Improvement Suggestions */}
      <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-xs space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-emerald-600" />
          <span>Expert Soil Amendment & Health Protocol</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {analysis?.improvement_suggestions.map((tip, idx) => (
            <div key={idx} className="rounded-xl bg-slate-50 p-4 border border-slate-100 flex items-start gap-3">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <p className="text-xs text-slate-700 leading-relaxed font-medium">{tip}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

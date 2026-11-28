import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import {
  Layers,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Package,
  Leaf,
  Droplets,
  Calculator,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';

export const FertilizerAdvisorView: React.FC = () => {
  const [guidelines, setGuidelines] = useState<any[]>([]);
  const [selectedCropId, setSelectedCropId] = useState<number | null>(null);
  const [landArea, setLandArea] = useState<number>(5.0);
  const [soilN, setSoilN] = useState<number>(140);
  const [soilP, setSoilP] = useState<number>(30);
  const [soilK, setSoilK] = useState<number>(180);
  const [calculationResult, setCalculationResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const data = await api.getFertilizerGuidelines();
        setGuidelines(data);
        if (data && data.length > 0) {
          setSelectedCropId(data[0].crop_id);
        }
      } catch (err) {
        console.error(err);
      }
    }
    loadData();
  }, []);

  useEffect(() => {
    if (selectedCropId) {
      calculateFertilizer();
    }
  }, [selectedCropId, landArea, soilN, soilP, soilK]);

  const calculateFertilizer = async () => {
    if (!selectedCropId) return;
    setLoading(true);
    try {
      const res = await api.calculateFertilizer({
        crop_id: selectedCropId,
        land_area: landArea,
        nitrogen: soilN,
        phosphorus: soilP,
        potassium: soilK
      });
      setCalculationResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const selectedCropGuideline = guidelines.find(g => g.crop_id === selectedCropId);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800">
              <Layers className="h-4 w-4" />
            </span>
            <h1 className="text-xl font-bold text-slate-800">Fertilizer & Irrigation Advisor</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Compute scientific nutrient dosages (NPK) and commercial fertilizer requirements adjusted to your soil test results.
          </p>
        </div>

        {/* Official Laboratory Disclaimer Banner */}
        <div className="flex items-center gap-2 rounded-xl bg-amber-50 border border-amber-200 p-2.5 text-xs text-amber-800">
          <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
          <span>Verify with local Krishi Vigyan Kendra (KVK) soil test lab</span>
        </div>
      </div>

      {/* Input Calculator Section */}
      <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-xs space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-2">
          <Calculator className="h-4 w-4 text-emerald-600" />
          <span>Crop & Parcel Dosage Calculator</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 text-xs">
          <div>
            <label className="font-semibold text-slate-600 block mb-1">Target Crop</label>
            <select
              value={selectedCropId || ''}
              onChange={(e) => setSelectedCropId(parseInt(e.target.value))}
              className="w-full rounded-xl border border-slate-200 p-2 font-medium"
            >
              {guidelines.map((g) => (
                <option key={g.id} value={g.crop_id}>{g.crop_name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="font-semibold text-slate-600 block mb-1">Parcel Land Area (Acres)</label>
            <input
              type="number"
              step="0.5"
              min="0.5"
              max="500"
              value={landArea}
              onChange={(e) => setLandArea(parseFloat(e.target.value) || 1)}
              className="w-full rounded-xl border border-slate-200 p-2 font-medium"
            />
          </div>

          <div>
            <label className="font-semibold text-slate-600 block mb-1">Soil Nitrogen (N): <strong>{soilN} kg/ha</strong></label>
            <input
              type="range"
              min="40"
              max="300"
              step="5"
              value={soilN}
              onChange={(e) => setSoilN(parseInt(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
          </div>

          <div>
            <label className="font-semibold text-slate-600 block mb-1">Soil Phosphorus (P): <strong>{soilP} kg/ha</strong></label>
            <input
              type="range"
              min="5"
              max="80"
              step="2"
              value={soilP}
              onChange={(e) => setSoilP(parseInt(e.target.value))}
              className="w-full accent-sky-600 cursor-pointer"
            />
          </div>

          <div>
            <label className="font-semibold text-slate-600 block mb-1">Soil Potassium (K): <strong>{soilK} kg/ha</strong></label>
            <input
              type="range"
              min="60"
              max="350"
              step="5"
              value={soilK}
              onChange={(e) => setSoilK(parseInt(e.target.value))}
              className="w-full accent-amber-600 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Commercial Bags & Nutrient Requirements Cards */}
      {calculationResult && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {calculationResult.fertilizer_products.map((p: any, idx: number) => (
            <div key={idx} className="rounded-2xl bg-white p-5 border border-slate-200 shadow-xs flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase text-slate-400">Commercial Input</span>
                <h4 className="text-sm font-black text-slate-800 mt-0.5">{p.product}</h4>
                <p className="text-xs text-slate-500 mt-1">Total {p.kg} kg for {landArea} acres</p>
              </div>
              <div className="text-right">
                <span className="text-2xl font-black text-emerald-700">{p.bags_50kg}</span>
                <span className="text-xs font-semibold text-slate-500 block">Bags (50kg)</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Application Timing & Organic Guidance */}
      {calculationResult && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Split Application Schedule */}
          <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>Recommended Application Stages for {calculationResult.crop_name}</span>
            </h3>

            <div className="space-y-3">
              {calculationResult.application_stages && calculationResult.application_stages.map((stage: string, i: number) => (
                <div key={i} className="flex items-start gap-3 rounded-xl bg-slate-50 p-3 text-xs border border-slate-100">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-800 text-[10px]">
                    {i + 1}
                  </span>
                  <p className="text-slate-700 font-medium leading-relaxed">{stage}</p>
                </div>
              ))}
            </div>

            <div className="rounded-xl bg-amber-50 p-3.5 border border-amber-200 text-xs text-amber-900">
              <strong>Precautions:</strong> {calculationResult.precautions}
            </div>
          </div>

          {/* Organic & Bio-Fertilizers */}
          <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Leaf className="h-4 w-4 text-emerald-600" />
              <span>Organic Farming & Bio-Fertilizers</span>
            </h3>

            <div className="rounded-xl bg-emerald-50/50 p-4 border border-emerald-100 space-y-2 text-xs">
              <h4 className="font-bold text-emerald-950">Recommended Bio-Inoculants:</h4>
              <p className="text-slate-700 leading-relaxed font-medium">
                {calculationResult.organic_alternatives}
              </p>
            </div>

            <div className="space-y-2 text-xs text-slate-600">
              <p className="font-bold text-slate-800">Soil Organic Health Best Practices:</p>
              <ul className="list-disc list-inside space-y-1 text-slate-600">
                <li>Broadcast 2–3 tons of well-decomposed Farmyard Manure (FYM) 15 days before final harrowing.</li>
                <li>Inoculate seeds with Rhizobium or Azotobacter culture mixed in jaggery slurry.</li>
                <li>Incorporate crop residue rather than stubble burning to preserve micro-flora.</li>
                <li>Apply neem cake powder to deter soil-borne nematodes and pests.</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

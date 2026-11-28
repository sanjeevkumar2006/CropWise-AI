import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { FarmerProfile, RecommendationResponse, EvaluatedCrop, TriggeredRule } from '../../types';
import {
  Sparkles,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Info,
  Droplets,
  Calendar,
  Clock,
  Layers,
  FileDown,
  Printer,
  ChevronRight,
  TrendingUp,
  RotateCcw,
  Zap
} from 'lucide-react';

interface CropRecommendationViewProps {
  currentProfile?: FarmerProfile;
}

export const CropRecommendationView: React.FC<CropRecommendationViewProps> = ({ currentProfile }) => {
  const [profile, setProfile] = useState<FarmerProfile>(
    currentProfile || {
      farmer_name: 'Rameshwar Patel',
      state: 'Gujarat',
      district: 'Anand',
      village: 'Vasad',
      land_area: 5.5,
      land_unit: 'Acres',
      soil_type: 'Loamy',
      soil_ph: 6.8,
      nitrogen: 145,
      phosphorus: 32,
      potassium: 190,
      avg_temperature: 28.5,
      avg_rainfall: 820,
      water_availability: 'Moderate',
      irrigation_type: 'Drip',
      current_season: 'Kharif',
      previous_crop: 'Wheat'
    }
  );

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RecommendationResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [selectedCrop, setSelectedCrop] = useState<EvaluatedCrop | null>(null);

  // Load existing profile if not passed
  useEffect(() => {
    async function loadInitial() {
      if (!currentProfile) {
        try {
          const profiles = await api.getFarmerProfiles();
          if (profiles && profiles.length > 0) {
            setProfile(profiles[0]);
          }
        } catch (err) {
          console.error(err);
        }
      }
    }
    loadInitial();
  }, [currentProfile]);

  const handleRunEvaluation = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await api.evaluateRecommendation(profile);
      setResult(data);
      setSelectedCrop(data.best_crop);
    } catch (err: any) {
      setErrorMsg(err.message || 'Evaluation failed');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Engine Control & Input Summary Bar */}
      <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800">
              <Zap className="h-4 w-4" />
            </span>
            <h1 className="text-xl font-bold text-slate-800">Policy-Based Crop Decision Engine</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Current Farm Profile: <strong>{profile.farmer_name}</strong> ({profile.state}, {profile.district}) •
            Soil: <strong className="text-emerald-700">{profile.soil_type}</strong> (pH {profile.soil_ph}) •
            Season: <strong>{profile.current_season}</strong> • Water: <strong>{profile.water_availability}</strong>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleRunEvaluation}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 via-green-600 to-teal-600 px-6 py-2.5 text-xs font-bold text-white shadow-md hover:from-emerald-700 hover:to-teal-700 active:scale-95 transition-all disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4 text-yellow-300 animate-spin" style={{ animationDuration: '3s' }} />
            <span>{loading ? 'Executing Decision Engine...' : 'Run Decision Engine'}</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-xs font-bold text-rose-800 flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 text-rose-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Results Section */}
      {result ? (
        <div className="space-y-6 print-page">
          {/* Print/Export Bar */}
          <div className="no-print flex items-center justify-between rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs">
            <div className="flex items-center gap-2 text-emerald-800 font-semibold">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>Evaluation Complete! Recommendation report generated using active agro-policies.</span>
            </div>
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 font-bold text-white shadow-xs hover:bg-emerald-700 transition-colors"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print / Save as PDF</span>
            </button>
          </div>

          {/* Best Crop Spotlight Card */}
          {result.best_crop && (
            <div className="overflow-hidden rounded-3xl bg-white border border-emerald-200 shadow-md">
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* Crop Visual */}
                <div className="lg:col-span-5 relative min-h-[260px] bg-slate-100">
                  <img
                    src={result.best_crop.image_url}
                    alt={result.best_crop.crop_name}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute top-4 left-4 rounded-xl bg-emerald-600/95 px-3 py-1 text-xs font-black uppercase tracking-wider text-white backdrop-blur-xs shadow-sm">
                    Top Recommendation
                  </div>
                  <div className="absolute bottom-4 left-4 right-4 rounded-2xl bg-black/60 p-3 text-white backdrop-blur-md">
                    <p className="text-xs font-medium text-emerald-300">{result.best_crop.category}</p>
                    <h2 className="text-xl font-black">{result.best_crop.crop_name}</h2>
                    <p className="text-xs italic text-slate-300">{result.best_crop.scientific_name}</p>
                  </div>
                </div>

                {/* Score & Key Agronomics */}
                <div className="lg:col-span-7 p-6 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Decision Outcome</span>
                        <h3 className="text-xl font-black text-slate-800">{result.best_crop.crop_name}</h3>
                      </div>
                      {/* Suitability Score Badge */}
                      <div className="text-right">
                        <span className="text-[11px] font-bold uppercase text-slate-400 block">Suitability Score</span>
                        <div className="inline-flex items-baseline gap-1 rounded-2xl bg-emerald-50 px-4 py-1.5 border border-emerald-300">
                          <span className="text-2xl font-black text-emerald-700">{result.best_crop.score}</span>
                          <span className="text-xs font-bold text-emerald-600">/ 100</span>
                        </div>
                      </div>
                    </div>

                    <p className="mt-3 text-xs text-slate-600 leading-relaxed">
                      {result.best_crop.description}
                    </p>

                    {/* Agronomic Specs Grid */}
                    <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                      <div className="rounded-xl bg-slate-50 p-2.5 border border-slate-100">
                        <span className="text-[10px] text-slate-400 font-semibold block uppercase">Soil Match</span>
                        <span className="font-bold text-slate-800">{result.best_crop.soil_compatibility}</span>
                      </div>
                      <div className="rounded-xl bg-slate-50 p-2.5 border border-slate-100">
                        <span className="text-[10px] text-slate-400 font-semibold block uppercase">Water Match</span>
                        <span className="font-bold text-slate-800">{result.best_crop.water_compatibility}</span>
                      </div>
                      <div className="rounded-xl bg-slate-50 p-2.5 border border-slate-100">
                        <span className="text-[10px] text-slate-400 font-semibold block uppercase">Duration</span>
                        <span className="font-bold text-slate-800">{result.best_crop.growing_duration} Days</span>
                      </div>
                      <div className="rounded-xl bg-slate-50 p-2.5 border border-slate-100">
                        <span className="text-[10px] text-slate-400 font-semibold block uppercase">Est. Yield / Acre</span>
                        <span className="font-bold text-emerald-700">{result.best_crop.expected_yield}</span>
                      </div>
                    </div>
                  </div>

                  {/* Recommendation Driver Statement */}
                  <div className="rounded-xl bg-emerald-50/80 border border-emerald-200 p-3 text-xs text-emerald-900">
                    <p className="font-bold flex items-center gap-1.5 mb-1">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>Agro-Policy Justification:</span>
                    </p>
                    <p className="text-slate-700 leading-relaxed">
                      {result.best_crop.reasons && result.best_crop.reasons.length > 0
                        ? result.best_crop.reasons[0]
                        : 'Aligned with seasonal rainfall and soil thermal requirements.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Explanation Banner */}
          <div className="rounded-2xl bg-white p-5 border border-slate-200 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Decision Engine Diagnostic Summary</h3>
            <p className="text-xs text-slate-700 leading-relaxed font-medium">
              {result.explanation}
            </p>
          </div>

          {/* Middle Section: Policy Execution Trace (Audit Trail) */}
          <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  <span>Policy Rule Trace & Fired Conditions</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Every recommendation is strictly governed by IF-THEN policies configured in the system.
                </p>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                {result.global_triggered_rules.length} Policies Fired
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 uppercase font-semibold">
                    <th className="pb-2.5">Rule Code</th>
                    <th className="pb-2.5">Policy Name</th>
                    <th className="pb-2.5">Priority</th>
                    <th className="pb-2.5">Action</th>
                    <th className="pb-2.5">Score Impact</th>
                    <th className="pb-2.5">Fired Explanation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {result.global_triggered_rules.map((rule, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/80">
                      <td className="py-2.5 font-bold text-slate-800">{rule.code}</td>
                      <td className="py-2.5 font-semibold text-emerald-900">{rule.name}</td>
                      <td className="py-2.5">
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold">
                          {rule.priority}
                        </span>
                      </td>
                      <td className="py-2.5">
                        <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                          rule.action === 'RECOMMEND' || rule.action === 'BOOST'
                            ? 'bg-emerald-100 text-emerald-800'
                            : rule.action === 'PENALIZE'
                            ? 'bg-amber-100 text-amber-800'
                            : rule.action === 'REJECT'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {rule.action}
                        </span>
                      </td>
                      <td className="py-2.5 font-bold">
                        <span className={rule.impact > 0 ? 'text-emerald-600' : 'text-rose-600'}>
                          {rule.impact > 0 ? `+${rule.impact}` : rule.impact}
                        </span>
                      </td>
                      <td className="py-2.5 text-slate-600 max-w-md">{rule.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Alternative Crops Selection Grid */}
          <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">
              Alternative Viable Crop Options
            </h3>
            <p className="text-xs text-slate-500">
              Secondary agronomic alternatives ranked by policy compliance and soil suitability.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {result.alternatives && result.alternatives.map((alt) => (
                <div
                  key={alt.crop_id}
                  onClick={() => setSelectedCrop(alt)}
                  className={`cursor-pointer rounded-2xl border p-4 transition-all ${
                    selectedCrop?.crop_id === alt.crop_id
                      ? 'border-emerald-500 ring-2 ring-emerald-500/20 bg-emerald-50/30'
                      : 'border-slate-200 hover:border-emerald-300 bg-white'
                  }`}
                >
                  <div className="h-28 w-full rounded-xl overflow-hidden mb-3 bg-slate-100">
                    <img src={alt.image_url} alt={alt.crop_name} className="h-full w-full object-cover" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase text-slate-400">{alt.category}</span>
                    <span className="text-xs font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                      {alt.score}%
                    </span>
                  </div>
                  <h4 className="mt-1 text-sm font-bold text-slate-800">{alt.crop_name}</h4>
                  <p className="text-[11px] text-slate-500 mt-1">Duration: {alt.growing_duration} days</p>
                  <div className="mt-3 text-[11px] text-emerald-800 font-semibold flex items-center justify-between">
                    <span>Click for specs</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Detailed Agronomic Insights for Selected Crop */}
          {selectedCrop && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Fertilizer Suggestions */}
              <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-xs space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Layers className="h-4 w-4 text-emerald-600" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    Fertilizer Advice: {selectedCrop.crop_name}
                  </h4>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="rounded-xl bg-slate-50 p-3">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Baseline NPK (kg/acre)</span>
                    <p className="font-bold text-slate-800 mt-0.5">
                      N: {selectedCrop.fertilizer_advice?.baseline_n || 100} •
                      P: {selectedCrop.fertilizer_advice?.baseline_p || 50} •
                      K: {selectedCrop.fertilizer_advice?.baseline_k || 40}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Organic Alternatives</span>
                    <p className="text-slate-700 mt-0.5">{selectedCrop.fertilizer_advice?.organic_alternatives || 'FYM / Vermicompost'}</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Application Stages</span>
                    <p className="text-slate-700 mt-0.5">{selectedCrop.fertilizer_advice?.application_stages || 'Split dosage at sowing and vegetative peak'}</p>
                  </div>
                </div>
              </div>

              {/* Irrigation Guidelines */}
              <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-xs space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Droplets className="h-4 w-4 text-sky-600" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    Irrigation Guidance
                  </h4>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="rounded-xl bg-sky-50/50 p-3 border border-sky-100">
                    <span className="text-[10px] uppercase font-bold text-sky-700 block">Recommended Frequency</span>
                    <p className="font-bold text-slate-800 mt-0.5">{selectedCrop.irrigation_advice?.recommended_frequency}</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Preferred Delivery Method</span>
                    <p className="text-slate-700 mt-0.5">{selectedCrop.irrigation_advice?.preferred_method}</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Water Conservation Tip</span>
                    <p className="text-slate-700 mt-0.5">{selectedCrop.irrigation_advice?.conservation_technique}</p>
                  </div>
                </div>
              </div>

              {/* Warnings & Risk Controls */}
              <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-xs space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    Agronomic Warnings & Risks
                  </h4>
                </div>
                <div className="space-y-2 text-xs">
                  {selectedCrop.warnings && selectedCrop.warnings.length > 0 ? (
                    selectedCrop.warnings.map((warn, i) => (
                      <div key={i} className="rounded-xl bg-amber-50 p-3 border border-amber-200 text-amber-900 flex items-start gap-2">
                        <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                        <span>{warn}</span>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-xl bg-emerald-50 p-3 border border-emerald-200 text-emerald-900 flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      <span>No critical agronomic risk flags detected for this parcel.</span>
                    </div>
                  )}
                  <p className="text-[10px] text-slate-400 mt-2">
                    Always confirm fertilizer calculations with local soil test laboratory reports.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Rejection Log / Unsuitable Crops */}
          {result.rejected_crops && result.rejected_crops.length > 0 && (
            <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-xs space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Non-Recommended Crops & Rule Rejection Reasons
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {result.rejected_crops.map((rej) => (
                  <div key={rej.crop_id} className="p-3 rounded-xl bg-rose-50/50 border border-rose-100 text-xs">
                    <div className="flex items-center justify-between font-bold text-slate-800">
                      <span>{rej.crop_name}</span>
                      <span className="text-[10px] text-rose-600 font-bold uppercase">Suboptimal</span>
                    </div>
                    <p className="text-[11px] text-rose-700 mt-1 leading-snug">
                      {rej.rejection_reason || rej.reasons[0] || 'Incompatible with current agro-climatic season or water.'}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Legal / Academic Disclaimer */}
          <div className="rounded-xl bg-slate-100 p-4 border border-slate-200 text-center text-xs text-slate-500">
            <p className="font-semibold text-slate-600">Decision Support System Disclaimer</p>
            <p className="mt-1 max-w-3xl mx-auto text-[11px]">
              {result.disclaimer}
            </p>
          </div>
        </div>
      ) : (
        /* Empty State */
        <div className="rounded-3xl bg-white p-12 border border-slate-200 shadow-xs text-center space-y-4">
          <div className="flex h-16 w-16 mx-auto items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <Sparkles className="h-8 w-8" />
          </div>
          <h2 className="text-lg font-bold text-slate-800">Ready to Generate Recommendations</h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Click <strong>"Run Decision Engine"</strong> above to evaluate the current farmer profile
            against all active agricultural policy rules in the expert system.
          </p>
          <button
            onClick={handleRunEvaluation}
            disabled={loading}
            className="px-6 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition-all shadow-xs"
          >
            {loading ? 'Evaluating Rules...' : 'Execute Crop Evaluation Now'}
          </button>
        </div>
      )}
    </div>
  );
};

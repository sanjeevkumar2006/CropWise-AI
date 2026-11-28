import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { FarmerProfile } from '../../types';
import {
  User,
  MapPin,
  Maximize2,
  FlaskConical,
  Droplets,
  Calendar,
  CloudSun,
  History,
  CheckCircle2,
  Save,
  Sparkles,
  RotateCcw
} from 'lucide-react';

interface FarmerProfileViewProps {
  onNavigateToRecommendation?: () => void;
  onProfileUpdated?: (profile: FarmerProfile) => void;
}

const PRESETS = [
  {
    name: 'Preset 1: Gujarat Loamy Monsoon (Kharif)',
    data: {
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
  },
  {
    name: 'Preset 2: Maharashtra Black Soil (Cotton/Soybean)',
    data: {
      farmer_name: 'Sunita Deshmukh',
      state: 'Maharashtra',
      district: 'Nagpur',
      village: 'Kalmeshwar',
      land_area: 8.0,
      land_unit: 'Acres',
      soil_type: 'Black',
      soil_ph: 7.4,
      nitrogen: 120,
      phosphorus: 22,
      potassium: 240,
      avg_temperature: 29.0,
      avg_rainfall: 950,
      water_availability: 'Moderate',
      irrigation_type: 'Tube Well',
      current_season: 'Kharif',
      previous_crop: 'Soybean'
    }
  },
  {
    name: 'Preset 3: Punjab Clay Loam (Winter Wheat - Rabi)',
    data: {
      farmer_name: 'Sardar Harpreet Singh',
      state: 'Punjab',
      district: 'Ludhiana',
      village: 'Sahnewal',
      land_area: 12.0,
      land_unit: 'Acres',
      soil_type: 'Clay Loam',
      soil_ph: 7.1,
      nitrogen: 180,
      phosphorus: 42,
      potassium: 210,
      avg_temperature: 16.5,
      avg_rainfall: 550,
      water_availability: 'High',
      irrigation_type: 'Canal',
      current_season: 'Rabi',
      previous_crop: 'Rice (Paddy)'
    }
  },
  {
    name: 'Preset 4: Rajasthan Sandy Arid (Drought Resilient Chickpea - Rabi)',
    data: {
      farmer_name: 'Rajesh Meena',
      state: 'Rajasthan',
      district: 'Kota',
      village: 'Sangod',
      land_area: 4.0,
      land_unit: 'Acres',
      soil_type: 'Sandy',
      soil_ph: 7.6,
      nitrogen: 95,
      phosphorus: 18,
      potassium: 140,
      avg_temperature: 18.0,
      avg_rainfall: 320,
      water_availability: 'Low',
      irrigation_type: 'Rainfed',
      current_season: 'Rabi',
      previous_crop: 'Pearl Millet (Bajra)'
    }
  }
];

export const FarmerProfileView: React.FC<FarmerProfileViewProps> = ({
  onNavigateToRecommendation,
  onProfileUpdated
}) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [formData, setFormData] = useState<FarmerProfile>({
    farmer_name: user?.full_name || 'Rameshwar Patel',
    state: user?.state || 'Gujarat',
    district: user?.district || 'Anand',
    village: 'Vasad',
    land_area: 5.0,
    land_unit: 'Acres',
    soil_type: 'Loamy',
    soil_ph: 6.8,
    nitrogen: 140,
    phosphorus: 30,
    potassium: 180,
    avg_temperature: 28,
    avg_rainfall: 800,
    water_availability: 'Moderate',
    irrigation_type: 'Drip',
    current_season: 'Kharif',
    previous_crop: 'Wheat'
  });

  useEffect(() => {
    async function loadProfile() {
      try {
        const profiles = await api.getFarmerProfiles();
        if (profiles && profiles.length > 0) {
          setFormData(profiles[0]);
          if (onProfileUpdated) onProfileUpdated(profiles[0]);
        }
      } catch (err) {
        console.error('Could not load profile:', err);
      }
    }
    loadProfile();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'number' || (type === 'range' && name !== 'land_unit') ? parseFloat(value) || 0 : value
    }));
  };

  const handleApplyPreset = (presetData: any) => {
    setFormData((prev) => ({
      ...prev,
      ...presetData
    }));
    setSuccessMsg('Agro-climatic preset loaded successfully!');
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res = await api.saveFarmerProfile(formData);
      setSuccessMsg('Farmer profile and soil records updated successfully!');
      if (onProfileUpdated) onProfileUpdated({ ...formData, id: res.id });
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to save farmer profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header and Presets Bar */}
      <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Farmer & Soil Profile Configuration</h1>
          <p className="text-xs text-slate-500 mt-1">
            Provide precise agricultural parameters to drive the IF-THEN policy recommendation engine.
          </p>
        </div>

        {/* Demo Preset Selector */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 whitespace-nowrap">Load Preset:</span>
          <select
            onChange={(e) => {
              const idx = parseInt(e.target.value);
              if (!isNaN(idx)) handleApplyPreset(PRESETS[idx].data);
            }}
            defaultValue=""
            className="rounded-xl border border-emerald-300 bg-emerald-50/70 px-3 py-1.5 text-xs font-semibold text-emerald-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
          >
            <option value="" disabled>-- Select Agricultural Demo Preset --</option>
            {PRESETS.map((p, i) => (
              <option key={i} value={i}>{p.name}</option>
            ))}
          </select>
        </div>
      </div>

      {successMsg && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-xs font-bold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-xs font-bold text-rose-800">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Farmer Identity & Geography */}
        <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <User className="h-5 w-5 text-emerald-600" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">1. Farmer & Parcel Details</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Farmer Full Name *</label>
              <input
                type="text"
                name="farmer_name"
                value={formData.farmer_name}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">State / Province *</label>
              <select
                name="state"
                value={formData.state}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              >
                <option value="Gujarat">Gujarat</option>
                <option value="Maharashtra">Maharashtra</option>
                <option value="Punjab">Punjab</option>
                <option value="Rajasthan">Rajasthan</option>
                <option value="Uttar Pradesh">Uttar Pradesh</option>
                <option value="Karnataka">Karnataka</option>
                <option value="Tamil Nadu">Tamil Nadu</option>
                <option value="Madhya Pradesh">Madhya Pradesh</option>
                <option value="Haryana">Haryana</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">District *</label>
              <input
                type="text"
                name="district"
                value={formData.district}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Village / Tehsil</label>
              <input
                type="text"
                name="village"
                value={formData.village}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Cultivable Land Area *</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  name="land_area"
                  value={formData.land_area}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
                <select
                  name="land_unit"
                  value={formData.land_unit}
                  onChange={handleChange}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs bg-slate-50"
                >
                  <option value="Acres">Acres</option>
                  <option value="Hectares">Hectares</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Previous Crop Cultivated</label>
              <select
                name="previous_crop"
                value={formData.previous_crop}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              >
                <option value="">-- None / Fallow Land --</option>
                <option value="Wheat">Wheat</option>
                <option value="Rice (Paddy)">Rice (Paddy)</option>
                <option value="Cotton">Cotton</option>
                <option value="Soybean">Soybean</option>
                <option value="Maize (Corn)">Maize (Corn)</option>
                <option value="Pearl Millet (Bajra)">Pearl Millet (Bajra)</option>
                <option value="Chickpea (Gram)">Chickpea (Gram)</option>
                <option value="Mustard (Rapeseed)">Mustard (Rapeseed)</option>
                <option value="Sugarcane">Sugarcane</option>
              </select>
              <span className="text-[10px] text-slate-400 mt-1 block">Used for crop-rotation pest & soil audit</span>
            </div>
          </div>
        </div>

        {/* Section 2: Soil Physico-Chemical Parameters */}
        <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <FlaskConical className="h-5 w-5 text-emerald-600" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">2. Soil Type & Nutrient Assay</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Soil Texture / Type *</label>
              <select
                name="soil_type"
                value={formData.soil_type}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              >
                <option value="Loamy">Loamy (Balanced loam)</option>
                <option value="Clay">Clay (Heavy, high water retention)</option>
                <option value="Clay Loam">Clay Loam (Rich alluvial)</option>
                <option value="Sandy">Sandy (Porous, low water hold)</option>
                <option value="Sandy Loam">Sandy Loam (Friable, good drainage)</option>
                <option value="Black">Black Soil (Vertisols / Cotton)</option>
                <option value="Red Sandy">Red Sandy (Lateritic / semi-arid)</option>
              </select>
            </div>

            {/* Soil pH with Visual Range Slider */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-600">Soil pH: <strong className="text-emerald-700">{formData.soil_ph}</strong></label>
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                  formData.soil_ph < 5.8 ? 'bg-amber-100 text-amber-800' :
                  formData.soil_ph > 8.0 ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                }`}>
                  {formData.soil_ph < 6.0 ? 'Acidic' : formData.soil_ph > 7.8 ? 'Alkaline' : 'Neutral'}
                </span>
              </div>
              <input
                type="range"
                min="4.0"
                max="9.5"
                step="0.1"
                name="soil_ph"
                value={formData.soil_ph}
                onChange={handleChange}
                className="w-full accent-emerald-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>4.0 (Acidic)</span>
                <span>7.0 (Neutral)</span>
                <span>9.5 (Alkaline)</span>
              </div>
            </div>

            {/* Nitrogen Input */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Nitrogen (N) [kg/ha]</label>
              <input
                type="number"
                min="20"
                max="600"
                name="nitrogen"
                value={formData.nitrogen}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
              <span className="text-[10px] text-slate-400 block mt-1">Normal: 140–280 kg/ha</span>
            </div>

            {/* Phosphorus Input */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Phosphorus (P) [kg/ha]</label>
              <input
                type="number"
                min="5"
                max="200"
                name="phosphorus"
                value={formData.phosphorus}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
              <span className="text-[10px] text-slate-400 block mt-1">Normal: 20–50 kg/ha</span>
            </div>

            {/* Potassium Input */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Potassium (K) [kg/ha]</label>
              <input
                type="number"
                min="50"
                max="600"
                name="potassium"
                value={formData.potassium}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
              <span className="text-[10px] text-slate-400 block mt-1">Normal: 150–300 kg/ha</span>
            </div>
          </div>
        </div>

        {/* Section 3: Weather, Season & Water Resources */}
        <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <CloudSun className="h-5 w-5 text-emerald-600" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">3. Agro-Climatic & Water Availability</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Current Season *</label>
              <select
                name="current_season"
                value={formData.current_season}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              >
                <option value="Kharif">Kharif (Monsoon: Jun - Oct)</option>
                <option value="Rabi">Rabi (Winter: Oct - Mar)</option>
                <option value="Zaid">Zaid (Summer: Mar - Jun)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Water Availability *</label>
              <select
                name="water_availability"
                value={formData.water_availability}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              >
                <option value="High">High (Perennial water source/canal)</option>
                <option value="Moderate">Moderate (Seasonal well/sufficient rain)</option>
                <option value="Low">Low (Drought prone / scarce)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Irrigation System Type *</label>
              <select
                name="irrigation_type"
                value={formData.irrigation_type}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              >
                <option value="Drip">Drip Irrigation (High efficiency)</option>
                <option value="Sprinkler">Sprinkler System</option>
                <option value="Tube Well">Tube Well / Borewell</option>
                <option value="Canal">Government Canal Network</option>
                <option value="Rainfed">Rainfed Only (No pump/tubewell)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Average Temp (°C)</label>
              <input
                type="number"
                step="0.5"
                min="5"
                max="50"
                name="avg_temperature"
                value={formData.avg_temperature}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Average Annual Rainfall (mm)</label>
              <input
                type="number"
                min="100"
                max="3000"
                name="avg_rainfall"
                value={formData.avg_rainfall}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-xs font-bold text-white shadow-sm hover:bg-slate-800 transition-all active:scale-95 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            <span>{loading ? 'Saving Profile...' : 'Save Farmer Profile'}</span>
          </button>

          {onNavigateToRecommendation && (
            <button
              type="button"
              onClick={onNavigateToRecommendation}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 px-6 py-3 text-xs font-bold text-white shadow-sm hover:from-emerald-700 hover:to-green-700 transition-all active:scale-95"
            >
              <Sparkles className="h-4 w-4 text-yellow-300" />
              <span>Proceed to Crop Decision Engine</span>
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

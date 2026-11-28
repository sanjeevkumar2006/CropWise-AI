import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { WeatherRecord } from '../../types';
import {
  CloudSun,
  Thermometer,
  CloudRain,
  Droplets,
  Calendar,
  AlertCircle,
  Wind,
  Sun,
  ChevronRight,
  Info
} from 'lucide-react';

export const WeatherSeasonsView: React.FC = () => {
  const [records, setRecords] = useState<WeatherRecord[]>([]);
  const [selectedRecord, setSelectedRecord] = useState<WeatherRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadWeather() {
      try {
        setLoading(true);
        const data = await api.getWeather();
        setRecords(data);
        if (data && data.length > 0) {
          setSelectedRecord(data[0]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadWeather();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header with Simulated Notice */}
      <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-100 text-sky-800">
              <CloudSun className="h-4 w-4" />
            </span>
            <h1 className="text-xl font-bold text-slate-800">Agro-Meteorology & Seasonal Information</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Regional climatic parameters, temperature thresholds, and seasonal cropping windows.
          </p>
        </div>

        {/* Clear Sample/Simulated Data Label */}
        <div className="flex items-center gap-1.5 rounded-xl bg-amber-50 border border-amber-200 px-3 py-1.5 text-xs font-semibold text-amber-800">
          <Info className="h-4 w-4 text-amber-600 shrink-0" />
          <span>Simulated Regional Agro-Met Data (Local Sample)</span>
        </div>
      </div>

      {/* Region Selector */}
      <div className="flex flex-wrap gap-2">
        {records.map((r) => (
          <button
            key={r.id}
            onClick={() => setSelectedRecord(r)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              selectedRecord?.id === r.id
                ? 'bg-sky-600 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            {r.district}, {r.state} ({r.season})
          </button>
        ))}
      </div>

      {/* Weather Highlights for Selected Region */}
      {selectedRecord && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-white p-5 border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Mean Temperature</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                <Thermometer className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-black text-slate-800">{selectedRecord.avg_temperature}°C</p>
            <p className="text-xs text-slate-500 mt-1">Agro-thermal comfort level</p>
          </div>

          <div className="rounded-2xl bg-white p-5 border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Seasonal Rainfall</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
                <CloudRain className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-black text-slate-800">{selectedRecord.avg_rainfall} mm</p>
            <p className="text-xs text-slate-500 mt-1">Cumulative seasonal precipitation</p>
          </div>

          <div className="rounded-2xl bg-white p-5 border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Relative Humidity</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-100 text-teal-700">
                <Droplets className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-black text-slate-800">{selectedRecord.humidity}%</p>
            <p className="text-xs text-slate-500 mt-1">Affects foliar transpiration & fungi</p>
          </div>

          <div className="rounded-2xl bg-white p-5 border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Cropping Window</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <Calendar className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-black text-emerald-800">{selectedRecord.season}</p>
            <p className="text-xs text-slate-500 mt-1">{selectedRecord.district} agro-zone</p>
          </div>
        </div>
      )}

      {/* Weather Forecast & Advisory */}
      {selectedRecord && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 rounded-2xl bg-white p-6 border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-800 flex items-center justify-between">
              <span>Short-Term Micro-Climatic Outlook</span>
              <span className="text-xs font-semibold text-slate-400">3-Day Simulation</span>
            </h3>

            <div className="grid grid-cols-3 gap-3">
              {selectedRecord.forecast && selectedRecord.forecast.map((fc, i) => (
                <div key={i} className="rounded-xl bg-slate-50 p-4 border border-slate-100 text-center">
                  <span className="text-xs font-bold text-slate-600 block">{fc.day}</span>
                  <Sun className="h-6 w-6 text-amber-500 mx-auto my-2" />
                  <p className="text-base font-black text-slate-800">{fc.temp}°C</p>
                  <p className="text-[11px] text-sky-700 font-semibold">{fc.rain} mm rain</p>
                </div>
              ))}
            </div>

            <div className="rounded-xl bg-sky-50 p-4 border border-sky-100 text-xs text-slate-700 leading-relaxed">
              <strong className="text-sky-900 block mb-1">Climatic Summary:</strong>
              {selectedRecord.conditions_summary}
            </div>
          </div>

          {/* Irrigation Advisory Card based on Weather */}
          <div className="lg:col-span-4 rounded-2xl bg-white p-6 border border-slate-200 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Droplets className="h-4 w-4 text-sky-600" />
              <span>Weather-Linked Irrigation</span>
            </h3>

            <div className="text-xs space-y-2 text-slate-600">
              <p className="leading-relaxed">
                {selectedRecord.avg_rainfall > 700
                  ? 'Heavy rainfall zone: Ensure proper field drainage trenches to prevent root-zone hypoxia in cereals.'
                  : 'Arid / Moderate rainfall zone: Schedule light, frequent irrigations in evening or early morning to cut evaporative loss.'}
              </p>
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-900 font-medium">
                Tip: If temperature exceeds 32°C, utilize plastic or crop residue mulch to preserve 25–35% soil moisture.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Indian Cropping Season Matrix Reference */}
      <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-xs space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">
          Agricultural Cropping Seasons Matrix (Agro-Climatic Framework)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl bg-gradient-to-br from-emerald-50 to-green-50 p-5 border border-emerald-200 space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="font-extrabold text-sm text-emerald-900">Kharif Season</h4>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-200 text-emerald-900">Monsoon</span>
            </div>
            <p className="text-xs text-slate-600"><strong>Months:</strong> June – October</p>
            <p className="text-xs text-slate-600"><strong>Rainfall:</strong> High (Southwest Monsoon)</p>
            <p className="text-xs text-emerald-950 font-medium">
              <strong>Dominant Crops:</strong> Rice, Cotton, Soybean, Maize, Groundnut, Bajra
            </p>
          </div>

          <div className="rounded-xl bg-gradient-to-br from-sky-50 to-blue-50 p-5 border border-sky-200 space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="font-extrabold text-sm text-sky-900">Rabi Season</h4>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-200 text-sky-900">Winter</span>
            </div>
            <p className="text-xs text-slate-600"><strong>Months:</strong> October – March</p>
            <p className="text-xs text-slate-600"><strong>Rainfall:</strong> Low / Controlled Irrigation</p>
            <p className="text-xs text-sky-950 font-medium">
              <strong>Dominant Crops:</strong> Wheat, Chickpea (Gram), Mustard, Potato, Barley
            </p>
          </div>

          <div className="rounded-xl bg-gradient-to-br from-amber-50 to-yellow-50 p-5 border border-amber-200 space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="font-extrabold text-sm text-amber-900">Zaid Season</h4>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-200 text-amber-900">Summer</span>
            </div>
            <p className="text-xs text-slate-600"><strong>Months:</strong> March – June</p>
            <p className="text-xs text-slate-600"><strong>Rainfall:</strong> Minimal / Heat tolerant</p>
            <p className="text-xs text-amber-950 font-medium">
              <strong>Dominant Crops:</strong> Watermelon, Cucumber, Green Gram (Moong), Fodder
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

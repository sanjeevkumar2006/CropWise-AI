import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { Crop } from '../../types';
import {
  BookOpen,
  Search,
  Filter,
  Droplets,
  Calendar,
  Clock,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  X
} from 'lucide-react';

export const CropsCatalogView: React.FC = () => {
  const [crops, setCrops] = useState<Crop[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedCrop, setSelectedCrop] = useState<Crop | null>(null);

  useEffect(() => {
    async function loadCrops() {
      try {
        setLoading(true);
        const data = await api.getCrops();
        setCrops(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadCrops();
  }, []);

  const categories = ['ALL', 'Cereal', 'Pulse', 'Oilseed', 'Cash Crop', 'Vegetable'];

  const filteredCrops = crops.filter(c => {
    const matchCat = selectedCategory === 'ALL' || c.category === selectedCategory;
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
                        c.scientific_name.toLowerCase().includes(search.toLowerCase()) ||
                        c.description.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-purple-100 text-purple-800">
              <BookOpen className="h-4 w-4" />
            </span>
            <h1 className="text-xl font-bold text-slate-800">Agricultural Crops Directory</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Standard agronomic taxonomy, climatic requirements, soil tolerances, and physiological durations.
          </p>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search crops..."
              className="pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex gap-1 overflow-x-auto pb-1 sm:pb-0">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedCategory === cat
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Crops Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {filteredCrops.map((crop) => (
          <div
            key={crop.id}
            onClick={() => setSelectedCrop(crop)}
            className="group cursor-pointer rounded-2xl bg-white border border-slate-200 shadow-xs hover:shadow-md hover:border-emerald-300 transition-all flex flex-col justify-between overflow-hidden"
          >
            <div>
              <div className="h-36 w-full relative overflow-hidden bg-slate-100">
                <img
                  src={crop.image_url}
                  alt={crop.name}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-2 left-2 rounded-lg bg-black/60 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-xs">
                  {crop.category}
                </div>
                {crop.drought_tolerant === 1 && (
                  <div className="absolute top-2 right-2 rounded-lg bg-amber-500/90 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-xs">
                    Drought Hardy
                  </div>
                )}
              </div>

              <div className="p-4 space-y-2">
                <h3 className="font-extrabold text-sm text-slate-800">{crop.name}</h3>
                <p className="text-[11px] italic text-slate-400">{crop.scientific_name}</p>
                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {crop.description}
                </p>

                <div className="pt-2 grid grid-cols-2 gap-2 text-[11px] border-t border-slate-100">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold block">Water Need</span>
                    <span className="font-bold text-slate-700">{crop.water_requirement}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold block">Growing Cycle</span>
                    <span className="font-bold text-slate-700">{crop.growing_duration_days} Days</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 pt-0">
              <span className="w-full block text-center py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                View Agronomic Profile
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Crop Detail Modal */}
      {selectedCrop && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="rounded-3xl bg-white max-w-xl w-full my-8 overflow-hidden shadow-2xl border border-slate-200">
            <div className="relative h-48 bg-slate-100">
              <img src={selectedCrop.image_url} alt={selectedCrop.name} className="h-full w-full object-cover" />
              <button
                onClick={() => setSelectedCrop(null)}
                className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="absolute bottom-3 left-4 rounded-xl bg-black/60 p-2 text-white backdrop-blur-md">
                <span className="text-[10px] font-bold uppercase text-emerald-300">{selectedCrop.category}</span>
                <h3 className="text-lg font-black">{selectedCrop.name}</h3>
                <p className="text-xs italic text-slate-300">{selectedCrop.scientific_name}</p>
              </div>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <p className="text-slate-600 leading-relaxed">{selectedCrop.description}</p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Optimal pH</span>
                  <p className="font-bold text-slate-800 mt-0.5">{selectedCrop.min_ph} - {selectedCrop.max_ph}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Opt. Temp</span>
                  <p className="font-bold text-slate-800 mt-0.5">{selectedCrop.min_temp}°C - {selectedCrop.max_temp}°C</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Rainfall</span>
                  <p className="font-bold text-slate-800 mt-0.5">{selectedCrop.min_rainfall} - {selectedCrop.max_rainfall} mm</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Water Need</span>
                  <p className="font-bold text-slate-800 mt-0.5">{selectedCrop.water_requirement}</p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="rounded-xl bg-emerald-50 p-3 border border-emerald-100">
                  <strong className="text-emerald-900 block mb-0.5">Compatible Soils:</strong>
                  <span className="text-slate-700">{selectedCrop.suitable_soil_types.join(', ')}</span>
                </div>
                <div className="rounded-xl bg-sky-50 p-3 border border-sky-100">
                  <strong className="text-sky-900 block mb-0.5">Suitable Seasons:</strong>
                  <span className="text-slate-700">{selectedCrop.suitable_seasons.join(', ')}</span>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                  <strong className="text-slate-800 block mb-0.5">Irrigation Guideline:</strong>
                  <span className="text-slate-600">{selectedCrop.irrigation_guideline}</span>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => setSelectedCrop(null)}
                  className="px-5 py-2 rounded-xl bg-slate-900 text-white font-bold hover:bg-slate-800 text-xs"
                >
                  Close Specification
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

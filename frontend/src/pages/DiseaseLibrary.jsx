import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { BookOpen, ShieldCheck, AlertTriangle, CheckCircle2, Info, Search } from 'lucide-react';

export default function DiseaseLibrary() {
  const [diseases, setDiseases] = useState([]);
  const [crops, setCrops] = useState([]);
  const [selectedCropId, setSelectedCropId] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [dRes, cRes] = await Promise.all([
          API.get('/diseases', { params: { crop_id: selectedCropId || undefined } }),
          API.get('/diseases/crops')
        ]);
        setDiseases(dRes.data);
        setCrops(cRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [selectedCropId]);

  const filteredDiseases = diseases.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    (d.scientific_name && d.scientific_name.toLowerCase().includes(search.toLowerCase())) ||
    d.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-emerald-400 text-xs font-semibold mb-1">
            <BookOpen className="w-4 h-4" />
            <span>PATHOLOGY COMPENDIUM</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Disease & Symptoms Library</h1>
          <p className="text-xs text-slate-400 mt-1">Structured agronomist knowledge base for crop pathologies, symptoms, and organic/chemical management</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search symptoms, disease, or category..."
            className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setSelectedCropId('')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-medium border transition-all ${
              !selectedCropId ? 'bg-emerald-600 text-white border-emerald-500' : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            All Crops
          </button>
          {crops.map(c => (
            <button
              key={c.id}
              onClick={() => setSelectedCropId(c.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                selectedCropId === c.id ? 'bg-emerald-600 text-white border-emerald-500' : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Disease Cards Grid */}
      {loading ? (
        <div className="py-12 text-center text-xs text-slate-400">Loading pathology library...</div>
      ) : filteredDiseases.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredDiseases.map((d) => (
            <div key={d.id} className="p-6 bg-slate-900/90 border border-slate-800 rounded-3xl space-y-4 hover:border-emerald-500/30 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">{d.category} PATHOGEN</span>
                    <h3 className="text-xl font-bold text-white mt-0.5">{d.name}</h3>
                    {d.scientific_name && (
                      <p className="text-xs text-slate-400 italic mt-0.5">{d.scientific_name}</p>
                    )}
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                    d.is_healthy ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                  }`}>
                    {d.is_healthy ? 'HEALTHY' : `SEVERITY: ${d.severity_level.toUpperCase()}`}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed mb-4">{d.description}</p>

                {/* Symptoms & Management Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 space-y-1.5">
                    <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block">Visual Symptoms</span>
                    <ul className="space-y-1 text-slate-300">
                      {d.symptoms?.map((s, i) => (
                        <li key={i} className="flex items-start space-x-1.5">
                          <span className="text-amber-400 font-bold">•</span>
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 space-y-1.5">
                    <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">Management Guidance</span>
                    <ul className="space-y-1 text-slate-300">
                      {d.treatment?.map((t, i) => (
                        <li key={i} className="flex items-start space-x-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{t}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
                <span>Prevention: {d.prevention?.[0] || 'Standard agricultural management'}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-16 text-center bg-slate-900/60 rounded-3xl border border-slate-800 text-slate-500 text-xs">
          No disease records match the selected crop or search terms.
        </div>
      )}
    </div>
  );
}

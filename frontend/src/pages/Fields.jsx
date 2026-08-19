import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { Layers, Plus, MapPin, Calendar, Activity, Sprout, CheckCircle2 } from 'lucide-react';

export default function Fields() {
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [name, setName] = useState('');
  const [cropType, setCropType] = useState('Tomato');
  const [location, setLocation] = useState('');
  const [area, setArea] = useState('1.5');
  const [plantingDate, setPlantingDate] = useState('2026-03-01');
  const [notes, setNotes] = useState('');

  const fetchFields = async () => {
    try {
      const res = await API.get('/fields');
      setFields(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFields();
  }, []);

  const handleCreateField = async (e) => {
    e.preventDefault();
    try {
      await API.post('/fields', {
        name,
        crop_type: cropType,
        location,
        area_hectares: parseFloat(area) || 1.0,
        planting_date: plantingDate,
        notes
      });
      setShowModal(false);
      setName('');
      fetchFields();
    } catch (err) {
      alert("Failed to create field.");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-emerald-400 text-xs font-semibold mb-1">
            <Layers className="w-4 h-4" />
            <span>FIELD & CROP MONITORING</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Field Management</h1>
          <p className="text-xs text-slate-400 mt-1">Organize crop plots, monitor regional plant health scores, and track field diagnoses</p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-lg transition-all flex items-center space-x-2 text-xs self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Field Plot</span>
        </button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-xs text-slate-400">Loading field plots...</div>
      ) : fields.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {fields.map((f) => (
            <div key={f.id} className="p-6 bg-slate-900/90 border border-slate-800 rounded-3xl space-y-4 hover:border-emerald-500/40 transition-all">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider">{f.crop_type} PLOT</span>
                  <h3 className="text-lg font-bold text-white mt-0.5">{f.name}</h3>
                </div>
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <Sprout className="w-5 h-5" />
                </div>
              </div>

              <div className="space-y-2 text-xs text-slate-300 bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 flex items-center">
                    <MapPin className="w-3.5 h-3.5 text-cyan-400 mr-1.5" />
                    Location:
                  </span>
                  <span className="font-medium text-white">{f.location || 'Unspecified'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 flex items-center">
                    <Activity className="w-3.5 h-3.5 text-emerald-400 mr-1.5" />
                    Area:
                  </span>
                  <span className="font-mono text-slate-200">{f.area_hectares} Ha</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 flex items-center">
                    <Calendar className="w-3.5 h-3.5 text-amber-400 mr-1.5" />
                    Planting Date:
                  </span>
                  <span className="text-slate-300">{f.planting_date || 'N/A'}</span>
                </div>
              </div>

              {f.notes && (
                <p className="text-xs text-slate-400 italic bg-slate-950/40 p-2.5 rounded-lg">
                  "{f.notes}"
                </p>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="py-16 text-center bg-slate-900/60 rounded-3xl border border-slate-800 text-slate-500 text-xs">
          No fields registered yet. Click "Add New Field Plot" to start tracking crop plots!
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold text-white">Create New Field Plot</h3>
            <form onSubmit={handleCreateField} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Field Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. North Plot Tomato A"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Crop Type</label>
                <select
                  value={cropType}
                  onChange={(e) => setCropType(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="Tomato">Tomato</option>
                  <option value="Potato">Potato</option>
                  <option value="Pepper">Pepper</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Location / Sector</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Sector 4"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Area (Hectares)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Planting Date</label>
                <input
                  type="date"
                  value={plantingDate}
                  onChange={(e) => setPlantingDate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Notes</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Irrigation details, soil conditions..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500 h-20"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl"
                >
                  Save Field
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

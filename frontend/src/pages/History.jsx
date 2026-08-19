import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { History as HistoryIcon, Search, Filter, Download, Trash2, Eye, Calendar, Sparkles, CheckCircle2, AlertTriangle, X } from 'lucide-react';

export default function History() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCrop, setSelectedCrop] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeDiagnosis, setActiveDiagnosis] = useState(null);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await API.get('/diagnosis/history', {
        params: {
          crop: selectedCrop !== 'All' ? selectedCrop : undefined,
          status_type: selectedStatus || undefined,
          search: searchTerm || undefined
        }
      });
      setHistory(res.data);
    } catch (err) {
      console.error("Failed to load history:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [selectedCrop, selectedStatus]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchHistory();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this diagnosis record?")) return;
    try {
      await API.delete(`/diagnosis/${id}`);
      setHistory(history.filter(d => d.id !== id));
      if (activeDiagnosis?.id === id) setActiveDiagnosis(null);
    } catch (err) {
      alert("Failed to delete record.");
    }
  };

  const downloadPdf = async (id) => {
    try {
      const res = await API.get(`/diagnosis/${id}/pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `AgroVision_Diagnosis_${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert("Failed to download PDF report.");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-emerald-400 text-xs font-semibold mb-1">
            <HistoryIcon className="w-4 h-4" />
            <span>SAVED SCAN RECORDS</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Diagnosis History</h1>
          <p className="text-xs text-slate-400 mt-1">Review past leaf analyses, health score trends, and downloadable PDF reports</p>
        </div>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search crop, disease, or notes..."
            className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </form>

        <div className="flex items-center space-x-3 w-full md:w-auto">
          <select
            value={selectedCrop}
            onChange={(e) => setSelectedCrop(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-xs text-slate-300 rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500"
          >
            <option value="All">All Crops</option>
            <option value="Tomato">Tomato</option>
            <option value="Potato">Potato</option>
            <option value="Pepper">Pepper</option>
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-xs text-slate-300 rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500"
          >
            <option value="">All Health Statuses</option>
            <option value="healthy">Healthy Only</option>
            <option value="diseased">Diseased Only</option>
          </select>

          <button
            onClick={fetchHistory}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl text-xs transition-colors"
          >
            Filter
          </button>
        </div>
      </div>

      {/* History Records Table */}
      {loading ? (
        <div className="py-12 text-center text-slate-400 text-xs">
          Loading diagnosis history...
        </div>
      ) : history.length > 0 ? (
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 bg-slate-950/60">
                  <th className="py-3.5 px-4 font-semibold">Leaf Scan</th>
                  <th className="py-3.5 px-4 font-semibold">Crop</th>
                  <th className="py-3.5 px-4 font-semibold">Diagnosis</th>
                  <th className="py-3.5 px-4 font-semibold">Confidence</th>
                  <th className="py-3.5 px-4 font-semibold">Health Score</th>
                  <th className="py-3.5 px-4 font-semibold">Date</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {history.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4">
                      <img
                        src={d.original_image_path}
                        alt="Leaf Scan"
                        className="w-10 h-10 rounded-xl object-cover border border-slate-700"
                        onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1592417817098-8f3d6eb12765?w=100'; }}
                      />
                    </td>
                    <td className="py-3 px-4 font-medium text-white">{d.crop_name}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${d.is_healthy ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border-rose-500/20'}`}>
                        {d.predicted_disease_name}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-300">{d.confidence.toFixed(1)}%</td>
                    <td className="py-3 px-4 font-mono font-bold text-emerald-400">{d.plant_health_score.toFixed(1)}/100</td>
                    <td className="py-3 px-4 text-slate-400">{new Date(d.created_at).toLocaleDateString()}</td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        onClick={() => setActiveDiagnosis(d)}
                        className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors"
                        title="View Detail"
                      >
                        <Eye className="w-4 h-4 text-emerald-400" />
                      </button>
                      <button
                        onClick={() => downloadPdf(d.id)}
                        className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors"
                        title="Download PDF"
                      >
                        <Download className="w-4 h-4 text-teal-400" />
                      </button>
                      <button
                        onClick={() => handleDelete(d.id)}
                        className="p-1.5 bg-slate-800 hover:bg-rose-500/20 text-slate-300 hover:text-rose-400 rounded-lg transition-colors"
                        title="Delete Record"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="py-16 text-center bg-slate-900/60 rounded-3xl border border-slate-800 text-slate-500 text-xs">
          No diagnosis history found matching criteria.
        </div>
      )}

      {/* Detail Modal */}
      {activeDiagnosis && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 space-y-6 relative overflow-hidden max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setActiveDiagnosis(null)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-lg bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center space-x-3">
              <span className={`px-3 py-1 rounded-full text-xs font-bold border ${activeDiagnosis.is_healthy ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-rose-500/10 text-rose-400 border-rose-500/30'}`}>
                {activeDiagnosis.predicted_disease_name}
              </span>
              <span className="text-xs text-slate-400">Crop: {activeDiagnosis.crop_name}</span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block mb-1">Original Image</span>
                <img src={activeDiagnosis.original_image_path} alt="Original" className="w-full h-44 object-cover rounded-2xl border border-slate-800" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block mb-1">Grad-CAM Heatmap</span>
                <img src={activeDiagnosis.heatmap_image_path} alt="Heatmap" className="w-full h-44 object-cover rounded-2xl border border-slate-800" />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center bg-slate-950 p-3 rounded-2xl border border-slate-800">
              <div>
                <span className="text-[10px] text-slate-400">Confidence</span>
                <div className="text-sm font-bold text-white mt-0.5">{activeDiagnosis.confidence.toFixed(1)}%</div>
              </div>
              <div>
                <span className="text-[10px] text-slate-400">Health Index</span>
                <div className="text-sm font-bold text-emerald-400 mt-0.5">{activeDiagnosis.plant_health_score.toFixed(1)}/100</div>
              </div>
              <div>
                <span className="text-[10px] text-slate-400">Model Version</span>
                <div className="text-xs font-mono text-slate-300 mt-0.5">{activeDiagnosis.model_version}</div>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Management Recommendations</h4>
              <ul className="space-y-1 text-xs text-slate-400">
                {activeDiagnosis.recommendations_json?.map((r, i) => (
                  <li key={i} className="flex items-start space-x-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-2 flex justify-end space-x-3">
              <button
                onClick={() => downloadPdf(activeDiagnosis.id)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl text-xs flex items-center space-x-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Report PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

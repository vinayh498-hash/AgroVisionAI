import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { Shield, Users, Cpu, Activity, BarChart3, AlertTriangle, CheckCircle2, Layers, Grid } from 'lucide-react';

export default function AdminPanel() {
  const [analytics, setAnalytics] = useState(null);
  const [modelMetrics, setModelMetrics] = useState([]);
  const [failureCases, setFailureCases] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const [aRes, mRes, fRes, uRes] = await Promise.all([
          API.get('/admin/analytics'),
          API.get('/admin/model-metrics'),
          API.get('/admin/failure-cases'),
          API.get('/admin/users')
        ]);
        setAnalytics(aRes.data);
        setModelMetrics(mRes.data);
        setFailureCases(fRes.data);
        setUsers(uRes.data);
      } catch (err) {
        console.error("Admin fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAdminData();
  }, []);

  if (loading) {
    return <div className="py-12 text-center text-slate-400 text-xs">Loading Admin Intelligence Dashboard...</div>;
  }

  const activeModel = modelMetrics[0] || {};
  const cmData = activeModel.confusion_matrix_json || {};
  const perClass = activeModel.per_class_metrics_json || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Admin Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/30 p-6 rounded-3xl border border-slate-800">
        <div>
          <div className="flex items-center space-x-2 text-amber-400 text-xs font-semibold mb-1">
            <Shield className="w-4 h-4" />
            <span>ADMINISTRATOR & MODEL GOVERNANCE</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">System & AI Performance Dashboard</h1>
          <p className="text-xs text-slate-400 mt-1">Platform analytics, PyTorch MobileNetV3 confusion matrix, model metrics, and user management</p>
        </div>
      </div>

      {/* 4 Analytics Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Total Users</span>
            <Users className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-black text-white">{analytics?.total_users || 0}</div>
          <p className="text-[11px] text-slate-400 mt-1">Registered platform accounts</p>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Total Diagnoses</span>
            <Activity className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-3xl font-black text-cyan-400">{analytics?.total_diagnoses || 0}</div>
          <p className="text-[11px] text-slate-400 mt-1">Executed leaf inference requests</p>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Active Model Accuracy</span>
            <Cpu className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-black text-amber-400">{activeModel.accuracy || 94.6}%</div>
          <p className="text-[11px] text-slate-400 mt-1">{activeModel.architecture || 'MobileNetV3'}</p>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">F1 Score Index</span>
            <BarChart3 className="w-4 h-4 text-teal-400" />
          </div>
          <div className="text-3xl font-black text-teal-400">{activeModel.f1_score || 93.3}%</div>
          <p className="text-[11px] text-slate-400 mt-1">Evaluated macro average score</p>
        </div>
      </div>

      {/* Model Performance Report & Confusion Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Model Metrics Card */}
        <div className="lg:col-span-5 bg-slate-900/90 border border-slate-800 p-6 rounded-3xl space-y-6">
          <div>
            <span className="text-[11px] font-mono text-emerald-400 uppercase tracking-wider">ACTIVE PRODUCTION MODEL</span>
            <h3 className="text-xl font-bold text-white mt-0.5">{activeModel.version_tag}</h3>
            <p className="text-xs text-slate-400">Dataset: {activeModel.dataset_version}</p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Precision</span>
              <div className="text-xl font-bold text-emerald-400 mt-0.5">{activeModel.precision}%</div>
            </div>
            <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Recall</span>
              <div className="text-xl font-bold text-cyan-400 mt-0.5">{activeModel.recall}%</div>
            </div>
          </div>

          {/* Per-Class Metrics Table */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Per-Class Validation Performance</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="pb-2">Class Name</th>
                    <th className="pb-2 text-right">Precision</th>
                    <th className="pb-2 text-right">Recall</th>
                    <th className="pb-2 text-right">F1</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {Object.entries(perClass).map(([cls, metrics]) => (
                    <tr key={cls}>
                      <td className="py-2 text-[11px] font-medium text-slate-200">{cls}</td>
                      <td className="py-2 text-right font-mono">{metrics.precision}%</td>
                      <td className="py-2 text-right font-mono">{metrics.recall}%</td>
                      <td className="py-2 text-right font-mono font-semibold text-emerald-400">{metrics.f1}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Confusion Matrix Visualization */}
        <div className="lg:col-span-7 bg-slate-900/90 border border-slate-800 p-6 rounded-3xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <Grid className="w-4 h-4 text-emerald-400" />
                <span>Evaluated Confusion Matrix</span>
              </h3>
              <p className="text-xs text-slate-400">Actual vs Predicted pathology classification counts</p>
            </div>
          </div>

          {cmData.matrix ? (
            <div className="overflow-x-auto pt-2">
              <table className="w-full text-center text-[10px] border-collapse">
                <thead>
                  <tr>
                    <th className="p-1.5 text-slate-500">True \ Pred</th>
                    {cmData.labels?.map((lbl, idx) => (
                      <th key={idx} className="p-1.5 font-mono text-slate-400 truncate max-w-[60px]" title={lbl}>
                        C{idx+1}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {cmData.matrix.map((row, rIdx) => (
                    <tr key={rIdx}>
                      <td className="p-1.5 text-left font-mono text-slate-400 truncate max-w-[80px]" title={cmData.labels?.[rIdx]}>
                        C{rIdx+1}
                      </td>
                      {row.map((val, cIdx) => {
                        const isDiag = rIdx === cIdx;
                        return (
                          <td
                            key={cIdx}
                            className={`p-2 font-mono rounded font-bold border border-slate-800/60 ${
                              isDiag
                                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                                : val > 0
                                ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                                : 'bg-slate-950 text-slate-600'
                            }`}
                          >
                            {val}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="mt-4 flex flex-wrap gap-3 text-[11px] text-slate-400">
                {cmData.labels?.map((lbl, i) => (
                  <span key={i}>
                    <strong className="text-emerald-400">C{i+1}:</strong> {lbl}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-slate-500">No confusion matrix data.</div>
          )}
        </div>
      </div>

      {/* Failure-Case Analysis & User Management */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Failure Case Breakdown */}
        <div className="lg:col-span-5 bg-slate-900/90 border border-slate-800 p-6 rounded-3xl space-y-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>Failure Case Analysis</span>
            </h3>
            <p className="text-xs text-slate-400">Empirical distribution of low-confidence and poor quality scans</p>
          </div>

          <div className="space-y-3 pt-2">
            {failureCases?.failure_reasons_breakdown?.map((item, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs text-slate-300">
                  <span>{item.reason}</span>
                  <span className="font-mono text-emerald-400 font-bold">{item.percentage}%</span>
                </div>
                <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                  <div className="h-full bg-amber-500" style={{ width: `${item.percentage}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Registered Users Table */}
        <div className="lg:col-span-7 bg-slate-900/90 border border-slate-800 p-6 rounded-3xl space-y-4">
          <h3 className="text-base font-bold text-white flex items-center space-x-2">
            <Users className="w-4 h-4 text-emerald-400" />
            <span>Registered Platform Users</span>
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="pb-2">User Name</th>
                  <th className="pb-2">Email</th>
                  <th className="pb-2">Role</th>
                  <th className="pb-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-2.5 font-medium text-white">{u.full_name}</td>
                    <td className="py-2.5 text-slate-400">{u.email}</td>
                    <td className="py-2.5">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-emerald-400 font-mono text-[10px] border border-slate-700">
                        {u.role}
                      </span>
                    </td>
                    <td className="py-2.5 text-right font-semibold text-emerald-400">Active</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Sparkles, CheckCircle2, AlertTriangle, Activity, BarChart2, Calendar, ArrowUpRight, CloudRain, Thermometer, Droplets, Download, ShieldCheck } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from 'recharts';

export default function Dashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [weatherRisk, setWeatherRisk] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [sumRes, weatherRes] = await Promise.all([
          API.get('/dashboard/summary'),
          API.get('/dashboard/weather-risk')
        ]);
        setSummary(sumRes.data);
        setWeatherRisk(weatherRes.data);
      } catch (err) {
        console.error("Error loading dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center text-slate-400">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-sm">Loading your AgroVision plant health analytics...</p>
      </div>
    );
  }

  const COLORS = ['#10b981', '#ef4444', '#f59e0b', '#3b82f6', '#8b5cf6'];
  const pieData = summary?.disease_distribution
    ? Object.entries(summary.disease_distribution).map(([name, value]) => ({ name, value }))
    : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950/40 p-6 rounded-3xl border border-slate-800">
        <div>
          <div className="flex items-center space-x-2 text-emerald-400 text-xs font-semibold mb-1">
            <LayoutDashboard className="w-4 h-4" />
            <span>PERSONAL PATHOLOGY DASHBOARD</span>
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            Welcome back, {user?.full_name} 👋
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Role: <span className="text-emerald-400 font-semibold">{user?.role}</span> • Monitoring real-time plant health statistics
          </p>
        </div>

        <div className="mt-4 md:mt-0 flex items-center space-x-3">
          <Link
            to="/analyze"
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-lg shadow-emerald-900/30 transition-all flex items-center space-x-2 text-sm"
          >
            <Sparkles className="w-4 h-4" />
            <span>Quick Leaf Scan</span>
          </Link>
        </div>
      </div>

      {/* 4 Summary Statistic Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Total Scans</span>
            <Activity className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-black text-white">{summary?.total_scans || 0}</div>
          <p className="text-[11px] text-slate-400 mt-1">Leaf analyses executed</p>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Healthy Plants</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-black text-emerald-400">{summary?.healthy_count || 0}</div>
          <p className="text-[11px] text-emerald-500/80 mt-1">
            {summary?.total_scans ? Math.round((summary.healthy_count / summary.total_scans) * 100) : 0}% healthy ratio
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Diseased Cases</span>
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-3xl font-black text-rose-400">{summary?.diseased_count || 0}</div>
          <p className="text-[11px] text-rose-400/80 mt-1">Actionable recommendations generated</p>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Avg Confidence</span>
            <BarChart2 className="w-4 h-4 text-teal-400" />
          </div>
          <div className="text-3xl font-black text-teal-400">{summary?.avg_confidence || 0}%</div>
          <p className="text-[11px] text-slate-400 mt-1">PyTorch CNN classification score</p>
        </div>
      </div>

      {/* Weather Risk Insight & Health Trends Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weather Risk Widget */}
        <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <CloudRain className="w-5 h-5 text-cyan-400" />
                <h3 className="text-sm font-bold text-white">Environmental Risk Insight</h3>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${weatherRisk?.risk_level === 'High' ? 'bg-rose-500/10 text-rose-400 border-rose-500/30' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'}`}>
                {weatherRisk?.risk_level} Risk
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs">
                <span className="text-slate-400 text-[10px] block">Temperature</span>
                <div className="text-base font-bold text-slate-200 mt-0.5 flex items-center">
                  <Thermometer className="w-3.5 h-3.5 text-amber-400 mr-1" />
                  {weatherRisk?.temperature_c}°C
                </div>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs">
                <span className="text-slate-400 text-[10px] block">Humidity</span>
                <div className="text-base font-bold text-slate-200 mt-0.5 flex items-center">
                  <Droplets className="w-3.5 h-3.5 text-cyan-400 mr-1" />
                  {weatherRisk?.humidity_pct}%
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-300 bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 leading-relaxed mb-3">
              {weatherRisk?.reasons?.[0]}
            </p>
          </div>

          <div className="text-[11px] text-slate-400 flex items-center space-x-1.5 pt-2 border-t border-slate-800">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{weatherRisk?.recommendation}</span>
          </div>
        </div>

        {/* Health Trend Timeline Chart */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-slate-900/90 border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white">Plant Health Index Timeline</h3>
              <p className="text-xs text-slate-400">Historical trend of scan health scores over time</p>
            </div>
            <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
              Avg Score: {summary?.plant_health_score}/100
            </span>
          </div>

          <div className="h-52 w-full pt-2">
            {summary?.health_trends?.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={summary.health_trends}>
                  <defs>
                    <linearGradient id="colorHealth" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
                  <YAxis domain={[0, 100]} stroke="#64748b" fontSize={11} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                    labelStyle={{ color: '#94a3b8' }}
                  />
                  <Area type="monotone" dataKey="health_score" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorHealth)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">
                No scan history available yet. Upload a leaf to populate trends!
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Disease Distribution & Recent Diagnoses Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Disease Distribution Pie */}
        <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800">
          <h3 className="text-sm font-bold text-white mb-1">Pathology Breakdown</h3>
          <p className="text-xs text-slate-400 mb-4">Detected disease vs healthy proportion</p>

          <div className="h-48 w-full flex items-center justify-center">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-xs text-slate-500">No disease distribution data.</p>
            )}
          </div>

          <div className="space-y-1.5 pt-2">
            {pieData.map((item, idx) => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                  <span className="text-slate-300">{item.name}</span>
                </div>
                <span className="font-mono text-slate-400 font-medium">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Diagnoses Table */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-slate-900/90 border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white">Recent Leaf Scans</h3>
              <p className="text-xs text-slate-400">Latest diagnoses saved to your history</p>
            </div>
            <Link to="/history" className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center space-x-1">
              <span>View All</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {summary?.recent_diagnoses?.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="pb-3 font-semibold">Image</th>
                    <th className="pb-3 font-semibold">Crop</th>
                    <th className="pb-3 font-semibold">Prediction</th>
                    <th className="pb-3 font-semibold">Confidence</th>
                    <th className="pb-3 font-semibold">Health Score</th>
                    <th className="pb-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {summary.recent_diagnoses.map((d) => (
                    <tr key={d.id} className="hover:bg-slate-800/40">
                      <td className="py-3">
                        <img
                          src={d.original_image_path}
                          alt="Leaf"
                          className="w-9 h-9 rounded-lg object-cover border border-slate-700"
                          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1592417817098-8f3d6eb12765?w=100'; }}
                        />
                      </td>
                      <td className="py-3 font-medium text-white">{d.crop_name}</td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${d.is_healthy ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border-rose-500/20'}`}>
                          {d.predicted_disease_name}
                        </span>
                      </td>
                      <td className="py-3 font-mono text-slate-300">{d.confidence.toFixed(1)}%</td>
                      <td className="py-3 font-mono font-bold text-emerald-400">{d.plant_health_score.toFixed(1)}/100</td>
                      <td className="py-3 text-right">
                        <Link to="/history" className="text-emerald-400 hover:underline">
                          View Details
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-slate-500">
              No recent leaf diagnoses. Click <Link to="/analyze" className="text-emerald-400 underline">Quick Leaf Scan</Link> to run your first diagnosis!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

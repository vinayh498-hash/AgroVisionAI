import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { Sprout, Sparkles, ShieldCheck, Cpu, ArrowRight, Eye, CheckCircle2, AlertTriangle, Layers, BarChart3, ChevronRight } from 'lucide-react';

export default function Landing() {
  const [crops, setCrops] = useState([]);

  useEffect(() => {
    API.get('/diseases/crops')
      .then(res => setCrops(res.data))
      .catch(err => console.error("Failed to load crops:", err));
  }, []);

  return (
    <div className="space-y-24 pb-20">
      {/* Hero Section */}
      <section className="relative pt-12 lg:pt-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold mb-6">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Next-Generation AI Precision Pathology</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-tight max-w-4xl mx-auto">
          AI-Powered Plant Health <br />
          <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
            Detection & Pathology Intelligence
          </span>
        </h1>

        <p className="mt-6 text-base sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
          "See the Disease. Understand the Cause. Protect the Crop."
          <br className="hidden sm:inline" />
          Upload leaf images to get instant computer vision diagnostics, Grad-CAM visual heatmaps, and agronomist-approved management actions.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/analyze"
            className="w-full sm:w-auto px-8 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl shadow-xl shadow-emerald-900/40 hover:scale-[1.02] transition-all flex items-center justify-center space-x-2 text-base"
          >
            <Sparkles className="w-5 h-5" />
            <span>Analyze Leaf Now</span>
          </Link>
          <Link
            to="/diseases"
            className="w-full sm:w-auto px-8 py-4 bg-slate-900 hover:bg-slate-800 text-slate-200 font-semibold rounded-2xl border border-slate-800 transition-all flex items-center justify-center space-x-2 text-base"
          >
            <span>Explore Disease Library</span>
            <ChevronRight className="w-5 h-5 text-slate-400" />
          </Link>
        </div>

        {/* Feature Teaser Cards */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 text-left max-w-5xl mx-auto">
          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center mb-4 text-emerald-400">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white mb-1">PyTorch CNN Architecture</h3>
            <p className="text-xs text-slate-400 leading-relaxed">MobileNetV3 deep learning engine optimized for crop pathology classification with Top-K confidence metrics.</p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md">
            <div className="w-10 h-10 rounded-xl bg-teal-500/10 flex items-center justify-center mb-4 text-teal-400">
              <Eye className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white mb-1">Grad-CAM Explainability</h3>
            <p className="text-xs text-slate-400 leading-relaxed">Visual attention heatmaps highlighting the exact leaf spots and lesions driving the AI diagnosis.</p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center mb-4 text-cyan-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white mb-1">OpenCV Quality Check</h3>
            <p className="text-xs text-slate-400 leading-relaxed">Automatic image validation stage checking blur (Laplacian variance), illumination, and resolution.</p>
          </div>
        </div>
      </section>

      {/* How It Works Workflow */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">How AgroVision AI Works</h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">End-to-end intelligent computer vision pipeline in seconds</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {[
            { step: "01", title: "Upload Leaf", desc: "Drag & drop JPG/PNG leaf image from mobile or camera." },
            { step: "02", title: "Quality Check", desc: "OpenCV validates blur, lighting & leaf resolution." },
            { step: "03", title: "CNN Analysis", desc: "PyTorch deep neural network classifies pathology." },
            { step: "04", title: "Grad-CAM Heatmap", desc: "AI highlights affected leaf spots and lesion areas." },
            { step: "05", title: "Action Plan", desc: "Receive treatment steps, health index & export PDF." }
          ].map((s, i) => (
            <div key={i} className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 relative">
              <div className="text-xs font-mono font-bold text-emerald-400 mb-2">{s.step}</div>
              <h4 className="text-sm font-bold text-white mb-1">{s.title}</h4>
              <p className="text-xs text-slate-400 leading-normal">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Dynamic Supported Crops */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900/90 border border-slate-800 p-8 rounded-3xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-white">Dynamically Supported Crops</h2>
              <p className="text-xs text-slate-400 mt-1">Trained and validated against real crop pathologies from backend metadata</p>
            </div>
            <Link to="/diseases" className="mt-4 md:mt-0 text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center space-x-1">
              <span>View Full Pathotype Catalog</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {crops.map((c) => (
              <div key={c.id} className="p-6 rounded-2xl bg-slate-950/70 border border-slate-800/80 hover:border-emerald-500/40 transition-all">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-900/40 border border-emerald-500/30 flex items-center justify-center font-bold text-emerald-400">
                    🌿
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">{c.name}</h3>
                    <p className="text-[11px] text-slate-400 italic">{c.scientific_name}</p>
                  </div>
                </div>
                <p className="text-xs text-slate-400 mb-4">{c.description}</p>
                <div className="space-y-1">
                  <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">Pathologies Detected:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {c.diseases?.map((d) => (
                      <span key={d.id} className={`text-[11px] px-2 py-0.5 rounded-full border ${d.is_healthy ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20' : 'bg-rose-500/10 text-rose-300 border-rose-500/20'}`}>
                        {d.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="p-10 rounded-3xl bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 border border-emerald-500/30 shadow-2xl relative overflow-hidden">
          <h2 className="text-3xl font-extrabold text-white mb-3">Ready to Protect Your Crops?</h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto mb-6">
            Get started with AgroVision AI. Scan leaves, track plant health over time, export official PDF diagnosis reports, and optimize yields.
          </p>
          <Link
            to="/analyze"
            className="inline-flex items-center space-x-2 px-8 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl shadow-lg transition-all"
          >
            <Sparkles className="w-5 h-5" />
            <span>Start Leaf Diagnosis</span>
          </Link>
        </div>
      </section>
    </div>
  );
}

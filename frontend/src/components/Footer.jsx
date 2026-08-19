import React from 'react';
import { Sprout, ShieldCheck, Cpu, Leaf } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950 text-slate-400 py-10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center">
                <Sprout className="w-5 h-5 text-slate-950" />
              </div>
              <span className="text-lg font-bold text-white tracking-tight">AgroVision AI</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              "See the Disease. Understand the Cause. Protect the Crop."
              <br />
              AI-powered plant pathology & diagnostic intelligence for modern precision agriculture.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-3">Supported Crops</h4>
            <ul className="space-y-2 text-xs">
              <li className="flex items-center space-x-2 text-slate-300">
                <Leaf className="w-3.5 h-3.5 text-emerald-400" />
                <span>Tomato (Blights, TYLCV, Healthy)</span>
              </li>
              <li className="flex items-center space-x-2 text-slate-300">
                <Leaf className="w-3.5 h-3.5 text-emerald-400" />
                <span>Potato (Early/Late Blight, Healthy)</span>
              </li>
              <li className="flex items-center space-x-2 text-slate-300">
                <Leaf className="w-3.5 h-3.5 text-emerald-400" />
                <span>Pepper (Bacterial Spot, Healthy)</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-3">AI & Vision Pipeline</h4>
            <ul className="space-y-2 text-xs">
              <li className="flex items-center space-x-2 text-slate-300">
                <Cpu className="w-3.5 h-3.5 text-teal-400" />
                <span>PyTorch MobileNetV3 Architecture</span>
              </li>
              <li className="flex items-center space-x-2 text-slate-300">
                <Cpu className="w-3.5 h-3.5 text-teal-400" />
                <span>OpenCV Quality & Blur Filter</span>
              </li>
              <li className="flex items-center space-x-2 text-slate-300">
                <Cpu className="w-3.5 h-3.5 text-teal-400" />
                <span>Grad-CAM Visual Heatmaps</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-3">Safety & Disclaimer</h4>
            <p className="text-[11px] text-slate-400 leading-relaxed bg-slate-900/60 p-3 rounded-lg border border-slate-800">
              <ShieldCheck className="w-4 h-4 text-emerald-400 inline mr-1" />
              Recommendations are provided for AI-assisted decision support. Please consult a licensed agronomist or local extension specialist before applying chemical treatments.
            </p>
          </div>
        </div>

        <div className="border-t border-slate-900 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>© 2026 AgroVision AI Platform. All rights reserved.</p>
          <p className="mt-2 sm:mt-0">Built with PyTorch, FastAPI, React & Tailwind CSS</p>
        </div>
      </div>
    </footer>
  );
}

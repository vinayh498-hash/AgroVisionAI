import React from 'react';
import { useAuth } from '../context/AuthContext';
import { User as UserIcon, Mail, Shield, Calendar, Key, CheckCircle2 } from 'lucide-react';

export default function Profile() {
  const { user } = useAuth();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="bg-slate-900/90 border border-slate-800 p-8 rounded-3xl space-y-6">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 rounded-2xl bg-emerald-600 flex items-center justify-center font-bold text-white text-2xl shadow-lg">
            {user?.full_name?.charAt(0)}
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-white">{user?.full_name}</h1>
            <p className="text-xs text-slate-400 mt-0.5">{user?.email}</p>
            <span className="inline-block mt-2 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              Role: {user?.role}
            </span>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1">
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Account Role Privilege</span>
            <div className="text-sm font-bold text-white flex items-center space-x-1.5">
              <Shield className="w-4 h-4 text-emerald-400" />
              <span>{user?.role}</span>
            </div>
          </div>

          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1">
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Member Since</span>
            <div className="text-sm font-bold text-white flex items-center space-x-1.5">
              <Calendar className="w-4 h-4 text-cyan-400" />
              <span>{user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'Active Member'}</span>
            </div>
          </div>
        </div>

        <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80 space-y-2 text-xs text-slate-300">
          <span className="font-semibold text-white flex items-center space-x-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Role-Based Pathology Access Authorized</span>
          </span>
          <p className="text-slate-400 text-[11px] leading-relaxed">
            Your role grants full permissions to perform PyTorch pathology inference, download PDF diagnosis reports, save leaf history, and monitor field plots.
          </p>
        </div>
      </div>
    </div>
  );
}

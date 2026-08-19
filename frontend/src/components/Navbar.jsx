import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sprout, LogOut, User as UserIcon, Shield, Sparkles, LayoutDashboard, History, Leaf, Layers, BookOpen } from 'lucide-react';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="border-b border-slate-800 bg-slate-900/90 backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-900/30 group-hover:scale-105 transition-transform">
              <Sprout className="w-6 h-6 text-slate-950 font-bold" />
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-white via-slate-100 to-emerald-400 bg-clip-text text-transparent">
                  AgroVision
                </span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  AI
                </span>
              </div>
              <p className="text-[10px] text-slate-400 hidden sm:block -mt-0.5">
                Plant Health Intelligence
              </p>
            </div>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-1 text-sm font-medium">
            {user ? (
              <>
                <Link to="/dashboard" className="px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors flex items-center space-x-2">
                  <LayoutDashboard className="w-4 h-4 text-emerald-400" />
                  <span>Dashboard</span>
                </Link>
                <Link to="/analyze" className="px-3.5 py-2 rounded-lg text-white bg-emerald-600 hover:bg-emerald-500 font-semibold shadow-md shadow-emerald-900/30 transition-all flex items-center space-x-2">
                  <Sparkles className="w-4 h-4 text-emerald-100" />
                  <span>Analyze Leaf</span>
                </Link>
                <Link to="/history" className="px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors flex items-center space-x-2">
                  <History className="w-4 h-4 text-teal-400" />
                  <span>History</span>
                </Link>
                <Link to="/fields" className="px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors flex items-center space-x-2">
                  <Layers className="w-4 h-4 text-green-400" />
                  <span>Fields</span>
                </Link>
                <Link to="/diseases" className="px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors flex items-center space-x-2">
                  <BookOpen className="w-4 h-4 text-cyan-400" />
                  <span>Diseases</span>
                </Link>
                {isAdmin && (
                  <Link to="/admin" className="px-3 py-2 rounded-lg text-amber-300 hover:bg-amber-500/10 border border-amber-500/30 transition-colors flex items-center space-x-2">
                    <Shield className="w-4 h-4 text-amber-400" />
                    <span>Admin Panel</span>
                  </Link>
                )}
              </>
            ) : (
              <Link to="/diseases" className="px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors">
                Disease Library
              </Link>
            )}
          </div>

          {/* User Controls */}
          <div className="flex items-center space-x-3">
            {user ? (
              <div className="flex items-center space-x-3">
                <Link to="/profile" className="flex items-center space-x-2 bg-slate-800 hover:bg-slate-700/80 text-slate-200 px-3 py-1.5 rounded-lg border border-slate-700/60 text-xs transition-colors">
                  <div className="w-6 h-6 rounded-full bg-emerald-700 flex items-center justify-center font-bold text-white text-[11px]">
                    {user.full_name.charAt(0)}
                  </div>
                  <span className="font-medium hidden sm:inline">{user.full_name}</span>
                  <span className="text-[10px] bg-slate-900 text-emerald-400 px-1.5 py-0.5 rounded font-mono border border-emerald-500/20">
                    {user.role}
                  </span>
                </Link>
                <button
                  onClick={() => { logout(); navigate('/login'); }}
                  className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link to="/login" className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors">
                  Sign In
                </Link>
                <Link to="/register" className="px-4 py-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg shadow-md shadow-emerald-900/30 transition-all">
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

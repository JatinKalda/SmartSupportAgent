import React from 'react';
import { ShieldCheck } from 'lucide-react';

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden bg-slate-950">
      {/* Decorative background glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary-500/10 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="w-full max-w-md relative z-10">
        {/* Logo / Header */}
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="w-14 h-14 bg-gradient-to-br from-primary-500 to-primary-400 rounded-2xl flex items-center justify-center shadow-lg shadow-primary-500/20 mb-3 animate-pulse-slow">
            <ShieldCheck className="w-8 h-8 text-slate-950 stroke-[2.5]" />
          </div>
          <h1 className="text-2xl font-black tracking-tight text-slate-100">
            Smart<span className="gold-text-glow font-black">Support</span>
          </h1>
          <p className="text-xs text-slate-500 uppercase tracking-widest font-bold mt-1">Autonomous AI Operator Gateway</p>
        </div>

        {/* Content Container */}
        <div className="card border-slate-800/80 bg-slate-900/40 p-8 shadow-2xl relative">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-primary-500/30 to-transparent" />
          {children}
        </div>

        {/* Footer */}
        <div className="text-center mt-6">
          <p className="text-[10px] text-slate-600 font-semibold uppercase tracking-wider">
            Secure Node Session • AES-256 Enabled
          </p>
        </div>
      </div>
    </div>
  );
}

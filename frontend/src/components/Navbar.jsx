import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Activity, ShieldAlert, Cpu } from 'lucide-react';
import { ticketAPI } from '../services/api';

export default function Navbar() {
  const location = useLocation();
  const [isSystemOnline, setIsSystemOnline] = useState(false);

  useEffect(() => {
    checkSystemHealth();
    const interval = setInterval(checkSystemHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  const checkSystemHealth = async () => {
    try {
      const { data } = await ticketAPI.health();
      setIsSystemOnline(data?.status === 'UP');
    } catch {
      setIsSystemOnline(false);
    }
  };

  const getPageTitle = () => {
    switch (location.pathname) {
      case '/dashboard':     return 'Command Center';
      case '/create-ticket':  return 'Draft New Ticket';
      case '/tickets':        return 'System Ledger';
      case '/analytics':      return 'AI Analytics Engine';
      case '/settings':       return 'Configuration Node';
      default:                return 'Support Console';
    }
  };

  return (
    <header className="h-20 border-b border-slate-900 bg-slate-950/20 backdrop-blur-md px-8 flex items-center justify-between z-40 sticky top-0">
      <div>
        <h2 className="text-xl font-black text-slate-100 tracking-tight">{getPageTitle()}</h2>
        <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mt-0.5">Secure Cloud Gateway</p>
      </div>

      <div className="flex items-center gap-4">
        {/* API Health badge */}
        <div className={`flex items-center gap-2.5 px-4 py-2 rounded-2xl border text-xs font-bold transition-all duration-300 ${
          isSystemOnline 
            ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400' 
            : 'bg-rose-500/5 border-rose-500/20 text-rose-400 animate-pulse'
        }`}>
          <div className={`w-1.5 h-1.5 rounded-full ${isSystemOnline ? 'bg-emerald-400' : 'bg-rose-400'} animate-ping`} />
          <Activity className="w-3.5 h-3.5" />
          <span>{isSystemOnline ? 'API NODE ONLINE' : 'API NODE DISCONNECTED'}</span>
        </div>

        {/* Vector Engine status */}
        <div className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-2xl bg-slate-900/60 border border-slate-800 text-xs font-bold text-slate-400">
          <Cpu className="w-3.5 h-3.5 text-primary-400" />
          <span>LLM ROUTER ACTIVE</span>
        </div>
      </div>
    </header>
  );
}
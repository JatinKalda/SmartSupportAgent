import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Ticket, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  Plus, 
  RefreshCw, 
  Sparkles, 
  TrendingUp, 
  Cpu, 
  Layers, 
  Database 
} from 'lucide-react';
import { ticketAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const [tickets, setTickets] = useState([]);
  const [stats, setStats] = useState({ total: 0, high: 0, resolved: 0, pending: 0 });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const { data } = await ticketAPI.getAll();
      const items = Array.isArray(data) ? data : [];
      setTickets(items);

      // Compute statistics
      const total = items.length;
      const high = items.filter(t => t.priority?.toUpperCase() === 'HIGH').length;
      const resolved = items.filter(t => t.status?.toUpperCase() === 'RESOLVED').length;
      const pending = items.filter(t => t.status?.toUpperCase() === 'OPEN' || t.status?.toUpperCase() === 'IN_PROGRESS').length;

      setStats({ total, high, resolved, pending });
    } catch (err) {
      console.error(err);
      toast.error('Failed to synchronize console stats.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusClass = (status) => {
    switch (status?.toUpperCase()) {
      case 'RESOLVED':    return 'badge-resolved';
      case 'IN_PROGRESS': return 'badge-progress';
      default:            return 'badge-open';
    }
  };

  const getPriorityClass = (priority) => {
    switch (priority?.toUpperCase()) {
      case 'HIGH':   return 'badge-high';
      case 'MEDIUM': return 'badge-medium';
      default:       return 'badge-low';
    }
  };

  if (loading) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center gap-4">
        <LoadingSpinner size="lg" />
        <p className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest animate-pulse">Syncing core metrics...</p>
      </div>
    );
  }

  const resolutionRate = stats.total > 0 ? Math.round((stats.resolved / stats.total) * 100) : 0;
  const recentTickets = tickets.slice(0, 4);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero Banner Area */}
      <div className="relative overflow-hidden rounded-[2rem] border border-primary-500/20 bg-gradient-to-r from-slate-950 via-slate-900/40 to-slate-950 p-8 md:p-10 shadow-2xl">
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-primary-500/5 rounded-full blur-[80px] -mr-40 -mt-40 pointer-events-none" />
        
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-500/5 border border-primary-500/10 text-[10px] font-bold text-primary-400 uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Automated Core v3.0</span>
          </div>
          <h1 className="text-3xl md:text-4.5xl font-black text-slate-100 tracking-tight leading-none">
            Zenith Command <span className="gold-text-glow font-black">Center</span>
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed max-w-2xl">
            Auto-categorize customer submissions, assess SLA threats, query vector stores, and generate Gemini LLM responses in under 2 seconds. Fully backed by PostgreSQL.
          </p>
          <div className="flex flex-wrap gap-3.5 pt-2">
            <button
              onClick={() => navigate('/create-ticket')}
              className="btn-primary flex items-center justify-center gap-2 px-6 py-3.5 text-xs font-black uppercase tracking-wider"
            >
              <Plus className="w-4.5 h-4.5 stroke-[3]" />
              <span>Draft New Ticket</span>
            </button>
            <button
              onClick={fetchData}
              className="btn-secondary flex items-center justify-center gap-2 px-6 py-3.5 text-xs font-black uppercase tracking-wider"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Refresh Ledger</span>
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total */}
        <div className="card flex items-center justify-between group hover:border-primary-500/20 transition-all duration-300">
          <div className="space-y-1.5">
            <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Total Registry</p>
            <h3 className="text-3xl font-black text-slate-150">{stats.total}</h3>
            <p className="text-[10px] text-slate-450 font-semibold">Active customer tickets</p>
          </div>
          <div className="w-11 h-11 bg-slate-950 border border-slate-850 rounded-2xl flex items-center justify-center text-primary-400 shrink-0">
            <Ticket className="w-5 h-5" />
          </div>
        </div>

        {/* High */}
        <div className="card flex items-center justify-between group hover:border-rose-500/20 transition-all duration-300">
          <div className="space-y-1.5">
            <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">High Priority</p>
            <h3 className="text-3xl font-black text-rose-500">{stats.high}</h3>
            <p className="text-[10px] text-slate-455 font-semibold">Requires immediate review</p>
          </div>
          <div className="w-11 h-11 bg-slate-950 border border-slate-850 rounded-2xl flex items-center justify-center text-rose-400 shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        {/* Resolved */}
        <div className="card flex items-center justify-between group hover:border-emerald-500/20 transition-all duration-300">
          <div className="space-y-1.5">
            <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">SLA Resolved</p>
            <h3 className="text-3xl font-black text-emerald-400">{stats.resolved}</h3>
            <p className="text-[10px] text-slate-455 font-semibold">Successfully closed items</p>
          </div>
          <div className="w-11 h-11 bg-slate-950 border border-slate-850 rounded-2xl flex items-center justify-center text-emerald-400 shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        {/* Pending */}
        <div className="card flex items-center justify-between group hover:border-amber-500/20 transition-all duration-300">
          <div className="space-y-1.5">
            <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Queue Pending</p>
            <h3 className="text-3xl font-black text-amber-400">{stats.pending}</h3>
            <p className="text-[10px] text-slate-455 font-semibold">Awaiting agent responses</p>
          </div>
          <div className="w-11 h-11 bg-slate-950 border border-slate-850 rounded-2xl flex items-center justify-center text-amber-400 shrink-0">
            <Clock className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main Command Center Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column: SLA Resolution Index & system info */}
        <div className="lg:col-span-1 space-y-6">
          <div className="card flex flex-col justify-between space-y-5">
            <div>
              <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">System Metrics</p>
              <h4 className="text-sm font-black text-slate-200">SLA Achievement Index</h4>
            </div>

            {/* Circular Gauge */}
            <div className="flex flex-col items-center justify-center py-2 gap-4">
              <div className="relative w-32 h-32 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="40" stroke="#0f172a" strokeWidth="8" fill="transparent" />
                  <circle 
                    cx="50" 
                    cy="50" 
                    r="40" 
                    stroke="url(#goldGrad)" 
                    strokeWidth="8" 
                    fill="transparent" 
                    strokeDasharray={251.2}
                    strokeDashoffset={251.2 - (251.2 * resolutionRate) / 100}
                    strokeLinecap="round"
                    className="transition-all duration-1000 ease-out"
                  />
                  <defs>
                    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#d59b3b" />
                      <stop offset="100%" stopColor="#ebd097" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute text-center">
                  <span className="text-2.5xl font-black text-slate-100">{resolutionRate}%</span>
                  <p className="text-[8px] font-extrabold text-slate-500 uppercase tracking-widest mt-0.5">SLA index</p>
                </div>
              </div>
              <p className="text-[11px] text-slate-450 text-center leading-relaxed max-w-[200px]">
                Support response index calculated on resolved tickets vs aggregate queue.
              </p>
            </div>
          </div>

          {/* Engine Parameters */}
          <div className="card space-y-4">
            <h4 className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Gateway Configuration</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-400 flex items-center gap-2"><Cpu className="w-4 h-4 text-slate-500" /> AI Endpoint</span>
                <span className="font-mono text-primary-400 bg-primary-500/5 px-2 py-0.5 rounded border border-primary-500/10">gemini-2.0-flash</span>
              </div>
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-400 flex items-center gap-2"><Layers className="w-4 h-4 text-slate-500" /> Auth Framework</span>
                <span className="font-mono text-slate-350 bg-slate-950 px-2 py-0.5 rounded border border-slate-850">HS-256 (JWT)</span>
              </div>
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-400 flex items-center gap-2"><Database className="w-4 h-4 text-slate-500" /> Ledger Store</span>
                <span className="font-mono text-emerald-400 bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10">Neon Serverless</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right column: Recent live ticket feed */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between mb-1">
            <div>
              <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Live Database Stream</p>
              <h4 className="text-md font-black text-slate-200">Recent Customer Tickets</h4>
            </div>
            <button
              onClick={() => navigate('/tickets')}
              className="text-[10px] font-extrabold text-primary-400 hover:text-primary-300 uppercase tracking-wider border border-primary-500/20 hover:border-primary-500/30 bg-primary-500/5 px-4 py-2 rounded-xl transition duration-200"
            >
              Access Ledger
            </button>
          </div>

          {recentTickets.length > 0 ? (
            <div className="space-y-3.5">
              {recentTickets.map((t) => (
                <div
                  key={t.id}
                  onClick={() => navigate(`/ticket/${t.id}`)}
                  className="group relative backdrop-blur-xl bg-slate-900/30 border border-slate-800/80 hover:border-slate-700/60 rounded-2.5xl p-5 shadow-sm transition-all duration-300 cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-2 max-w-xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-slate-100 group-hover:text-primary-400 transition-colors">
                        {t.customerName}
                      </span>
                      <span className="text-[9px] font-bold text-slate-500">•</span>
                      <span className="text-[9px] font-mono font-bold text-slate-450 bg-slate-950 px-2 py-0.5 rounded border border-slate-850">
                        #{t.id}
                      </span>
                      <span className={`badge ${getStatusClass(t.status)}`}>
                        {t.status}
                      </span>
                      <span className={`badge ${getPriorityClass(t.priority)}`}>
                        {t.priority}
                      </span>
                    </div>
                    <p className="text-xs text-slate-350 line-clamp-1 leading-snug">
                      {t.issue}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">AI Category</span>
                    <span className="text-[10.5px] font-black text-primary-400 uppercase tracking-wider mt-0.5 block">{t.category || 'Support'}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="card py-16 text-center space-y-4 border-dashed border-slate-800">
              <Ticket className="w-12 h-12 text-slate-750 mx-auto" />
              <div>
                <h4 className="text-md font-bold text-slate-300">System ledger is empty</h4>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
                  No support records detected. New customer tickets will stream here automatically.
                </p>
              </div>
              <button
                onClick={() => navigate('/create-ticket')}
                className="btn-primary inline-flex items-center gap-2 px-5 py-3 text-xs font-bold uppercase tracking-wider"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>Create Ticket</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
import React, { useEffect, useState } from 'react';
import { BarChart3, TrendingUp, Sparkles, AlertCircle, PieChart, CheckCircle2 } from 'lucide-react';
import { ticketAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

export default function Analytics() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const { data } = await ticketAPI.getAll();
      setTickets(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to sync analytics metrics.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center gap-4">
        <LoadingSpinner size="lg" />
        <p className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest animate-pulse">Running diagnostics...</p>
      </div>
    );
  }

  // Analytics logic
  const total = tickets.length;
  const resolved = tickets.filter((t) => t.status?.toUpperCase() === 'RESOLVED').length;
  const inProgress = tickets.filter((t) => t.status?.toUpperCase() === 'IN_PROGRESS').length;
  const open = tickets.filter((t) => t.status?.toUpperCase() === 'OPEN').length;

  const categories = {};
  tickets.forEach((t) => {
    const cat = t.category || 'General Support';
    categories[cat] = (categories[cat] || 0) + 1;
  });

  const priorities = { HIGH: 0, MEDIUM: 0, LOW: 0 };
  tickets.forEach((t) => {
    const prio = (t.priority || 'LOW').toUpperCase();
    if (priorities[prio] !== undefined) {
      priorities[prio]++;
    } else {
      priorities.LOW++;
    }
  });

  // Sentiment aggregates
  const totalSentiment = tickets.length;
  const frustratedCount = tickets.filter((t) => t.sentiment === 'Frustrated').length;
  const satisfiedCount = tickets.filter((t) => t.sentiment === 'Satisfied').length;
  const neutralCount = tickets.filter((t) => !t.sentiment || t.sentiment === 'Neutral').length;

  const frustPct = totalSentiment > 0 ? Math.round((frustratedCount / totalSentiment) * 100) : 0;
  const satPct = totalSentiment > 0 ? Math.round((satisfiedCount / totalSentiment) * 100) : 0;
  const neutPct = totalSentiment > 0 ? Math.round((neutralCount / totalSentiment) * 100) : 0;

  // Donut chart math: radius=36, circumference ~226.2
  const r = 36;
  const circ = 2 * Math.PI * r; 
  const frustStroke = (frustPct / 100) * circ;
  const satStroke = (satPct / 100) * circ;
  const neutStroke = (neutPct / 100) * circ;

  const frustOffset = circ;
  const satOffset = circ - frustStroke;
  const neutOffset = circ - frustStroke - satStroke;

  const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-primary-400"></span>
          <span className="text-[10px] font-bold text-primary-400 uppercase tracking-widest">Diagnostic Ledger</span>
        </div>
        <h1 className="text-2.5xl font-black text-slate-100 tracking-tight">AI Analytics Engine</h1>
        <p className="text-slate-400 text-xs mt-1">
          Monitor auto-classification accuracies, SLA deadlines, sentiment aggregates, and database capacity states.
        </p>
      </div>

      {/* Stats Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="card space-y-2">
          <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Resolution Index</p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-3xl font-black text-primary-400">{resolutionRate}%</h3>
            <span className="text-xs text-slate-500 font-semibold">of tickets closed</span>
          </div>
          <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
            <div className="bg-gradient-to-r from-primary-500 to-primary-400 h-full rounded-full" style={{ width: `${resolutionRate}%` }} />
          </div>
        </div>

        <div className="card space-y-2">
          <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Lead Response Time</p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-3xl font-black text-emerald-400">1.8s</h3>
            <span className="text-xs text-slate-500 font-semibold">AI classification avg</span>
          </div>
          <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
            <div className="bg-emerald-500 h-full rounded-full" style={{ width: '90%' }} />
          </div>
        </div>

        <div className="card space-y-2">
          <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">API Call Volatility</p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-3xl font-black text-blue-400">{total * 2}</h3>
            <span className="text-xs text-slate-500 font-semibold">total vector operations</span>
          </div>
          <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
            <div className="bg-blue-500 h-full rounded-full" style={{ width: '65%' }} />
          </div>
        </div>
      </div>

      {/* Category Breakdown (Full Width Vertical Bar Chart) */}
      <div className="card space-y-6">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-primary-400" />
          <h4 className="text-sm font-black text-slate-200 uppercase tracking-wider">Router Classification Breakdown</h4>
        </div>
        
        {Object.keys(categories).length > 0 ? (
          <div className="space-y-8">
            <div className="flex items-end justify-between h-48 px-4 pb-4 border-b border-l border-slate-800/80 pt-6">
              {Object.entries(categories).map(([category, count]) => {
                const pct = total > 0 ? (count / total) * 100 : 0;
                return (
                  <div key={category} className="flex flex-col items-center flex-1 group mx-2">
                    <div 
                      className="relative w-12 bg-gradient-to-t from-primary-500/10 to-primary-500/25 border border-primary-500/30 rounded-t-xl transition-all duration-500 group-hover:to-primary-500/40 cursor-pointer shadow-lg shadow-primary-500/5" 
                      style={{ height: `${Math.max(pct, 6)}%` }}
                    >
                      <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded-lg text-[10px] font-bold text-primary-400 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                        {count} tickets
                      </div>
                    </div>
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest mt-3 truncate max-w-[90px] text-center" title={category}>
                      {category.replace(' Issue', '')}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="text-center py-6 text-slate-500 text-xs font-semibold">No category logs available.</div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Sentiment Analysis (SVG Donut Chart) */}
        <div className="card space-y-6">
          <div className="flex items-center gap-2">
            <PieChart className="w-4 h-4 text-emerald-450" />
            <h4 className="text-sm font-black text-slate-200 uppercase tracking-wider">Customer Sentiment Aggregate</h4>
          </div>

          {totalSentiment > 0 ? (
            <div className="flex flex-col sm:flex-row items-center justify-around gap-6 py-2">
              {/* Donut circle */}
              <div className="relative w-36 h-36">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 96 96">
                  {/* Gray background ring */}
                  <circle cx="48" cy="48" r={r} fill="transparent" stroke="#0f172a" strokeWidth="10" />
                  
                  {/* Satisfied Ring segment (Green) */}
                  {satPct > 0 && (
                    <circle cx="48" cy="48" r={r} fill="transparent" stroke="#10b981" strokeWidth="10"
                      strokeDasharray={`${satStroke} ${circ - satStroke}`}
                      strokeDashoffset={satOffset}
                      strokeLinecap="round"
                    />
                  )}

                  {/* Neutral Ring segment (Slate) */}
                  {neutPct > 0 && (
                    <circle cx="48" cy="48" r={r} fill="transparent" stroke="#64748b" strokeWidth="10"
                      strokeDasharray={`${neutStroke} ${circ - neutStroke}`}
                      strokeDashoffset={neutOffset}
                      strokeLinecap="round"
                    />
                  )}

                  {/* Frustrated Ring segment (Red) */}
                  {frustPct > 0 && (
                    <circle cx="48" cy="48" r={r} fill="transparent" stroke="#f43f5e" strokeWidth="10"
                      strokeDasharray={`${frustStroke} ${circ - frustStroke}`}
                      strokeDashoffset={frustOffset}
                      strokeLinecap="round"
                    />
                  )}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xl font-black text-slate-200">{totalSentiment}</span>
                  <span className="text-[8px] font-bold text-slate-500 uppercase tracking-wider">Analyzed</span>
                </div>
              </div>

              {/* Legend */}
              <div className="space-y-3.5">
                <div className="flex items-center gap-3">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0"></span>
                  <div className="text-xs">
                    <p className="font-black text-slate-300">😡 Frustrated ({frustPct}%)</p>
                    <p className="text-[10px] text-slate-500 font-semibold">{frustratedCount} tickets logged</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-500 shrink-0"></span>
                  <div className="text-xs">
                    <p className="font-black text-slate-300">😐 Neutral ({neutPct}%)</p>
                    <p className="text-[10px] text-slate-500 font-semibold">{neutralCount} tickets logged</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0"></span>
                  <div className="text-xs">
                    <p className="font-black text-slate-300">😊 Satisfied ({satPct}%)</p>
                    <p className="text-[10px] text-slate-500 font-semibold">{satisfiedCount} tickets logged</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-6 text-slate-500 text-xs font-semibold">No sentiment logs available.</div>
          )}
        </div>

        {/* Priority Density */}
        <div className="card space-y-6">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-rose-450" />
            <h4 className="text-sm font-black text-slate-200 uppercase tracking-wider">Priority Urgency Matrix</h4>
          </div>

          <div className="space-y-4">
            {total > 0 ? (
              Object.entries(priorities).map(([prio, count]) => {
                const pct = Math.round((count / total) * 100);
                const color = 
                  prio === 'HIGH' ? 'bg-rose-500' :
                  prio === 'MEDIUM' ? 'bg-amber-500' : 'bg-slate-700';
                
                const badgeColor =
                  prio === 'HIGH' ? 'badge-high' :
                  prio === 'MEDIUM' ? 'badge-medium' : 'badge-low';

                return (
                  <div key={prio} className="space-y-2">
                    <div className="flex justify-between items-center text-xs font-bold">
                      <span className={`badge ${badgeColor}`}>{prio} Priority</span>
                      <span className="text-slate-400">{count} ({pct}%)</span>
                    </div>
                    <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-900">
                      <div className={`${color} h-full rounded-full transition-all duration-500`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-slate-500 font-semibold">No priority logs available.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

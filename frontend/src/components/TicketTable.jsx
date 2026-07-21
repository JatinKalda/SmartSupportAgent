import React from 'react';
import { Eye, Clock, AlertTriangle, User } from 'lucide-react';

export default function TicketTable({ tickets, onTicketClick }) {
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

  const getSentimentClass = (sentiment) => {
    switch (sentiment?.toUpperCase()) {
      case 'FRUSTRATED': return 'badge-frustrated';
      case 'SATISFIED':  return 'badge-satisfied';
      default:           return 'badge-neutral';
    }
  };

  const getFraudRiskClass = (risk) => {
    switch (risk?.toUpperCase()) {
      case 'HIGH':   return 'bg-rose-500/10 text-rose-400 border-rose-500/20 font-bold';
      case 'MEDIUM': return 'bg-amber-500/10 text-amber-400 border-amber-500/20 font-bold';
      default:       return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 font-bold';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (!tickets || tickets.length === 0) {
    return (
      <div className="card text-center py-12 border-dashed border-slate-800">
        <AlertTriangle className="w-10 h-10 text-slate-600 mx-auto mb-3" />
        <h4 className="text-slate-350 font-bold">No Records Returned</h4>
        <p className="text-xs text-slate-500 mt-1">The system ticket ledger currently contains no matching entries.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-3xl border border-slate-800/80 bg-slate-950/40">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-800 bg-slate-900/40 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            <th className="py-4.5 px-6">ID</th>
            <th className="py-4.5 px-6">Customer</th>
            <th className="py-4.5 px-6">Issue Category</th>
            <th className="py-4.5 px-6">Priority</th>
            <th className="py-4.5 px-6">Sentiment</th>
            <th className="py-4.5 px-6">Fraud Risk</th>
            <th className="py-4.5 px-6">SLA Status</th>
            <th className="py-4.5 px-6">Date Registered</th>
            <th className="py-4.5 px-6 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-900/60">
          {tickets.map((ticket) => (
            <tr
              key={ticket.id}
              onClick={() => onTicketClick(ticket)}
              className="hover:bg-slate-900/30 transition-colors duration-250 cursor-pointer group"
            >
              <td className="py-4 px-6 text-xs font-mono font-bold text-slate-450">
                #{ticket.id}
              </td>
              <td className="py-4 px-6">
                <div className="flex items-center gap-2.5">
                  <div className="w-7.5 h-7.5 rounded-lg bg-slate-900 border border-slate-850 flex items-center justify-center text-primary-400 text-xs font-black shrink-0">
                    {ticket.customerName ? ticket.customerName[0] : 'U'}
                  </div>
                  <span className="text-xs font-bold text-slate-205 group-hover:text-primary-400 transition-colors">
                    {ticket.customerName || 'Anonymous'}
                  </span>
                </div>
              </td>
              <td className="py-4 px-6 text-xs font-semibold text-slate-350">
                {ticket.category || 'Unclassified'}
              </td>
              <td className="py-4 px-6">
                <span className={`badge ${getPriorityClass(ticket.priority)}`}>
                  {ticket.priority || 'LOW'}
                </span>
              </td>
              <td className="py-4 px-6">
                <span className={`badge ${getSentimentClass(ticket.sentiment)}`}>
                  {ticket.sentiment === 'Frustrated' ? '😡 Frustrated' : ticket.sentiment === 'Satisfied' ? '😊 Satisfied' : '😐 Neutral'}
                </span>
              </td>
              <td className="py-4 px-6">
                <span className={`badge border ${getFraudRiskClass(ticket.fraudRisk)}`} title={ticket.fraudReason || 'Risk evaluation'}>
                  {ticket.fraudRisk === 'High' ? '🔴 High Risk' : ticket.fraudRisk === 'Medium' ? '🟡 Medium Risk' : '🟢 Low Risk'}
                </span>
              </td>
              <td className="py-4 px-6">
                <span className={`badge ${getStatusClass(ticket.status)}`}>
                  {ticket.status || 'OPEN'}
                </span>
              </td>
              <td className="py-4 px-6 text-xs text-slate-500 font-semibold">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{formatDate(ticket.createdAt)}</span>
                </div>
              </td>
              <td className="py-4 px-6 text-right" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => onTicketClick(ticket)}
                  className="p-2 bg-slate-900/50 hover:bg-primary-500/10 text-slate-450 hover:text-primary-400 border border-slate-800 hover:border-primary-500/20 rounded-xl transition-all duration-300"
                  title="Inspect Ledger Item"
                >
                  <Eye className="w-4 h-4" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
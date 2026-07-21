import React, { useState } from 'react';
import { User, MessageSquare, Send, Sparkles, AlertCircle, Cpu, Loader2 } from 'lucide-react';
import { ticketAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function TicketForm({ onSuccess }) {
  const [form, setForm] = useState({ customerName: '', issue: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const getLivePreview = () => {
    const text = form.issue.toLowerCase();
    if (!text.trim()) return null;

    let category = 'General Support';
    let priority = 'Low';
    
    if (text.includes('payment') || text.includes('refund') || text.includes('charge') || text.includes('bill')) {
      category = 'Payment Issue';
      priority = 'High';
    } else if (text.includes('delivery') || text.includes('shipping') || text.includes('tracking') || text.includes('order')) {
      category = 'Delivery Issue';
      priority = 'Medium';
    } else if (text.includes('login') || text.includes('account') || text.includes('password') || text.includes('signin') || text.includes('access')) {
      category = 'Account Issue';
      priority = 'Medium';
    } else if (text.includes('bug') || text.includes('error') || text.includes('crash') || text.includes('broken')) {
      category = 'Technical Issue';
      priority = 'High';
    }

    return { category, priority };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.customerName.trim() || !form.issue.trim()) {
      toast.error('All fields are required.');
      return;
    }

    setIsSubmitting(true);
    try {
      const { data } = await ticketAPI.create({
        customerName: form.customerName,
        issue: form.issue,
      });
      toast.success('Ticket registered on live ledger.');
      setForm({ customerName: '', issue: '' });
      if (onSuccess) onSuccess(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const preview = getLivePreview();

  return (
    <div className="card space-y-6">
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Customer Name */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
            Customer Identifier (Name)
          </label>
          <div className="relative">
            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 w-4.5 h-4.5" />
            <input
              type="text"
              name="customerName"
              value={form.customerName}
              onChange={handleChange}
              required
              placeholder="e.g. David Miller"
              className="input-field pl-11"
            />
          </div>
        </div>

        {/* Issue Text */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
            Detailed Issue Log
          </label>
          <div className="relative">
            <MessageSquare className="absolute left-4 top-4 text-slate-600 w-4.5 h-4.5" />
            <textarea
              name="issue"
              value={form.issue}
              onChange={handleChange}
              required
              rows={5}
              placeholder="Input customer issue transcript..."
              className="input-field pl-11 pt-3.5 resize-none"
            />
          </div>
        </div>

        {/* Live Router Preview */}
        {preview && (
          <div className="p-4 bg-slate-950/50 border border-slate-900 rounded-2xl flex flex-wrap gap-4 items-center justify-between animate-fade-in">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-primary-400" />
              <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">Live Pre-routing:</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-bold text-slate-350 bg-slate-900 px-2.5 py-1 rounded-xl border border-slate-800">
                {preview.category}
              </span>
              <span className={`badge ${
                preview.priority === 'High' ? 'badge-high' :
                preview.priority === 'Medium' ? 'badge-medium' : 'badge-low'
              }`}>
                {preview.priority} Priority
              </span>
            </div>
          </div>
        )}

        {/* Submit button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary w-full flex items-center justify-center gap-2 py-3.5 text-xs font-extrabold uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Analyzing & Writing Response...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>Log Ticket & Call Gemini</span>
            </>
          )}
        </button>
      </form>

      {/* Info footer */}
      <div className="flex items-start gap-3 p-4 bg-primary-500/5 border border-primary-500/10 rounded-2xl">
        <Sparkles className="w-5 h-5 text-primary-400 shrink-0 mt-0.5" />
        <p className="text-[11px] text-slate-450 leading-relaxed">
          <strong className="text-slate-300">Operational AI Engine:</strong> Submitting this ledger item immediately routes the description to Gemini 2.0 Flash to auto-classify category, determine SLA priority, and draft an empathetic response in real-time.
        </p>
      </div>
    </div>
  );
}
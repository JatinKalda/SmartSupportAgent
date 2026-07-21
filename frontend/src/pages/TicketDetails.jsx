import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Trash2, 
  Clock, 
  User, 
  FolderOpen, 
  MessageSquare, 
  Sparkles, 
  Edit2, 
  Check, 
  X,
  AlertTriangle,
  Loader2,
  Heart,
  ShieldAlert
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import { ticketAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function TicketDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Updating actions
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [editMode, setEditMode] = useState(null); // 'meta' | 'issue' | 'response'
  const [editForm, setEditForm] = useState({ customerName: '', category: '', priority: '', issue: '', response: '', sentiment: '' });

  useEffect(() => {
    fetchTicket();
  }, [id]);

  const [actionItemsList, setActionItemsList] = useState([]);

  const parseActionItems = (markdownStr) => {
    if (!markdownStr || !markdownStr.trim()) return [];
    return markdownStr.split('\n').filter(line => line.trim()).map((line, index) => {
      const match = line.match(/^-\s*\[([ xX])\]\s*(.+)$/);
      if (match) {
        return {
          id: index,
          checked: match[1].toLowerCase() === 'x',
          text: match[2].trim()
        };
      }
      return {
        id: index,
        checked: false,
        text: line.replace(/^-\s*/, '').trim()
      };
    });
  };

  const fetchTicket = async () => {
    try {
      setLoading(true);
      const { data } = await ticketAPI.getById(id);
      setTicket(data);
      setActionItemsList(parseActionItems(data.actionItems));
      setEditForm({
        customerName: data.customerName || '',
        category: data.category || '',
        priority: data.priority || 'MEDIUM',
        issue: data.issue || '',
        response: data.response || '',
        sentiment: data.sentiment || 'Neutral',
      });
    } catch (err) {
      console.error(err);
      toast.error('Failed to locate ledger entry.');
      navigate('/tickets');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (fieldToSave) => {
    setIsUpdating(true);
    try {
      const payload = {};
      if (fieldToSave === 'meta') {
        payload.customerName = editForm.customerName;
        payload.category = editForm.category;
        payload.priority = editForm.priority;
      } else if (fieldToSave === 'issue') {
        payload.issue = editForm.issue;
      } else if (fieldToSave === 'response') {
        payload.response = editForm.response;
      } else if (fieldToSave === 'sentiment') {
        payload.sentiment = editForm.sentiment;
      }

      const { data } = await ticketAPI.update(id, payload);
      setTicket(data);
      setActionItemsList(parseActionItems(data.actionItems));
      setEditMode(null);
      toast.success('System record committed to database.');
    } catch (err) {
      console.error(err);
      toast.error('Failed to commit record updates.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleToggleActionItem = async (itemId) => {
    const updatedItems = actionItemsList.map(item => {
      if (item.id === itemId) {
        return { ...item, checked: !item.checked };
      }
      return item;
    });
    setActionItemsList(updatedItems);
    
    const serialized = updatedItems.map(item => `- [${item.checked ? 'x' : ' '}] ${item.text}`).join('\n');
    try {
      const { data } = await ticketAPI.update(id, { actionItems: serialized });
      setTicket(data);
    } catch (err) {
      console.error('Failed to update action items:', err);
      toast.error('Failed to save checklist progress.');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to permanently purge this ticket from the ledger? This action is irreversible.')) {
      return;
    }

    setIsDeleting(true);
    try {
      await ticketAPI.remove(id);
      toast.success('Ticket permanently purged from ledger.');
      navigate('/tickets');
    } catch (err) {
      console.error(err);
      toast.error('Purge request failed.');
    } finally {
      setIsDeleting(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center gap-4">
        <LoadingSpinner size="lg" />
        <p className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest animate-pulse">Syncing ticket details...</p>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="card max-w-md mx-auto text-center py-12 space-y-4">
        <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto" />
        <div>
          <h2 className="text-xl font-bold text-slate-200">Ticket Registry Empty</h2>
          <p className="text-xs text-slate-500 mt-1">The requested unique ID cannot be located.</p>
        </div>
        <button onClick={() => navigate('/tickets')} className="btn-primary">Back to Ledger</button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Header controls */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/tickets')}
          className="flex items-center gap-2 text-slate-400 hover:text-slate-200 transition-colors py-2 text-xs font-bold uppercase tracking-wider"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Ledger</span>
        </button>

        <button
          onClick={handleDelete}
          disabled={isDeleting}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900/50 hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 px-4 py-2.5 text-xs font-bold border border-slate-800 hover:border-rose-500/20 transition-all duration-200 disabled:opacity-50"
        >
          {isDeleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
          <span>Purge Record</span>
        </button>
      </div>

      {/* Main ticket panel */}
      <div className="card space-y-8 relative">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-primary-500/20 to-transparent" />

        {/* Card Header metadata */}
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-slate-800/60 pb-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-black text-slate-100">Ticket Registry #{ticket.id}</h1>
              <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full border ${
                ticket.status?.toUpperCase() === 'RESOLVED' ? 'text-emerald-400 bg-emerald-500/5 border-emerald-500/20' :
                ticket.status?.toUpperCase() === 'IN_PROGRESS' ? 'text-amber-400 bg-amber-500/5 border-amber-500/20' :
                'text-blue-400 bg-blue-500/5 border-blue-500/20'
              }`}>
                {ticket.status || 'OPEN'}
              </span>
            </div>
            <div className="flex items-center space-x-2 text-xs text-slate-500 font-semibold">
              <Clock className="w-4 h-4" />
              <span>{formatDate(ticket.createdAt)}</span>
            </div>
          </div>

          <div className="flex items-center">
            <span className={`text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-xl border ${
              ticket.priority?.toUpperCase() === 'HIGH' ? 'text-rose-400 bg-rose-500/5 border-rose-500/20 animate-pulse' :
              ticket.priority?.toUpperCase() === 'MEDIUM' ? 'text-amber-400 bg-amber-500/5 border-amber-500/20' :
              'text-slate-400 bg-slate-800/50 border-slate-700'
            }`}>
              {ticket.priority || 'MEDIUM'} Priority
            </span>
          </div>
        </div>

        {/* Fraud Risk Banner */}
        <div className={`p-4 rounded-2xl border flex items-start gap-3.5 ${
          ticket.fraudRisk?.toUpperCase() === 'HIGH'
            ? 'bg-rose-950/40 border-rose-500/40 text-rose-300'
            : ticket.fraudRisk?.toUpperCase() === 'MEDIUM'
            ? 'bg-amber-950/40 border-amber-500/40 text-amber-300'
            : 'bg-emerald-950/30 border-emerald-500/30 text-emerald-300'
        }`}>
          <div className="p-2 rounded-xl bg-slate-900/80 shrink-0">
            <ShieldAlert className={`w-5 h-5 ${
              ticket.fraudRisk?.toUpperCase() === 'HIGH' ? 'text-rose-400' :
              ticket.fraudRisk?.toUpperCase() === 'MEDIUM' ? 'text-amber-400' :
              'text-emerald-400'
            }`} />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">AI Fraud Risk Assessment</span>
              <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded border ${
                ticket.fraudRisk?.toUpperCase() === 'HIGH' ? 'bg-rose-500/20 text-rose-300 border-rose-500/40' :
                ticket.fraudRisk?.toUpperCase() === 'MEDIUM' ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' :
                'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
              }`}>
                {ticket.fraudRisk || 'Low'} Risk
              </span>
            </div>
            <p className="text-xs text-slate-300 font-medium">
              {ticket.fraudReason || 'No suspicious activity or policy exploitation signals detected.'}
            </p>
          </div>
        </div>

        {/* Customer & Category Metadata Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Customer Metadata card */}
          <div className="bg-slate-950/40 border border-slate-800/80 rounded-2.5xl p-5 space-y-4 relative group">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <User className="w-4 h-4 text-slate-500" />
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Customer Profile</span>
              </div>
              {editMode !== 'meta' && (
                <button onClick={() => setEditMode('meta')} className="text-slate-500 hover:text-primary-400 transition-colors">
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {editMode === 'meta' ? (
              <div className="space-y-3.5">
                <div>
                  <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1">Customer Identifier</label>
                  <input
                    type="text"
                    value={editForm.customerName}
                    onChange={(e) => setEditForm(prev => ({ ...prev, customerName: e.target.value }))}
                    className="input-field py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1">Category Code</label>
                  <input
                    type="text"
                    value={editForm.category}
                    onChange={(e) => setEditForm(prev => ({ ...prev, category: e.target.value }))}
                    className="input-field py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1">Priority Metric</label>
                  <select
                    value={editForm.priority}
                    onChange={(e) => setEditForm(prev => ({ ...prev, priority: e.target.value }))}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-bold uppercase text-slate-350 focus:outline-none"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <button onClick={() => handleUpdate('meta')} disabled={isUpdating} className="p-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 rounded-lg text-xs font-bold flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5" /> Save
                  </button>
                  <button onClick={() => setEditMode(null)} className="p-2 bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 rounded-lg text-xs font-bold flex items-center gap-1.5">
                    <X className="w-3.5 h-3.5" /> Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-1">
                <p className="text-sm font-bold text-slate-200">{ticket.customerName || 'Anonymous'}</p>
                <p className="text-[9px] text-slate-500 font-semibold tracking-wider uppercase">System Authenticated</p>
              </div>
            )}
          </div>

          {/* AI Category routing card */}
          <div className="bg-slate-950/40 border border-slate-800/80 rounded-2.5xl p-5 space-y-4">
            <div className="flex items-center gap-2.5">
              <FolderOpen className="w-4 h-4 text-slate-500" />
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Routing Category</span>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-bold text-primary-400 tracking-wide">{ticket.category || 'General Support'}</p>
              <p className="text-[9px] text-slate-500 font-semibold tracking-wider uppercase">Gemini Router Assigned</p>
            </div>
          </div>

          {/* AI Sentiment Analysis card */}
          <div className="bg-slate-950/40 border border-slate-800/80 rounded-2.5xl p-5 space-y-4 relative group">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Heart className="w-4 h-4 text-slate-500" />
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Customer Sentiment</span>
              </div>
              {editMode !== 'sentiment' && (
                <button onClick={() => setEditMode('sentiment')} className="text-slate-500 hover:text-primary-400 transition-colors">
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {editMode === 'sentiment' ? (
              <div className="space-y-3.5">
                <div>
                  <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1">Sentiment Value</label>
                  <select
                    value={editForm.sentiment}
                    onChange={(e) => setEditForm(prev => ({ ...prev, sentiment: e.target.value }))}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-bold uppercase text-slate-350 focus:outline-none"
                  >
                    <option value="Frustrated">Frustrated</option>
                    <option value="Neutral">Neutral</option>
                    <option value="Satisfied">Satisfied</option>
                  </select>
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <button onClick={() => handleUpdate('sentiment')} disabled={isUpdating} className="p-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 rounded-lg text-xs font-bold flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5" /> Save
                  </button>
                  <button onClick={() => setEditMode(null)} className="p-2 bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 rounded-lg text-xs font-bold flex items-center gap-1.5">
                    <X className="w-3.5 h-3.5" /> Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-1">
                <div>
                  <span className={`badge ${
                    ticket.sentiment === 'Frustrated' ? 'badge-frustrated' :
                    ticket.sentiment === 'Satisfied' ? 'badge-satisfied' :
                    'badge-neutral'
                  }`}>
                    {ticket.sentiment === 'Frustrated' ? '😡 Frustrated' : ticket.sentiment === 'Satisfied' ? '😊 Satisfied' : '😐 Neutral'}
                  </span>
                </div>
                <p className="text-[9px] text-slate-500 font-semibold tracking-wider uppercase">AI Sentiment Analyzed</p>
              </div>
            )}
          </div>
        </div>

        {/* AI Summary Card */}
        {ticket.summary && (
          <div className="space-y-3 p-5 bg-gradient-to-r from-primary-500/5 to-transparent border border-primary-500/10 rounded-2.5xl animate-fade-in">
            <h4 className="text-[10px] font-bold text-primary-400 uppercase tracking-widest flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> AI Diagnostic Summary
            </h4>
            <p className="text-xs sm:text-sm text-slate-300 font-medium">
              "{ticket.summary}"
            </p>
          </div>
        )}

        {/* Issue description details */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <MessageSquare className="w-4.5 h-4.5 text-slate-500" />
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Issue Description Log</span>
            </div>
            {editMode !== 'issue' && (
              <button onClick={() => setEditMode('issue')} className="text-slate-500 hover:text-primary-400 transition flex items-center gap-1 text-xs font-bold uppercase tracking-wider bg-slate-950/60 border border-slate-800/80 px-3 py-1.5 rounded-xl">
                <Edit2 className="w-3 h-3" /> Edit Issue
              </button>
            )}
          </div>

          {editMode === 'issue' ? (
            <div className="space-y-3">
              <textarea
                value={editForm.issue}
                onChange={(e) => setEditForm(prev => ({ ...prev, issue: e.target.value }))}
                rows={4}
                className="input-field text-sm"
              />
              <div className="flex items-center gap-2">
                <button onClick={() => handleUpdate('issue')} disabled={isUpdating} className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 rounded-lg text-xs font-bold flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5" /> Save Changes
                </button>
                <button onClick={() => setEditMode(null)} className="p-2.5 bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 rounded-lg text-xs font-bold flex items-center gap-1.5">
                  <X className="w-3.5 h-3.5" /> Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-slate-950/30 border border-slate-900 rounded-2.5xl p-5">
              <p className="text-xs sm:text-sm text-slate-300 whitespace-pre-wrap leading-relaxed">{ticket.issue}</p>
            </div>
          )}
        </div>

        {/* AI Action Items Checklist */}
        {actionItemsList.length > 0 && (
          <div className="space-y-4 border-t border-slate-800/60 pt-6 animate-fade-in">
            <div className="flex items-center gap-2.5">
              <Check className="w-4.5 h-4.5 text-primary-400" />
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">AI Suggested Resolution Tasks</span>
            </div>
            
            <div className="bg-slate-950/30 border border-slate-900 rounded-2.5xl p-5 space-y-3.5">
              {actionItemsList.map((item) => (
                <label 
                  key={item.id} 
                  className={`flex items-start gap-3.5 cursor-pointer select-none text-xs sm:text-sm font-semibold transition-all duration-200 ${
                    item.checked ? 'text-slate-500 line-through' : 'text-slate-300 hover:text-slate-200'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={() => handleToggleActionItem(item.id)}
                    className="h-4.5 w-4.5 rounded-md border-slate-800 bg-slate-950 text-primary-500 focus:ring-primary-500/20 focus:outline-none shrink-0 mt-0.5"
                  />
                  <span>{item.text}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Gemini AI Agent Response */}
        <div className="space-y-4 border-t border-slate-800/60 pt-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2.5">
              <div className="w-6 h-6 bg-primary-500/10 rounded-lg flex items-center justify-center border border-primary-500/20 text-primary-400">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <span>Gemini AI Agent Draft Response</span>
            </h3>
            {editMode !== 'response' && (
              <button onClick={() => setEditMode('response')} className="text-slate-500 hover:text-primary-400 transition flex items-center gap-1 text-xs font-bold uppercase tracking-wider bg-slate-950/60 border border-slate-800/80 px-3 py-1.5 rounded-xl">
                <Edit2 className="w-3 h-3" /> Edit Draft
              </button>
            )}
          </div>

          {editMode === 'response' ? (
            <div className="space-y-3">
              <textarea
                value={editForm.response}
                onChange={(e) => setEditForm(prev => ({ ...prev, response: e.target.value }))}
                rows={6}
                className="input-field text-sm"
              />
              <div className="flex items-center gap-2">
                <button onClick={() => handleUpdate('response')} disabled={isUpdating} className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 rounded-lg text-xs font-bold flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5" /> Save response
                </button>
                <button onClick={() => setEditMode(null)} className="p-2.5 bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 rounded-lg text-xs font-bold flex items-center gap-1.5">
                  <X className="w-3.5 h-3.5" /> Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="relative overflow-hidden bg-primary-500/5 border border-primary-500/10 rounded-2.5xl p-5 shadow-lg">
              <div className="absolute -top-12 -right-12 w-24 h-24 bg-primary-500/5 rounded-full blur-2xl pointer-events-none" />
              <p className="text-xs sm:text-sm text-slate-200 whitespace-pre-wrap leading-relaxed">{ticket.response || 'No AI draft response generated.'}</p>
            </div>
          )}
        </div>

        {/* Workflow Dispatch Pipeline status buttons */}
        <div className="border-t border-slate-800/60 pt-6 space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Dispatch Status Pipeline</h3>
          <div className="flex flex-wrap gap-3">
            {['OPEN', 'IN_PROGRESS', 'RESOLVED'].map((st) => (
              <button
                key={st}
                onClick={() => handleStatusChange(st)}
                disabled={isUpdating || ticket.status === st}
                className={`px-4.5 py-3 rounded-2xl text-xs font-bold tracking-wide uppercase transition-all duration-300 flex items-center gap-2 border select-none ${
                  ticket.status === st
                    ? 'bg-gradient-to-r from-primary-500/15 to-primary-600/5 text-primary-400 border-primary-500/35 shadow-sm'
                    : 'bg-slate-950/40 border-slate-800/80 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {isUpdating && ticket.status !== st ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : null}
                <span>{st.replace('_', ' ')}</span>
              </button>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}

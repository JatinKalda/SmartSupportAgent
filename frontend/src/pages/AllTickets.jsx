import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Filter, Search, Sparkles } from 'lucide-react';
import TicketTable from '../components/TicketTable';
import LoadingSpinner from '../components/LoadingSpinner';
import { ticketAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function AllTickets() {
  const [tickets, setTickets] = useState([]);
  const [filteredTickets, setFilteredTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const navigate = useNavigate();

  useEffect(() => {
    fetchTickets();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [tickets, searchQuery, statusFilter]);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const { data } = await ticketAPI.getAll();
      setTickets(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to sync ticket ledger.');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let result = tickets;

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter((t) =>
        (t.customerName || '').toLowerCase().includes(q) ||
        (t.issue || '').toLowerCase().includes(q) ||
        (t.category || '').toLowerCase().includes(q)
      );
    }

    // Status filter
    if (statusFilter !== 'ALL') {
      result = result.filter((t) => (t.status || '').toUpperCase() === statusFilter.toUpperCase());
    }

    setFilteredTickets(result);
  };

  const handleTicketClick = (ticket) => {
    navigate(`/ticket/${ticket.id}`);
  };

  if (loading) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center gap-4">
        <LoadingSpinner size="lg" />
        <p className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest animate-pulse">Syncing Ledger...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-primary-400"></span>
            <span className="text-[10px] font-bold text-primary-400 uppercase tracking-widest">Master Ledger</span>
          </div>
          <h1 className="text-2.5xl font-black text-slate-100 tracking-tight">System Tickets Ledger</h1>
          <p className="text-slate-400 text-xs mt-1">
            Browse, filter, and inspect live customer support tickets loaded from the relational Node database.
          </p>
        </div>
        <button
          onClick={() => navigate('/create-ticket')}
          className="btn-primary flex items-center gap-2 px-5 py-3.5 text-xs font-black uppercase tracking-wider self-start sm:self-auto"
        >
          <Plus className="w-4.5 h-4.5 stroke-[3]" />
          <span>Draft Ticket</span>
        </button>
      </div>

      {/* Filters card */}
      <div className="card p-5 grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
        {/* Search */}
        <div className="md:col-span-3 relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4 group-focus-within:text-primary-400 transition-colors" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by customer, description, or AI tag..."
            className="w-full pl-11 pr-4 py-3 bg-slate-950/40 border border-slate-800/80 rounded-2xl text-slate-200 placeholder-slate-550 focus:outline-none focus:border-primary-500/60 focus:ring-2 focus:ring-primary-500/5 transition-all duration-300 text-sm"
          />
        </div>

        {/* Status select */}
        <div className="md:col-span-1 flex items-center gap-2 bg-slate-950/40 border border-slate-800/80 px-4 py-1.5 rounded-2xl">
          <Filter className="w-4 h-4 text-slate-500 shrink-0" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-transparent border-0 text-slate-350 focus:ring-0 text-xs font-bold uppercase tracking-wider py-2 w-full cursor-pointer focus:outline-none"
          >
            <option value="ALL" className="bg-slate-950 text-slate-300 font-bold uppercase">All Status</option>
            <option value="OPEN" className="bg-slate-950 text-blue-400 font-bold uppercase">Open</option>
            <option value="IN_PROGRESS" className="bg-slate-950 text-amber-400 font-bold uppercase">In Progress</option>
            <option value="RESOLVED" className="bg-slate-950 text-emerald-400 font-bold uppercase">Resolved</option>
          </select>
        </div>
      </div>

      {/* Result count */}
      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">
        Ledger query returned {filteredTickets.length} match{filteredTickets.length === 1 ? '' : 'es'} from {tickets.length} records
      </p>

      {/* Main ledger table */}
      <TicketTable tickets={filteredTickets} onTicketClick={handleTicketClick} />
    </div>
  );
}
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowLeft } from 'lucide-react';
import TicketForm from '../components/TicketForm';

export default function CreateTicket() {
  const navigate = useNavigate();

  const handleCreated = (ticket) => {
    if (ticket && ticket.id) {
      navigate(`/ticket/${ticket.id}`);
    } else {
      navigate('/tickets');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header controls */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-300 transition-colors py-2 text-xs font-bold uppercase tracking-wider"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Control Center</span>
        </button>
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary-500/10 rounded-2xl text-primary-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-100 tracking-tight">Draft Ticket Record</h1>
            <p className="text-slate-400 text-xs mt-1">
              Publish a customer query to the database ledger. The Gemini AI engine will parse the description to score and draft a response.
            </p>
          </div>
        </div>
      </div>

      {/* Main ticket submission form */}
      <TicketForm onSuccess={handleCreated} />
    </div>
  );
}
import { Clock, User, MessageSquare, AlertTriangle } from 'lucide-react';
import StatusBadge from './StatusBadge';

const TicketCard = ({ ticket, onClick }) => {
  const getPriorityColor = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'high':
        return 'red';
      case 'medium':
        return 'yellow';
      default:
        return 'green';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div
      className="card p-6 cursor-pointer hover:scale-105 transition-all duration-200"
      onClick={onClick}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-primary-600 rounded-full flex items-center justify-center">
            <User className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-slate-200">{ticket.customerName}</h3>
              <span title={`Sentiment: ${ticket.sentiment || 'Neutral'}`} className="text-xs">
                {ticket.sentiment === 'Frustrated' ? '😡' : ticket.sentiment === 'Satisfied' ? '😊' : '😐'}
              </span>
            </div>
            <p className="text-sm text-slate-500">Ticket #{ticket.id}</p>
          </div>
        </div>
        <StatusBadge status={ticket.status || 'OPEN'} />
      </div>

      <div className="mb-4">
        <p className="text-gray-700 line-clamp-2">{ticket.issue}</p>
      </div>

      <div className="flex items-center justify-between text-sm text-gray-500">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1">
            <Clock className="w-4 h-4" />
            <span>{formatDate(ticket.createdAt || new Date())}</span>
          </div>
          <div className="flex items-center space-x-1">
            <MessageSquare className="w-4 h-4" />
            <span>{ticket.category || 'General'}</span>
          </div>
        </div>
        {ticket.priority === 'High' && (
          <AlertTriangle className={`w-5 h-5 text-${getPriorityColor(ticket.priority)}-500`} />
        )}
      </div>

      {ticket.response && (
        <div className="mt-4 p-3 bg-primary-50 rounded-lg border border-primary-100">
          <p className="text-sm text-primary-700">
            <span className="font-medium">AI Response:</span> {ticket.response}
          </p>
        </div>
      )}
    </div>
  );
};

export default TicketCard;
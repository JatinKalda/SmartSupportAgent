import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  User,
  MessageSquare,
  Clock,
  AlertTriangle,
  Edit,
  Trash2,
  CheckCircle
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import DeleteConfirmationModal from '../components/DeleteConfirmationModal';
import { ticketAPI } from '../services/api';
import toast from 'react-hot-toast';

const TicketDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState({ isOpen: false });
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    fetchTicket();
  }, [id]);

  const fetchTicket = async () => {
    try {
      const response = await ticketAPI.getTicketById(id);
      setTicket(response.data);
    } catch (error) {
      console.error('Error fetching ticket:', error);
      toast.error('Failed to load ticket details');
      navigate('/tickets');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    setIsUpdating(true);
    try {
      await ticketAPI.updateTicket(id, { status: newStatus });
      setTicket(prev => ({ ...prev, status: newStatus }));
      toast.success('Ticket status updated successfully!');
    } catch (error) {
      console.error('Error updating ticket:', error);
      toast.error('Failed to update ticket status');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await ticketAPI.deleteTicket(id);
      toast.success('Ticket deleted successfully!');
      navigate('/tickets');
    } catch (error) {
      console.error('Error deleting ticket:', error);
      toast.error('Failed to delete ticket');
    } finally {
      setIsDeleting(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getPriorityColor = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'high':
        return 'text-red-600 bg-red-100';
      case 'medium':
        return 'text-yellow-600 bg-yellow-100';
      default:
        return 'text-green-600 bg-green-100';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Ticket Not Found</h2>
        <p className="text-gray-600 mb-6">The ticket you're looking for doesn't exist.</p>
        <button
          onClick={() => navigate('/tickets')}
          className="btn-primary"
        >
          Back to Tickets
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/tickets')}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Tickets</span>
        </button>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setDeleteModal({ isOpen: true })}
            className="text-red-600 hover:text-red-700 p-2 rounded-lg hover:bg-red-50 transition-colors"
            title="Delete Ticket"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Ticket Details Card */}
      <div className="card p-8">
        {/* Ticket Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <h1 className="text-2xl font-bold text-gray-900">Ticket #{ticket.id}</h1>
              <StatusBadge status={ticket.status} />
            </div>
            <div className="flex items-center space-x-4 text-sm text-gray-500">
              <div className="flex items-center space-x-1">
                <Clock className="w-4 h-4" />
                <span>{formatDate(ticket.createdAt || new Date())}</span>
              </div>
              <div className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(ticket.priority)}`}>
                {ticket.priority || 'Medium'} Priority
              </div>
            </div>
          </div>
        </div>

        {/* Customer Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="flex items-center space-x-3 mb-3">
              <User className="w-5 h-5 text-gray-600" />
              <span className="font-semibold text-gray-900">Customer Information</span>
            </div>
            <p className="text-gray-700">{ticket.customerName}</p>
          </div>

          <div className="bg-gray-50 rounded-xl p-4">
            <div className="flex items-center space-x-3 mb-3">
              <MessageSquare className="w-5 h-5 text-gray-600" />
              <span className="font-semibold text-gray-900">Category</span>
            </div>
            <p className="text-gray-700">{ticket.category || 'General Support'}</p>
          </div>
        </div>

        {/* Issue Description */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Issue Description</h3>
          <div className="bg-gray-50 rounded-xl p-4">
            <p className="text-gray-700 whitespace-pre-wrap">{ticket.issue}</p>
          </div>
        </div>

        {/* AI Response */}
        {ticket.response && (
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center space-x-2">
              <div className="w-6 h-6 bg-primary-600 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">AI</span>
              </div>
              <span>AI-Generated Response</span>
            </h3>
            <div className="bg-primary-50 border border-primary-200 rounded-xl p-4">
              <p className="text-primary-800 whitespace-pre-wrap">{ticket.response}</p>
            </div>
          </div>
        )}

        {/* Status Update */}
        <div className="border-t border-gray-100 pt-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Update Status</h3>
          <div className="flex flex-wrap gap-3">
            {['OPEN', 'IN_PROGRESS', 'RESOLVED'].map((status) => (
              <button
                key={status}
                onClick={() => handleStatusChange(status)}
                disabled={isUpdating || ticket.status === status}
                className={`px-4 py-2 rounded-xl font-medium transition-all duration-200 ${
                  ticket.status === status
                    ? 'bg-primary-100 text-primary-700 border-2 border-primary-300'
                    : 'bg-white border-2 border-gray-200 text-gray-700 hover:border-primary-300 hover:text-primary-700'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {isUpdating ? (
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                    <span>Updating...</span>
                  </div>
                ) : (
                  status.replace('_', ' ')
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      <DeleteConfirmationModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false })}
        onConfirm={handleDelete}
        ticketId={ticket.id}
        isDeleting={isDeleting}
      />
    </div>
  );
};

export default TicketDetails;
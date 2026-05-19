import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Ticket,
  AlertTriangle,
  CheckCircle,
  Clock,
  Plus,
  TrendingUp,
  Users,
  MessageSquare
} from 'lucide-react';
import StatsCard from '../components/StatsCard';
import TicketCard from '../components/TicketCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { ticketAPI } from '../services/api';
import toast from 'react-hot-toast';

/**
 * Dashboard Page Component
 * Main dashboard showing overview, statistics, and recent tickets
 */
const Dashboard = () => {
  const [tickets, setTickets] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    highPriority: 0,
    resolved: 0,
    pending: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await ticketAPI.getAllTickets();
      
      // Ensure we have an array
      const ticketData = Array.isArray(response.data) ? response.data : [];
      setTickets(ticketData);

      // Calculate statistics
      const total = ticketData.length;
      const highPriority = ticketData.filter(ticket =>
        ticket.priority?.toUpperCase() === 'HIGH'
      ).length;
      const resolved = ticketData.filter(ticket =>
        ticket.status?.toUpperCase() === 'RESOLVED'
      ).length;
      const pending = ticketData.filter(ticket =>
        ticket.status?.toUpperCase() === 'OPEN' ||
        ticket.status?.toUpperCase() === 'IN_PROGRESS'
      ).length;

      setStats({ total, highPriority, resolved, pending });
    } catch (error) {
      console.error('Error fetching tickets:', error);
      setError('Failed to load dashboard data. Please try again.');
      setTickets([]);
      toast.error('Failed to load tickets');
    } finally {
      setLoading(false);
    }
  };

  const handleTicketClick = (ticket) => {
    if (ticket?.id) {
      navigate(`/ticket/${ticket.id}`);
    }
  };

  const handleRefresh = () => {
    fetchTickets();
  };

  const recentTickets = tickets.slice(0, 6);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary-600 via-primary-700 to-primary-800 rounded-2xl p-8 text-white relative overflow-hidden">
        <div className="relative z-10">
          <h1 className="text-4xl font-bold mb-4">
            Welcome to <span className="bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">SmartSupport</span>
          </h1>
          <p className="text-xl text-primary-100 mb-6 max-w-2xl">
            AI-powered customer support system that automatically categorizes, prioritizes, and responds to tickets.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={() => navigate('/create-ticket')}
              className="bg-white text-primary-700 font-semibold py-3 px-6 rounded-xl hover:bg-gray-50 transition-all duration-200 shadow-lg hover:shadow-xl flex items-center justify-center space-x-2"
            >
              <Plus className="w-5 h-5" />
              <span>Create New Ticket</span>
            </button>
            <button
              onClick={handleRefresh}
              className="bg-white/20 text-white font-semibold py-3 px-6 rounded-xl hover:bg-white/30 transition-all duration-200 border border-white/30"
            >
              Refresh Data
            </button>
          </div>
        </div>

        {/* Background Pattern */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full -translate-y-48 translate-x-48"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full translate-y-32 -translate-x-32"></div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center space-x-3">
          <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <div>
            <h3 className="font-semibold text-red-900">Error</h3>
            <p className="text-red-800 text-sm">{error}</p>
          </div>
          <button
            onClick={handleRefresh}
            className="ml-auto text-red-600 hover:text-red-900 font-medium text-sm whitespace-nowrap"
          >
            Retry
          </button>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Tickets"
          value={stats.total}
          icon={Ticket}
          trend="up"
          trendValue="+12% from last month"
          color="primary"
        />
        <StatsCard
          title="High Priority"
          value={stats.highPriority}
          icon={AlertTriangle}
          trend="down"
          trendValue="-5% from last week"
          color="red"
        />
        <StatsCard
          title="Resolved"
          value={stats.resolved}
          icon={CheckCircle}
          trend="up"
          trendValue="+8% from last week"
          color="green"
        />
        <StatsCard
          title="Pending"
          value={stats.pending}
          icon={Clock}
          trend="up"
          trendValue="+3% from yesterday"
          color="yellow"
        />
      </div>

      {/* Quick Actions & Recent Tickets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Actions */}
        <div className="lg:col-span-1">
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button
                onClick={() => navigate('/create-ticket')}
                className="w-full btn-primary flex items-center justify-center space-x-2"
              >
                <Plus className="w-5 h-5" />
                <span>New Ticket</span>
              </button>
              <button
                onClick={() => navigate('/tickets')}
                className="w-full btn-secondary flex items-center justify-center space-x-2"
              >
                <Ticket className="w-5 h-5" />
                <span>View All Tickets</span>
              </button>
              <button
                onClick={() => navigate('/analytics')}
                className="w-full btn-secondary flex items-center justify-center space-x-2"
              >
                <TrendingUp className="w-5 h-5" />
                <span>View Analytics</span>
              </button>
            </div>

            {/* AI Features */}
            <div className="mt-6 p-4 bg-primary-50 rounded-xl border border-primary-100">
              <div className="flex items-center space-x-2 mb-2">
                <MessageSquare className="w-5 h-5 text-primary-600" />
                <span className="font-semibold text-primary-700">AI Features</span>
              </div>
              <ul className="text-sm text-primary-600 space-y-1">
                <li>• Automatic categorization</li>
                <li>• Priority assessment</li>
                <li>• Smart responses</li>
                <li>• Sentiment analysis</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Recent Tickets */}
        <div className="lg:col-span-2">
          <div className="card p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Recent Tickets</h3>
              <button
                onClick={() => navigate('/tickets')}
                className="text-primary-600 hover:text-primary-700 font-medium text-sm"
              >
                View All
              </button>
            </div>

            {recentTickets.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recentTickets.map((ticket) => (
                  <TicketCard
                    key={ticket.id || Math.random()}
                    ticket={ticket}
                    onClick={() => handleTicketClick(ticket)}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Ticket className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h4 className="text-lg font-medium text-gray-900 mb-2">No tickets yet</h4>
                <p className="text-gray-500 mb-4">Create your first support ticket to get started.</p>
                <button
                  onClick={() => navigate('/create-ticket')}
                  className="btn-primary"
                >
                  Create Ticket
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
import { useState, useEffect } from 'react';
import {
  BarChart3,
  TrendingUp,
  Users,
  Clock,
  AlertTriangle,
  CheckCircle,
  MessageSquare
} from 'lucide-react';
import StatsCard from '../components/StatsCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { ticketAPI } from '../services/api';
import toast from 'react-hot-toast';

const Analytics = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState({
    totalTickets: 0,
    resolvedTickets: 0,
    pendingTickets: 0,
    highPriorityTickets: 0,
    avgResolutionTime: 0,
    categoryBreakdown: {},
    statusBreakdown: {},
    priorityBreakdown: {},
  });

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const response = await ticketAPI.getAllTickets();
      const ticketData = response.data;
      setTickets(ticketData);
      calculateAnalytics(ticketData);
    } catch (error) {
      console.error('Error fetching analytics:', error);
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  const calculateAnalytics = (ticketData) => {
    const totalTickets = ticketData.length;
    const resolvedTickets = ticketData.filter(ticket =>
      ticket.status?.toUpperCase() === 'RESOLVED'
    ).length;
    const pendingTickets = ticketData.filter(ticket =>
      ticket.status?.toUpperCase() === 'OPEN' ||
      ticket.status?.toUpperCase() === 'IN_PROGRESS'
    ).length;
    const highPriorityTickets = ticketData.filter(ticket =>
      ticket.priority?.toLowerCase() === 'high'
    ).length;

    // Category breakdown
    const categoryBreakdown = ticketData.reduce((acc, ticket) => {
      const category = ticket.category || 'General';
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    }, {});

    // Status breakdown
    const statusBreakdown = ticketData.reduce((acc, ticket) => {
      const status = ticket.status || 'OPEN';
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {});

    // Priority breakdown
    const priorityBreakdown = ticketData.reduce((acc, ticket) => {
      const priority = ticket.priority || 'Medium';
      acc[priority] = (acc[priority] || 0) + 1;
      return acc;
    }, {});

    setAnalytics({
      totalTickets,
      resolvedTickets,
      pendingTickets,
      highPriorityTickets,
      categoryBreakdown,
      statusBreakdown,
      priorityBreakdown,
    });
  };

  const getResolutionRate = () => {
    if (analytics.totalTickets === 0) return 0;
    return Math.round((analytics.resolvedTickets / analytics.totalTickets) * 100);
  };

  const getPendingRate = () => {
    if (analytics.totalTickets === 0) return 0;
    return Math.round((analytics.pendingTickets / analytics.totalTickets) * 100);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Analytics Dashboard</h1>
        <p className="text-gray-600">
          Comprehensive insights into your support ticket performance and trends.
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Tickets"
          value={analytics.totalTickets}
          icon={MessageSquare}
          trend="up"
          trendValue="+15% this month"
          color="primary"
        />
        <StatsCard
          title="Resolution Rate"
          value={`${getResolutionRate()}%`}
          icon={CheckCircle}
          trend="up"
          trendValue="+5% improvement"
          color="green"
        />
        <StatsCard
          title="Pending Tickets"
          value={analytics.pendingTickets}
          icon={Clock}
          trend="down"
          trendValue="-8% this week"
          color="yellow"
        />
        <StatsCard
          title="High Priority"
          value={analytics.highPriorityTickets}
          icon={AlertTriangle}
          trend="down"
          trendValue="-12% this month"
          color="red"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Status Breakdown */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Ticket Status Distribution</h3>
          <div className="space-y-4">
            {Object.entries(analytics.statusBreakdown).map(([status, count]) => {
              const percentage = analytics.totalTickets > 0 ? (count / analytics.totalTickets) * 100 : 0;
              return (
                <div key={status} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${
                      status === 'RESOLVED' ? 'bg-green-500' :
                      status === 'IN_PROGRESS' ? 'bg-yellow-500' : 'bg-blue-500'
                    }`}></div>
                    <span className="text-gray-700 font-medium">
                      {status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          status === 'RESOLVED' ? 'bg-green-500' :
                          status === 'IN_PROGRESS' ? 'bg-yellow-500' : 'bg-blue-500'
                        }`}
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                    <span className="text-sm text-gray-600 w-12 text-right">
                      {count} ({Math.round(percentage)}%)
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Priority Breakdown */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Priority Distribution</h3>
          <div className="space-y-4">
            {Object.entries(analytics.priorityBreakdown).map(([priority, count]) => {
              const percentage = analytics.totalTickets > 0 ? (count / analytics.totalTickets) * 100 : 0;
              return (
                <div key={priority} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${
                      priority.toLowerCase() === 'high' ? 'bg-red-500' :
                      priority.toLowerCase() === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                    }`}></div>
                    <span className="text-gray-700 font-medium">{priority}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          priority.toLowerCase() === 'high' ? 'bg-red-500' :
                          priority.toLowerCase() === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                        }`}
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                    <span className="text-sm text-gray-600 w-12 text-right">
                      {count} ({Math.round(percentage)}%)
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Category Breakdown</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(analytics.categoryBreakdown).map(([category, count]) => {
            const percentage = analytics.totalTickets > 0 ? (count / analytics.totalTickets) * 100 : 0;
            return (
              <div key={category} className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-gray-900">{category}</span>
                  <span className="text-sm text-gray-600">{count} tickets</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-primary-600 h-2 rounded-full"
                    style={{ width: `${percentage}%` }}
                  ></div>
                </div>
                <div className="text-right mt-1">
                  <span className="text-xs text-gray-500">{Math.round(percentage)}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Insights */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Key Insights</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
            <div className="flex items-center space-x-2 mb-2">
              <TrendingUp className="w-5 h-5 text-blue-600" />
              <span className="font-semibold text-blue-700">Performance</span>
            </div>
            <p className="text-sm text-blue-600">
              Your resolution rate of {getResolutionRate()}% is above average. Keep up the great work!
            </p>
          </div>

          <div className="bg-yellow-50 rounded-xl p-4 border border-yellow-200">
            <div className="flex items-center space-x-2 mb-2">
              <Clock className="w-5 h-5 text-yellow-600" />
              <span className="font-semibold text-yellow-700">Pending Tickets</span>
            </div>
            <p className="text-sm text-yellow-600">
              {analytics.pendingTickets} tickets are still pending. Consider prioritizing high-priority items.
            </p>
          </div>

          <div className="bg-green-50 rounded-xl p-4 border border-green-200">
            <div className="flex items-center space-x-2 mb-2">
              <Users className="w-5 h-5 text-green-600" />
              <span className="font-semibold text-green-700">Customer Satisfaction</span>
            </div>
            <p className="text-sm text-green-600">
              AI-powered responses are helping resolve {analytics.resolvedTickets} tickets efficiently.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
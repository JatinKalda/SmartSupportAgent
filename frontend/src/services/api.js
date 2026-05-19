import axios from 'axios';
import toast from 'react-hot-toast';

/**
 * API Configuration
 * Configures axios instance with base URL and interceptors
 * for proper request/response handling and error management
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

/**
 * Request Interceptor
 * Adds authorization headers and request logging
 */
api.interceptors.request.use(
  (config) => {
    // Add auth token from localStorage if available
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Log request in development
    if (import.meta.env.DEV) {
      console.log('API Request:', {
        method: config.method.toUpperCase(),
        url: config.url,
        data: config.data,
      });
    }
    
    return config;
  },
  (error) => {
    console.error('Request Error:', error);
    return Promise.reject(error);
  }
);

/**
 * Response Interceptor
 * Handles responses and errors with proper messaging
 */
api.interceptors.response.use(
  (response) => {
    // Log response in development
    if (import.meta.env.DEV) {
      console.log('API Response:', {
        status: response.status,
        data: response.data,
      });
    }
    return response;
  },
  (error) => {
    let errorMessage = 'An error occurred';

    if (error.response) {
      // Server responded with error status
      const status = error.response.status;
      const data = error.response.data;

      switch (status) {
        case 400:
          errorMessage = data.message || 'Invalid request. Please check your input.';
          break;
        case 401:
          errorMessage = 'Unauthorized. Please login again.';
          localStorage.removeItem('authToken');
          window.location.href = '/login';
          break;
        case 403:
          errorMessage = 'Forbidden. You do not have permission to access this resource.';
          break;
        case 404:
          errorMessage = 'Resource not found.';
          break;
        case 500:
          errorMessage = 'Server error. Please try again later.';
          break;
        default:
          errorMessage = data.message || `Error: ${status}`;
      }

      console.error('API Error Response:', {
        status,
        message: errorMessage,
        data,
      });
    } else if (error.request) {
      errorMessage = 'No response from server. Please check your connection.';
      console.error('API Error Request:', error.request);
    } else {
      errorMessage = error.message || 'Request setup error';
      console.error('API Error:', error.message);
    }

    // Don't show toast for certain errors (handled by caller)
    if (!error.config?.skipErrorToast) {
      toast.error(errorMessage);
    }

    return Promise.reject({
      message: errorMessage,
      status: error.response?.status,
      data: error.response?.data,
      originalError: error,
    });
  }
);

/**
 * Ticket API Service
 * All ticket-related API endpoints
 * Base URL: {API_BASE_URL}/api/ticket
 */
/**
 * Ticket API Service
 * All ticket-related API endpoints
 */
export const ticketAPI = {
  /**
   * Get all tickets
   * @returns {Promise} Array of tickets
   */
  getAllTickets: () => api.get('/api/tickets'),

  /**
   * Get ticket by ID
   * @param {number} id - Ticket ID
   * @returns {Promise} Ticket object
   */
  getTicketById: (id) => api.get(`/api/ticket/${id}`),

  /**
   * Create new ticket
   * @param {Object} ticketData - Ticket data object
   * @returns {Promise} Created ticket object
   */
  createTicket: (ticketData) => 
    api.post('/api/ticket', ticketData, {
      headers: {
        'Content-Type': 'application/json',
      },
    }),

  /**
   * Update ticket
   * @param {number} id - Ticket ID
   * @param {Object} ticketData - Updated ticket data
   * @returns {Promise} Updated ticket object
   */
  updateTicket: (id, ticketData) =>
    api.put(`/api/ticket/${id}`, ticketData, {
      headers: {
        'Content-Type': 'application/json',
      },
    }),

  /**
   * Delete ticket
   * @param {number} id - Ticket ID
   * @returns {Promise} Deletion confirmation
   */
  deleteTicket: (id) => api.delete(`/api/ticket/${id}`),

  /**
   * Update ticket status
   * @param {number} id - Ticket ID
   * @param {string} status - New status (OPEN, IN_PROGRESS, RESOLVED)
   * @returns {Promise} Updated ticket
   */
  updateTicketStatus: (id, status) =>
    api.put(`/api/ticket/${id}`, { status }, {
      skipErrorToast: false,
    }),

  /**
   * Search tickets
   * @param {string} query - Search query
   * @returns {Promise} Filtered tickets
   */
  searchTickets: (query) =>
    api.get('/api/tickets', {
      params: { search: query },
      skipErrorToast: true,
    }),
};

export default api;

/**
 * Utility Functions
 * Common helper functions for formatting, validation, and data manipulation
 */

/**
 * Format date to readable string
 * @param {string|Date} dateString - Date to format
 * @returns {string} Formatted date
 */
export const formatDate = (dateString) => {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return 'Invalid date';
    }
    
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch (error) {
    console.error('Date formatting error:', error);
    return 'Invalid date';
  }
};

/**
 * Format date to short format
 * @param {string|Date} dateString - Date to format
 * @returns {string} Formatted date (e.g., "Jan 15, 2024")
 */
export const formatDateShort = (dateString) => {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return 'Invalid date';
    }
    
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch (error) {
    console.error('Date formatting error:', error);
    return 'Invalid date';
  }
};

/**
 * Format date to time only
 * @param {string|Date} dateString - Date to format
 * @returns {string} Formatted time (e.g., "02:30 PM")
 */
export const formatTime = (dateString) => {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return 'Invalid time';
    }
    
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  } catch (error) {
    console.error('Time formatting error:', error);
    return 'Invalid time';
  }
};

/**
 * Capitalize first letter of string
 * @param {string} str - String to capitalize
 * @returns {string} Capitalized string
 */
export const capitalize = (str) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

/**
 * Truncate string to specified length
 * @param {string} str - String to truncate
 * @param {number} length - Maximum length
 * @returns {string} Truncated string with ellipsis
 */
export const truncate = (str, length = 100) => {
  if (!str) return '';
  return str.length > length ? str.slice(0, length) + '...' : str;
};

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} True if valid email
 */
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate phone number format
 * @param {string} phone - Phone to validate
 * @returns {boolean} True if valid phone
 */
export const isValidPhone = (phone) => {
  const phoneRegex = /^[\d\s\-\+\(\)]+$/;
  return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
};

/**
 * Get status color for styling
 * @param {string} status - Status value
 * @returns {Object} Color configuration object
 */
export const getStatusColor = (status) => {
  const statusMap = {
    'OPEN': { bg: 'bg-blue-100', text: 'text-blue-800', badge: 'bg-blue-50' },
    'IN_PROGRESS': { bg: 'bg-yellow-100', text: 'text-yellow-800', badge: 'bg-yellow-50' },
    'RESOLVED': { bg: 'bg-green-100', text: 'text-green-800', badge: 'bg-green-50' },
    'CLOSED': { bg: 'bg-gray-100', text: 'text-gray-800', badge: 'bg-gray-50' },
  };
  
  return statusMap[status?.toUpperCase()] || statusMap['OPEN'];
};

/**
 * Get priority color for styling
 * @param {string} priority - Priority level
 * @returns {Object} Color configuration object
 */
export const getPriorityColor = (priority) => {
  const priorityMap = {
    'HIGH': { bg: 'bg-red-100', text: 'text-red-800', badge: 'bg-red-50' },
    'MEDIUM': { bg: 'bg-yellow-100', text: 'text-yellow-800', badge: 'bg-yellow-50' },
    'LOW': { bg: 'bg-green-100', text: 'text-green-800', badge: 'bg-green-50' },
  };
  
  return priorityMap[priority?.toUpperCase()] || priorityMap['MEDIUM'];
};

/**
 * Calculate time ago from date
 * @param {string|Date} dateString - Date to calculate from
 * @returns {string} Time ago string (e.g., "2 hours ago")
 */
export const timeAgo = (dateString) => {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return 'Invalid date';
    }

    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (seconds < 60) return 'just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    if (days < 30) return `${Math.floor(days / 7)}w ago`;
    if (days < 365) return `${Math.floor(days / 30)}m ago`;
    return `${Math.floor(days / 365)}y ago`;
  } catch (error) {
    console.error('Time ago calculation error:', error);
    return 'Invalid date';
  }
};

/**
 * Generate random ID
 * @returns {string} Random ID string
 */
export const generateId = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Check if object is empty
 * @param {Object} obj - Object to check
 * @returns {boolean} True if empty
 */
export const isEmpty = (obj) => {
  return Object.keys(obj).length === 0;
};

/**
 * Deep clone object
 * @param {Object} obj - Object to clone
 * @returns {Object} Cloned object
 */
export const deepClone = (obj) => {
  return JSON.parse(JSON.stringify(obj));
};

/**
 * Safely get nested object property
 * @param {Object} obj - Object to get property from
 * @param {string} path - Path to property (e.g., "user.address.city")
 * @param {any} defaultValue - Default value if property doesn't exist
 * @returns {any} Property value or default
 */
export const getNestedProperty = (obj, path, defaultValue = null) => {
  try {
    const value = path.split('.').reduce((acc, part) => acc?.[part], obj);
    return value !== undefined ? value : defaultValue;
  } catch (error) {
    return defaultValue;
  }
};

/**
 * Format currency
 * @param {number} amount - Amount to format
 * @param {string} currency - Currency code (default: USD)
 * @returns {string} Formatted currency string
 */
export const formatCurrency = (amount, currency = 'USD') => {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  } catch (error) {
    return `$${amount?.toFixed(2) || '0.00'}`;
  }
};

/**
 * Format number with commas
 * @param {number} num - Number to format
 * @returns {string} Formatted number
 */
export const formatNumber = (num) => {
  if (typeof num !== 'number') return '0';
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

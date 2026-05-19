const StatusBadge = ({ status }) => {
  const getStatusConfig = (status) => {
    switch (status?.toUpperCase()) {
      case 'OPEN':
        return {
          bg: 'bg-blue-100',
          text: 'text-blue-800',
          label: 'Open',
        };
      case 'IN_PROGRESS':
        return {
          bg: 'bg-yellow-100',
          text: 'text-yellow-800',
          label: 'In Progress',
        };
      case 'RESOLVED':
        return {
          bg: 'bg-green-100',
          text: 'text-green-800',
          label: 'Resolved',
        };
      case 'CLOSED':
        return {
          bg: 'bg-gray-100',
          text: 'text-gray-800',
          label: 'Closed',
        };
      default:
        return {
          bg: 'bg-gray-100',
          text: 'text-gray-800',
          label: status || 'Unknown',
        };
    }
  };

  const config = getStatusConfig(status);

  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
      {config.label}
    </span>
  );
};

export default StatusBadge;
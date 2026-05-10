const StatusBadge = ({ status }) => {
  const map = {
    Requested: 'badge-requested',
    Confirmed: 'badge-confirmed',
    'In-progress': 'badge-in-progress',
    Completed: 'badge-completed',
    Cancelled: 'badge-cancelled',
  };
  return <span className={map[status] || 'badge bg-gray-700 text-gray-300'}>{status}</span>;
};

export default StatusBadge;

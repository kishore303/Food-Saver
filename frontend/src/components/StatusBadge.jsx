const StatusBadge = ({ status }) => {
  const styles = {
    posted: 'bg-blue-100 text-blue-800',
    pending: 'bg-yellow-100 text-yellow-800',
    accepted: 'bg-purple-100 text-purple-800',
    pickedUp: 'bg-indigo-100 text-indigo-800',
    completed: 'bg-green-100 text-green-800',
    expired: 'bg-red-100 text-red-800',
    cancelled: 'bg-gray-100 text-gray-800',
  };

  const labels = {
    posted: 'Available',
    pending: 'Pending',
    accepted: 'Accepted',
    pickedUp: 'Picked Up',
    completed: 'Completed',
    expired: 'Expired',
    cancelled: 'Cancelled'
  };

  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-medium uppercase tracking-wider ${styles[status] || styles.posted}`}>
      {labels[status] || status}
    </span>
  );
};

export default StatusBadge;

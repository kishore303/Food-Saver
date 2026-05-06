import { Bell } from 'lucide-react';
import { useEffect, useState, useContext } from 'react';
import { SocketContext } from '../context/SocketContext';

const NotificationBell = () => {
  const { socket } = useContext(SocketContext);
  const [hasUnread, setHasUnread] = useState(false);

  useEffect(() => {
    if (!socket) return;

    const handleUpdate = () => setHasUnread(true);

    socket.on('donation_update', handleUpdate);
    socket.on('new_donation', handleUpdate); // For NGOs

    return () => {
      socket.off('donation_update', handleUpdate);
      socket.off('new_donation', handleUpdate);
    };
  }, [socket]);

  return (
    <div className="relative">
      <button 
        onClick={() => setHasUnread(false)}
        className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
      >
        <Bell size={20} />
      </button>
      {hasUnread && (
        <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
      )}
    </div>
  );
};

export default NotificationBell;

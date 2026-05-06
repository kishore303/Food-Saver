import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { LogOut, User, Bell } from 'lucide-react';
import NotificationBell from './NotificationBell';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);

  return (
    <header className="bg-white border-b border-gray-200 h-16 shrink-0 flex items-center justify-between px-6 z-20">
      <div className="flex items-center gap-4">
        {/* Mobile menu button could go here */}
        <h2 className="text-xl font-semibold text-gray-800 capitalize">
          {user?.role} Portal
        </h2>
      </div>

      <div className="flex items-center gap-6">
        <NotificationBell />
        
        <div className="flex items-center gap-3 border-l pl-6 border-gray-200">
          <div className="hidden md:flex flex-col items-end">
            <span className="text-sm font-medium text-gray-900">{user?.name}</span>
            <span className="text-xs text-gray-500 capitalize">{user?.role}</span>
          </div>
          <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700">
            <User size={20} />
          </div>
          <button
            onClick={logout}
            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
            title="Logout"
          >
            <LogOut size={20} />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;

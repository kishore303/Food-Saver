import { NavLink } from 'react-router-dom';
import { Home, PlusCircle, History, Map, Users, Database } from 'lucide-react';

const Sidebar = ({ role }) => {
  const navLinks = {
    donor: [
      { name: 'Dashboard', path: '/donor', icon: <Home size={20} /> },
      { name: 'Post Donation', path: '/donor/post', icon: <PlusCircle size={20} /> },
      { name: 'History', path: '/donor/history', icon: <History size={20} /> },
    ],
    ngo: [
      { name: 'Dashboard', path: '/ngo', icon: <Home size={20} /> },
      { name: 'Food Map', path: '/ngo/map', icon: <Map size={20} /> },
      { name: 'Pickup History', path: '/ngo/history', icon: <History size={20} /> },
    ],
    admin: [
      { name: 'Analytics', path: '/admin', icon: <Home size={20} /> },
      { name: 'Manage Users', path: '/admin/users', icon: <Users size={20} /> },
      { name: 'All Donations', path: '/admin/donations', icon: <Database size={20} /> },
    ],
  };

  const links = navLinks[role] || [];

  return (
    <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col z-20">
      <div className="h-16 flex items-center px-6 border-b border-gray-200 shrink-0">
        <span className="text-xl font-bold bg-gradient-to-r from-primary-600 to-green-400 bg-clip-text text-transparent">
          FoodSaver
        </span>
      </div>

      <nav className="flex-1 overflow-y-auto py-4">
        <ul className="space-y-1 px-3">
          {links.map((link) => (
            <li key={link.path}>
              <NavLink
                to={link.path}
                end={link.path === '/donor' || link.path === '/ngo' || link.path === '/admin'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`
                }
              >
                {link.icon}
                {link.name}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      
      <div className="p-4 border-t border-gray-200">
        <div className="bg-primary-50 rounded-xl p-4 text-center">
          <p className="text-xs text-primary-800 font-medium mb-1">Need help?</p>
          <a href="mailto:support@foodsaver.com" className="text-xs text-primary-600 hover:underline">
            Contact Support
          </a>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;

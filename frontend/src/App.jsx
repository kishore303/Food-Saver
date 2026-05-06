import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import ProtectedRoute from './components/ProtectedRoute';

// Open Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';

// Donor Pages
import DonorDashboard from './pages/donor/DonorDashboard';
import PostDonation from './pages/donor/PostDonation';
import DonorHistory from './pages/donor/DonorHistory';

// NGO Pages
import NgoDashboard from './pages/ngo/NgoDashboard';
import NgoMap from './pages/ngo/NgoMap';
import NgoHistory from './pages/ngo/NgoHistory';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageUsers from './pages/admin/ManageUsers';
import ManageDonations from './pages/admin/ManageDonations';

function App() {
  return (
    <Router>
      <AuthProvider>
        <SocketProvider>
          <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
            <ToastContainer position="top-right" autoClose={3000} />
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Donor Routes */}
              <Route element={<ProtectedRoute allowedRoles={['donor']} />}>
                <Route path="/donor" element={<DonorDashboard />} />
                <Route path="/donor/post" element={<PostDonation />} />
                <Route path="/donor/history" element={<DonorHistory />} />
              </Route>

              {/* NGO Routes */}
              <Route element={<ProtectedRoute allowedRoles={['ngo']} />}>
                <Route path="/ngo" element={<NgoDashboard />} />
                <Route path="/ngo/map" element={<NgoMap />} />
                <Route path="/ngo/history" element={<NgoHistory />} />
              </Route>

              {/* Admin Routes */}
              <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin/users" element={<ManageUsers />} />
                <Route path="/admin/donations" element={<ManageDonations />} />
              </Route>
            </Routes>
          </div>
        </SocketProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;

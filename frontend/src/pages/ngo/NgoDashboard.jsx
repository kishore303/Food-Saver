import { useState, useEffect, useContext } from 'react';
import api from '../../api/axios';
import DonationCard from '../../components/DonationCard';
import { AuthContext } from '../../context/AuthContext';
import { SocketContext } from '../../context/SocketContext';
import { toast } from 'react-toastify';
import { Search } from 'lucide-react';
import { sendEmailNotification } from '../../utils/emailjs';

const NgoDashboard = () => {
  const { user } = useContext(AuthContext);
  const { socket } = useContext(SocketContext);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters & Pagination
  const [foodType, setFoodType] = useState('all');
  const [minQuantity, setMinQuantity] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const fetchDonations = async () => {
    try {
      setLoading(true);
      let url = '/donations';
      const params = new URLSearchParams();
      if (foodType !== 'all') params.append('foodType', foodType);
      if (minQuantity) params.append('minQuantity', minQuantity);
      params.append('page', page.toString());
      params.append('limit', '8');
      
      const response = await api.get(`${url}?${params.toString()}`);
      const data = response.data;
      
      const totalPagesHeader = response.headers['x-total-pages'];
      const totalCountHeader = response.headers['x-total-count'];
      
      if (totalPagesHeader) setTotalPages(parseInt(totalPagesHeader, 10));
      if (totalCountHeader) setTotalCount(parseInt(totalCountHeader, 10));
      
      // Filter logic:
      // Show 'posted' donations to everyone
      // Show 'accepted' and 'pickedUp' ONLY if accepted by this NGO
      const filtered = data.filter(d => 
        d.status === 'posted' || 
        ((d.status === 'accepted' || d.status === 'pickedUp') && d.acceptedBy?._id === user._id)
      );
      setDonations(filtered);
    } catch (error) {
      toast.error('Failed to fetch donations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(1);
  }, [foodType, minQuantity]);

  useEffect(() => {
    fetchDonations();
  }, [foodType, minQuantity, page]);

  // Real-time listener for new donations
  useEffect(() => {
    if (!socket) return;
    
    socket.on('new_donation', (newDonation) => {
      // Add to list if it matches current filters
      if (foodType !== 'all' && newDonation.foodType !== foodType) return;
      if (minQuantity && newDonation.quantity < Number(minQuantity)) return;
      
      setDonations(prev => [newDonation, ...prev]);
    });

    return () => socket.off('new_donation');
  }, [socket, foodType, minQuantity]);

  const handleAction = async (action, id) => {
    if (!user.isVerified && action === 'accept') {
      return toast.error('Your NGO account must be verified by an Admin to accept donations.');
    }
    
    try {
      const targetDonation = donations.find(d => d._id === id);
      const { data } = await api.put(`/donations/${id}/${action}`);
      toast.success(`Donation marked as ${action}`);
      
      // Update local state
      setDonations(prev => prev.map(d => d._id === id ? data : d));

      // Trigger Email Notification to the donor
      if (targetDonation && targetDonation.donor) {
        try {
          let actionLabel = 'Accepted';
          if (action === 'pickup') actionLabel = 'Picked Up';
          if (action === 'complete') actionLabel = 'Completed & Delivered';

          await sendEmailNotification({
            to_email: targetDonation.donor.email,
            donor_name: targetDonation.donor.name,
            food_type: targetDonation.foodType,
            quantity: targetDonation.quantity,
            status: `${actionLabel} by ${user.name} (${user.organization || 'NGO'})`,
          });
        } catch (emailErr) {
          console.error('Email sending failed but status update succeeded:', emailErr);
        }
      }
    } catch (error) {
       toast.error(error.response?.data?.message || 'Action failed');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Available Food Pickups</h1>
        {!user.isVerified && (
          <div className="mt-3 bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-lg text-sm flex items-start">
            <span className="mr-2">⚠️</span>
            <p>Your NGO account is currently unverified. You can view donations, but you cannot accept them until an admin verifies your account.</p>
          </div>
        )}
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col sm:flex-row gap-4 items-end">
        <div className="w-full sm:w-auto">
          <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wide">Food Type</label>
          <select 
            value={foodType} 
            onChange={(e) => setFoodType(e.target.value)}
            className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 bg-gray-50"
          >
            <option value="all">All Types</option>
            <option value="veg">Vegetarian</option>
            <option value="non-veg">Non-Vegetarian</option>
          </select>
        </div>
        <div className="w-full sm:w-auto">
          <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wide">Min Pax</label>
          <input 
            type="number"
            placeholder="e.g. 50"
            value={minQuantity}
            onChange={(e) => setMinQuantity(e.target.value)}
            className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 bg-gray-50"
          />
        </div>
      </div>

      {loading ? (
        <div className="text-center py-10">Loading...</div>
      ) : donations.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-100">
           <Search size={40} className="mx-auto text-gray-300 mb-4" />
           <h3 className="text-xl text-gray-900 font-bold mb-2">No donations found</h3>
           <p className="text-gray-500">Wait for donors to post food or adjust your filters.</p>
         </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {donations.map(donation => (
              <DonationCard
                key={donation._id}
                donation={donation}
                userRole="ngo"
                onAction={handleAction}
              />
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-gray-100 mt-6">
              <span className="text-sm text-gray-500">
                Page <strong>{page}</strong> of <strong>{totalPages}</strong> (Total {totalCount} donations)
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage(prev => Math.max(prev - 1, 1))}
                  disabled={page === 1}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold hover:bg-gray-50 disabled:opacity-50 disabled:hover:bg-transparent transition-colors cursor-pointer"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={page === totalPages}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold hover:bg-gray-50 disabled:opacity-50 disabled:hover:bg-transparent transition-colors cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default NgoDashboard;


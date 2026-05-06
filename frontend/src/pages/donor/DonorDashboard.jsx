import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import DonationCard from '../../components/DonationCard';
import { PlusCircle } from 'lucide-react';
import { toast } from 'react-toastify';

const DonorDashboard = () => {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyDonations();
  }, []);

  const fetchMyDonations = async () => {
    try {
      const { data } = await api.get('/donations/my');
      // Only show active donations (posted, accepted)
      setDonations(data.filter(d => ['posted', 'accepted'].includes(d.status)));
    } catch (error) {
      toast.error('Failed to fetch your donations');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this donation?')) return;
    try {
      await api.put(`/donations/${id}/cancel`);
      toast.success('Donation cancelled');
      fetchMyDonations();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel');
    }
  };

  if (loading) {
    return <div className="text-center py-10">Loading...</div>;
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Your Active Donations</h1>
          <p className="text-gray-500 mt-1">Manage your currently posted food donations</p>
        </div>
        <Link 
          to="/donor/post" 
          className="flex items-center gap-2 px-6 py-3 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition shadow-sm"
        >
          <PlusCircle size={20} />
          New Donation
        </Link>
      </div>

      {donations.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-100">
          <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
            <PlusCircle size={32} />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No Active Donations</h3>
          <p className="text-gray-500 mb-6">You don't have any active food donations right now.</p>
          <Link to="/donor/post" className="text-primary-600 font-medium hover:underline">
            Post your first donation
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {donations.map(donation => (
            <DonationCard
              key={donation._id}
              donation={donation}
              userRole="donor"
              onAction={(action, id) => {
                if (action === 'cancel') handleCancel(id);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default DonorDashboard;

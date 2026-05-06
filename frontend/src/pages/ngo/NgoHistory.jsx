import { useState, useEffect } from 'react';
import api from '../../api/axios';
import DonationCard from '../../components/DonationCard';
import { toast } from 'react-toastify';

const NgoHistory = () => {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const { data } = await api.get('/donations/ngo/history');
        setDonations(data);
      } catch (error) {
        toast.error('Failed to fetch history');
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  if (loading) return <div className="text-center py-10">Loading...</div>;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h1 className="text-2xl font-bold text-gray-900">Pickup History</h1>
        <p className="text-gray-500 mt-1">Donations your organization has accepted, picked up, or completed.</p>
      </div>

      {donations.length === 0 ? (
         <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-100">
           <h3 className="text-xl text-gray-600">No pickup history found.</h3>
         </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {donations.map(donation => (
            <DonationCard
              key={donation._id}
              donation={donation}
              userRole="ngo"
              onAction={() => {}} // Remove actions for history
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default NgoHistory;

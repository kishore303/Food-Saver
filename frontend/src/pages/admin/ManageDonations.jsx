import { useState, useEffect } from 'react';
import api from '../../api/axios';
import DonationCard from '../../components/DonationCard';
import { toast } from 'react-toastify';
import { Trash2 } from 'lucide-react';

const ManageDonations = () => {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDonations = async () => {
    try {
      const { data } = await api.get('/admin/donations');
      setDonations(data);
    } catch (error) {
      toast.error('Failed to fetch donations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonations();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('WARNING: This will permanently delete this donation from the system. Continue?')) return;
    try {
      await api.delete(`/admin/donations/${id}`);
      toast.success('Donation deleted');
      setDonations(donations.filter(d => d._id !== id));
    } catch (error) {
      toast.error('Failed to delete donation');
    }
  };

  if (loading) return <div className="text-center py-10">Loading...</div>;

  return (
    <div className="max-w-7xl mx-auto pb-10">
       <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Manage All Donations</h1>
        <p className="text-gray-500 mt-1">Review and moderate all food donations across the platform.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {donations.map(donation => (
          <DonationCard
            key={donation._id}
            donation={donation}
            userRole="admin"
            actionConfig={{
              show: true,
              type: 'delete',
              label: 'Delete Donation',
              icon: <Trash2 size={16} className="mr-2"/>,
              className: "w-full py-2 border-2 border-red-500 text-red-600 hover:bg-red-500 hover:text-white rounded-lg font-medium transition-colors flex items-center justify-center"
            }}
            onAction={(_action, id) => handleDelete(id)}
          />
        ))}
      </div>
    </div>
  );
};

export default ManageDonations;

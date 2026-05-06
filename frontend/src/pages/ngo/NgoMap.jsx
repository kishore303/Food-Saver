import { useState, useEffect } from 'react';
import api from '../../api/axios';
import MapView from '../../components/MapView';

const NgoMap = () => {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const { data } = await api.get('/donations');
        // Only map 'posted' ones that can be grabbed
        setDonations(data.filter(d => d.status === 'posted'));
      } catch (error) {
        console.error('Failed to fetch donations for map');
      } finally {
        setLoading(false);
      }
    };
    fetchLocations();
  }, []);

  if (loading) return <div className="p-10 text-center">Loading map...</div>;

  return (
    <div className="space-y-6 max-w-7xl mx-auto h-[calc(100vh-8rem)] flex flex-col">
       <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 shrink-0">
        <h1 className="text-2xl font-bold text-gray-900">Food Map</h1>
        <p className="text-gray-500 mt-1">Discover available food donations based on location.</p>
      </div>

      <div className="flex-1 bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
        <MapView 
          donations={donations} 
          interactive={false} 
          height="100%"
        />
      </div>
    </div>
  );
};

export default NgoMap;

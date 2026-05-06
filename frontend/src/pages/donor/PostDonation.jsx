import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import MapView from '../../components/MapView';
import { AuthContext } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import { sendEmailNotification } from '../../utils/emailjs';

const PostDonation = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null);
  const [file, setFile] = useState(null);
  
  const [formData, setFormData] = useState({
    foodType: 'veg',
    quantity: '',
    description: '',
    address: '',
    preparedAt: '',
    expiresAt: '',
    contactName: user.name,
    contactPhone: user.phone || '',
    lat: null,
    lng: null
  });

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (selectedFile.size > 5 * 1024 * 1024) {
        toast.error('File size should be less than 5MB');
        return;
      }
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
    }
  };

  const handleLocationSelect = ([lat, lng]) => {
    setFormData(prev => ({ ...prev, lat, lng }));
  };

  const getGPSLocation = () => {
    if (navigator.geolocation) {
      toast.info('Fetching location...');
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData(prev => ({
            ...prev,
            lat: position.coords.latitude,
            lng: position.coords.longitude
          }));
          toast.success('Location updated!');
        },
        () => {
          toast.error('Failed to get location. Please click on the map.');
        }
      );
    } else {
      toast.error('Geolocation is not supported by this browser.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.lat || !formData.lng) {
      return toast.error('Please select a location on the map');
    }

    if (new Date(formData.expiresAt) <= new Date(formData.preparedAt)) {
      return toast.error('Expiry time must be after preparation time');
    }

    setLoading(true);
    try {
      const data = new FormData();
      Object.keys(formData).forEach(key => {
        if (formData[key] !== null) {
          data.append(key, formData[key]);
        }
      });
      if (file) data.append('image', file);

      const response = await api.post('/donations', data, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // Send Email Notification
      try {
        await sendEmailNotification({
          to_email: user.email,
          donor_name: user.name,
          food_type: formData.foodType,
          quantity: formData.quantity,
          status: 'Posted Successfully',
        });
      } catch (err) {
        console.error('Email failed but post succeeded');
      }

      toast.success('Donation posted successfully!');
      navigate('/donor');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to post donation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto pb-10">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-primary-600 to-primary-700 py-6 px-8">
          <h2 className="text-2xl font-bold text-white">Post a Donation</h2>
          <p className="text-primary-100 mt-1">Provide details about the food you want to donate.</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-8">
          {/* Main Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Food Type</label>
              <select
                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500"
                value={formData.foodType}
                onChange={(e) => setFormData({...formData, foodType: e.target.value})}
              >
                <option value="veg">Vegetarian (Veg)</option>
                <option value="non-veg">Non-Vegetarian (Non-Veg)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Quantity (approx. people)</label>
              <input
                type="number"
                min="1"
                required
                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500"
                value={formData.quantity}
                onChange={(e) => setFormData({...formData, quantity: e.target.value})}
              />
            </div>
          </div>

          <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">Description (What food is it?)</label>
             <textarea
               rows="3"
               className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500"
               value={formData.description}
               onChange={(e) => setFormData({...formData, description: e.target.value})}
               placeholder="E.g., Leftover biryani, fresh breads, curries..."
             ></textarea>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Prepared At</label>
              <input
                type="datetime-local"
                required
                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500"
                value={formData.preparedAt}
                onChange={(e) => setFormData({...formData, preparedAt: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Expires At (Will auto-expire)</label>
              <input
                type="datetime-local"
                required
                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-red-500"
                value={formData.expiresAt}
                onChange={(e) => setFormData({...formData, expiresAt: e.target.value})}
              />
            </div>
          </div>

          {/* Contact details */}
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Contact Name</label>
              <input
                type="text"
                required
                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500"
                value={formData.contactName}
                onChange={(e) => setFormData({...formData, contactName: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Contact Phone</label>
              <input
                type="tel"
                required
                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500"
                value={formData.contactPhone}
                onChange={(e) => setFormData({...formData, contactPhone: e.target.value})}
              />
            </div>
          </div>

          {/* Location details */}
           <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Location Address</label>
              <input
                type="text"
                required
                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 mb-3"
                value={formData.address}
                onChange={(e) => setFormData({...formData, address: e.target.value})}
                placeholder="Full address for pickup"
              />
              
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700">Pin Location on Map</span>
                <button
                  type="button"
                  onClick={getGPSLocation}
                  className="text-primary-600 text-sm font-medium hover:underline flex items-center gap-1"
                >
                  📍 Use Current GPS Location
                </button>
              </div>
              
              {/* Map container */}
              <div className="border border-gray-300 rounded-xl overflow-hidden">
                <MapView 
                  interactive={true} 
                  onLocationSelect={handleLocationSelect}
                  center={formData.lat ? [formData.lat, formData.lng] : [20.5937, 78.9629]}
                  height="300px"
                />
              </div>
              {!formData.lat && <p className="text-red-500 text-sm mt-1">Please select location on map</p>}
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Upload Image (Optional)</label>
            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-xl relative overflow-hidden bg-gray-50">
              {preview ? (
                <div className="absolute inset-0">
                  <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                    <p className="text-white mb-2 font-medium">Click to change</p>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-1 text-center">
                  <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                    <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <div className="flex text-sm text-gray-600 justify-center">
                    <label className="relative cursor-pointer bg-white rounded-md font-medium text-primary-600 hover:text-primary-500 focus-within:outline-none px-2 py-1">
                      <span>Upload a file</span>
                      <input type="file" className="sr-only" accept="image/*" onChange={handleFileChange} />
                    </label>
                  </div>
                  <p className="text-xs text-gray-500">PNG, JPG up to 5MB</p>
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100">
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-4 px-4 border border-transparent text-lg font-bold rounded-xl text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-70 shadow-lg shadow-primary-500/30 transition-all"
            >
              {loading ? 'Processing...' : 'Post Donation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PostDonation;

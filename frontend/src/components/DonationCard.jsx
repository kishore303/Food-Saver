import StatusBadge from './StatusBadge';
import { Clock, MapPin, Users, CheckCircle, XCircle, Truck, Utensils } from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';

const DonationCard = ({ donation, onAction, actionConfig, userRole }) => {
  const {
    _id,
    foodType,
    quantity,
    status,
    imageUrl,
    description,
    location,
    expiresAt,
    createdAt,
    donor,
  } = donation;

  const isExpired = new Date(expiresAt) < new Date();
  const timeStr = isExpired 
    ? 'Expired' 
    : `Expires ${formatDistanceToNow(new Date(expiresAt), { addSuffix: true })}`;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
      {imageUrl ? (
        <img 
          src={imageUrl} 
          alt="Food" 
          className="w-full h-48 object-cover object-center"
        />
      ) : (
        <div className="w-full h-48 bg-gray-100 flex items-center justify-center text-gray-400">
          <Utensils size={40} />
        </div>
      )}
      
      <div className="p-5">
        <div className="flex justify-between items-start mb-3">
          <div className="flex gap-2 items-center">
            <StatusBadge status={status} />
            <span className={`text-xs font-medium px-2 py-1 rounded-full ${
              foodType === 'veg' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
            }`}>
              {foodType === 'veg' ? 'Veg' : 'Non-Veg'}
            </span>
          </div>
          <span className="text-xs text-gray-500 font-medium">
            {format(new Date(createdAt), 'MMM d, h:mm a')}
          </span>
        </div>

        {description && (
          <p className="text-sm text-gray-700 font-medium mb-4 line-clamp-2">{description}</p>
        )}

        <div className="space-y-2 mb-5">
          <div className="flex items-center text-sm text-gray-600">
            <Users size={16} className="mr-2 text-primary-500" />
            Serves approx {quantity} people
          </div>
          <div className="flex items-center text-sm text-gray-600">
            <MapPin size={16} className="mr-2 text-primary-500" />
            <span className="truncate">{location.address || 'Location provided'}</span>
          </div>
          <div className="flex items-center text-sm text-gray-600">
            <Clock size={16} className="mr-2 text-primary-500" />
            <span className={isExpired ? 'text-red-600 font-medium' : ''}>{timeStr}</span>
          </div>
        </div>

        {userRole === 'ngo' && status === 'posted' && !isExpired && (
          <div className="pt-4 border-t border-gray-100">
            <button
              onClick={() => onAction('accept', _id)}
              className="w-full py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
            >
              <CheckCircle size={18} />
              Accept Donation
            </button>
          </div>
        )}

        {userRole === 'ngo' && status === 'accepted' && (
          <div className="pt-4 border-t border-gray-100 flex gap-2">
            <button
              onClick={() => onAction('pickup', _id)}
              className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
            >
              <Truck size={18} />
              Mark Picked Up
            </button>
          </div>
        )}

        {userRole === 'ngo' && status === 'pickedUp' && (
          <div className="pt-4 border-t border-gray-100 flex gap-2">
             <button
              onClick={() => onAction('complete', _id)}
              className="flex-1 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
            >
              <CheckCircle size={18} />
              Mark Completed
            </button>
          </div>
        )}

        {userRole === 'donor' && ['posted', 'accepted'].includes(status) && (
          <div className="pt-4 border-t border-gray-100">
             <button
              onClick={() => onAction('cancel', _id)}
              className="w-full py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
            >
              <XCircle size={18} />
              Cancel Donation
            </button>
          </div>
        )}

        {/* Custom actions from props */}
        {actionConfig && actionConfig.show && (
           <div className="pt-4 border-t border-gray-100">
             <button
               onClick={() => onAction(actionConfig.type, _id)}
               className={actionConfig.className}
             >
               {actionConfig.icon}
               {actionConfig.label}
             </button>
           </div>
        )}
      </div>
    </div>
  );
};

export default DonationCard;

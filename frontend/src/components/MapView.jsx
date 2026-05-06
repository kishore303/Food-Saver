import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import StatusBadge from './StatusBadge';
import { format } from 'date-fns';

// Default icon fix for React-Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Component to handle map clicks and move center
const MapEvents = ({ setPosition, interactive }) => {
  useMapEvents({
    click(e) {
      if (interactive) {
        setPosition([e.latlng.lat, e.latlng.lng]);
      }
    },
  });
  return null;
};

const MapView = ({ 
  donations = [], 
  center = [20.5937, 78.9629], // Default India
  zoom = 5,
  interactive = false, // If true, user can click to pick location
  onLocationSelect,
  height = "400px" 
}) => {
  const [position, setPosition] = useState(null);

  useEffect(() => {
    if (position && onLocationSelect) {
      onLocationSelect(position);
    }
  }, [position, onLocationSelect]);

  return (
    <div className="w-full rounded-xl overflow-hidden shadow-sm border border-gray-200" style={{ height }}>
      <MapContainer center={center} zoom={zoom} scrollWheelZoom={true} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
          url={import.meta.env.VITE_MAP_TILES || "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"}
        />
        
        {interactive && <MapEvents setPosition={setPosition} interactive={interactive} />}
        
        {/* Render selected position if interactive */}
        {interactive && position && (
          <Marker position={position}>
            <Popup>Selected Location</Popup>
          </Marker>
        )}

        {/* Render donation pins */}
        {!interactive && donations.map((doc) => (
          <Marker key={doc._id} position={[doc.location.lat, doc.location.lng]}>
            <Popup>
              <div className="p-1 max-w-[200px]">
                <div className="flex gap-2 items-center mb-2">
                  <StatusBadge status={doc.status} />
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    doc.foodType === 'veg' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {doc.foodType.toUpperCase()}
                  </span>
                </div>
                <h3 className="font-bold text-gray-900 mb-1">Quantity: {doc.quantity} pax</h3>
                {doc.description && <p className="text-xs text-gray-600 mb-2 line-clamp-2">{doc.description}</p>}
                <p className="text-[10px] text-gray-400 mt-2">
                  Expires: {format(new Date(doc.expiresAt), 'MMM d, h:mm a')}
                </p>
                {doc.status === 'posted' && (
                   <div className="mt-2 text-primary-600 text-xs font-semibold">
                     Available to Accept
                   </div>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default MapView;

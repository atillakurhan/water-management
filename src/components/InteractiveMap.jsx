import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Leaflet icon sorununu düzelt
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Özel ikon oluşturucu
const createCustomIcon = (type, status) => {
  const colors = { 
    critical: '#dc2626', 
    risky: '#f97316', 
    safe: '#16a34a' 
  };
  
  const icons = {
    dam: '💧',
    well: '⚡',
    irrigation: '🌱',
    industrial: '🏭'
  };

  return L.divIcon({
    className: 'custom-marker',
    html: `
      <div style="
        background-color: ${colors[status]};
        width: 40px;
        height: 40px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 3px solid white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        font-size: 20px;
        cursor: pointer;
        transition: transform 0.2s;
      " onmouseover="this.style.transform='scale(1.2)'" onmouseout="this.style.transform='scale(1)'">
        ${icons[type] || '📍'}
      </div>
    `,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    popupAnchor: [0, -20]
  });
};

// Harita merkezini ayarlayan bileşen
function MapCenter({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [map, center, zoom]);
  return null;
}

function InteractiveMap({ sources }) {
  // Denizli merkez koordinatları
  const center = [37.7763, 29.0864];
  const zoom = 11;

  if (!sources || sources.length === 0) {
    return (
      <div className="h-96 rounded-xl bg-gray-100 flex items-center justify-center">
        <p className="text-gray-500">Harita verisi yükleniyor...</p>
      </div>
    );
  }

  return (
    <div className="relative h-96 rounded-xl overflow-hidden border-2 border-blue-200 shadow-lg">
      <MapContainer
        center={center}
        zoom={zoom}
        style={{ height: '100%', width: '100%', zIndex: 1 }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapCenter center={center} zoom={zoom} />
        
        {sources.map((src, idx) => {
          if (!src.lat || !src.lng) return null;
          
          return (
            <Marker
              key={idx}
              position={[src.lat, src.lng]}
              icon={createCustomIcon(src.type || 'dam', src.status || 'safe')}
            >
              <Popup>
                <div className="p-2 min-w-[200px]">
                  <h3 className="font-bold text-lg mb-2 text-gray-800">{src.name}</h3>
                  <div className="space-y-1 text-sm">
                    <p className={`font-semibold ${
                      src.status === 'critical' ? 'text-red-600' : 
                      src.status === 'risky' ? 'text-orange-600' : 
                      'text-green-600'
                    }`}>
                      Durum: {
                        src.status === 'critical' ? 'Kritik' : 
                        src.status === 'risky' ? 'Riskli' : 
                        'Güvenli'
                      }
                    </p>
                    <p className="text-gray-700">
                      Seviye: <strong>%{src.currentLevel?.toFixed(0) || src.extractionRate?.toFixed(0) || src.efficiency?.toFixed(0) || src.recyclingRate?.toFixed(0) || 'N/A'}</strong>
                    </p>
                    {src.capacity && (
                      <p className="text-gray-600">
                        Kapasite: {(src.capacity / 1000000).toFixed(1)}M m³
                      </p>
                    )}
                    {src.extractionRate && (
                      <p className="text-gray-600">
                        Çekim Oranı: %{src.extractionRate}
                      </p>
                    )}
                    {src.efficiency && (
                      <p className="text-gray-600">
                        Verimlilik: %{src.efficiency}
                      </p>
                    )}
                    {src.recyclingRate && (
                      <p className="text-gray-600">
                        Geri Dönüşüm: %{src.recyclingRate}
                      </p>
                    )}
                    <p className="text-xs text-gray-500 mt-2">
                      📍 {src.lat.toFixed(4)}, {src.lng.toFixed(4)}
                    </p>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
      
      <div className="absolute top-4 left-4 bg-white/95 rounded-lg px-4 py-2 shadow-lg z-[1000]">
        <p className="text-sm font-bold">📍 Denizli, Türkiye</p>
        <p className="text-xs text-gray-600">{sources.length} Su Kaynağı</p>
      </div>
    </div>
  );
}

export default InteractiveMap;







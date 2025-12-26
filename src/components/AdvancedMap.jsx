import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, LayersControl } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Filter, Layers } from 'lucide-react';

// Leaflet icon fix
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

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
      ">
        ${icons[type] || '📍'}
      </div>
    `,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    popupAnchor: [0, -20]
  });
};

function MapCenter({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [map, center, zoom]);
  return null;
}

function AdvancedMap({ sources }) {
  const center = [37.7763, 29.0864];
  const zoom = 11;
  const [layerVisibility, setLayerVisibility] = useState({
    dam: true,
    well: true,
    irrigation: true,
    industrial: true
  });
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredSources = sources.filter(src => {
    if (!layerVisibility[src.type]) return false;
    if (statusFilter !== 'all' && src.status !== statusFilter) return false;
    return true;
  });

  if (!sources || sources.length === 0) {
    return (
      <div className="h-96 rounded-xl bg-gray-100 flex items-center justify-center">
        <p className="text-gray-500">Harita verisi yükleniyor...</p>
      </div>
    );
  }

  return (
    <div className="relative h-96 rounded-xl overflow-hidden border-2 border-blue-200 shadow-lg">
      {/* Layer Control */}
      <div className="absolute top-4 right-4 bg-white/95 dark:bg-gray-800/95 rounded-lg p-3 shadow-lg z-[1000] max-w-xs">
        <div className="flex items-center gap-2 mb-3">
          <Layers className="w-4 h-4 text-blue-600" />
          <h4 className="font-semibold text-sm text-gray-800 dark:text-gray-200">Katmanlar</h4>
        </div>
        <div className="space-y-2 text-xs">
          {Object.entries(layerVisibility).map(([type, visible]) => (
            <label key={type} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={visible}
                onChange={(e) => setLayerVisibility({ ...layerVisibility, [type]: e.target.checked })}
                className="rounded"
              />
              <span className="text-gray-700 dark:text-gray-300 capitalize">
                {type === 'dam' ? 'Barajlar' : type === 'well' ? 'Kuyular' : type === 'irrigation' ? 'Sulama' : 'Sanayi'}
              </span>
            </label>
          ))}
        </div>
        <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2 mb-2">
            <Filter className="w-4 h-4 text-blue-600" />
            <h4 className="font-semibold text-sm text-gray-800 dark:text-gray-200">Durum Filtresi</h4>
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full text-xs p-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200"
          >
            <option value="all">Tümü</option>
            <option value="safe">Güvenli</option>
            <option value="risky">Riskli</option>
            <option value="critical">Kritik</option>
          </select>
        </div>
      </div>

      <MapContainer
        center={center}
        zoom={zoom}
        style={{ height: '100%', width: '100%', zIndex: 1 }}
        scrollWheelZoom={true}
      >
        <LayersControl position="topright">
          <LayersControl.BaseLayer checked name="OpenStreetMap">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
          </LayersControl.BaseLayer>
          <LayersControl.BaseLayer name="Satellite">
            <TileLayer
              attribution='&copy; <a href="https://www.esri.com/">Esri</a>'
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            />
          </LayersControl.BaseLayer>
        </LayersControl>
        <MapCenter center={center} zoom={zoom} />
        
        {filteredSources.map((src, idx) => {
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
                    <p className="text-xs text-gray-500 mt-2">
                      📍 {src.lat.toFixed(4)}, {src.lng.toFixed(4)}
                    </p>
                    {src.lastUpdate && (
                      <p className="text-xs text-gray-400 mt-1">
                        Son güncelleme: {new Date(src.lastUpdate).toLocaleString('tr-TR')}
                      </p>
                    )}
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
      
      <div className="absolute top-4 left-4 bg-white/95 dark:bg-gray-800/95 rounded-lg px-4 py-2 shadow-lg z-[1000]">
        <p className="text-sm font-bold text-gray-800 dark:text-gray-200">📍 Denizli, Türkiye</p>
        <p className="text-xs text-gray-600 dark:text-gray-400">
          {filteredSources.length} / {sources.length} Kaynak
        </p>
      </div>
    </div>
  );
}

export default AdvancedMap;







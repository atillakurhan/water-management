import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, LayersControl, ZoomControl } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Filter, Layers } from 'lucide-react';
import SourceNote, { formatDate } from './SourceNote';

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
    river: '🌊'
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

// Her çizimde yeni dizi üretilirse harita kullanıcının kaydırmasını geri alır.
const CENTER = [37.99, 29.35];

function AdvancedMap({ sources }) {
  const center = CENTER;
  const zoom = 9;
  const [layerVisibility, setLayerVisibility] = useState({
    dam: true,
    river: true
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
      <div className="absolute top-2 right-2 sm:top-4 sm:right-4 bg-white/95 dark:bg-gray-800/95 rounded-lg p-3 shadow-lg z-[1000] max-w-xs">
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
                {type === 'dam' ? 'Barajlar' : 'Nehir'}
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
            <option value="safe">İyi</option>
            <option value="risky">Orta</option>
            <option value="critical">Düşük</option>
          </select>
        </div>
      </div>

      <MapContainer
        center={center}
        zoom={zoom}
        style={{ height: '100%', width: '100%', zIndex: 1 }}
        scrollWheelZoom={false}
        zoomControl={false}
      >
        <ZoomControl position="bottomleft" zoomInTitle="Yakınlaştır" zoomOutTitle="Uzaklaştır" />
        <LayersControl position="bottomright">
          <LayersControl.BaseLayer checked name="OpenStreetMap">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
          </LayersControl.BaseLayer>
          <LayersControl.BaseLayer name="Uydu">
            <TileLayer
              attribution='&copy; <a href="https://www.esri.com/">Esri</a>'
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            />
          </LayersControl.BaseLayer>
        </LayersControl>
        <MapCenter center={center} zoom={zoom} />

        {filteredSources.map((src) => {
          if (!src.lat || !src.lng) return null;

          return (
            <Marker
              key={src.id}
              position={[src.lat, src.lng]}
              icon={createCustomIcon(src.type || 'dam', src.status || 'safe')}
            >
              <Popup>
                <div className="p-2 min-w-[200px]">
                  <h3 className="font-bold text-lg mb-2 text-gray-800">{src.name}</h3>
                  <div className="space-y-1 text-sm">
                    {src.type === 'dam' && <p className={`font-semibold ${
                      src.status === 'critical' ? 'text-red-600' :
                      src.status === 'risky' ? 'text-orange-600' :
                      'text-green-600'
                    }`}>
                      Durum: {
                        src.status === 'critical' ? 'Düşük' :
                        src.status === 'risky' ? 'Orta' :
                        'İyi'
                      }
                    </p>}
                    <p className="text-gray-700">
                      {src.type === 'river'
                        ? <>Akış: <strong>{src.flow.toLocaleString('tr-TR')} m³/s</strong></>
                        : <>Doluluk: <strong>%{src.currentLevel.toLocaleString('tr-TR')}</strong></>}
                    </p>
                    {src.capacity && (
                      <p className="text-gray-600">
                        Kapasite: {(src.capacity / 1000000).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} milyon m³
                      </p>
                    )}
                    <p className="text-xs text-gray-500 mt-2">
                      <SourceNote source={src.source} date={src.dateLabel || formatDate(src.measuredAt)} live={src.live} />
                    </p>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      <div className="absolute top-4 left-4 hidden sm:block bg-white/95 dark:bg-gray-800/95 rounded-lg px-4 py-2 shadow-lg z-[1000]">
        <p className="text-sm font-bold text-gray-800 dark:text-gray-200">📍 Denizli, Türkiye</p>
        <p className="text-xs text-gray-600 dark:text-gray-400">
          {filteredSources.length} / {sources.length} nokta
        </p>
      </div>
    </div>
  );
}

export default AdvancedMap;

import React, { useState, useEffect } from 'react';
import { Droplets, Activity, Gauge, Menu, X, Calculator, TrendingDown, AlertTriangle, Home, MapPin, Cloud, Users, Factory, Sprout, AlertCircle, Target, Zap, ChevronRight, Clock, TrendingUp, Database, Wifi, Brain, Bell, Lightbulb, Award } from 'lucide-react';
import { LineChart, BarChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// ==================== DATA SERVICE LAYER ====================
const DataService = {
  async fetchDamLevels() {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          timestamp: new Date().toISOString(),
          source: 'DSİ',
          data: [
            { id: 1, name: 'Akbaş Barajı', lat: 37.77, lng: 29.08, currentLevel: 45, capacity: 51000000, status: 'critical' },
            { id: 2, name: 'Gökpınar Kaynağı', lat: 37.85, lng: 29.15, currentLevel: 68, capacity: 15000000, status: 'safe' },
            { id: 3, name: 'Işıklı Gölü', lat: 38.02, lng: 29.28, currentLevel: 52, capacity: 28000000, status: 'risky' }
          ]
        });
      }, 500);
    });
  },

  async fetchWaterUsage() {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          dailyConsumption: 185000,
          sectors: { residential: 42, industrial: 28, agricultural: 25, municipal: 5 },
          leakageRate: 32,
          activeSensors: 487
        });
      }, 400);
    });
  },

  async fetchClimateData() {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          rainfallTrend: [
            { year: '2019', rainfall: 520 },
            { year: '2020', rainfall: 480 },
            { year: '2021', rainfall: 445 },
            { year: '2022', rainfall: 420 },
            { year: '2023', rainfall: 385 }
          ]
        });
      }, 450);
    });
  },

  async fetchPopulationData() {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          current: 1065000,
          growthRate: 1.8,
          projection2030: 1185000
        });
      }, 300);
    });
  },

  async fetchGroundwaterData() {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          wells: [
            { id: 'w1', name: 'Merkez Kuyuları', lat: 37.78, lng: 29.10, extractionRate: 85, status: 'risky' },
            { id: 'w2', name: 'Pamukkale Kuyuları', lat: 37.92, lng: 29.12, extractionRate: 62, status: 'safe' },
            { id: 'w3', name: 'OSB Kuyuları', lat: 37.74, lng: 29.05, extractionRate: 93, status: 'critical' }
          ]
        });
      }, 350);
    });
  },

  async fetchIrrigationData() {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          zones: [
            { id: 'z1', name: 'Çürüksu Ovası', lat: 37.88, lng: 29.18, area: 12500, efficiency: 48 },
            { id: 'z2', name: 'Büyük Menderes', lat: 37.72, lng: 29.22, area: 18200, efficiency: 52 }
          ]
        });
      }, 450);
    });
  },

  async fetchIndustrialData() {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          zones: [
            { id: 'osb1', name: 'Denizli OSB', lat: 37.74, lng: 29.05, dailyUsage: 28000, recyclingRate: 35 },
            { id: 'osb2', name: 'Tekstil OSB', lat: 37.80, lng: 29.12, dailyUsage: 24000, recyclingRate: 28 }
          ]
        });
      }, 400);
    });
  }
};

function useRealTimeData(fetchFunction) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const result = await fetchFunction();
        setData(result);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };
    loadData();
  }, []);

  return { data, loading };
}

function App() {
  const [currentRoute, setCurrentRoute] = useState('dashboard');
  const [menuOpen, setMenuOpen] = useState(false);

  const routes = {
    dashboard: <Dashboard />,
    crisis: <CrisisAnalysis />,
    solutions: <ADSASolutions />,
    roadmap: <FutureRoadmap />,
    savings: <SavingsCalculator />,
    simulation: <SimulationTool />
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-cyan-50 to-green-50">
      <Header menuOpen={menuOpen} setMenuOpen={setMenuOpen} setCurrentRoute={setCurrentRoute} />
      <main className="pb-20 md:pb-8">
        {routes[currentRoute]}
      </main>
      <MobileNav currentRoute={currentRoute} setCurrentRoute={setCurrentRoute} />
    </div>
  );
}

function Header({ menuOpen, setMenuOpen, setCurrentRoute }) {
  return (
    <header className="bg-gradient-to-r from-blue-600 via-cyan-600 to-blue-700 text-white shadow-2xl sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <div className="bg-white/20 p-2 rounded-lg">
            <Droplets className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-xl font-bold">DESKİ × ADSA 2.0</h1>
            <p className="text-xs opacity-90">Akıllı Su Yönetim</p>
          </div>
        </div>
        <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden bg-white/20 p-2 rounded-lg">
          {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
        <nav className="hidden md:flex space-x-4 text-sm">
          <NavLink onClick={() => setCurrentRoute('dashboard')}>Dashboard</NavLink>
          <NavLink onClick={() => setCurrentRoute('crisis')}>Kriz</NavLink>
          <NavLink onClick={() => setCurrentRoute('solutions')}>Çözümler</NavLink>
          <NavLink onClick={() => setCurrentRoute('roadmap')}>Yol Haritası</NavLink>
          <NavLink onClick={() => setCurrentRoute('savings')}>Tasarruf</NavLink>
          <NavLink onClick={() => setCurrentRoute('simulation')}>Simülasyon</NavLink>
        </nav>
      </div>
      {menuOpen && (
        <nav className="md:hidden bg-blue-700 px-4 py-3 space-y-2">
          <MobileNavLink onClick={() => { setCurrentRoute('dashboard'); setMenuOpen(false); }}>Dashboard</MobileNavLink>
          <MobileNavLink onClick={() => { setCurrentRoute('crisis'); setMenuOpen(false); }}>Kriz</MobileNavLink>
          <MobileNavLink onClick={() => { setCurrentRoute('solutions'); setMenuOpen(false); }}>Çözümler</MobileNavLink>
          <MobileNavLink onClick={() => { setCurrentRoute('roadmap'); setMenuOpen(false); }}>Yol Haritası</MobileNavLink>
          <MobileNavLink onClick={() => { setCurrentRoute('savings'); setMenuOpen(false); }}>Tasarruf</MobileNavLink>
          <MobileNavLink onClick={() => { setCurrentRoute('simulation'); setMenuOpen(false); }}>Simülasyon</MobileNavLink>
        </nav>
      )}
    </header>
  );
}

function NavLink({ children, onClick }) {
  return <button onClick={onClick} className="hover:text-cyan-200 transition font-medium">{children}</button>;
}

function MobileNavLink({ children, onClick }) {
  return <button onClick={onClick} className="block w-full text-left py-2 hover:bg-blue-600 rounded px-2">{children}</button>;
}

function MobileNav({ currentRoute, setCurrentRoute }) {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-50">
      <div className="flex justify-around items-center py-2">
        <NavButton icon={<Home />} label="Ana" active={currentRoute === 'dashboard'} onClick={() => setCurrentRoute('dashboard')} />
        <NavButton icon={<AlertTriangle />} label="Kriz" active={currentRoute === 'crisis'} onClick={() => setCurrentRoute('crisis')} />
        <NavButton icon={<Zap />} label="Çözüm" active={currentRoute === 'solutions'} onClick={() => setCurrentRoute('solutions')} />
        <NavButton icon={<Target />} label="Yol" active={currentRoute === 'roadmap'} onClick={() => setCurrentRoute('roadmap')} />
        <NavButton icon={<Calculator />} label="Tasarruf" active={currentRoute === 'savings'} onClick={() => setCurrentRoute('savings')} />
        <NavButton icon={<Activity />} label="Sim" active={currentRoute === 'simulation'} onClick={() => setCurrentRoute('simulation')} />
      </div>
    </nav>
  );
}

function NavButton({ icon, label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center py-2 px-3 rounded-lg transition ${
        active ? 'text-blue-600 bg-blue-50' : 'text-gray-600'
      }`}
    >
      {React.cloneElement(icon, { className: 'w-5 h-5' })}
      <span className="text-xs mt-1">{label}</span>
    </button>
  );
}

function Dashboard() {
  const { data: damData, loading } = useRealTimeData(DataService.fetchDamLevels);
  const { data: usageData } = useRealTimeData(DataService.fetchWaterUsage);
  const { data: groundwater } = useRealTimeData(DataService.fetchGroundwaterData);
  const { data: irrigation } = useRealTimeData(DataService.fetchIrrigationData);
  const { data: industrial } = useRealTimeData(DataService.fetchIndustrialData);
  const [liveFlowRate, setLiveFlowRate] = useState(1250);

  useEffect(() => {
    const interval = setInterval(() => {
      setLiveFlowRate(prev => prev + (Math.random() * 100 - 50));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  if (loading) return <LoadingState />;

  const allSources = [
    ...(damData?.data || []).map(d => ({ ...d, type: 'dam' })),
    ...(groundwater?.wells || []).map(w => ({ ...w, name: w.name, currentLevel: w.extractionRate, type: 'well' })),
    ...(irrigation?.zones || []).map(z => ({ ...z, name: z.name, currentLevel: z.efficiency, status: z.efficiency > 50 ? 'safe' : 'risky', type: 'irrigation' })),
    ...(industrial?.zones || []).map(i => ({ ...i, name: i.name, currentLevel: i.recyclingRate, status: i.recyclingRate > 30 ? 'safe' : 'risky', type: 'industrial' }))
  ];

  const avgLevel = damData?.data.reduce((s, d) => s + d.currentLevel, 0) / damData?.data.length || 0;

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-3xl md:text-4xl font-bold text-blue-900 mb-2">Denizli Su Kaynakları</h2>
        <p className="text-gray-600 flex items-center justify-center gap-2">
          <Database className="w-4 h-4" />
          DSİ & DESKİ Canlı Verileri • {new Date().toLocaleTimeString('tr-TR')}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard icon={<Droplets />} title="Ort. Doluluk" value={`%${avgLevel.toFixed(0)}`} status={avgLevel < 50 ? 'critical' : 'normal'} />
        <StatCard icon={<Activity />} title="Günlük Tüketim" value={`${(usageData?.dailyConsumption / 1000).toFixed(0)}K m³`} status="normal" />
        <StatCard icon={<Gauge />} title="Anlık Akış" value={`${liveFlowRate.toFixed(0)} L/s`} status="normal" />
        <StatCard icon={<AlertCircle />} title="Kaçak Oranı" value={`%${usageData?.leakageRate || 0}`} status="critical" />
      </div>

      <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center justify-between">
          <span className="flex items-center">
            <MapPin className="w-6 h-6 mr-2 text-blue-600" />
            Tüm Su Varlıkları
          </span>
          <span className="text-sm font-normal">{allSources.length} Kaynak</span>
        </h3>
        <InteractiveMap sources={allSources} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <WaterSourcesList sources={damData?.data || []} />
        <UsageBreakdown sectors={usageData?.sectors || {}} />
      </div>
    </div>
  );
}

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
                      Seviye: <strong>%{src.currentLevel?.toFixed(0) || 'N/A'}</strong>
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

function WaterSourcesList({ sources }) {
  return (
    <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl p-6">
      <h3 className="text-lg font-bold text-gray-800 mb-4">Baraj ve Göller</h3>
      <div className="space-y-3">
        {sources.map((src) => (
          <div key={src.id} className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
            <div>
              <p className="font-semibold">{src.name}</p>
              <p className="text-xs text-gray-600">{(src.capacity / 1000000).toFixed(1)}M m³</p>
            </div>
            <p className={`text-2xl font-bold ${src.status === 'critical' ? 'text-red-600' : src.status === 'risky' ? 'text-orange-600' : 'text-green-600'}`}>
              %{src.currentLevel}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function UsageBreakdown({ sectors }) {
  const data = Object.entries(sectors).map(([key, value]) => ({
    name: key === 'residential' ? 'Konut' : key === 'industrial' ? 'Sanayi' : key === 'agricultural' ? 'Tarım' : 'Belediye',
    value
  }));

  const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b'];

  return (
    <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl p-6">
      <h3 className="text-lg font-bold text-gray-800 mb-4">Tüketim Dağılımı</h3>
      <ResponsiveContainer width="100%" height={250}>
        <PieChart>
          <Pie data={data} cx="50%" cy="50%" labelLine={false} label={({ name, value }) => `${name}: %${value}`} outerRadius={80} dataKey="value">
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

function StatCard({ icon, title, value, status }) {
  const bg = status === 'critical' ? 'from-red-500 to-orange-500' : 'from-blue-500 to-cyan-500';
  return (
    <div className={`bg-gradient-to-br ${bg} text-white rounded-2xl shadow-lg p-6 hover:scale-105 transition`}>
      <div className="flex items-center justify-between mb-2">
        <div className="bg-white/20 p-3 rounded-lg">{React.cloneElement(icon, { className: 'w-6 h-6' })}</div>
        {status === 'critical' && <AlertTriangle className="w-5 h-5 animate-pulse" />}
      </div>
      <p className="text-sm opacity-90 mb-1">{title}</p>
      <p className="text-3xl font-bold">{value}</p>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex items-center justify-center h-96">
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Veriler yükleniyor...</p>
      </div>
    </div>
  );
}

function CrisisAnalysis() {
  const { data: climate } = useRealTimeData(DataService.fetchClimateData);
  const { data: pop } = useRealTimeData(DataService.fetchPopulationData);

  return (
    <div className="container mx-auto px-4 py-6 space-y-8">
      <div className="text-center mb-8">
        <AlertTriangle className="w-16 h-16 mx-auto text-red-600 mb-4" />
        <h2 className="text-3xl font-bold text-blue-900 mb-2">Denizli Su Krizi - Nedenler</h2>
        <p className="text-gray-600">Bilimsel verilerle desteklenmiş analiz</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <CrisisCard icon={<Cloud />} title="İklim Değişikliği" desc="Son 5 yılda yağış %26 azaldı" impact="Çok Yüksek">
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={climate?.rainfallTrend || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="rainfall" stroke="#3b82f6" fill="#93c5fd" />
            </AreaChart>
          </ResponsiveContainer>
        </CrisisCard>

        <CrisisCard icon={<Sprout />} title="Tarımsal Sulama" desc="30,700 ha alanda %40-50 su kaybı" impact="Yüksek" />
        <CrisisCard icon={<Factory />} title="Sanayi (OSB)" desc="Günlük 52,000 m³ endüstriyel tüketim" impact="Orta" />
        <CrisisCard icon={<Users />} title="Nüfus Artışı" desc={`${pop?.current.toLocaleString()} → ${pop?.projection2030.toLocaleString()} (2030)`} impact="Orta" />
        <CrisisCard icon={<AlertCircle />} title="Altyapı Kayıpları" desc="3,200 km şebekede %32 kaçak" impact="Çok Yüksek" />
        <CrisisCard icon={<TrendingDown />} title="Yeraltı Su Düşüşü" desc="10 yılda 12 metre seviye kaybı" impact="Yüksek" />
      </div>

      <div className="bg-red-100 rounded-2xl p-8 text-center">
        <h3 className="text-2xl font-bold mb-4">Acil Müdahale Gerekli</h3>
        <p className="text-lg">2030'a kadar ciddi su sıkıntısı riski. ADSA 2.0 ile önlenebilir.</p>
      </div>
    </div>
  );
}

function CrisisCard({ icon, title, desc, impact, children }) {
  const colors = { 'Çok Yüksek': 'text-red-600', 'Yüksek': 'text-orange-600', 'Orta': 'text-yellow-600' };
  return (
    <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl p-6">
      <div className="flex items-start gap-4 mb-4">
        <div className="bg-blue-50 p-3 rounded-lg">
          {React.cloneElement(icon, { className: 'w-12 h-12 text-blue-600' })}
        </div>
        <div>
          <h3 className="text-xl font-bold mb-2">{title}</h3>
          <span className={`text-sm font-semibold ${colors[impact]} bg-red-50 px-3 py-1 rounded-full`}>Etki: {impact}</span>
        </div>
      </div>
      <p className="text-gray-700 mb-4">{desc}</p>
      {children}
    </div>
  );
}

function ADSASolutions() {
  const solutions = [
    { phase: 'Faz 1', icon: <Wifi />, title: 'Akıllı Sensör', problem: 'Gerçek zamanlı veri yok', action: '500+ IoT sensör', impact: '%15 erken uyarı', time: '3-6 ay' },
    { phase: 'Faz 1', icon: <Brain />, title: 'AI Kaçak Tespit', problem: '%32 su kaybı', action: 'ML ile anormal akış tespiti', impact: '%18-25 tasarruf', time: '2-4 ay' },
    { phase: 'Faz 2', icon: <TrendingUp />, title: 'Talep Tahmini', problem: 'Reaktif yönetim', action: '7 günlük tahmin', impact: '%12 enerji tasarrufu', time: '4-8 ay' },
    { phase: 'Faz 2', icon: <Bell />, title: 'Erken Uyarı', problem: 'Krizler reaktif', action: 'Otomatik alarm', impact: '48-72 saat önceden', time: '3-6 ay' },
    { phase: 'Faz 3', icon: <Zap />, title: 'Dinamik Fiyat', problem: 'Sabit tarife', action: 'Kademeli tarife', impact: '%8-12 azalma', time: '12+ ay' },
    { phase: 'Faz 3', icon: <Target />, title: 'Mobil App', problem: 'Halk pasif', action: 'Gamification', impact: '%5-8 tasarruf', time: '8-12 ay' }
  ];

  return (
    <div className="container mx-auto px-4 py-6 space-y-8">
      <div className="text-center mb-8">
        <Zap className="w-16 h-16 mx-auto text-blue-600 mb-4" />
        <h2 className="text-3xl font-bold text-blue-900 mb-2">ADSA 2.0 Çözümleri</h2>
        <p className="text-gray-600">Yapay Zeka destekli platform</p>
      </div>

      <div className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl p-8 text-white mb-8">
        <h3 className="text-2xl font-bold mb-4">ADSA Nedir?</h3>
        <p className="text-lg mb-4">IoT sensörler, AI ve büyük veri ile su kaynaklarını gerçek zamanlı izleyen platform.</p>
        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="bg-white/20 rounded-lg p-4">
            <Database className="w-8 h-8 mb-2" />
            <p className="font-semibold">500+ Sensör</p>
          </div>
          <div className="bg-white/20 rounded-lg p-4">
            <Brain className="w-8 h-8 mb-2" />
            <p className="font-semibold">AI Analiz</p>
          </div>
          <div className="bg-white/20 rounded-lg p-4">
            <TrendingUp className="w-8 h-8 mb-2" />
            <p className="font-semibold">%30+ Tasarruf</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {solutions.map((sol, idx) => (
          <div key={idx} className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl p-6">
            <div className="flex items-start gap-4 mb-4">
              <div className="bg-blue-50 p-3 rounded-lg">
                {React.cloneElement(sol.icon, { className: 'w-8 h-8 text-blue-600' })}
              </div>
              <div className="flex-1">
                <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded">{sol.phase}</span>
                <h3 className="text-xl font-bold mt-2">{sol.title}</h3>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <p><strong>Problem:</strong> {sol.problem}</p>
              <p><strong>Çözüm:</strong> {sol.action}</p>
              <p className="text-green-600 font-semibold"><strong>Etki:</strong> {sol.impact}</p>
              <p className="text-gray-500"><Clock className="w-4 h-4 inline mr-1" />{sol.time}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function FutureRoadmap() {
  const phases = [
    {
      phase: 'Faz 1: Temel Altyapı',
      duration: '0-6 ay',
      items: ['IoT sensör ağı kurulumu', 'Veri toplama platformu', 'AI kaçak tespit sistemi', 'Temel dashboard'],
      icon: <Wifi />
    },
    {
      phase: 'Faz 2: Gelişmiş Analiz',
      duration: '6-12 ay',
      items: ['Talep tahmin modelleri', 'Erken uyarı sistemi', 'Otomatik raporlama', 'Mobil uygulama beta'],
      icon: <Brain />
    },
    {
      phase: 'Faz 3: Toplumsal Entegrasyon',
      duration: '12-24 ay',
      items: ['Dinamik fiyatlandırma', 'Gamification sistemi', 'Toplumsal farkındalık', 'Tam entegrasyon'],
      icon: <Target />
    }
  ];

  return (
    <div className="container mx-auto px-4 py-6 space-y-8">
      <div className="text-center mb-8">
        <Target className="w-16 h-16 mx-auto text-blue-600 mb-4" />
        <h2 className="text-3xl font-bold text-blue-900 mb-2">Yol Haritası</h2>
        <p className="text-gray-600">24 aylık uygulama planı</p>
      </div>

      <div className="space-y-8">
        {phases.map((phase, idx) => (
          <div key={idx} className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                {React.cloneElement(phase.icon, { className: 'w-10 h-10 text-blue-600' })}
              </div>
              <div>
                <h3 className="text-2xl font-bold">{phase.phase}</h3>
                <p className="text-gray-600">{phase.duration}</p>
              </div>
            </div>
            <ul className="space-y-2 ml-16">
              {phase.items.map((item, i) => (
                <li key={i} className="flex items-center gap-2">
                  <ChevronRight className="w-5 h-5 text-blue-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function SavingsCalculator() {
  const [currentUsage, setCurrentUsage] = useState(185000);
  const [leakageRate, setLeakageRate] = useState(32);
  const [savings, setSavings] = useState({ leakage: 0, efficiency: 0, total: 0 });

  useEffect(() => {
    const leakageSavings = (currentUsage * leakageRate / 100) * 0.25; // %25 kaçak azaltma
    const efficiencySavings = currentUsage * 0.12; // %12 verimlilik
    setSavings({
      leakage: leakageSavings,
      efficiency: efficiencySavings,
      total: leakageSavings + efficiencySavings
    });
  }, [currentUsage, leakageRate]);

  return (
    <div className="container mx-auto px-4 py-6 space-y-8">
      <div className="text-center mb-8">
        <Calculator className="w-16 h-16 mx-auto text-blue-600 mb-4" />
        <h2 className="text-3xl font-bold text-blue-900 mb-2">Tasarruf Hesaplayıcı</h2>
        <p className="text-gray-600">ADSA 2.0 ile potansiyel tasarruflar</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl p-6">
          <h3 className="text-xl font-bold mb-4">Günlük Tüketim (m³)</h3>
          <input
            type="number"
            value={currentUsage}
            onChange={(e) => setCurrentUsage(Number(e.target.value))}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg text-2xl font-bold"
          />
        </div>

        <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl p-6">
          <h3 className="text-xl font-bold mb-4">Kaçak Oranı (%)</h3>
          <input
            type="number"
            value={leakageRate}
            onChange={(e) => setLeakageRate(Number(e.target.value))}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg text-2xl font-bold"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-green-500 to-emerald-600 text-white rounded-2xl shadow-xl p-6">
          <h3 className="text-lg font-semibold mb-2">Kaçak Azaltma</h3>
          <p className="text-4xl font-bold">{savings.leakage.toFixed(0)} m³/gün</p>
          <p className="text-sm opacity-90 mt-2">%25 kaçak azaltma ile</p>
        </div>

        <div className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white rounded-2xl shadow-xl p-6">
          <h3 className="text-lg font-semibold mb-2">Verimlilik Artışı</h3>
          <p className="text-4xl font-bold">{savings.efficiency.toFixed(0)} m³/gün</p>
          <p className="text-sm opacity-90 mt-2">%12 verimlilik ile</p>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-pink-600 text-white rounded-2xl shadow-xl p-6">
          <h3 className="text-lg font-semibold mb-2">Toplam Tasarruf</h3>
          <p className="text-4xl font-bold">{savings.total.toFixed(0)} m³/gün</p>
          <p className="text-sm opacity-90 mt-2">Yıllık: {(savings.total * 365 / 1000000).toFixed(1)}M m³</p>
        </div>
      </div>
    </div>
  );
}

function SimulationTool() {
  const [scenario, setScenario] = useState('current');
  const scenarios = {
    current: { name: 'Mevcut Durum', leakage: 32, efficiency: 48, consumption: 185000 },
    phase1: { name: 'Faz 1 Sonrası', leakage: 24, efficiency: 52, consumption: 175000 },
    phase2: { name: 'Faz 2 Sonrası', leakage: 18, efficiency: 58, consumption: 165000 },
    phase3: { name: 'Faz 3 Sonrası', leakage: 12, efficiency: 65, consumption: 155000 }
  };

  const current = scenarios[scenario];

  return (
    <div className="container mx-auto px-4 py-6 space-y-8">
      <div className="text-center mb-8">
        <Activity className="w-16 h-16 mx-auto text-blue-600 mb-4" />
        <h2 className="text-3xl font-bold text-blue-900 mb-2">Simülasyon Aracı</h2>
        <p className="text-gray-600">Farklı senaryoları karşılaştırın</p>
      </div>

      <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl p-6">
        <h3 className="text-xl font-bold mb-4">Senaryo Seçin</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(scenarios).map(([key, value]) => (
            <button
              key={key}
              onClick={() => setScenario(key)}
              className={`p-4 rounded-lg border-2 transition ${
                scenario === key
                  ? 'border-blue-600 bg-blue-50 text-blue-600'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <p className="font-semibold">{value.name}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl p-6">
          <h3 className="text-lg font-bold mb-4">Kaçak Oranı</h3>
          <div className="text-4xl font-bold text-red-600 mb-2">%{current.leakage}</div>
          <div className="w-full bg-gray-200 rounded-full h-4">
            <div
              className="bg-red-600 h-4 rounded-full"
              style={{ width: `${current.leakage}%` }}
            ></div>
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl p-6">
          <h3 className="text-lg font-bold mb-4">Verimlilik</h3>
          <div className="text-4xl font-bold text-green-600 mb-2">%{current.efficiency}</div>
          <div className="w-full bg-gray-200 rounded-full h-4">
            <div
              className="bg-green-600 h-4 rounded-full"
              style={{ width: `${current.efficiency}%` }}
            ></div>
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl p-6">
          <h3 className="text-lg font-bold mb-4">Günlük Tüketim</h3>
          <div className="text-4xl font-bold text-blue-600 mb-2">{(current.consumption / 1000).toFixed(0)}K</div>
          <p className="text-gray-600">m³/gün</p>
        </div>
      </div>

      <div className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl p-8 text-white">
        <h3 className="text-2xl font-bold mb-4">Tahmini Tasarruf</h3>
        <p className="text-3xl font-bold">
          {((scenarios.current.consumption - current.consumption) / 1000).toFixed(0)}K m³/gün
        </p>
        <p className="text-lg mt-2 opacity-90">
          Yıllık: {((scenarios.current.consumption - current.consumption) * 365 / 1000000).toFixed(1)}M m³
        </p>
      </div>
    </div>
  );
}

export default App;


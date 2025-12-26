import React, { useState, useEffect } from 'react';
import { Droplets, Activity, Gauge, AlertCircle, MapPin, Database, Bell, AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, BarChart, Bar, XAxis, YAxis, Legend } from 'recharts';
import { DataService } from '../services/dataService';
import { AnomalyDetectionService } from '../services/anomalyDetection';
import useRealTimeData from '../hooks/useRealTimeData';
import InteractiveMap from '../components/InteractiveMap';
import AdvancedMap from '../components/AdvancedMap';
import StatCard from '../components/StatCard';
import LoadingState from '../components/LoadingState';
import PDFExport from '../components/PDFExport';
import ComparisonChart from '../components/ComparisonChart';

function Dashboard() {
  const { data: damData, loading: damLoading } = useRealTimeData(DataService.fetchDamLevels, 2000);
  const { data: usageData, loading: usageLoading } = useRealTimeData(DataService.fetchWaterUsage, 2000);
  const { data: groundwater, loading: gwLoading } = useRealTimeData(DataService.fetchGroundwaterData, 2000);
  const { data: irrigation, loading: irrLoading } = useRealTimeData(DataService.fetchIrrigationData, 2000);
  const { data: industrial, loading: indLoading } = useRealTimeData(DataService.fetchIndustrialData, 2000);
  const { data: flowRateData, loading: flowRateLoading } = useRealTimeData(
    DataService.fetchFlowRate,
    2000 // Her 2 saniyede bir güncelle
  );
  const [alerts, setAlerts] = useState([]);
  const [alertsExpanded, setAlertsExpanded] = useState(true);

  // liveFlowRate değerini API'den gelen veriden al
  const liveFlowRate = flowRateData?.flowRate || 1250;

  useEffect(() => {
    if (damData && usageData) {
      const newAlerts = [];
      
      // Check for critical dam levels (Aralık 2025: Genel doluluk %20)
      damData.data.forEach(dam => {
        if (dam.currentLevel < 50) {
          newAlerts.push({
            id: `dam-${dam.id}`,
            type: 'critical',
            title: `${dam.name} Kritik Seviyede`,
            message: `Baraj seviyesi %${dam.currentLevel} - Acil müdahale gerekli${dam.note ? ` (${dam.note})` : ''}`,
            timestamp: new Date()
          });
        }
      });

      // Genel doluluk oranı %20'nin altındaysa uyarı
      const avgLevel = damData.data.reduce((s, d) => s + d.currentLevel, 0) / damData.data.length;
      if (avgLevel < 25) {
        newAlerts.push({
          id: 'overall-critical',
          type: 'critical',
          title: 'Genel Baraj Doluluk Oranı Alarm Veriyor',
          message: `Aralık 2025: Barajların genel doluluk oranı %${avgLevel.toFixed(0)} - Kritik seviyede`,
          timestamp: new Date()
        });
      }

      // Check for high leakage (Türkiye ortalaması %33.5, hedef %25)
      if (usageData.leakageRate > 25) {
        newAlerts.push({
          id: 'leakage-high',
          type: 'warning',
          title: 'Yüksek Kaçak Oranı',
          message: `Kaçak oranı %${usageData.leakageRate} - Türkiye ortalaması (%33.5) yüksek, hedef %25 (2028)`,
          timestamp: new Date()
        });
      }

      // Yeraltı suyu kullanımı uyarısı (%80)
      if (usageData.groundwaterUsage >= 80) {
        newAlerts.push({
          id: 'groundwater-high',
          type: 'warning',
          title: 'Yeraltı Suyu Bağımlılığı Yüksek',
          message: `İçme suyunun %${usageData.groundwaterUsage}'i yeraltı kuyularından - Sürdürülebilir değil`,
          timestamp: new Date()
        });
      }

      setAlerts(newAlerts);
    }
  }, [damData, usageData]);

  if (damLoading || usageLoading) return <LoadingState />;

  // Combine all sources for map
  const allSources = [
    ...(damData?.data || []).map(d => ({ ...d, type: 'dam' })),
    ...(groundwater?.wells || []).map(w => ({ ...w, name: w.name, currentLevel: w.extractionRate, type: 'well' })),
    ...(irrigation?.zones || []).map(z => ({ ...z, name: z.name, currentLevel: z.efficiency, status: z.efficiency > 50 ? 'safe' : 'risky', type: 'irrigation' })),
    ...(industrial?.zones || []).map(i => ({ ...i, name: i.name, currentLevel: i.recyclingRate, status: i.recyclingRate > 30 ? 'safe' : 'risky', type: 'industrial' }))
  ];

  // Aralık 2025: Genel doluluk oranı %20 (rapordaki veri)
  const avgLevel = damData?.data.reduce((s, d) => s + d.currentLevel, 0) / (damData?.data.length || 1) || 20;
  const dailyConsumption = usageData?.dailyConsumption || 0;
  const leakageRate = usageData?.leakageRate || 0;

  // Karşılaştırmalı veriler
  const comparisonData = [
    { name: 'Kaçak Oranı', denizli: leakageRate, turkiye: 33.5 },
    { name: 'Baraj Doluluk', denizli: avgLevel, turkiye: 45 },
    { name: 'Günlük Tüketim (m³)', denizli: Math.round(dailyConsumption / 1000), turkiye: 95 },
    { name: 'Yeraltı Suyu Kullanımı', denizli: usageData?.groundwaterUsage || 80, turkiye: 65 }
  ];

  return (
    <div id="dashboard-content" className="container mx-auto px-4 py-6 space-y-6">
      <div className="text-center mb-8">
        <div className="flex items-center justify-between mb-4">
          <div></div>
          <div className="flex items-center gap-2">
            <PDFExport elementId="dashboard-content" filename="denizli-su-raporu" />
          </div>
        </div>
        <h2 className="text-3xl md:text-4xl font-bold text-blue-900 dark:text-blue-100 mb-2">Denizli Su Kaynakları</h2>
        <p className="text-gray-600 dark:text-gray-400 flex items-center justify-center gap-2">
          <Database className="w-4 h-4" />
          {damData?.source} & {usageData?.source} Canlı Verileri • {new Date().toLocaleTimeString('tr-TR')}
        </p>
      </div>

      {/* Alerts - Kompakt */}
      {alerts.length > 0 && (
        <div className={`bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl border-2 border-red-200 dark:border-red-800 overflow-hidden ${alertsExpanded ? '' : 'pb-0'}`}>
          <button
            onClick={() => setAlertsExpanded(!alertsExpanded)}
            className={`w-full p-2 flex items-center justify-between hover:bg-red-50/50 dark:hover:bg-red-900/10 transition-colors ${alertsExpanded ? 'rounded-t-2xl' : 'rounded-2xl'}`}
          >
            <div className="flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
              <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200">
                Uyarılar
              </h3>
              <span className="bg-red-500 text-white text-xs font-bold px-1 py-0.5 rounded-full">
                {alerts.length}
              </span>
            </div>
            {alertsExpanded ? (
              <ChevronUp className="w-4 h-4 text-gray-600 dark:text-gray-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-gray-600 dark:text-gray-400" />
            )}
          </button>
          
          {alertsExpanded && (
            <div className="px-2 pb-2 space-y-1 max-h-[180px] overflow-y-auto">
              {alerts.map(alert => (
                <div
                  key={alert.id}
                  className={`p-1.5 rounded border-l-4 flex items-start gap-1.5 ${
                    alert.type === 'critical'
                      ? 'bg-red-50/50 dark:bg-red-900/10 border-red-500'
                      : 'bg-orange-50/50 dark:bg-orange-900/10 border-orange-500'
                  }`}
                >
                  <AlertTriangle className={`w-3 h-3 flex-shrink-0 mt-0.5 ${
                    alert.type === 'critical' ? 'text-red-600' : 'text-orange-600'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-xs text-gray-800 dark:text-gray-200 leading-tight">{alert.title}</h4>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5 leading-snug">{alert.message}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard 
          icon={<Droplets />} 
          title="Ort. Doluluk" 
          value={avgLevel} 
          animated={true}
          status={avgLevel < 50 ? 'critical' : 'normal'}
          subtitle={`${damData?.data.length || 0} baraj/göl`}
        />
        <StatCard 
          icon={<Activity />} 
          title="Günlük Tüketim" 
          value={dailyConsumption / 1000} 
          animated={true}
          status="normal"
          subtitle={`${usageData?.perCapitaConsumption || 0} L/kişi/gün • ${usageData?.activeSensors || 0} sensör`}
        />
        <StatCard 
          icon={<Gauge />} 
          title="Anlık Akış" 
          value={flowRateLoading ? 0 : liveFlowRate} 
          animated={true}
          status="normal"
          subtitle={flowRateData?.location || "Canlı veri"}
        />
        <StatCard 
          icon={<AlertCircle />} 
          title="Kaçak Oranı" 
          value={leakageRate} 
          animated={true}
          status="critical"
          subtitle={`Hedef: %25 (2028) • ${usageData?.networkLength || 0} km şebeke`}
        />
      </div>

      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl p-6">
        <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-4 flex items-center justify-between">
          <span className="flex items-center">
            <MapPin className="w-6 h-6 mr-2 text-blue-600" />
            Tüm Su Varlıkları
          </span>
          <span className="text-sm font-normal text-gray-600 dark:text-gray-400">{allSources.length} Kaynak</span>
        </h3>
        <AdvancedMap sources={allSources} />
      </div>

      {/* Karşılaştırmalı Analizler */}
      <ComparisonChart 
        data={comparisonData}
        title="Denizli vs Türkiye Ortalaması"
        unit="%"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <WaterSourcesList sources={damData?.data || []} />
        <UsageBreakdown sectors={usageData?.sectors || {}} />
      </div>
    </div>
  );
}

function WaterSourcesList({ sources }) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className={`bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl border-2 border-blue-200 dark:border-blue-800 overflow-hidden ${expanded ? '' : 'pb-0'}`}>
      <button
        onClick={() => setExpanded(!expanded)}
        className={`w-full p-2 flex items-center justify-between hover:bg-blue-50/50 dark:hover:bg-blue-900/10 transition-colors ${expanded ? 'rounded-t-2xl' : 'rounded-2xl'}`}
      >
        <div className="flex items-center gap-1.5 flex-wrap">
          <Droplets className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
          <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200">
            Baraj ve Göller
          </h3>
          <span className="text-xs text-gray-600 dark:text-gray-400">
            (Aralık 2025: Genel doluluk %20)
          </span>
          <span className="bg-blue-500 text-white text-xs font-bold px-1 py-0.5 rounded-full">
            {sources.length}
          </span>
        </div>
        {expanded ? (
          <ChevronUp className="w-4 h-4 text-gray-600 dark:text-gray-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-gray-600 dark:text-gray-400" />
        )}
      </button>
      
      {expanded && (
        <div className="px-2 pb-2 space-y-1">
          {sources.map((src) => (
            <div key={src.id} className={`p-1.5 rounded border-l-3 flex items-center justify-between ${
              src.status === 'critical' ? 'bg-red-50/50 dark:bg-red-900/10 border-red-500' : 
              src.status === 'risky' ? 'bg-orange-50/50 dark:bg-orange-900/10 border-orange-500' : 
              'bg-blue-50/50 dark:bg-blue-900/10 border-blue-500'
            }`}>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-xs text-gray-800 dark:text-gray-200 leading-tight">{src.name}</p>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">{(src.capacity / 1000000).toFixed(1)}M m³ kapasite</p>
                {src.note && (
                  <p className="text-xs text-orange-600 dark:text-orange-400 mt-0.5 italic leading-snug">{src.note}</p>
                )}
              </div>
              <p className={`text-base font-bold ml-2 flex-shrink-0 ${
                src.status === 'critical' ? 'text-red-600' : 
                src.status === 'risky' ? 'text-orange-600' : 
                'text-green-600'
              }`}>
                %{src.currentLevel}
              </p>
            </div>
          ))}
        </div>
      )}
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
    <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl p-6">
      <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-4">Tüketim Dağılımı</h3>
      <ResponsiveContainer width="100%" height={250}>
        <PieChart>
          <Pie 
            data={data} 
            cx="50%" 
            cy="50%" 
            labelLine={false} 
            label={({ name, value }) => `${name}: %${value}`} 
            outerRadius={80} 
            dataKey="value"
          >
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

export default Dashboard;


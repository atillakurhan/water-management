import React, { useMemo, useState } from 'react';
import { Droplets, Activity, Gauge, AlertCircle, MapPin, AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { DataService } from '../services/dataService';
import { averageLevel } from '../services/simulation';
import useRealTimeData from '../hooks/useRealTimeData';
import AdvancedMap from '../components/AdvancedMap';
import StatCard from '../components/StatCard';
import LoadingState from '../components/LoadingState';
import PDFExport from '../components/PDFExport';
import ComparisonChart from '../components/ComparisonChart';

const CRITICAL_LEVEL = 40;

function buildAlerts(dams, usage) {
  const alerts = dams
    .filter((dam) => dam.currentLevel < CRITICAL_LEVEL)
    .map((dam) => ({
      id: `dam-${dam.id}`,
      type: 'critical',
      title: `${dam.name} kritik seviyede`,
      message: `Doluluk %${dam.currentLevel}${dam.note ? `. ${dam.note}` : ''}`,
    }));

  if (usage.leakageRate > 25) {
    alerts.push({
      id: 'leakage',
      type: 'warning',
      title: 'Kaçak oranı hedefin üzerinde',
      message: `Oran %${usage.leakageRate}, 2028 hedefi %25`,
    });
  }
  if (usage.groundwaterUsage >= 80) {
    alerts.push({
      id: 'groundwater',
      type: 'warning',
      title: 'Yeraltı suyuna bağımlılık yüksek',
      message: `İçme suyunun %${usage.groundwaterUsage}'i kuyulardan geliyor`,
    });
  }
  return alerts;
}

function Dashboard() {
  const { data: damData, loading: damLoading } = useRealTimeData(DataService.fetchDamLevels);
  const { data: usageData, loading: usageLoading } = useRealTimeData(DataService.fetchWaterUsage);
  const { data: groundwater } = useRealTimeData(DataService.fetchGroundwaterData);
  const { data: irrigation } = useRealTimeData(DataService.fetchIrrigationData);
  const { data: industrial } = useRealTimeData(DataService.fetchIndustrialData);
  const { data: flowRateData } = useRealTimeData(DataService.fetchFlowRate, 4000);
  const [alertsExpanded, setAlertsExpanded] = useState(true);

  const alerts = useMemo(
    () => (damData && usageData ? buildAlerts(damData.data, usageData) : []),
    [damData, usageData],
  );

  if (damLoading || usageLoading) return <LoadingState />;

  // Haritada hepsi aynı listede gösterilir
  const allSources = [
    ...(damData?.data || []).map(d => ({ ...d, type: 'dam' })),
    ...(groundwater?.wells || []).map(w => ({ ...w, name: w.name, currentLevel: w.extractionRate, type: 'well' })),
    ...(irrigation?.zones || []).map(z => ({ ...z, name: z.name, currentLevel: z.efficiency, type: 'irrigation' })),
    ...(industrial?.zones || []).map(i => ({ ...i, name: i.name, currentLevel: i.recyclingRate, type: 'industrial' }))
  ];

  const dams = damData?.data || [];
  const avgLevel = averageLevel(dams);
  const { dailyConsumption, leakageRate, perCapitaConsumption, activeSensors, networkLength, groundwaterUsage } = usageData;

  const comparisonData = [
    { name: 'Kaçak oranı', denizli: leakageRate, turkiye: 33.5 },
    { name: 'Baraj doluluğu', denizli: avgLevel, turkiye: 45, higherIsBetter: true },
    { name: 'Yeraltı suyu kullanımı', denizli: groundwaterUsage, turkiye: 65 },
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
        <p className="text-gray-600 dark:text-gray-400">Baraj, kuyu, sulama ve sanayi tek ekranda</p>
      </div>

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
          title="Ortalama Doluluk"
          value={avgLevel}
          animated={true}
          status={avgLevel < CRITICAL_LEVEL ? 'critical' : 'normal'}
          subtitle={`${dams.length} baraj ve göl, kapasiteye göre`}
        />
        <StatCard
          icon={<Activity />}
          title="Günlük Tüketim"
          value={dailyConsumption / 1000}
          animated={true}
          status="normal"
          subtitle={`Kişi başı ${perCapitaConsumption} L • ${activeSensors} sensör`}
        />
        <StatCard
          icon={<Gauge />}
          title="Anlık Akış"
          value={flowRateData?.flowRate || 0}
          animated={true}
          status="normal"
          subtitle={flowRateData?.location}
        />
        <StatCard
          icon={<AlertCircle />}
          title="Kaçak Oranı"
          value={leakageRate}
          animated={true}
          status="critical"
          subtitle={`Hedef: %25 (2028) • ${networkLength} km şebeke`}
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

      <ComparisonChart
        data={comparisonData}
        title="Denizli ve Türkiye ortalaması"
        unit="%"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <WaterSourcesList sources={dams} />
        <UsageBreakdown sectors={usageData.sectors} />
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
            <div key={src.id} className={`p-1.5 rounded border-l-4 flex items-center justify-between ${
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

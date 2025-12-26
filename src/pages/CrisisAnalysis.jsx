import React from 'react';
import { AlertTriangle, Cloud, Sprout, Factory, Users, AlertCircle, TrendingDown } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { DataService } from '../services/dataService';
import useRealTimeData from '../hooks/useRealTimeData';
import LoadingState from '../components/LoadingState';
import PDFExport from '../components/PDFExport';

function CrisisAnalysis() {
  const { data: climate, loading: climateLoading } = useRealTimeData(DataService.fetchClimateData);
  const { data: pop, loading: popLoading } = useRealTimeData(DataService.fetchPopulationData);
  const { data: usage, loading: usageLoading } = useRealTimeData(DataService.fetchWaterUsage);
  const { data: irrigation, loading: irrigationLoading } = useRealTimeData(DataService.fetchIrrigationData);

  if (climateLoading || popLoading || usageLoading || irrigationLoading) return <LoadingState />;

  return (
    <div id="crisis-analysis-content" className="container mx-auto px-4 py-6 space-y-8">
      <div className="text-center mb-8">
        <div className="flex items-center justify-end mb-4">
          <PDFExport elementId="crisis-analysis-content" filename="kriz-analizi-raporu" />
        </div>
        <AlertTriangle className="w-16 h-16 mx-auto text-red-600 dark:text-red-400 mb-4" />
        <h2 className="text-3xl font-bold text-blue-900 dark:text-blue-100 mb-2">Denizli Su Krizi - Nedenler</h2>
        <p className="text-gray-600 dark:text-gray-400">Bilimsel verilerle desteklenmiş analiz • {climate?.source} & {pop?.source}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <CrisisCard 
          icon={<Cloud />} 
          title="İklim Değişikliği" 
          desc={`Son 6 yılda yağış %${((climate?.rainfallTrend[0]?.rainfall - climate?.rainfallTrend[climate?.rainfallTrend.length - 1]?.rainfall) / climate?.rainfallTrend[0]?.rainfall * 100).toFixed(0)} azaldı`} 
          impact="Çok Yüksek"
          source={climate?.source}
        >
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={climate?.rainfallTrend || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" />
              <YAxis 
                label={{ value: 'Yağış (mm)', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip 
                formatter={(value) => [`${value} mm`, 'Yağış']}
                labelFormatter={(label) => `Yıl: ${label}`}
              />
              <Area type="monotone" dataKey="rainfall" stroke="#3b82f6" fill="#93c5fd" name="Yağış (mm)" />
            </AreaChart>
          </ResponsiveContainer>
          <div className="mt-2 text-xs text-gray-600 dark:text-gray-400">
            <p>Kuraklık İndeksi: {(climate?.droughtIndex * 100).toFixed(0)}%</p>
            <p>Buharlaşma: {climate?.evaporationRate} mm/yıl</p>
          </div>
        </CrisisCard>

        <CrisisCard 
          icon={<Sprout />} 
          title="Tarımsal Sulama" 
          desc={`${irrigation?.zones?.reduce((sum, z) => sum + z.area, 0).toLocaleString() || '30,700'} ha alanda ortalama %${irrigation?.zones ? (100 - Math.round(irrigation.zones.reduce((sum, z) => sum + z.efficiency, 0) / irrigation.zones.length)) : 52} su kaybı`} 
          impact="Yüksek"
          source="DSİ"
        >
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={irrigation?.zones?.map(z => ({
              name: z.name.length > 10 ? z.name.substring(0, 10) + '...' : z.name,
              'Verimlilik (%)': Math.round(z.efficiency),
              'Kayıp (%)': Math.round(100 - z.efficiency)
            })) || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis 
                label={{ value: 'Yüzde (%)', angle: -90, position: 'insideLeft' }}
                domain={[0, 100]}
              />
              <Tooltip 
                formatter={(value) => [`%${value}`, '']}
                labelFormatter={(label) => label}
              />
              <Bar dataKey="Verimlilik (%)" fill="#10b981" name="Verimlilik (%)" />
              <Bar dataKey="Kayıp (%)" fill="#ef4444" name="Kayıp (%)" />
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
            {irrigation?.zones?.map((zone, idx) => (
              <div key={idx} className="bg-gray-50 dark:bg-gray-700/50 p-2 rounded">
                <p className="font-semibold text-gray-800 dark:text-gray-200">{zone.name}</p>
                <p className="text-gray-600 dark:text-gray-400">{zone.area.toLocaleString()} ha</p>
                <p className={`font-semibold ${zone.efficiency > 50 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                  Verimlilik: %{zone.efficiency}
                </p>
              </div>
            ))}
          </div>
        </CrisisCard>
        
        <CrisisCard 
          icon={<Factory />} 
          title="Sanayi (OSB)" 
          desc={`Günlük ${((usage?.sectors?.industrial || 0) * usage?.dailyConsumption / 100).toLocaleString()} m³ endüstriyel tüketim`} 
          impact="Orta"
          source="DESKİ"
        />
        
        <CrisisCard 
          icon={<Users />} 
          title="Nüfus Artışı" 
          desc={`${pop?.current.toLocaleString()} → ${pop?.projection2030.toLocaleString()} (2030) • %${pop?.growthRate}/yıl`} 
          impact="Orta"
          source={pop?.source}
        />
        
        <CrisisCard 
          icon={<AlertCircle />} 
          title="Altyapı Kayıpları" 
          desc={`${usage?.networkLength || 0} km şebekede %${usage?.leakageRate || 0} kaçak`} 
          impact="Çok Yüksek"
          source="DESKİ"
        />
        
        <CrisisCard 
          icon={<TrendingDown />} 
          title="Yeraltı Su Düşüşü" 
          desc="10 yılda 12 metre seviye kaybı • Aşırı çekim" 
          impact="Yüksek"
          source="DESKİ"
        />
      </div>

      <div className="bg-red-100 dark:bg-red-900/30 border-2 border-red-300 dark:border-red-700 rounded-2xl p-8 text-center">
        <h3 className="text-2xl font-bold mb-4 text-red-800 dark:text-red-300">⚠️ Acil Müdahale Gerekli</h3>
        <p className="text-lg text-red-700 dark:text-red-300 mb-2">
          2030'a kadar ciddi su sıkıntısı riski. ADSA 2.0 ile önlenebilir.
        </p>
        <p className="text-sm text-red-600 dark:text-red-400">
          Tahmini su açığı: ~{((pop?.projection2030 - pop?.current) * 0.15).toFixed(0)}K m³/gün
        </p>
      </div>
    </div>
  );
}

function CrisisCard({ icon, title, desc, impact, source, children }) {
  const colors = { 
    'Çok Yüksek': 'text-red-600 dark:text-red-400', 
    'Yüksek': 'text-orange-600 dark:text-orange-400', 
    'Orta': 'text-yellow-600 dark:text-yellow-400' 
  };
  return (
    <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl p-6">
      <div className="flex items-start gap-4 mb-4">
        <div className="bg-blue-50 dark:bg-blue-900/30 p-3 rounded-lg">
          {React.cloneElement(icon, { className: 'w-12 h-12 text-blue-600 dark:text-blue-400' })}
        </div>
        <div className="flex-1">
          <h3 className="text-xl font-bold mb-2 text-gray-800 dark:text-gray-200">{title}</h3>
          <span className={`text-sm font-semibold ${colors[impact]} bg-red-50 dark:bg-red-900/30 px-3 py-1 rounded-full`}>
            Etki: {impact}
          </span>
        </div>
      </div>
      <p className="text-gray-700 dark:text-gray-300 mb-4">{desc}</p>
      {source && <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Kaynak: {source}</p>}
      {children}
    </div>
  );
}

export default CrisisAnalysis;


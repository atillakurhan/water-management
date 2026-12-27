import React, { useState } from 'react';
import { Factory, TrendingUp, TrendingDown, AlertTriangle, Target, Zap, BarChart3, Award, Droplets } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { DataService } from '../services/dataService';
import useRealTimeData from '../hooks/useRealTimeData';
import LoadingState from '../components/LoadingState';
import PDFExport from '../components/PDFExport';
import { useTheme } from '../contexts/ThemeContext';

function IndustryPanel() {
  const { data: industrialData, loading } = useRealTimeData(DataService.fetchIndustrialData);
  const { data: usageData } = useRealTimeData(DataService.fetchWaterUsage);
  const { theme } = useTheme();

  const [selectedZone, setSelectedZone] = useState(0);

  const isDark = theme === 'dark';
  const textColor = isDark ? '#e5e7eb' : '#374151';
  const gridColor = isDark ? '#4b5563' : '#e5e7eb';

  if (loading) return <LoadingState />;

  if (!industrialData) {
    return (
      <div className="container mx-auto px-4 py-6">
        <div className="text-center">
          <Factory className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Veri yükleniyor...</p>
        </div>
      </div>
    );
  }

  const zones = industrialData.zones || [];

  if (zones.length === 0) {
    return (
      <div className="container mx-auto px-4 py-6">
        <div className="text-center">
          <Factory className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Endüstri verisi yükleniyor...</p>
        </div>
      </div>
    );
  }

  const currentZone = zones[selectedZone] || zones[0];

  if (!currentZone) {
    return <LoadingState />;
  }

  // Benchmarking data
  const benchmarkingData = zones.map((zone, idx) => ({
    name: zone?.name || `Bölge ${idx + 1}`,
    'Günlük kullanım (bin m³)': (zone?.dailyUsage || 0) / 1000,
    'Geri dönüşüm (%)': zone?.recyclingRate || 0,
    'Hedef (%)': 60
  }));

  // Efficiency radar data
  const efficiencyData = [
    {
      subject: 'Geri Dönüşüm',
      current: currentZone?.recyclingRate || 0,
      target: 60,
      industry: 45
    },
    {
      subject: 'Verimlilik',
      current: 75,
      target: 85,
      industry: 70
    },
    {
      subject: 'Optimizasyon',
      current: 65,
      target: 80,
      industry: 60
    },
    {
      subject: 'Sürdürülebilirlik',
      current: 70,
      target: 90,
      industry: 65
    }
  ];

  const recommendations = [
    {
      icon: <Zap />,
      title: 'Gri Su Sistemi Kurulumu',
      impact: 'Yüksek',
      savings: `${((currentZone?.dailyUsage || 0) * 0.15).toFixed(0)} m³/gün`,
      cost: 'Orta',
      roi: '18 ay'
    },
    {
      icon: <Target />,
      title: 'Kapalı Devre Soğutma',
      impact: 'Orta',
      savings: `${((currentZone?.dailyUsage || 0) * 0.08).toFixed(0)} m³/gün`,
      cost: 'Yüksek',
      roi: '24 ay'
    },
    {
      icon: <TrendingUp />,
      title: 'Tüketim Optimizasyonu',
      impact: 'Yüksek',
      savings: `${((currentZone?.dailyUsage || 0) * 0.12).toFixed(0)} m³/gün`,
      cost: 'Düşük',
      roi: '6 ay'
    }
  ];

  return (
    <div id="industry-panel-content" className="container mx-auto px-4 py-6 space-y-6">
      <div className="text-center mb-8">
        <div className="flex items-center justify-end mb-4">
          <PDFExport elementId="industry-panel-content" filename="endustri-paneli-raporu" />
        </div>
        <Factory className="w-16 h-16 mx-auto text-blue-600 dark:text-blue-400 mb-4" />
        <h2 className="text-3xl font-bold text-blue-900 dark:text-blue-100 mb-2">Endüstri / OSB Paneli</h2>
        <p className="text-gray-600 dark:text-gray-400">Benchmarking, optimizasyon ve sürdürülebilirlik</p>
      </div>

      {/* Zone Selector */}
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl p-6">
        <h3 className="text-lg font-bold mb-4 text-gray-800 dark:text-gray-200">Bölge Seçin</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {zones.map((zone, idx) => (
            <button
              key={zone?.id || idx}
              onClick={() => setSelectedZone(idx)}
              className={`p-4 rounded-lg border-2 transition ${
                selectedZone === idx
                  ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-white dark:bg-gray-700/50 text-gray-800 dark:text-gray-200'
              }`}
            >
              <p className="font-semibold">{zone?.name || `Bölge ${idx + 1}`}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {((zone?.dailyUsage || 0) / 1000).toFixed(0)}K m³/gün
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Current Zone Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Droplets className="w-5 h-5 text-blue-500" />
            <span className="text-sm text-gray-600 dark:text-gray-400">Günlük Kullanım</span>
          </div>
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {((currentZone?.dailyUsage || 0) / 1000).toFixed(1)}K
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">m³/gün</p>
        </div>
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-5 h-5 text-green-500" />
            <span className="text-sm text-gray-600 dark:text-gray-400">Geri Dönüşüm</span>
          </div>
          <p className="text-2xl font-bold text-green-600 dark:text-green-400">
            %{currentZone?.recyclingRate || 0}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {(currentZone?.recyclingRate || 0) < 60 ? '↓ Hedef: %60' : '✓ İyi'}
          </p>
        </div>
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-5 h-5 text-purple-500" />
            <span className="text-sm text-gray-600 dark:text-gray-400">Verimlilik</span>
          </div>
          <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">%75</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">Endüstri ortalaması: %70</p>
        </div>
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Award className="w-5 h-5 text-yellow-500" />
            <span className="text-sm text-gray-600 dark:text-gray-400">Sanayideki pay</span>
          </div>
          <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
            %{Math.round((currentZone.dailyUsage / zones.reduce((sum, z) => sum + z.dailyUsage, 0)) * 100)}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">{zones.length} bölge içinde</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Benchmarking Chart */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl p-6">
          <h3 className="text-lg font-bold mb-4 text-gray-800 dark:text-gray-200">Bölgeler Arası Karşılaştırma</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={benchmarkingData}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="name" tick={{ fill: textColor }} />
              <YAxis tick={{ fill: textColor }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? '#1f2937' : '#ffffff',
                  border: isDark ? '1px solid #4b5563' : '1px solid #e5e7eb',
                  color: textColor
                }}
                labelStyle={{ color: textColor }}
              />
              <Legend wrapperStyle={{ color: textColor }} />
              <Bar dataKey="Günlük kullanım (bin m³)" fill="#3b82f6" />
              <Bar dataKey="Geri dönüşüm (%)" fill="#10b981" />
              <Bar dataKey="Hedef (%)" fill="#f59e0b" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Efficiency Chart */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl p-6">
          <h3 className="text-lg font-bold mb-4 text-gray-800 dark:text-gray-200">Verimlilik Analizi</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={efficiencyData}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="subject" tick={{ fill: textColor }} />
              <YAxis domain={[0, 100]} tick={{ fill: textColor }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? '#1f2937' : '#ffffff',
                  border: isDark ? '1px solid #4b5563' : '1px solid #e5e7eb',
                  color: textColor
                }}
                labelStyle={{ color: textColor }}
              />
              <Legend wrapperStyle={{ color: textColor }} />
              <Bar dataKey="current" fill="#3b82f6" name="Mevcut" />
              <Bar dataKey="target" fill="#10b981" name="Hedef" />
              <Bar dataKey="industry" fill="#f59e0b" name="Endüstri Ort." />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl p-6">
        <h3 className="text-lg font-bold mb-4 text-gray-800 dark:text-gray-200 flex items-center gap-2">
          <Zap className="w-5 h-5 text-blue-500" />
          Öneriler
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {recommendations.map((rec, idx) => (
            <div key={idx} className="p-4 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/30 dark:to-cyan-900/30 rounded-lg border border-blue-200 dark:border-blue-700">
              <div className="flex items-center gap-2 mb-2">
                {React.cloneElement(rec.icon, { className: 'w-5 h-5 text-blue-600 dark:text-blue-400' })}
                <h4 className="font-semibold text-gray-800 dark:text-gray-200">{rec.title}</h4>
              </div>
              <div className="space-y-1 text-sm">
                <p className="text-green-600 dark:text-green-400 font-semibold">
                  Tasarruf: {rec.savings}
                </p>
                <p className="text-gray-600 dark:text-gray-400">
                  Etki: <span className={`font-semibold ${
                    rec.impact === 'Yüksek' ? 'text-red-600 dark:text-red-400' : 'text-orange-600 dark:text-orange-400'
                  }`}>{rec.impact}</span>
                </p>
                <p className="text-gray-600 dark:text-gray-400">
                  Maliyet: {rec.cost} • ROI: {rec.roi}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default IndustryPanel;

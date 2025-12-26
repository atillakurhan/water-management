import React, { useState, useEffect } from 'react';
import { Calculator, TrendingUp, Droplets, Zap } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { DataService } from '../services/dataService';
import useRealTimeData from '../hooks/useRealTimeData';
import LoadingState from '../components/LoadingState';
import PDFExport from '../components/PDFExport';

function SavingsCalculator() {
  const { data: usageData, loading } = useRealTimeData(DataService.fetchWaterUsage);
  const [currentUsage, setCurrentUsage] = useState(185000);
  const [leakageRate, setLeakageRate] = useState(32);
  const [savings, setSavings] = useState(null);

  useEffect(() => {
    if (usageData) {
      setCurrentUsage(parseFloat(usageData.dailyConsumption.toFixed(2)));
      setLeakageRate(parseFloat(usageData.leakageRate.toFixed(2)));
    }
  }, [usageData]);

  useEffect(() => {
    const calculated = DataService.calculateSavings(currentUsage, leakageRate, {
      leakageReduction: 0.25,  // 25% kaçak azaltma
      efficiencyGain: 0.12,   // 12% verimlilik artışı
      greywaterReuse: 0.08,   // 8% gri su geri dönüşümü
      smartIrrigation: 0.15   // 15% akıllı sulama
    });
    setSavings(calculated);
  }, [currentUsage, leakageRate]);

  if (loading || !savings) return <LoadingState />;

  // Calculate correct values
  const currentLeakage = (currentUsage * leakageRate / 100);
  const currentNetUsage = currentUsage - currentLeakage;
  
  const newLeakage = currentLeakage - savings.leakageSavings;
  const newNetUsage = savings.newUsage;
  const newTotalConsumption = newNetUsage + newLeakage;

  const chartData = [
    {
      name: 'Mevcut',
      Tüketim: Math.round(currentUsage / 1000),
      Kaçak: Math.round(currentLeakage / 1000),
      'Net Kullanım': Math.round(currentNetUsage / 1000)
    },
    {
      name: 'ADSA 2.0 Sonrası',
      Tüketim: Math.round(newTotalConsumption / 1000),
      Kaçak: Math.round(newLeakage / 1000),
      'Net Kullanım': Math.round(newNetUsage / 1000)
    }
  ];

  return (
    <div id="savings-calculator-content" className="container mx-auto px-4 py-6 space-y-8">
      <div className="text-center mb-8">
        <div className="flex items-center justify-end mb-4">
          <PDFExport elementId="savings-calculator-content" filename="tasarruf-hesaplayici-raporu" />
        </div>
        <Calculator className="w-16 h-16 mx-auto text-blue-600 dark:text-blue-400 mb-4" />
        <h2 className="text-3xl font-bold text-blue-900 dark:text-blue-100 mb-2">Tasarruf Hesaplayıcı</h2>
        <p className="text-gray-600 dark:text-gray-400">ADSA 2.0 ile potansiyel tasarruflar ve AI önerileri</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl p-6">
          <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-200">Günlük Tüketim (m³)</h3>
          <input
            type="number"
            step="0.01"
            value={currentUsage}
            onChange={(e) => {
              const val = parseFloat(e.target.value) || 0;
              setCurrentUsage(parseFloat(val.toFixed(2)));
            }}
            onBlur={(e) => {
              const val = parseFloat(e.target.value) || 0;
              setCurrentUsage(parseFloat(val.toFixed(2)));
            }}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg text-2xl font-bold bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 focus:ring-2 focus:ring-blue-500"
          />
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Kaynak: {usageData?.source}</p>
        </div>

        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl p-6">
          <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-200">Kaçak Oranı (%)</h3>
          <input
            type="number"
            step="0.01"
            value={leakageRate}
            onChange={(e) => {
              const val = parseFloat(e.target.value) || 0;
              setLeakageRate(parseFloat(val.toFixed(2)));
            }}
            onBlur={(e) => {
              const val = parseFloat(e.target.value) || 0;
              setLeakageRate(parseFloat(val.toFixed(2)));
            }}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg text-2xl font-bold bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 focus:ring-2 focus:ring-blue-500"
          />
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Mevcut: %{usageData?.leakageRate ? usageData.leakageRate.toFixed(2) : usageData?.leakageRate}</p>
        </div>
      </div>

      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl p-6">
        <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-200">Mevcut vs Potansiyel Kullanım</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis 
              label={{ value: 'm³ (bin)', angle: -90, position: 'insideLeft' }}
              tickFormatter={(value) => `${value}K`}
            />
            <Tooltip 
              formatter={(value) => [`${value}K m³`, '']}
              labelFormatter={(label) => label}
            />
            <Legend />
            <Bar dataKey="Tüketim" fill="#3b82f6" name="Toplam Tüketim" />
            <Bar dataKey="Kaçak" fill="#ef4444" name="Kaçak" />
            <Bar dataKey="Net Kullanım" fill="#10b981" name="Net Kullanım" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-green-500 to-emerald-600 text-white rounded-2xl shadow-xl p-6">
          <Droplets className="w-8 h-8 mb-2" />
          <h3 className="text-lg font-semibold mb-2">Kaçak Azaltma</h3>
          <p className="text-4xl font-bold">{savings.leakageSavings.toFixed(0)}</p>
          <p className="text-sm opacity-90 mt-2">m³/gün • %25 azaltma</p>
        </div>

        <div className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white rounded-2xl shadow-xl p-6">
          <TrendingUp className="w-8 h-8 mb-2" />
          <h3 className="text-lg font-semibold mb-2">Verimlilik Artışı</h3>
          <p className="text-4xl font-bold">{savings.efficiencySavings.toFixed(0)}</p>
          <p className="text-sm opacity-90 mt-2">m³/gün • %12 artış</p>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-pink-600 text-white rounded-2xl shadow-xl p-6">
          <Zap className="w-8 h-8 mb-2" />
          <h3 className="text-lg font-semibold mb-2">Gri Su & Sulama</h3>
          <p className="text-4xl font-bold">{(savings.greywaterSavings + savings.irrigationSavings).toFixed(0)}</p>
          <p className="text-sm opacity-90 mt-2">m³/gün • %8+%15</p>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-red-600 text-white rounded-2xl shadow-xl p-6">
          <Calculator className="w-8 h-8 mb-2" />
          <h3 className="text-lg font-semibold mb-2">Toplam Tasarruf</h3>
          <p className="text-4xl font-bold">{savings.totalSavings.toFixed(0)}</p>
          <p className="text-sm opacity-90 mt-2">
            m³/gün • %{savings.savingsPercentage.toFixed(1)}
          </p>
          <p className="text-xs opacity-75 mt-1">
            Yıllık: {(savings.totalSavings * 365 / 1000000).toFixed(1)}M m³
          </p>
        </div>
      </div>

      <div className="bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-200 dark:border-blue-700 rounded-2xl p-6">
        <h3 className="text-xl font-bold text-blue-900 dark:text-blue-100 mb-4">AI Önerileri</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
            <h4 className="font-semibold text-blue-600 dark:text-blue-400 mb-2">💡 Gri Su Geri Dönüşümü</h4>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              Konutlarda banyo ve mutfak sularının geri dönüşümü ile 
              <strong> {savings.greywaterSavings.toFixed(0)} m³/gün</strong> tasarruf.
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
            <h4 className="font-semibold text-green-600 dark:text-green-400 mb-2">🌱 Akıllı Sulama</h4>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              IoT sensörlü damla sulama sistemleri ile 
              <strong> {savings.irrigationSavings.toFixed(0)} m³/gün</strong> tasarruf.
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
            <h4 className="font-semibold text-red-600 dark:text-red-400 mb-2">🔧 Kaçak Onarımı</h4>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              AI tespit edilen kaçakların hızlı onarımı ile 
              <strong> {savings.leakageSavings.toFixed(0)} m³/gün</strong> tasarruf.
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
            <h4 className="font-semibold text-purple-600 dark:text-purple-400 mb-2">⚡ Sistem Optimizasyonu</h4>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              Pompa ve dağıtım optimizasyonu ile 
              <strong> {savings.efficiencySavings.toFixed(0)} m³/gün</strong> tasarruf.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SavingsCalculator;


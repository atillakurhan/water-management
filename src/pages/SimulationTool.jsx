import React, { useMemo, useState } from 'react';
import { Activity, TrendingDown, TrendingUp, Target, Cloud, AlertTriangle, Droplets } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, AreaChart, Area } from 'recharts';
import { DataService, USAGE } from '../services/dataService';
import { daysUntilEmpty, predictDamLevel, simulateDrought } from '../services/simulation';
import useRealTimeData from '../hooks/useRealTimeData';
import PDFExport from '../components/PDFExport';

function SimulationTool() {
  const [scenario, setScenario] = useState('current');
  const { data: climate } = useRealTimeData(DataService.fetchClimate);
  const { data: dams } = useRealTimeData(DataService.fetchDams);

  const scenarios = {
    current: {
      name: 'Mevcut Durum',
      leakage: USAGE.leakageRate,
      efficiency: 48,
      consumption: USAGE.dailyConsumption,
      greywater: 0,
      smartIrrigation: 0
    },
    phase1: {
      name: 'Faz 1 Sonrası (6 ay)',
      leakage: 21,
      efficiency: 52,
      consumption: Math.round(USAGE.dailyConsumption * 0.95),
      greywater: 0,
      smartIrrigation: 0
    },
    phase2: {
      name: 'Faz 2 Sonrası (12 ay)',
      leakage: 17,
      efficiency: 58,
      consumption: Math.round(USAGE.dailyConsumption * 0.89),
      greywater: 5,
      smartIrrigation: 8
    },
    phase3: {
      name: 'Faz 3 Sonrası (24 ay)',
      leakage: 12,
      efficiency: 65,
      consumption: Math.round(USAGE.dailyConsumption * 0.84),
      greywater: 8,
      smartIrrigation: 15
    }
  };

  const current = scenarios[scenario];
  const baseline = scenarios.current;

  // Tek bir yıl yanıltmasın diye son on yılın ortalaması kullanılır.
  const rainfall = useMemo(() => {
    if (!climate) return null;
    const years = climate.slice(-10);
    return years.reduce((sum, y) => sum + y.rainfall, 0) / years.length;
  }, [climate]);
  const akbas = dams?.find((d) => d.id === 'akbas');
  const droughtSimulation = useMemo(() => (rainfall ? simulateDrought(rainfall, 0.05, 10) : null), [rainfall]);
  const damPrediction = useMemo(() => {
    if (!akbas) return null;
    const dailyConsumption = USAGE.treatmentCapacity * (current.consumption / baseline.consumption);
    const water = { level: akbas.currentLevel, capacity: akbas.capacity, dailyConsumption };
    return { days: Math.round(daysUntilEmpty(water)), series: predictDamLevel({ ...water, annualRainfall: 0, days: 240 }) };
  }, [akbas, current.consumption, baseline.consumption]);

  const projectionData = Object.entries(scenarios).map(([key, value]) => ({
    name: value.name,
    Tüketim: value.consumption / 1000,
    Kaçak: (value.consumption * value.leakage / 100) / 1000,
    'Net Kullanım': (value.consumption * (1 - value.leakage / 100)) / 1000
  }));

  const savings = {
    daily: (baseline.consumption - current.consumption) / 1000,
    annual: ((baseline.consumption - current.consumption) * 365 / 1000000).toFixed(1),
    percentage: (((baseline.consumption - current.consumption) / baseline.consumption) * 100).toFixed(1)
  };

  return (
    <div id="simulation-tool-content" className="container mx-auto px-4 py-6 space-y-8">
      <div className="text-center mb-8">
        <div className="flex items-center justify-end mb-4">
          <PDFExport elementId="simulation-tool-content" filename="simulasyon-raporu" />
        </div>
        <Activity className="w-16 h-16 mx-auto text-blue-600 dark:text-blue-400 mb-4" />
        <h2 className="text-3xl font-bold text-blue-900 dark:text-blue-100 mb-2">Simülasyon Aracı</h2>
        <p className="text-gray-600 dark:text-gray-400">Farklı senaryoları karşılaştırın ve ADSA 2.0 etkisini görün</p>
      </div>

      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl p-6">
        <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200">Senaryo Seçin</h3>
        <p className="mb-4 text-sm text-gray-600 dark:text-gray-400">Mevcut durum gerçek veriden gelir, faz değerleri ADSA 2.0 önerisinin hedefleridir.</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(scenarios).map(([key, value]) => (
            <button
              key={key}
              onClick={() => setScenario(key)}
              className={`p-4 rounded-lg border-2 transition ${
                scenario === key
                  ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 shadow-lg'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-white dark:bg-gray-700/50 text-gray-800 dark:text-gray-200'
              }`}
            >
              <p className="font-semibold">{value.name}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl p-6">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-gray-800 dark:text-gray-200">
            <TrendingDown className="w-5 h-5 text-red-600" />
            Kaçak Oranı
          </h3>
          <div className="text-4xl font-bold text-red-600 mb-2">%{String(current.leakage).replace('.', ',')}</div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
            <div
              className="bg-red-600 h-4 rounded-full transition-all duration-500"
              style={{ width: `${current.leakage}%` }}
            ></div>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
            {current.leakage < baseline.leakage ? (
              <span className="text-green-600">↓ {(baseline.leakage - current.leakage).toFixed(1).replace('.', ',')} puan azalma</span>
            ) : 'Değişiklik yok'}
          </p>
        </div>

        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl p-6">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-gray-800 dark:text-gray-200">
            <TrendingUp className="w-5 h-5 text-green-600" />
            Verimlilik
          </h3>
          <div className="text-4xl font-bold text-green-600 mb-2">%{current.efficiency}</div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
            <div
              className="bg-green-600 h-4 rounded-full transition-all duration-500"
              style={{ width: `${current.efficiency}%` }}
            ></div>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
            {current.efficiency > baseline.efficiency ? (
              <span className="text-green-600">↑ {current.efficiency - baseline.efficiency} puan artış</span>
            ) : 'Değişiklik yok'}
          </p>
        </div>

        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl p-6">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-gray-800 dark:text-gray-200">
            <Activity className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            Günlük Tüketim
          </h3>
          <div className="text-4xl font-bold text-blue-600 dark:text-blue-400 mb-2">{(current.consumption / 1000).toFixed(0)} bin</div>
          <p className="text-gray-600 dark:text-gray-400">m³/gün</p>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
            {current.consumption < baseline.consumption ? (
              <span className="text-green-600">↓ {savings.daily.toFixed(0)} bin m³/gün azalma</span>
            ) : 'Değişiklik yok'}
          </p>
        </div>
      </div>

      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl p-6">
        <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-200">Zaman İçinde Projeksiyon</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={projectionData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis
              label={{ value: 'm³ (bin)', angle: -90, position: 'insideLeft' }}
              
            />
            <Tooltip
              formatter={(value) => [`${Math.round(value)} bin m³`, '']}
              labelFormatter={(label) => label}
            />
            <Legend />
            <Line type="monotone" dataKey="Tüketim" stroke="#3b82f6" strokeWidth={2} name="Toplam Tüketim" />
            <Line type="monotone" dataKey="Kaçak" stroke="#ef4444" strokeWidth={2} name="Kaçak" />
            <Line type="monotone" dataKey="Net Kullanım" stroke="#10b981" strokeWidth={2} name="Net Kullanım" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {droughtSimulation && (
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl p-6">
          <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-200 flex items-center gap-2">
            <Cloud className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            Yağış her yıl %5 azalırsa
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={droughtSimulation}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" />
              <YAxis
                label={{ value: 'Yağış (mm)', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip
                formatter={(value) => [`${value.toFixed(0)} mm`, 'Yağış']}
                labelFormatter={(label) => `Yıl: ${label}`}
              />
              <Legend />
              <Area
                type="monotone"
                dataKey="rainfall"
                stroke="#3b82f6"
                fill="#93c5fd"
                name="Yağış (mm)"
              />
            </AreaChart>
          </ResponsiveContainer>
          <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
            <div className="text-center">
              <p className="text-gray-600 dark:text-gray-400">Son 10 yıl ortalaması</p>
              <p className="font-bold text-blue-600 dark:text-blue-400">{droughtSimulation[0]?.rainfall.toFixed(0)} mm</p>
            </div>
            <div className="text-center">
              <p className="text-gray-600 dark:text-gray-400">5 Yıl Sonra</p>
              <p className="font-bold text-orange-600">{droughtSimulation[5]?.rainfall.toFixed(0)} mm</p>
            </div>
            <div className="text-center">
              <p className="text-gray-600 dark:text-gray-400">10 Yıl Sonra</p>
              <p className="font-bold text-red-600">{droughtSimulation[10]?.rainfall.toFixed(0)} mm</p>
            </div>
          </div>
        </div>
      )}

      {damPrediction && (
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl p-6">
          <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-200 flex items-center gap-2">
            <Droplets className="w-6 h-6 text-blue-600" />
            Akbaş Barajı'na hiç su girmezse
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={damPrediction.series}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="day"
                label={{ value: 'Gün', position: 'insideBottom', offset: -5 }}
                ticks={[0, 30, 60, 90, 120, 150, 180, 210, 240]}
              />
              <YAxis
                domain={[0, 100]}
                label={{ value: 'Seviye (%)', angle: -90, position: 'insideLeft' }}
                ticks={[0, 25, 50, 75, 100]}
              />
              <Tooltip
                formatter={(value) => [`%${value.toFixed(1)}`, 'Tahmini Seviye']}
                labelFormatter={(label) => `${label}. Gün`}
              />
              <Line
                type="monotone"
                dataKey="level"
                stroke="#3b82f6"
                strokeWidth={2}
                dot={false}
                name="Tahmini Seviye (%)"
              />
            </LineChart>
          </ResponsiveContainer>
          <div className="mt-4 flex items-center gap-2 text-sm">
            <AlertTriangle className="w-4 h-4 text-orange-500" />
            <span className="text-gray-600 dark:text-gray-400">
              Bugünkü %{akbas.currentLevel} doluluk yaklaşık {damPrediction.days} gün yeter. Varsayım: arıtma tesisi
              günlük {(USAGE.treatmentCapacity / 1000).toFixed(0)} bin m³ kapasiteyle çalışıyor, seçilen senaryo bu miktarı azaltıyor.
            </span>
          </div>
        </div>
      )}

      <div className="bg-gradient-to-r from-blue-600 to-cyan-600 dark:from-blue-700 dark:to-cyan-700 rounded-2xl p-8 text-white shadow-xl">
        <div className="flex items-center gap-4 mb-4">
          <Target className="w-12 h-12" />
          <div>
            <h3 className="text-2xl font-bold">Tahmini Tasarruf</h3>
            <p className="text-sm opacity-90">{current.name} senaryosu</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <p className="text-sm opacity-90 mb-1">Günlük Tasarruf</p>
            <p className="text-4xl font-bold">{savings.daily.toFixed(0)} bin m³</p>
          </div>
          <div>
            <p className="text-sm opacity-90 mb-1">Yıllık Tasarruf</p>
            <p className="text-4xl font-bold">{savings.annual.replace('.', ',')} milyon m³</p>
          </div>
          <div>
            <p className="text-sm opacity-90 mb-1">Tasarruf Oranı</p>
            <p className="text-4xl font-bold">%{savings.percentage.replace('.', ',')}</p>
          </div>
        </div>
        {(current.greywater > 0 || current.smartIrrigation > 0) && (
          <div className="mt-6 pt-6 border-t border-white/20">
            <p className="text-sm opacity-90 mb-2">Ek Özellikler:</p>
            <div className="flex gap-4">
              {current.greywater > 0 && (
                <span className="bg-white/20 px-3 py-1 rounded">Gri Su: %{current.greywater}</span>
              )}
              {current.smartIrrigation > 0 && (
                <span className="bg-white/20 px-3 py-1 rounded">Akıllı Sulama: %{current.smartIrrigation}</span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default SimulationTool;

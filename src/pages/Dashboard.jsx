import React, { useMemo, useState } from 'react';
import { Droplets, Waves, CloudRain, AlertCircle, MapPin, AlertTriangle, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, Cell, XAxis, YAxis, Tooltip } from 'recharts';
import { DataService, SOURCES, USAGE } from '../services/dataService';
import { averageLevel } from '../services/simulation';
import useRealTimeData from '../hooks/useRealTimeData';
import { useTheme } from '../contexts/ThemeContext';
import AdvancedMap from '../components/AdvancedMap';
import StatCard from '../components/StatCard';
import SourceNote, { formatDate } from '../components/SourceNote';
import LoadingState from '../components/LoadingState';
import PDFExport from '../components/PDFExport';

const CARD = 'bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl p-6';
const number = (value, digits = 0) => value.toLocaleString('tr-TR', { minimumFractionDigits: digits, maximumFractionDigits: digits });
const percent = (value) => `%${value.toLocaleString('tr-TR', { maximumFractionDigits: 1 })}`;

function buildAlerts(dams) {
  const alerts = dams
    .filter((dam) => dam.status === 'critical')
    .map((dam) => ({
      id: dam.id,
      type: 'critical',
      title: `${dam.name} düşük seviyede`,
      message: `Doluluk ${percent(dam.currentLevel)}. ${dam.use}.`,
    }));
  if (USAGE.leakageRate > USAGE.leakageTarget) {
    alerts.push({
      id: 'leakage',
      type: 'warning',
      title: 'Şebeke kaybı hedefin sınırında',
      message: `Kayıp ${percent(USAGE.leakageRate)}, 2028 hedefi ${percent(USAGE.leakageTarget)}.`,
    });
  }
  return alerts;
}

function Dashboard() {
  const { data: dams, loading } = useRealTimeData(DataService.fetchDams);
  const { data: weather, loading: weatherLoading } = useRealTimeData(DataService.fetchWeather);
  const { data: river } = useRealTimeData(DataService.fetchRiver);

  const alerts = useMemo(() => (dams ? buildAlerts(dams) : []), [dams]);

  if (loading) return <LoadingState />;

  const akbas = dams.find((d) => d.id === 'akbas');
  const mapSources = [
    ...dams.map((d) => ({ ...d, type: 'dam' })),
    ...(river ? [{ id: 'menderes', name: 'Büyük Menderes, Sarayköy', type: 'river', status: 'safe', flow: river.today, lat: river.lat, lng: river.lng, source: 'GloFAS modeli', live: true }] : []),
  ];

  return (
    <div id="dashboard-content" className="container mx-auto px-4 py-6 space-y-6">
      <div className="text-center mb-8">
        <div className="mb-4 flex justify-end">
          <PDFExport elementId="dashboard-content" filename="denizli-su-raporu" />
        </div>
        <h2 className="text-3xl md:text-4xl font-bold text-blue-900 dark:text-blue-100 mb-2">Denizli Su Kaynakları</h2>
        <p className="text-gray-600 dark:text-gray-400">Baraj, nehir ve yağış tek ekranda</p>
      </div>

      {alerts.length > 0 && <Alerts alerts={alerts} />}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<Droplets />}
          title="Akbaş Barajı"
          value={akbas.currentLevel}
          prefix="%"
          live={akbas.live}
          status={akbas.status}
          subtitle={`DESKİ, ${formatDate(akbas.measuredAt)}. Şehrin içme suyu`}
        />
        <StatCard
          icon={<Waves />}
          title="Büyük Menderes akışı"
          value={river?.today}
          decimals={1}
          suffix=" m³/s"
          live={Boolean(river)}
          subtitle={river ? `Sarayköy, günlük model. Bir ay önce ${number(river.monthAgo, 1)}` : 'Sarayköy, günlük model'}
        />
        <StatCard
          icon={<CloudRain />}
          title="Son 30 günde yağış"
          value={weather?.rain30}
          decimals={1}
          suffix=" mm"
          live={Boolean(weather)}
          subtitle={weather ? `Önümüzdeki 7 gün: ${number(weather.rainNext7, 1)} mm. Şu an ${number(weather.temperature)}°C` : 'Open-Meteo'}
        />
        <StatCard
          icon={<AlertCircle />}
          title="Şebeke su kaybı"
          value={USAGE.leakageRate}
          decimals={1}
          prefix="%"
          subtitle={`DESKİ Stratejik Planı. Türkiye ortalaması ${percent(USAGE.leakageTurkey)}`}
        />
      </div>

      <div className={CARD}>
        <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-4 flex items-center justify-between">
          <span className="flex items-center">
            <MapPin className="w-6 h-6 mr-2 text-blue-600" />
            Barajlar ve nehir
          </span>
          <span className="text-sm font-normal text-gray-600 dark:text-gray-400">{mapSources.length} nokta</span>
        </h3>
        <AdvancedMap sources={mapSources} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DamList dams={dams} />
        <RainChart weather={weather} loading={weatherLoading} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <LossComparison />
        <SourceList />
      </div>
    </div>
  );
}

function Alerts({ alerts }) {
  const [open, setOpen] = useState(true);

  return (
    <div className="overflow-hidden rounded-2xl border-2 border-red-200 bg-white/80 shadow-xl backdrop-blur-lg dark:border-red-800 dark:bg-gray-800/80">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center justify-between px-4 py-3 text-left">
        <span className="flex items-center gap-2 text-sm font-bold text-gray-800 dark:text-gray-200">
          <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400" />
          Uyarılar
          <span className="rounded-full bg-red-500 px-1.5 py-0.5 text-xs text-white">{alerts.length}</span>
        </span>
        {open ? <ChevronUp className="h-4 w-4 text-gray-500" /> : <ChevronDown className="h-4 w-4 text-gray-500" />}
      </button>
      {open && (
        <div className="grid gap-2 px-4 pb-4 md:grid-cols-3">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`rounded-lg px-3 py-2 ${alert.type === 'critical' ? 'bg-red-50 dark:bg-red-900/20' : 'bg-orange-50 dark:bg-orange-900/20'}`}
            >
              <h4 className="text-sm font-semibold text-gray-800 dark:text-gray-200">{alert.title}</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">{alert.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const LEVEL_COLOR = { critical: 'bg-red-500', risky: 'bg-orange-500', safe: 'bg-emerald-500' };

function DamList({ dams }) {
  const sorted = [...dams].sort((a, b) => b.currentLevel - a.currentLevel);

  return (
    <div className={CARD}>
      <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200">Baraj ve göl dolulukları</h3>
      <p className="mb-4 text-sm text-gray-600 dark:text-gray-400">
        Kapasiteye göre ortalama {percent(averageLevel(dams))}. Ölçüm tarihleri farklıdır.
      </p>
      <ul className="space-y-4">
        {sorted.map((dam) => (
          <li key={dam.id}>
            <div className="mb-1 flex items-baseline justify-between gap-3">
              <span className="font-semibold text-gray-800 dark:text-gray-200">{dam.name}</span>
              <span className="text-lg font-bold tabular-nums text-gray-900 dark:text-gray-100">{percent(dam.currentLevel)}</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
              <div className={`h-full rounded-full ${LEVEL_COLOR[dam.status]}`} style={{ width: `${dam.currentLevel}%` }} />
            </div>
            <div className="mt-1 flex flex-wrap justify-between gap-x-3">
              <span className="text-xs text-gray-600 dark:text-gray-400">
                {number(dam.capacity / 1e6, 1)} milyon m³. {dam.use}
              </span>
              <SourceNote source={dam.source} date={dam.dateLabel || formatDate(dam.measuredAt)} live={dam.live} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function RainChart({ weather, loading }) {
  const { theme } = useTheme();
  const text = theme === 'dark' ? '#d1d5db' : '#4b5563';

  return (
    <div className={`${CARD} flex flex-col`}>
      <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200">Günlük yağış</h3>
      <p className="mb-4 text-sm text-gray-600 dark:text-gray-400">
        {weather
          ? `Son 30 günde ${number(weather.rain30, 1)} mm yağdı, ${number(weather.evaporation30, 1)} mm buharlaşma potansiyeli oluştu.`
          : loading ? 'Yükleniyor' : 'Hava servisine şu an ulaşılamıyor.'}
      </p>
      {weather && (
        <>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={weather.days} margin={{ left: -12, right: 4 }}>
              <XAxis dataKey="label" tick={{ fill: text, fontSize: 12 }} interval={6} tickLine={false} />
              <YAxis tick={{ fill: text, fontSize: 12 }} unit=" mm" width={64} tickLine={false} axisLine={false} />
              <Tooltip formatter={(value, _name, item) => [`${number(value, 1)} mm`, item.payload.forecast ? 'Tahmin' : 'Yağış']} />
              <Bar dataKey="rain" radius={[3, 3, 0, 0]}>
                {weather.days.map((day) => <Cell key={day.date} fill={day.forecast ? '#93c5fd' : '#2563eb'} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <span className="flex gap-4 text-xs text-gray-600 dark:text-gray-400">
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-blue-600" />Gerçekleşen</span>
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-blue-300" />7 günlük tahmin</span>
            </span>
            <SourceNote source="Open-Meteo, Denizli merkez" live />
          </div>
        </>
      )}
    </div>
  );
}

function LossComparison() {
  const rows = [
    { name: 'Denizli', value: USAGE.leakageRate, color: 'bg-blue-600' },
    { name: 'Türkiye ortalaması', value: USAGE.leakageTurkey, color: 'bg-slate-400' },
    { name: '2028 yasal hedefi', value: USAGE.leakageTarget, color: 'bg-emerald-500' },
  ];

  return (
    <div className={CARD}>
      <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200">Şebekede kaybolan su</h3>
      <p className="mb-4 text-sm text-gray-600 dark:text-gray-400">
        DESKİ 2024'te {number(USAGE.preventedLoss / 1e6, 1)} milyon m³ kaybı önlediğini açıkladı.
      </p>
      <ul className="space-y-4">
        {rows.map((row) => (
          <li key={row.name}>
            <div className="mb-1 flex justify-between text-sm">
              <span className="text-gray-700 dark:text-gray-300">{row.name}</span>
              <span className="font-bold tabular-nums text-gray-900 dark:text-gray-100">{percent(row.value)}</span>
            </div>
            <div className="h-2.5 rounded-full bg-gray-200 dark:bg-gray-700">
              <div className={`h-full rounded-full ${row.color}`} style={{ width: `${(row.value / 40) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
      <SourceNote className="mt-4" source="DESKİ Stratejik Planı, Tarım ve Orman Bakanlığı 2024" />
    </div>
  );
}

function SourceList() {
  return (
    <div className={CARD}>
      <h3 className="mb-4 text-lg font-bold text-gray-800 dark:text-gray-200">Veriler nereden geliyor?</h3>
      <ul className="space-y-2.5">
        {SOURCES.map((source) => (
          <li key={source.name} className="text-sm">
            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline dark:text-blue-400"
            >
              {source.name}
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <span className="block text-gray-600 dark:text-gray-400">{source.what}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Dashboard;

import React from 'react';
import { AlertTriangle, Cloud, Sprout, Users, AlertCircle, Droplets } from 'lucide-react';
import { ResponsiveContainer, ComposedChart, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar, ReferenceLine } from 'recharts';
import { DataService, USAGE } from '../services/dataService';
import useRealTimeData from '../hooks/useRealTimeData';
import LoadingState from '../components/LoadingState';
import PDFExport from '../components/PDFExport';
import SourceNote from '../components/SourceNote';

const number = (value) => Math.round(value).toLocaleString('tr-TR');
const mean = (rows) => rows.reduce((sum, r) => sum + r.rainfall, 0) / rows.length;
const percent = (value) => `%${value.toLocaleString('tr-TR', { maximumFractionDigits: 1 })}`;

function CrisisAnalysis() {
  const { data: climate, loading } = useRealTimeData(DataService.fetchClimate);
  const { data: dams, loading: damsLoading } = useRealTimeData(DataService.fetchDams);

  if (loading || damsLoading) return <LoadingState />;

  const thisYear = climate.at(-1);
  const past = mean(climate.filter((y) => y.year >= '2010' && y.year <= '2019'));
  const recent = mean(climate.filter((y) => y.year >= '2020' && y.year <= '2025'));
  const [before, after] = USAGE.irrigation;
  const adiguzel = dams.find((d) => d.id === 'adiguzel');
  const cindere = dams.find((d) => d.id === 'cindere');
  const akbas = dams.find((d) => d.id === 'akbas');
  const leakVolume = (USAGE.dailyConsumption * USAGE.leakageRate) / 100;

  return (
    <div id="crisis-analysis-content" className="container mx-auto px-4 py-6 space-y-8">
      <div className="text-center mb-8">
        <div className="flex items-center justify-end mb-4">
          <PDFExport elementId="crisis-analysis-content" filename="kriz-analizi-raporu" />
        </div>
        <AlertTriangle className="w-16 h-16 mx-auto text-red-600 dark:text-red-400 mb-4" />
        <h2 className="text-3xl font-bold text-blue-900 dark:text-blue-100 mb-2">Denizli'de su neden baskı altında?</h2>
        <p className="text-gray-600 dark:text-gray-400">Yağış, sulama, barajlar, nüfus ve şebeke</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <CrisisCard
          icon={<Cloud />}
          title="Yağış"
          desc={`2010-2019 ortalaması ${number(past)} mm, 2020-2025 ortalaması ${number(recent)} mm. ${thisYear.year} yılında bugüne kadar ${number(thisYear.rainfall)} mm yağdı.`}
        >
          <ResponsiveContainer width="100%" height={220}>
            <ComposedChart data={climate} margin={{ left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.4} />
              <XAxis dataKey="year" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(value) => [`${value} mm`, 'Yağış']} />
              <ReferenceLine y={past} stroke="#f97316" strokeDasharray="5 4" />
              <Bar dataKey="rainfall" fill="#3b82f6" radius={[3, 3, 0, 0]} />
            </ComposedChart>
          </ResponsiveContainer>
          <SourceNote source="Open-Meteo, ERA5. Kesik çizgi 2010-2019 ortalaması" live />
        </CrisisCard>

        <CrisisCard
          icon={<Droplets />}
          title="İçme suyu barajı"
          desc={`Akbaş Barajı Nisan 2025'te %25'e inmişti, Ağustos 2026'da %94'ü gördü. Son ölçüm ${percent(akbas.currentLevel)}.`}
        >
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={DataService.akbasHistory} margin={{ left: -10, right: 12, top: 8 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.4} />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
              <Tooltip formatter={(value) => [`%${value}`, 'Doluluk']} />
              <Line type="monotone" dataKey="level" stroke="#2563eb" strokeWidth={3} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
          <SourceNote source="DESKİ açıklamaları" />
        </CrisisCard>

        <CrisisCard
          icon={<Sprout />}
          title="Tarımsal sulama"
          desc={`Sulama sezonunda kullanılan su ${before.volume} milyon m³'ten ${after.volume} milyon m³'e çıktı. Tarım alanlarının ${percent(USAGE.irrigatedShare)}'ü sulanıyor.`}
        >
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={USAGE.irrigation} margin={{ left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.4} />
              <XAxis dataKey="year" />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(value) => [`${value} milyon m³`, 'Sulama suyu']} />
              <Bar dataKey="volume" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={90} />
            </BarChart>
          </ResponsiveContainer>
          <SourceNote source="DSİ, Tarımsal Kuraklık İl Kriz Merkezi, Aralık 2026" />
        </CrisisCard>

        <div className="space-y-6">
          <CrisisCard
            icon={<AlertTriangle />}
            title="Büyük Menderes barajları"
            desc={`İlin en büyük barajı Adıgüzel ${percent(adiguzel.currentLevel)}, Cindere ${percent(cindere.currentLevel)} dolu. Yağışlı bir yıl bile bu barajları doldurmaya yetmedi.`}
          />
          <CrisisCard
            icon={<AlertCircle />}
            title="Şebeke kaybı"
            desc={`Şebekeye verilen suyun ${percent(USAGE.leakageRate)}'i musluğa ulaşmıyor. Bu, günde yaklaşık ${number(leakVolume / 1000)} bin m³ demek.`}
          />
          <CrisisCard
            icon={<Users />}
            title="Nüfus"
            desc={`İlde ${USAGE.population.toLocaleString('tr-TR')} kişi yaşıyor, ${number(USAGE.subscribers / 1000)} bin su abonesi var.`}
          />
        </div>
      </div>

      <div className="bg-red-100 dark:bg-red-900/30 border-2 border-red-300 dark:border-red-700 rounded-2xl p-8 text-center">
        <h3 className="text-2xl font-bold mb-4 text-red-800 dark:text-red-300">Neden şimdi?</h3>
        <p className="text-lg text-red-700 dark:text-red-300 mb-2">
          Yağış yıldan yıla iki katına kadar değişiyor. Kaybı azaltmak ise yağmura bağlı olmadan her yıl işe yarıyor.
        </p>
        <p className="text-sm text-red-600 dark:text-red-400">
          Kaybı {percent(USAGE.leakageRate)}'den %15'e indirmek günde {number((USAGE.dailyConsumption * (USAGE.leakageRate - 15)) / 100 / 1000)} bin m³ su kazandırır.
        </p>
      </div>
      <p className="text-center text-xs text-gray-500 dark:text-gray-400">
        Günlük su miktarı tahmindir: ilin nüfusu ile TÜİK'in 2024 Türkiye ortalaması olan kişi başı {USAGE.perCapitaConsumption} litrenin çarpımı.
      </p>
    </div>
  );
}

function CrisisCard({ icon, title, desc, children }) {
  return (
    <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl p-6">
      <div className="mb-3 flex items-center gap-3">
        <div className="rounded-lg bg-blue-50 p-2.5 dark:bg-blue-900/30">
          {React.cloneElement(icon, { className: 'w-7 h-7 text-blue-600 dark:text-blue-400' })}
        </div>
        <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200">{title}</h3>
      </div>
      <p className={`text-gray-700 dark:text-gray-300 ${children ? 'mb-4' : ''}`}>{desc}</p>
      {children}
    </div>
  );
}

export default CrisisAnalysis;

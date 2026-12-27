/**
 * Portalın veri katmanı.
 *
 * Canlı gelenler: Akbaş Barajı (DESKİ, e-Devlet), hava ve yağış (Open-Meteo), Büyük Menderes akışı (GloFAS).
 * Diğer barajlar için kurumların açıkladığı son ölçüm, kendi tarihi ve kaynağıyla tutulur.
 * Canlı kaynağa ulaşılamazsa ekran boş kalmaz, bilinen son değer tarihiyle gösterilir.
 */

const DENIZLI = { lat: 37.776, lng: 29.086 };
const SARAYKOY = { lat: 37.925, lng: 28.875 };

const BARAJ_API = 'https://atillakurhan.com/api/baraj';
const HAVA_API = 'https://api.open-meteo.com/v1/forecast';
const ARSIV_API = 'https://archive-api.open-meteo.com/v1/archive';
const NEHIR_API = 'https://flood-api.open-meteo.com/v1/flood';

export const DAMS = [
  {
    id: 'akbas',
    name: 'Akbaş Barajı',
    lat: 37.758,
    lng: 29.388,
    capacity: 24_450_000,
    currentLevel: 69,
    measuredAt: '2026-12-27',
    source: 'DESKİ, e-Devlet',
    use: 'Denizli merkezin içme suyu',
  },
  {
    id: 'gokpinar',
    name: 'Gökpınar Barajı',
    lat: 37.785,
    lng: 29.128,
    capacity: 27_720_000,
    currentLevel: 66,
    measuredAt: '2026-08-15',
    dateLabel: 'Ağustos 2026',
    source: 'Yerel basın, DSİ verisi',
    use: 'Sulama',
  },
  {
    id: 'isikli',
    name: 'Işıklı Gölü',
    lat: 38.2338,
    lng: 29.9009,
    capacity: 237_800_000,
    currentLevel: 51,
    measuredAt: '2026-04-02',
    source: 'DSİ 21. Bölge, AA',
    use: '50.486 ha sulama',
  },
  {
    id: 'cindere',
    name: 'Cindere Barajı',
    lat: 38.1153,
    lng: 29.0346,
    capacity: 82_000_000,
    currentLevel: 26.6,
    measuredAt: '2026-12-27',
    source: 'barajdolulukoranlari.com',
    use: 'Enerji ve sulama',
  },
  {
    id: 'adiguzel',
    name: 'Adıgüzel Barajı',
    lat: 38.1587,
    lng: 29.2058,
    capacity: 1_076_000_000,
    currentLevel: 21,
    measuredAt: '2026-12-20',
    dateLabel: 'Aralık 2026',
    source: 'Yerel basın, DSİ verisi',
    use: '94.825 ha sulama ve enerji',
  },
];

/** Akbaş Barajı'nın basına ve e-Devlet'e yansıyan ölçümleri. */
const AKBAS_HISTORY = [
  { date: 'Nis 2025', level: 25 },
  { date: 'Nis 2026', level: 56 },
  { date: 'Ağu 2026', level: 94 },
  { date: 'Eki 2026', level: 66 },
  { date: 'Ara 2026', level: 69 },
];

/** Yıllık yağış, sıcaklık ve buharlaşma. ERA5 yeniden analizi, Denizli merkez. */
const YEARLY_CLIMATE = [
  [2010, 520, 18.4], [2011, 532, 16.5], [2012, 588, 17.8], [2013, 407, 17.5], [2014, 477, 18.0],
  [2015, 517, 17.3], [2016, 386, 18.1], [2017, 450, 16.9], [2018, 425, 18.1], [2019, 410, 17.6],
  [2020, 344, 17.6], [2021, 403, 17.6], [2022, 457, 16.7], [2023, 642, 17.6], [2024, 365, 19.2],
  [2025, 423, 18.2], [2026, 710, 17.5],
].map(([year, rainfall, avgTemp]) => ({ year: String(year), rainfall, avgTemp }));

const POPULATION = 1_061_371; // TÜİK, Adrese Dayalı Nüfus Kayıt Sistemi
const PER_CAPITA = 255;       // litre/kişi/gün, belediyelerin çektiği su, Türkiye ortalaması (TÜİK 2024)

export const USAGE = {
  population: POPULATION,
  perCapitaConsumption: PER_CAPITA,
  dailyConsumption: Math.round((POPULATION * PER_CAPITA) / 1000), // m³/gün, tahmin
  leakageRate: 25.1,        // DESKİ Stratejik Planı
  leakageTurkey: 31.6,      // 2024
  leakageTarget: 25,        // 2028 yasal hedefi
  preventedLoss: 11_474_315, // m³, DESKİ 2024
  subscribers: 616_000,     // DESKİ, Kasım 2026
  treatmentCapacity: 100_000, // m³/gün, Akbaş suyunu arıtan tesis
  irrigation: [
    { year: '2025', volume: 260 },
    { year: '2026', volume: 351 },
  ],                        // milyon m³, DSİ
  irrigatedShare: 44,       // tarım alanlarının sulanan bölümü, %
};

export const SOURCES = [
  { name: 'DESKİ, e-Devlet', what: 'Akbaş Barajı doluluğu, canlı', url: 'https://www.turkiye.gov.tr/denizli-su-ve-kanalizasyon-idaresi-baraj-doluluk-oranlari-sorgulama' },
  { name: 'Open-Meteo', what: 'Hava, yağış ve yıllık iklim (ERA5), canlı', url: 'https://open-meteo.com' },
  { name: 'Copernicus GloFAS', what: 'Büyük Menderes akışı, günlük model', url: 'https://global-flood.emergency.copernicus.eu' },
  { name: 'DESKİ Stratejik Plan', what: 'Şebeke su kaybı', url: 'https://deski.gov.tr/stratejik-plan' },
  { name: 'TÜİK', what: 'Nüfus ve kişi başı çekilen su', url: 'https://data.tuik.gov.tr' },
  { name: 'DSİ', what: 'Işıklı, Adıgüzel ve Gökpınar doluluğu, sulama suyu', url: 'https://www.dsi.gov.tr' },
];

export function levelStatus(level) {
  if (level < 40) return 'critical';
  if (level < 60) return 'risky';
  return 'safe';
}

const withStatus = (dam) => ({ ...dam, status: levelStatus(dam.currentLevel) });

async function getJson(url, timeout = 8000) {
  const response = await fetch(url, { signal: AbortSignal.timeout(timeout) });
  if (!response.ok) throw new Error(`${response.status} ${new URL(url).hostname}`);
  return response.json();
}

const query = (base, params) => `${base}?${new URLSearchParams(params)}`;
const round = (value, digits = 1) => Number(value.toFixed(digits));
const isoDay = (date) => date.toISOString().slice(0, 10);

/** Aynı istek sayfa değiştikçe tekrarlanmasın diye sonuç yarım saat saklanır. */
const cache = new Map();
function once(key, load, ttl = 30 * 60 * 1000) {
  return () => {
    const hit = cache.get(key);
    if (hit && Date.now() - hit.at < ttl) return hit.value;
    const value = load();
    cache.set(key, { at: Date.now(), value });
    value.catch(() => cache.delete(key));
    return value;
  };
}

async function loadDams() {
  try {
    const akbas = await getJson(BARAJ_API);
    if (typeof akbas.doluluk !== 'number') throw new Error('Beklenmeyen yanıt');
    return DAMS.map((dam) => withStatus(dam.id === 'akbas'
      ? { ...dam, currentLevel: akbas.doluluk, capacity: akbas.kapasite, measuredAt: akbas.tarih, live: akbas.canli }
      : dam));
  } catch {
    return DAMS.map(withStatus);
  }
}

async function loadWeather() {
  const data = await getJson(query(HAVA_API, {
    latitude: DENIZLI.lat,
    longitude: DENIZLI.lng,
    current: 'temperature_2m,relative_humidity_2m,precipitation',
    daily: 'precipitation_sum,et0_fao_evapotranspiration',
    past_days: 30,
    forecast_days: 7,
    timezone: 'Europe/Istanbul',
  }));
  const today = data.current.time.slice(0, 10);
  const days = data.daily.time.map((date, i) => ({
    date,
    label: `${date.slice(8)}.${date.slice(5, 7)}`,
    rain: data.daily.precipitation_sum[i] ?? 0,
    evaporation: data.daily.et0_fao_evapotranspiration[i] ?? 0,
    forecast: date > today,
  }));
  const past = days.filter((d) => !d.forecast);
  return {
    temperature: data.current.temperature_2m,
    humidity: data.current.relative_humidity_2m,
    days,
    rain30: round(past.reduce((sum, d) => sum + d.rain, 0)),
    evaporation30: round(past.reduce((sum, d) => sum + d.evaporation, 0)),
    rainNext7: round(days.filter((d) => d.forecast).reduce((sum, d) => sum + d.rain, 0)),
  };
}

/** Geçmiş yıllar değişmediği için dosyada durur, yalnızca içinde bulunulan yıl sorulur. */
async function loadClimate() {
  const now = new Date();
  const year = String(now.getFullYear());
  const end = isoDay(new Date(now.getTime() - 2 * 86_400_000));
  if (!end.startsWith(year)) return YEARLY_CLIMATE;
  try {
    const { daily } = await getJson(query(ARSIV_API, {
      latitude: DENIZLI.lat,
      longitude: DENIZLI.lng,
      start_date: `${year}-01-01`,
      end_date: end,
      daily: 'precipitation_sum,temperature_2m_mean',
      timezone: 'Europe/Istanbul',
    }));
    const temps = daily.temperature_2m_mean.filter((t) => t !== null);
    const current = {
      year,
      rainfall: Math.round(daily.precipitation_sum.reduce((sum, v) => sum + (v ?? 0), 0)),
      avgTemp: round(temps.reduce((sum, v) => sum + v, 0) / temps.length),
    };
    return [...YEARLY_CLIMATE.filter((y) => y.year !== year), current];
  } catch {
    return YEARLY_CLIMATE;
  }
}

async function loadRiver() {
  const { daily } = await getJson(query(NEHIR_API, {
    latitude: SARAYKOY.lat,
    longitude: SARAYKOY.lng,
    daily: 'river_discharge',
    past_days: 30,
    forecast_days: 1,
  }));
  const flow = daily.river_discharge.filter((v) => v !== null);
  return { today: round(flow.at(-1)), monthAgo: round(flow[0]), ...SARAYKOY };
}

export const DataService = {
  fetchDams: once('dams', loadDams),
  fetchWeather: once('weather', loadWeather),
  fetchClimate: once('climate', loadClimate),
  fetchRiver: once('river', loadRiver),
  akbasHistory: AKBAS_HISTORY,

  /** Dört önlemin günlük tasarrufa katkısı (m³). Oranlar varsayımdır. */
  calculateSavings(currentUsage, leakageRate, improvements = {}) {
    const {
      leakageReduction = 0.25, // kaçağın dörtte biri onarılır
      efficiencyGain = 0.12,
      greywaterReuse = 0.08,   // konut tüketiminden
      smartIrrigation = 0.15,  // bahçe ve park sulamasından
      residentialShare = 0.42,
      irrigationShare = 0.25,
    } = improvements;

    const leakageSavings = ((currentUsage * leakageRate) / 100) * leakageReduction;
    const efficiencySavings = currentUsage * efficiencyGain;
    const greywaterSavings = currentUsage * residentialShare * greywaterReuse;
    const irrigationSavings = currentUsage * irrigationShare * smartIrrigation;
    const totalSavings = leakageSavings + efficiencySavings + greywaterSavings + irrigationSavings;

    return {
      leakageSavings,
      efficiencySavings,
      greywaterSavings,
      irrigationSavings,
      totalSavings,
      newUsage: currentUsage - totalSavings,
      savingsPercentage: currentUsage ? (totalSavings / currentUsage) * 100 : 0,
    };
  },
};

/** Endüstri ekranı bir öneri taslağıdır, tesis bazında açık veri olmadığı için rakamları örnektir. */
export const SAMPLE_INDUSTRY = [
  { id: 'osb1', name: 'Organize sanayi', dailyUsage: 38_000, recyclingRate: 4.1 },
  { id: 'osb2', name: 'Boyahane ve terbiye', dailyUsage: 49_300, recyclingRate: 4.1 },
  { id: 'osb3', name: 'Diğer tesisler', dailyUsage: 19_500, recyclingRate: 4.1 },
];

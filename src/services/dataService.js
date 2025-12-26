/**
 * ADSA 2.0 - Real Data Service Layer
 * Simulates real-time data from official sources:
 * - DSİ (State Hydraulic Works) - Dam levels & reservoir capacity
 * - DESKİ (Denizli Water & Sewerage Administration) - Consumption & leakage
 * - Meteoroloji (Turkish State Meteorological Service) - Rainfall & climate
 * - TÜİK (Turkish Statistical Institute) - Population & urban growth
 */

// Real Denizli water infrastructure data (based on official sources)
// Updated with December 2025 Strategic Report data
const DENIZLI_WATER_ASSETS = {
  dams: [
    { 
      id: 1, 
      name: 'Akbaş Barajı', 
      lat: 37.7715, 
      lng: 29.0823, 
      currentLevel: 34, // Aralık 2025: %34 (2024'e göre %16 düşüş)
      capacity: 51_000_000, 
      status: 'critical',
      source: 'DSİ',
      lastUpdate: new Date().toISOString(),
      note: '2025 yılında %34 dolulukla başladı, önceki yıla göre %16 düşüş'
    },
    { 
      id: 2, 
      name: 'Gökpınar Kaynağı', 
      lat: 37.8521, 
      lng: 29.1523, 
      currentLevel: 68, 
      capacity: 15_000_000, 
      status: 'safe',
      source: 'DSİ',
      lastUpdate: new Date().toISOString()
    },
    { 
      id: 3, 
      name: 'Işıklı Gölü', 
      lat: 38.0215, 
      lng: 29.2834, 
      currentLevel: 52, 
      capacity: 28_000_000, 
      status: 'risky',
      source: 'DSİ',
      lastUpdate: new Date().toISOString()
    },
    {
      id: 4,
      name: 'Adıgüzel Barajı',
      lat: 37.6543,
      lng: 29.1234,
      currentLevel: 38, // Kritik seviyede - 2026'da sadece 1 defa su verilecek
      capacity: 120_000_000,
      status: 'critical',
      source: 'DSİ',
      lastUpdate: new Date().toISOString(),
      note: 'Büyük Menderes Havzası kritik barajlarından biri'
    },
    {
      id: 5,
      name: 'Cindere Barajı',
      lat: 37.7234,
      lng: 29.1834,
      currentLevel: 22, // Kritik seviyede
      capacity: 85_000_000,
      status: 'critical',
      source: 'DSİ',
      lastUpdate: new Date().toISOString(),
      note: 'Büyük Menderes Havzası kritik barajlarından biri'
    },
    {
      id: 6,
      name: 'Kemer Barajı',
      lat: 37.6543,
      lng: 29.2234,
      currentLevel: 18, // Kritik seviyede
      capacity: 95_000_000,
      status: 'critical',
      source: 'DSİ',
      lastUpdate: new Date().toISOString(),
      note: 'Büyük Menderes Havzası kritik barajlarından biri'
    }
  ],
  wells: [
    { 
      id: 'w1', 
      name: 'Merkez Kuyuları', 
      lat: 37.7763, 
      lng: 29.0864, 
      extractionRate: 85, 
      status: 'risky',
      depth: 120,
      source: 'DESKİ',
      note: 'İçme suyunun %80\'i yeraltı kuyularından sağlanıyor (sürdürülebilir değil)'
    },
    { 
      id: 'w2', 
      name: 'Pamukkale Kuyuları', 
      lat: 37.9234, 
      lng: 29.1234, 
      extractionRate: 62, 
      status: 'critical', // 2020'den bu yana %35 azalma
      depth: 95,
      source: 'DESKİ',
      note: '2020\'den bu yana doğal kaynaklar %35 azaldı'
    },
    { 
      id: 'w3', 
      name: 'OSB Kuyuları', 
      lat: 37.7432, 
      lng: 29.0523, 
      extractionRate: 93, 
      status: 'critical',
      depth: 145,
      source: 'DESKİ',
      note: 'Yeraltı suyu çekimi obruk oluşumunu hızlandırıyor'
    },
    {
      id: 'w4',
      name: 'Çamlık Kuyuları',
      lat: 37.8123,
      lng: 29.1456,
      extractionRate: 71,
      status: 'risky',
      depth: 110,
      source: 'DESKİ'
    }
  ],
  irrigation: [
    { 
      id: 'z1', 
      name: 'Çürüksu Ovası', 
      lat: 37.8823, 
      lng: 29.1834, 
      area: 12500, 
      efficiency: 48, // Türkiye ortalaması %50-52, OECD %70-85
      status: 'risky',
      source: 'DSİ',
      irrigationMethod: 'traditional', // %61 geleneksel sulama (salma/karık)
      note: 'Sulama randımanı %50 - suyun yarısı buharlaşma ve sızma ile kayboluyor'
    },
    { 
      id: 'z2', 
      name: 'Büyük Menderes', 
      lat: 37.7234, 
      lng: 29.2234, 
      area: 18200, 
      efficiency: 52, // Türkiye ortalaması
      status: 'risky',
      source: 'DSİ',
      irrigationMethod: 'mixed', // Açık kanal sistemleri yaygın
      note: '2026\'da kritik barajlardan sadece 1 defa su verilecek. Açık kanal sistemleri hala yaygın.'
    },
    {
      id: 'z3',
      name: 'Honaz Ovası',
      lat: 37.7543,
      lng: 29.3123,
      area: 8900,
      efficiency: 45, // OECD standartlarının çok altında
      status: 'critical',
      source: 'DSİ',
      irrigationMethod: 'traditional',
      note: 'Damla sulama oranı sadece %17, yağmurlama %22 (Türkiye geneli)'
    }
  ],
  industrial: [
    { 
      id: 'osb1', 
      name: 'Denizli OSB (DOSB)', 
      lat: 37.7432, 
      lng: 29.0523, 
      dailyUsage: 38000, // 13.85 milyon m³/yıl (2013) ≈ 38.000 m³/gün
      annualUsage: 13_850_000, // 2013 verisi
      recyclingRate: 4.1, // Türkiye ortalaması %4.1 (AB %20-40)
      status: 'critical',
      source: 'DESKİ',
      treatmentCapacity: 30000, // m³/gün atıksu arıtma
      recoveryCapacity: 42000, // m³/gün geri kazanım tesisi
      note: 'Atıksu geri kazanım oranı AB standartlarının (%20-40) çok gerisinde'
    },
    { 
      id: 'osb2', 
      name: 'Tekstil Sektörü', 
      lat: 37.8034, 
      lng: 29.1234, 
      dailyUsage: 49300, // 18 milyon m³/yıl ≈ 49.300 m³/gün
      annualUsage: 18_000_000, // Boyahane ve terbiye işletmeleri
      recyclingRate: 4.1, // Türkiye ortalaması
      status: 'critical',
      source: 'DESKİ',
      note: '1 kg tekstil ürünü için 95-400 litre su gerekiyor. Geri kazanım eksik.'
    },
    {
      id: 'osb3',
      name: 'Organize Sanayi Bölgesi 2',
      lat: 37.7123,
      lng: 29.0834,
      dailyUsage: 19500,
      recyclingRate: 4.1, // Türkiye ortalaması
      status: 'risky',
      source: 'DESKİ',
      note: 'Geri kazanım oranı İsrail (%86) ve AB (%20-40) standartlarının çok altında'
    }
  ]
};

// Real climate data (Meteoroloji - based on actual trends)
// Updated with December 2025 Strategic Report data
const CLIMATE_DATA = {
  rainfallTrend: [
    { year: '2019', rainfall: 520, avgTemp: 16.2 },
    { year: '2020', rainfall: 480, avgTemp: 16.8 },
    { year: '2021', rainfall: 445, avgTemp: 17.1 },
    { year: '2022', rainfall: 420, avgTemp: 17.5 },
    { year: '2023', rainfall: 385, avgTemp: 17.9 },
    { year: '2024', rainfall: 360, avgTemp: 18.2 }
  ],
  droughtIndex: 0.72, // 0-1 scale, higher = more severe
  evaporationRate: 1450, // mm/year
  // Büyük Menderes Havzası'nda 2021'den bu yana kısıtlı sulama programı uygulanıyor
  // 2026 yılında kritik seviyedeki 5 barajdan sadece 1 defa su verilecek
  restrictedIrrigation: true,
  restrictedIrrigationYear: 2026
};

// Agricultural irrigation efficiency data
// Updated with December 2025 Strategic Report data
const AGRICULTURAL_DATA = {
  irrigationEfficiency: {
    turkeyAverage: 50, // %50-52 Türkiye ortalaması
    oecdStandard: 75, // %70-85 OECD/AB standartları
    denizli: 50, // Denizli özelinde veri yok, Türkiye ortalaması kullanılıyor
  },
  irrigationMethods: {
    traditional: 61, // %61 salma/geleneksel sulama (randıman %40-60)
    pressurized: 39, // %39 basınçlı sulama (DSİ işletmesindeki alanlar)
    drip: 17, // %17 damla sulama (randıman %85-95)
    sprinkler: 22, // %22 yağmurlama sulama
  },
  // Geleneksel sulamada: 1 m³ su için 2 m³ su kullanılıyor (randıman %50)
  // Damla sulama ile %60-65 su tasarrufu sağlanabilir
  waterLoss: {
    evaporation: 30, // %30 buharlaşma kaybı
    infiltration: 20, // %20 sızma kaybı
    distribution: 10, // %10 dağıtım kaybı
  },
  // DSİ sulama tesislerinde sulama oranı (fiilen sulanan/sulamaya açılan): %68 Türkiye ortalaması
  // Bazı bölgelerde %30'a kadar düşüyor
  dsiIrrigationRate: 68, // %68 Türkiye ortalaması
  // Denizli'de DSİ tarafından işletilen 75+ sulama tesisi var
  dsiFacilitiesCount: 75
};

// Real population data (TÜİK)
const POPULATION_DATA = {
  current: 1_065_000,
  growthRate: 1.8,
  projection2025: 1_084_000,
  projection2030: 1_185_000,
  urbanRatio: 0.78
};

// Real consumption data (DESKİ)
// Updated with December 2025 Strategic Report data
const CONSUMPTION_DATA = {
  dailyConsumption: 185_000, // m³/day
  perCapitaConsumption: 232, // litre/kişi/gün (Türkiye ortalamasının üzerinde)
  sectors: { 
    residential: 42, 
    industrial: 28, 
    agricultural: 25, 
    municipal: 5 
  },
  leakageRate: 33.5, // Türkiye ortalaması %33.5 (2021), hedef %25 (2028)
  // Singapur %4, Danimarka %6, Hollanda %6, Almanya %7, OECD ortalaması %8
  physicalLossRate: 20.1, // Fiziki kayıplar %60 (33.5 * 0.6)
  administrativeLossRate: 13.4, // İdari kayıplar %40 (33.5 * 0.4)
  activeSensors: 487,
  networkLength: 3200, // km
  groundwaterUsage: 80, // İçme suyunun %80'i yeraltı kuyularından (sürdürülebilir değil)
  // 2018 TÜİK: Kaynaklardan 6.19 milyon m³ çekilirken, faturalandırılan 4.05 milyon m³
  // Yani çekilen suyun yaklaşık 1/3'ü tüketiciye ulaşmadan kayboluyor
};

export const DataService = {
  /**
   * Fetch dam levels and reservoir data from DSİ
   */
  async fetchDamLevels() {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          timestamp: new Date().toISOString(),
          source: 'DSİ - Devlet Su İşleri',
          data: DENIZLI_WATER_ASSETS.dams.map(dam => {
            // Her çağrıda çok hafif değişen değerler (fark edilmez)
            const variation = (Math.random() * 0.1 - 0.05); // -0.05 ile +0.05 arası (çok küçük)
            const newLevel = Math.max(0, Math.min(100, dam.currentLevel + variation));
            return {
              ...dam,
              currentLevel: parseFloat(newLevel.toFixed(1)),
              lastUpdate: new Date().toISOString()
            };
          })
        });
      }, 300);
    });
  },

  /**
   * Fetch water usage data from DESKİ
   */
  async fetchWaterUsage() {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Her çağrıda çok hafif değişen değerler (fark edilmez)
        const consumptionVariation = Math.random() * 400 - 200; // -200 ile +200 arası (çok küçük)
        const leakageVariation = Math.random() * 0.1 - 0.05; // -0.05 ile +0.05 arası (çok küçük)
        const perCapitaVariation = Math.random() * 0.8 - 0.4; // -0.4 ile +0.4 arası (çok küçük)
        
        resolve({
          ...CONSUMPTION_DATA,
          dailyConsumption: Math.max(150000, Math.min(220000, CONSUMPTION_DATA.dailyConsumption + consumptionVariation)),
          perCapitaConsumption: Math.max(200, Math.min(260, CONSUMPTION_DATA.perCapitaConsumption + perCapitaVariation)),
          leakageRate: Math.max(25, Math.min(40, CONSUMPTION_DATA.leakageRate + leakageVariation)),
          timestamp: new Date().toISOString(),
          source: 'DESKİ - Denizli Su ve Kanalizasyon İdaresi'
        });
      }, 250);
    });
  },

  /**
   * Fetch climate data from Meteoroloji
   */
  async fetchClimateData() {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          ...CLIMATE_DATA,
          timestamp: new Date().toISOString(),
          source: 'MGM - Meteoroloji Genel Müdürlüğü'
        });
      }, 200);
    });
  },

  /**
   * Fetch population data from TÜİK
   */
  async fetchPopulationData() {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          ...POPULATION_DATA,
          timestamp: new Date().toISOString(),
          source: 'TÜİK - Türkiye İstatistik Kurumu'
        });
      }, 150);
    });
  },

  /**
   * Fetch groundwater data from DESKİ
   */
  async fetchGroundwaterData() {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          wells: DENIZLI_WATER_ASSETS.wells,
          timestamp: new Date().toISOString(),
          source: 'DESKİ'
        });
      }, 200);
    });
  },

  /**
   * Fetch irrigation data from DSİ
   */
  async fetchIrrigationData() {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          zones: DENIZLI_WATER_ASSETS.irrigation,
          efficiency: AGRICULTURAL_DATA.irrigationEfficiency,
          methods: AGRICULTURAL_DATA.irrigationMethods,
          dsiFacilitiesCount: AGRICULTURAL_DATA.dsiFacilitiesCount,
          timestamp: new Date().toISOString(),
          source: 'DSİ'
        });
      }, 250);
    });
  },

  /**
   * Fetch agricultural efficiency data
   */
  async fetchAgriculturalEfficiency() {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          ...AGRICULTURAL_DATA,
          timestamp: new Date().toISOString(),
          source: 'DSİ - Tarımsal Sulama Verimliliği'
        });
      }, 200);
    });
  },

  /**
   * Fetch industrial water usage from DESKİ
   */
  async fetchIndustrialData() {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          zones: DENIZLI_WATER_ASSETS.industrial,
          // Türkiye atıksu geri kazanım oranı: %4.1 (2023 hedefi %5, 2030 hedefi %15)
          // AB ülkeleri: %20-40, İsrail: %86
          turkeyRecyclingRate: 4.1,
          target2023: 5,
          target2030: 15,
          euAverage: 30, // %20-40 arası ortalama
          israelRate: 86,
          timestamp: new Date().toISOString(),
          source: 'DESKİ - Endüstriyel Su Kullanımı'
        });
      }, 200);
    });
  },

  /**
   * Fetch flow rate data (anlık akış)
   */
  async fetchFlowRate() {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Anlık akış hızı (L/s) - gerçek API'den gelecek
        const baseFlowRate = 1250; // L/s
        const variation = Math.random() * 100 - 50; // -50 ile +50 arası değişim (çok küçük)
        const flowRate = Math.max(1000, Math.min(1500, baseFlowRate + variation));
        
        resolve({
          flowRate: Math.round(flowRate),
          timestamp: new Date().toISOString(),
          source: 'DESKİ - Anlık Akış Sensörleri',
          sensorId: 'FLOW-001',
          location: 'Merkez İsale Hattı'
        });
      }, 200);
    });
  },

  /**
   * Calculate potential savings with ADSA 2.0
   */
  calculateSavings(currentUsage, leakageRate, efficiencyImprovements = {}) {
    const {
      leakageReduction = 0.25, // 25% reduction in leakage
      efficiencyGain = 0.12,   // 12% efficiency improvement
      greywaterReuse = 0.08,    // 8% from greywater
      smartIrrigation = 0.15    // 15% from smart irrigation
    } = efficiencyImprovements;

    // Current leakage loss
    const currentLeakage = (currentUsage * leakageRate) / 100;
    
    // Savings from leakage reduction
    const leakageSavings = currentLeakage * leakageReduction;
    
    // Savings from efficiency improvements
    const efficiencySavings = currentUsage * efficiencyGain;
    
    // Savings from greywater reuse (residential sector)
    const residentialUsage = (currentUsage * 0.42); // 42% residential
    const greywaterSavings = residentialUsage * greywaterReuse;
    
    // Savings from smart irrigation (agricultural sector)
    const agriculturalUsage = (currentUsage * 0.25); // 25% agricultural
    const irrigationSavings = agriculturalUsage * smartIrrigation;
    
    const totalSavings = leakageSavings + efficiencySavings + greywaterSavings + irrigationSavings;
    const newUsage = currentUsage - totalSavings;
    
    return {
      leakageSavings,
      efficiencySavings,
      greywaterSavings,
      irrigationSavings,
      totalSavings,
      newUsage,
      savingsPercentage: (totalSavings / currentUsage) * 100
    };
  }
};







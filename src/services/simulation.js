/** Zamana yayılan hesaplar. Hepsi basitleştirilmiş modellerdir, tahmin yerine karşılaştırma için kullanılır. */

/**
 * Baraj doluluğunun gün gün seyri.
 * Yağıştan gelen su = yağış (mm) × havza alanı (km²) × akışa geçme oranı.
 */
export function predictDamLevel({
  level,
  capacity,
  dailyConsumption,
  annualRainfall,
  catchmentArea = 1000,
  runoffRatio = 0.12,
  days = 90,
}) {
  const dailyInflow = (annualRainfall * catchmentArea * 1000 * runoffRatio) / 365;
  const dailyChange = ((dailyInflow - dailyConsumption) / capacity) * 100;

  return Array.from({ length: days + 1 }, (_, day) => ({
    day,
    level: Math.round(Math.max(0, Math.min(100, level + dailyChange * day)) * 10) / 10,
  }));
}

/** Hiç su girmezse mevcut su kaç gün yeter? */
export function daysUntilEmpty({ level, capacity, dailyConsumption }) {
  return ((level / 100) * capacity) / dailyConsumption;
}

/** Her yıl aynı oranda azalan yağış. İlk kayıt bugünkü değerdir. */
export function simulateDrought(baseRainfall, yearlyReduction, years = 10, startYear = new Date().getFullYear()) {
  return Array.from({ length: years + 1 }, (_, i) => ({
    year: startYear + i,
    rainfall: baseRainfall * (1 - yearlyReduction) ** i,
  }));
}

/** Kapasiteye göre ağırlıklı doluluk; küçük bir gölet ile büyük bir baraj aynı sayılmaz. */
export function averageLevel(dams) {
  const capacity = dams.reduce((sum, d) => sum + d.capacity, 0);
  if (!capacity) return 0;
  return dams.reduce((sum, d) => sum + d.currentLevel * d.capacity, 0) / capacity;
}

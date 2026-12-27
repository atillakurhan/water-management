import { describe, expect, it } from 'vitest';
import { DataService } from './dataService';
import { averageLevel, predictDamLevel, simulateDrought } from './simulation';

describe('tasarruf hesabı', () => {
  const s = DataService.calculateSavings(100000, 30);

  it('yeni tüketim, eski tüketimden toplam tasarruf kadar düşüktür', () => {
    expect(s.newUsage + s.totalSavings).toBeCloseTo(100000);
  });

  it('kaçak oranı arttıkça onarımın katkısı da artar', () => {
    expect(DataService.calculateSavings(100000, 40).leakageSavings).toBeGreaterThan(s.leakageSavings);
  });
});

describe('kuraklık', () => {
  it('bugünkü yağıştan başlar, her yıl aynı oranda azalır', () => {
    const years = simulateDrought(400, 0.05, 2, 2026);
    expect(years.map((y) => y.year)).toEqual([2026, 2027, 2028]);
    expect(years[0].rainfall).toBe(400);
    expect(years[2].rainfall).toBeCloseTo(361);
  });
});

describe('baraj doluluğu', () => {
  const base = { level: 50, capacity: 100_000_000, annualRainfall: 400, days: 90 };

  it('gelen su ile tüketim eşitse değişmez', () => {
    const inflow = (400 * 1000 * 1000 * 0.12) / 365;
    expect(predictDamLevel({ ...base, dailyConsumption: inflow }).at(-1).level).toBe(50);
  });

  it('tüketim fazlaysa düşer, sıfırın altına inmez', () => {
    expect(predictDamLevel({ ...base, dailyConsumption: 500_000 }).at(-1).level).toBeLessThan(50);
    expect(predictDamLevel({ ...base, dailyConsumption: 5_000_000 }).at(-1).level).toBe(0);
  });

  it('ortalama kapasiteye göre ağırlıklıdır', () => {
    expect(averageLevel([{ currentLevel: 10, capacity: 90 }, { currentLevel: 90, capacity: 10 }])).toBe(18);
    expect(averageLevel([])).toBe(0);
  });
});

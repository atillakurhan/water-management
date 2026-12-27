import { afterEach, describe, expect, it, vi } from 'vitest';
import { DAMS, DataService, levelStatus, USAGE } from './dataService';
import { averageLevel, daysUntilEmpty, predictDamLevel, simulateDrought } from './simulation';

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

describe('barajın kaç gün yeteceği', () => {
  it('seri ile gün hesabı aynı noktada sıfırlanır', () => {
    const water = { level: 60, capacity: 10_000_000, dailyConsumption: 100_000 };
    expect(daysUntilEmpty(water)).toBe(60);
    const series = predictDamLevel({ ...water, annualRainfall: 0, days: 60 });
    expect(series.at(-1).level).toBe(0);
    expect(series.at(-2).level).toBeGreaterThan(0);
  });
});

describe('veri', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('her barajın kaynağı, tarihi ve geçerli bir doluluğu var', () => {
    DAMS.forEach((dam) => {
      expect(dam.source).toBeTruthy();
      expect(dam.measuredAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(dam.currentLevel).toBeGreaterThanOrEqual(0);
      expect(dam.currentLevel).toBeLessThanOrEqual(100);
    });
    expect(USAGE.dailyConsumption).toBe(270_650);
  });

  it('durum doluluğa göre belirlenir', () => {
    expect([21, 40, 60].map(levelStatus)).toEqual(['critical', 'risky', 'safe']);
  });

  it('canlı servise ulaşılamazsa son bilinen ölçüm tarihiyle döner', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('ağ yok')));
    const dams = await DataService.fetchDams();
    const akbas = dams.find((d) => d.id === 'akbas');
    expect(akbas.currentLevel).toBe(69);
    expect(akbas.live).toBeFalsy();
    await expect(DataService.fetchRiver()).rejects.toThrow('ağ yok');
  });
});

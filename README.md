# DESKİ × ADSA 2.0

Denizli için akıllı su yönetimi portalı. Barajları, kuyuları, sulama alanlarını ve sanayiyi tek haritada topluyor; kaçak onarımı, gri su ya da akıllı sulama gibi önlemlerin günlük tüketimi ne kadar değiştireceğini hesaplıyor.

**Dene:** [dijitaldestekhatti-ab9f.vercel.app](https://dijitaldestekhatti-ab9f.vercel.app)

![Portal ekranları](docs/kapak.jpg)

> Portal örnek verilerle çalışır. Oranlar kurumların açıkladığı değerlerden yola çıkılarak hazırlandı; konum, kapasite ve doluluklar canlı ölçüm değildir. DSİ ya da DESKİ'nin resmî uygulaması değildir.

## Sorun

Şebekeye verilen suyun yaklaşık üçte biri musluğa ulaşmadan kayboluyor. Barajlar azalırken veriler ayrı yerlerde duruyor, hangi önlemin ne kazandıracağı da görünmüyor. ADSA (Akıllı Denizli Su Ağı) bu iki eksiği aynı ekranda kapatma önerisi.

## Bölümler

| Bölüm | Ne yapıyor? |
| --- | --- |
| Panel | 16 su kaynağını haritada gösteriyor, kritik barajları ve kaçak oranını uyarıyor |
| Kriz | Yağış, sulama, sanayi, nüfus ve altyapının su sıkıntısındaki payı |
| Tasarruf | Tüketim ve kaçak oranını sen giriyorsun, dört önlemin katkısını hesaplıyor |
| Simülasyon | Üç aşamalı planın etkisi, 10 yıllık kuraklık ve 90 günlük baraj seyri |
| Vatandaş | Hane tüketimi, hedefler ve puan tablosu |
| Endüstri | Sanayi bölgelerinin kullanımı ve geri dönüşüm oranı |

Her sayfa PDF rapor olarak indirilebiliyor. Karanlık tema ve telefon görünümü var.

| Panel | Tasarruf | Simülasyon |
| --- | --- | --- |
| ![Panel](docs/panel.webp) | ![Tasarruf](docs/tasarruf.webp) | ![Simülasyon](docs/simulasyon.webp) |

## Hesaplar

- **Tasarruf:** Kaçağın %25'i onarılırsa, verimlilik %12 artarsa, konut suyunun %8'i ve tarım suyunun %15'i kazanılırsa günlük tüketim ne olur?
- **Baraj seyri:** Yağıştan gelen su ile tüketimin farkı, toplam kapasiteye oranlanıyor. Varsayımlar grafiğin altında yazıyor.
- **Ortalama doluluk:** Kapasiteye göre ağırlıklı, küçük bir gölet ile büyük bir baraj aynı sayılmıyor.

Hesaplar [`src/services`](src/services) altında, testleriyle birlikte. Veri de aynı klasörde tek dosyada durduğu için gerçek bir servise bağlamak yalnızca o dosyayı değiştirmeyi gerektiriyor.

## Çalıştırma

```bash
npm install
npm run dev     # http://localhost:5174
npm test
```

React, Vite, Tailwind, Recharts ve Leaflet ile geliştirildi.

Geliştiren: [Atilla Kurhan](https://atillakurhan.com)

# DESKİ × ADSA 2.0

Denizli'nin barajlarını, yağışını ve nehir akışını tek ekranda toplayan su yönetimi portalı. Kaçak onarımı, gri su ya da akıllı sulama gibi önlemlerin günlük tüketimi ne kadar değiştireceğini de hesaplıyor.

**Dene:** [atillakurhan.com/adsa](https://atillakurhan.com/adsa)

![Portal ekranları](docs/kapak.jpg)

> Açık verilerle çalışan bir projedir, DESKİ ya da DSİ'nin resmî uygulaması değildir.

## Sorun

Denizli'de şebekeye verilen suyun dörtte biri musluğa ulaşmadan kayboluyor. Baraj, yağış ve kayıp verileri ayrı yerlerde duruyor, hangi önlemin ne kazandıracağı görünmüyor. ADSA (Akıllı Denizli Su Ağı) bu iki eksiği aynı ekranda kapatma önerisi.

## Veri

| Veri | Kaynak | Güncelleme |
| --- | --- | --- |
| Akbaş Barajı doluluğu | DESKİ, e-Devlet | Canlı, 6 saatte bir |
| Hava, günlük yağış, 7 günlük tahmin | Open-Meteo | Canlı |
| Yıllık yağış ve sıcaklık (2010'dan bugüne) | Open-Meteo, ERA5 | Bu yıl canlı |
| Büyük Menderes akışı | Copernicus GloFAS modeli | Günlük |
| Gökpınar, Işıklı, Cindere, Adıgüzel | DSİ açıklamaları ve basın | Ölçüm tarihi yanında yazar |
| Şebeke kaybı | DESKİ Stratejik Planı | Sabit |
| Nüfus, kişi başı su | TÜİK | Sabit |

Canlı kaynağa ulaşılamazsa ekran boş kalmıyor, son bilinen ölçüm kendi tarihiyle görünüyor. Vatandaş ve Endüstri ekranları açık verisi olmadığı için örnek rakam kullanıyor, bu da ekranda yazıyor.

## Bölümler

| Bölüm | Ne yapıyor? |
| --- | --- |
| Panel | Barajları ve nehri haritada gösteriyor, düşük doluluğu ve şebeke kaybını uyarıyor |
| Kriz | Yağış, sulama, barajlar, nüfus ve şebekenin su sıkıntısındaki payı |
| Tasarruf | Tüketim ve kaçak oranını sen giriyorsun, dört önlemin katkısını hesaplıyor |
| Simülasyon | Üç aşamalı planın etkisi, 10 yıllık kuraklık ve Akbaş'ın kaç gün yeteceği |
| Vatandaş | Hane tüketimi, hedefler ve puan tablosu (örnek) |
| Endüstri | Tesislerin kullanımı ve geri kazanım önerileri (örnek) |

Her sayfa PDF rapor olarak indirilebiliyor. Karanlık tema ve telefon görünümü var.

| Panel | Harita |
| --- | --- |
| ![Panel](docs/panel.webp) | ![Barajlar haritası](docs/harita.webp) |

| Tasarruf | Simülasyon |
| --- | --- |
| ![Tasarruf](docs/tasarruf.webp) | ![Simülasyon](docs/simulasyon.webp) |

## Hesaplar

- **Tasarruf:** Kaçağın %25'i onarılırsa, verimlilik %12 artarsa, konut suyunun %8'i ve tarım suyunun %15'i kazanılırsa günlük tüketim ne olur?
- **Baraj kaç gün yeter:** Akbaş'taki su, arıtma tesisinin günlük kapasitesine bölünüyor.
- **Ortalama doluluk:** Kapasiteye göre ağırlıklı, küçük bir gölet ile büyük bir baraj aynı sayılmıyor.

Hesaplar [`src/services`](src/services) altında, testleriyle birlikte. Bütün veri tek dosyadan geliyor: [`dataService.js`](src/services/dataService.js).

## Çalıştırma

```bash
npm install
npm run dev     # http://localhost:5174
npm test
```

React, Vite, Tailwind, Recharts ve Leaflet ile geliştirildi.

Geliştiren: [Atilla Kurhan](https://atillakurhan.com)

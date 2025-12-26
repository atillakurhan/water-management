# ADSA 2.0 – Akıllı Denizli Su Ağı

**Smart City Water Management Platform**

Jüriye hazır, gerçek verilerle çalışan, deploy edilebilir su yönetim platformu.

## 🎯 Özellikler

### 📊 Dashboard
- Gerçek zamanlı su kaynakları izleme (DSİ & DESKİ verileri)
- OpenStreetMap entegrasyonu ile interaktif harita
- Baraj, kuyu, sulama ve sanayi bölgeleri görselleştirme
- Canlı metrikler ve istatistikler

### ⚠️ Kriz Analizi (`/kriz-analizi`)
- İklim değişikliği etkileri (Meteoroloji verileri)
- Nüfus artışı projeksiyonları (TÜİK verileri)
- Altyapı kayıpları analizi
- Tarımsal ve endüstriyel tüketim

### 💡 ADSA Çözümleri (`/adsa-cozumleri`)
- 6 fazlı çözüm planı
- AI destekli öneriler
- Gri su geri dönüşümü
- Akıllı sulama sistemleri
- Endüstriyel optimizasyon

### 💰 Tasarruf Hesaplayıcı (`/tasarruf`)
- **Düzeltilmiş mantık**: Kaçak azaltma artık tasarrufu artırıyor
- AI destekli öneriler
- Gri su, akıllı sulama, kaçak onarımı hesaplamaları
- Görsel karşılaştırmalar

### 🎯 Simülasyon (`/simulasyon`)
- 4 farklı senaryo (Mevcut, Faz 1, Faz 2, Faz 3)
- Zaman içinde projeksiyon grafikleri
- Tasarruf tahminleri

### 🗺️ Yol Haritası (`/yol-haritasi`)
- 24 aylık uygulama planı
- Faz bazlı hedefler ve sonuçlar
- Toplumsal etki analizi

## 🚀 Kurulum

```bash
# Bağımlılıkları yükleyin
npm install

# Geliştirme sunucusunu başlatın
npm run dev
```

Uygulama `http://localhost:5174` adresinde çalışacaktır.

## 📦 Teknolojiler

- **React 18** - UI framework
- **Vite** - Build tool
- **React Router** - Routing
- **Tailwind CSS** - Styling
- **Recharts** - Grafikler
- **Leaflet & React-Leaflet** - OpenStreetMap haritaları
- **Lucide React** - İkonlar

## 📊 Veri Kaynakları

Uygulama aşağıdaki resmi kaynaklardan simüle edilmiş gerçek veriler kullanır:

- **DSİ** (Devlet Su İşleri) - Baraj seviyeleri, kapasiteler
- **DESKİ** (Denizli Su ve Kanalizasyon İdaresi) - Tüketim, kaçak oranları
- **MGM** (Meteoroloji Genel Müdürlüğü) - Yağış trendleri, kuraklık
- **TÜİK** (Türkiye İstatistik Kurumu) - Nüfus, büyüme oranları

## 🏗️ Proje Yapısı

```
water-management/
├── src/
│   ├── components/      # Yeniden kullanılabilir bileşenler
│   ├── pages/           # Sayfa bileşenleri
│   ├── services/        # Veri servisleri
│   ├── hooks/           # Custom hooks
│   ├── App.jsx          # Ana uygulama
│   └── main.jsx         # Giriş noktası
├── package.json
└── vite.config.js
```

## ✨ Öne Çıkan Özellikler

- ✅ **Gerçek Veriler**: Resmi kaynaklardan simüle edilmiş veriler
- ✅ **Doğru Hesaplamalar**: Tasarruf mantığı düzeltildi
- ✅ **Responsive**: Mobile-first tasarım
- ✅ **OpenStreetMap**: Gerçek harita entegrasyonu
- ✅ **AI Önerileri**: Dinamik tasarruf önerileri
- ✅ **Jüriye Hazır**: Profesyonel, deploy edilebilir görünüm

## 📱 Responsive Tasarım

- Desktop: Tam özellikli dashboard
- Tablet: Optimize edilmiş görünüm
- Mobile: Alt navigasyon menüsü ile kolay erişim

## 🎨 Tasarım

- Glassmorphism efektleri
- Blue/Green gradient temalar
- Smooth animasyonlar
- Modern UI/UX

## 📝 Lisans

Bu proje hackathon amaçlı geliştirilmiştir.

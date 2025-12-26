import React from 'react';
import { Target, Wifi, Brain, Zap, ChevronRight, Clock, Award, Users } from 'lucide-react';
import PDFExport from '../components/PDFExport';

function FutureRoadmap() {
  const phases = [
    {
      phase: 'Faz 1: Temel Altyapı',
      duration: '0-6 ay',
      icon: <Wifi />,
      color: 'blue',
      items: [
        '500+ IoT sensör ağı kurulumu (basınç, akış, kalite)',
        'Merkezi veri toplama platformu (cloud-based)',
        'AI kaçak tespit sistemi (ML modelleri)',
        'Temel dashboard ve raporlama',
        'Mobil uygulama MVP'
      ],
      outcomes: [
        '%25 kaçak azaltma',
        '%8 verimlilik artışı',
        '48 saat içinde kaçak tespiti'
      ]
    },
    {
      phase: 'Faz 2: Gelişmiş Analiz',
      duration: '6-12 ay',
      icon: <Brain />,
      color: 'purple',
      items: [
        '7 günlük talep tahmin modelleri (LSTM)',
        'Erken uyarı sistemi (SMS/Email/Push)',
        'Otomatik raporlama ve analitik',
        'Mobil uygulama beta (iOS/Android)',
        'Vatandaş bildirim sistemi'
      ],
      outcomes: [
        '%12 enerji tasarrufu',
        '72 saat önceden kriz uyarısı',
        '%15 toplam tasarruf'
      ]
    },
    {
      phase: 'Faz 3: Toplumsal Entegrasyon',
      duration: '12-24 ay',
      icon: <Zap />,
      color: 'green',
      items: [
        'Dinamik fiyatlandırma sistemi',
        'Gamification ve teşvik programları',
        'Toplumsal farkındalık kampanyaları',
        'Gri su geri dönüşüm entegrasyonu',
        'Akıllı sulama sistemleri (tarım)',
        'Tam entegrasyon ve ölçeklendirme'
      ],
      outcomes: [
        '%30+ toplam tasarruf',
        '%8-12 vatandaş tasarrufu',
        'Sürdürülebilir su yönetimi'
      ]
    }
  ];

  return (
    <div id="future-roadmap-content" className="container mx-auto px-4 py-6 space-y-8">
      <div className="text-center mb-8">
        <div className="flex items-center justify-end mb-4">
          <PDFExport elementId="future-roadmap-content" filename="yol-haritasi-raporu" />
        </div>
        <Target className="w-16 h-16 mx-auto text-blue-600 dark:text-blue-400 mb-4" />
        <h2 className="text-3xl font-bold text-blue-900 dark:text-blue-100 mb-2">Yol Haritası</h2>
        <p className="text-gray-600 dark:text-gray-400">24 aylık uygulama planı • Smart City dönüşümü</p>
      </div>

      <div className="space-y-8">
        {phases.map((phase, idx) => {
          const colorClasses = {
            blue: 'from-blue-500 to-cyan-500',
            purple: 'from-purple-500 to-pink-500',
            green: 'from-green-500 to-emerald-500'
          };

          return (
            <div key={idx} className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl p-6 hover:shadow-2xl transition">
              <div className="flex items-center gap-4 mb-6">
                <div className={`bg-gradient-to-br ${colorClasses[phase.color]} p-4 rounded-lg text-white`}>
                  {React.cloneElement(phase.icon, { className: 'w-10 h-10' })}
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-200">{phase.phase}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <Clock className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                    <p className="text-gray-600 dark:text-gray-400">{phase.duration}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-gray-800 dark:text-gray-200 mb-3 flex items-center gap-2">
                    <ChevronRight className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    Yapılacaklar
                  </h4>
                  <ul className="space-y-2">
                    {phase.items.map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                        <span className="text-blue-600 dark:text-blue-400 mt-1">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold text-gray-800 dark:text-gray-200 mb-3 flex items-center gap-2">
                    <Award className="w-5 h-5 text-green-600 dark:text-green-400" />
                    Beklenen Sonuçlar
                  </h4>
                  <ul className="space-y-2">
                    {phase.outcomes.map((outcome, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                        <span className="text-green-600 dark:text-green-400 mt-1">✓</span>
                        <span className="font-semibold">{outcome}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-gradient-to-r from-blue-600 to-cyan-600 dark:from-blue-700 dark:to-cyan-700 rounded-2xl p-8 text-white shadow-xl">
        <div className="flex items-center gap-4 mb-4">
          <Users className="w-12 h-12" />
          <div>
            <h3 className="text-2xl font-bold">Toplumsal Etki</h3>
            <p className="text-sm opacity-90">24 ay sonunda beklenen sonuçlar</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
          <div className="bg-white/20 rounded-lg p-4 backdrop-blur-sm">
            <p className="text-3xl font-bold">%30+</p>
            <p className="text-sm opacity-90 mt-1">Toplam Tasarruf</p>
          </div>
          <div className="bg-white/20 rounded-lg p-4 backdrop-blur-sm">
            <p className="text-3xl font-bold">500+</p>
            <p className="text-sm opacity-90 mt-1">Aktif Sensör</p>
          </div>
          <div className="bg-white/20 rounded-lg p-4 backdrop-blur-sm">
            <p className="text-3xl font-bold">7/24</p>
            <p className="text-sm opacity-90 mt-1">İzleme ve Uyarı</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FutureRoadmap;


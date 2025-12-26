import React from 'react';
import { Zap, Wifi, Brain, TrendingUp, Bell, Target, Database, Clock, Lightbulb, Award, Sprout, Factory } from 'lucide-react';
import PDFExport from '../components/PDFExport';

function ADSASolutions() {
  const solutions = [
    { 
      phase: 'Faz 1', 
      icon: <Wifi />, 
      title: 'Akıllı Sensör Ağı', 
      problem: 'Gerçek zamanlı veri yok, reaktif yönetim', 
      action: '500+ IoT sensör ile anlık izleme', 
      impact: '%15 erken uyarı, %8 tasarruf', 
      time: '3-6 ay',
      details: 'Basınç, akış, kalite sensörleri ile 7/24 izleme'
    },
    { 
      phase: 'Faz 1', 
      icon: <Brain />, 
      title: 'AI Kaçak Tespit', 
      problem: '%32 su kaybı, manuel tespit', 
      action: 'ML ile anormal akış tespiti ve otomatik alarm', 
      impact: '%18-25 tasarruf, 48 saat içinde müdahale', 
      time: '2-4 ay',
      details: 'Makine öğrenmesi ile anormal desen tespiti'
    },
    { 
      phase: 'Faz 2', 
      icon: <TrendingUp />, 
      title: 'Talep Tahmini', 
      problem: 'Reaktif yönetim, enerji israfı', 
      action: '7 günlük AI destekli talep tahmini', 
      impact: '%12 enerji tasarrufu, optimal pompalama', 
      time: '4-8 ay',
      details: 'LSTM neural network ile zaman serisi tahmini'
    },
    { 
      phase: 'Faz 2', 
      icon: <Bell />, 
      title: 'Erken Uyarı Sistemi', 
      problem: 'Krizler reaktif, geç müdahale', 
      action: 'Otomatik alarm ve bildirim sistemi', 
      impact: '48-72 saat önceden uyarı, hazırlık süresi', 
      time: '3-6 ay',
      details: 'Eşik değer aşımında SMS/Email/Push bildirim'
    },
    { 
      phase: 'Faz 3', 
      icon: <Zap />, 
      title: 'Dinamik Fiyatlandırma', 
      problem: 'Sabit tarife, tasarruf teşviki yok', 
      action: 'Kademeli tarife ve zaman bazlı fiyatlandırma', 
      impact: '%8-12 azalma, davranış değişikliği', 
      time: '12+ ay',
      details: 'Kullanım bazlı kademeli tarife sistemi'
    },
    { 
      phase: 'Faz 3', 
      icon: <Target />, 
      title: 'Mobil App & Gamification', 
      problem: 'Halk pasif, farkındalık düşük', 
      action: 'Gamification ve gerçek zamanlı bilgilendirme', 
      impact: '%5-8 tasarruf, toplumsal katılım', 
      time: '8-12 ay',
      details: 'Puan, rozet, liderlik tablosu ile teşvik'
    }
  ];

  const recommendations = [
    { icon: <Lightbulb />, title: 'Gri Su Geri Dönüşümü', desc: 'Konutlarda %8-12 tasarruf', impact: 'Yüksek' },
    { icon: <Sprout />, title: 'Akıllı Sulama', desc: 'Tarımda %15-20 verimlilik artışı', impact: 'Yüksek' },
    { icon: <Factory />, title: 'Endüstriyel Geri Dönüşüm', desc: 'OSB\'de %25-30 su geri kazanımı', impact: 'Orta' },
    { icon: <Award />, title: 'Sertifikasyon Programı', desc: 'Yeşil bina ve su verimli tesis', impact: 'Orta' }
  ];

  return (
    <div id="adsa-solutions-content" className="container mx-auto px-4 py-6 space-y-8">
      <div className="text-center mb-8">
        <div className="flex items-center justify-end mb-4">
          <PDFExport elementId="adsa-solutions-content" filename="adsa-cozumleri-raporu" />
        </div>
        <Zap className="w-16 h-16 mx-auto text-blue-600 dark:text-blue-400 mb-4" />
        <h2 className="text-3xl font-bold text-blue-900 dark:text-blue-100 mb-2">ADSA 2.0 Çözümleri</h2>
        <p className="text-gray-600 dark:text-gray-400">Yapay Zeka destekli Smart City su yönetim platformu</p>
      </div>

      <div className="bg-gradient-to-r from-blue-600 to-cyan-600 dark:from-blue-700 dark:to-cyan-700 rounded-2xl p-8 text-white mb-8 shadow-xl">
        <h3 className="text-2xl font-bold mb-4">ADSA Nedir?</h3>
        <p className="text-lg mb-4">
          IoT sensörler, AI ve büyük veri ile su kaynaklarını gerçek zamanlı izleyen, 
          tahmin eden ve optimize eden akıllı platform.
        </p>
        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="bg-white/20 rounded-lg p-4 backdrop-blur-sm">
            <Database className="w-8 h-8 mb-2" />
            <p className="font-semibold">500+ Sensör</p>
            <p className="text-sm opacity-90">7/24 izleme</p>
          </div>
          <div className="bg-white/20 rounded-lg p-4 backdrop-blur-sm">
            <Brain className="w-8 h-8 mb-2" />
            <p className="font-semibold">AI Analiz</p>
            <p className="text-sm opacity-90">Makine öğrenmesi</p>
          </div>
          <div className="bg-white/20 rounded-lg p-4 backdrop-blur-sm">
            <TrendingUp className="w-8 h-8 mb-2" />
            <p className="font-semibold">%30+ Tasarruf</p>
            <p className="text-sm opacity-90">Potansiyel kazanç</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {solutions.map((sol, idx) => (
          <div key={idx} className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl p-6 hover:shadow-2xl transition">
            <div className="flex items-start gap-4 mb-4">
              <div className="bg-blue-50 dark:bg-blue-900/30 p-3 rounded-lg">
                {React.cloneElement(sol.icon, { className: 'w-8 h-8 text-blue-600 dark:text-blue-400' })}
              </div>
              <div className="flex-1">
                <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-2 py-1 rounded">
                  {sol.phase}
                </span>
                <h3 className="text-xl font-bold mt-2 text-gray-800 dark:text-gray-200">{sol.title}</h3>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <p><strong className="text-red-600 dark:text-red-400">Problem:</strong> <span className="text-gray-700 dark:text-gray-300">{sol.problem}</span></p>
              <p><strong className="text-blue-600 dark:text-blue-400">Çözüm:</strong> <span className="text-gray-700 dark:text-gray-300">{sol.action}</span></p>
              <p className="text-green-600 dark:text-green-400 font-semibold">
                <strong>Etki:</strong> {sol.impact}
              </p>
              <p className="text-gray-600 dark:text-gray-400 text-xs italic">{sol.details}</p>
              <p className="text-gray-500 dark:text-gray-400 flex items-center gap-1">
                <Clock className="w-4 h-4" />{sol.time}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8">
        <h3 className="text-2xl font-bold text-blue-900 dark:text-blue-100 mb-4">AI Destekli Öneriler</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {recommendations.map((rec, idx) => (
            <div key={idx} className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-xl p-4 shadow-lg">
              <div className="flex items-center gap-3 mb-2">
                {React.cloneElement(rec.icon, { className: 'w-6 h-6 text-blue-600 dark:text-blue-400' })}
                <h4 className="font-bold text-gray-800 dark:text-gray-200">{rec.title}</h4>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{rec.desc}</p>
              <span className={`text-xs px-2 py-1 rounded ${
                rec.impact === 'Yüksek' 
                  ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300' 
                  : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300'
              }`}>
                {rec.impact} Etki
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ADSASolutions;


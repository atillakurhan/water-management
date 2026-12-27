import React, { useState, useRef, useEffect } from 'react';
import { DAMS, DataService, USAGE } from '../services/dataService';
import { averageLevel } from '../services/simulation';
import useRealTimeData from '../hooks/useRealTimeData';
import { formatDate } from './SourceNote';
import { MessageCircle, Send, X, Bot, User, Lightbulb, RotateCcw } from 'lucide-react';

const tr = (value) => `%${value.toLocaleString('tr-TR')}`;

// Hazır yanıtlar: soru, anahtar kelimelere göre en yakın başlıkla eşleştirilir
const knowledgeBase = {
  // Tasarruf ve Evsel Kullanım
  tasarruf: {
    keywords: ['tasarruf', 'tasarruf etmek', 'az su', 'su tasarrufu', 'nasıl tasarruf', 'tasarruf yapmak', 'su israfı'],
    response: 'Su tasarrufu için pratik öneriler:\n\n1. Duş süresini 2-3 dakika kısaltın → %20-30 tasarruf\n2. Muslukları tam kapatın, sızıntıları onarın\n3. Çamaşır ve bulaşık makinelerini tam dolu çalıştırın\n4. Yağmur suyu hasadı yapın (bahçe sulama için)\n5. Verimli musluk başlıkları kullanın\n6. Diş fırçalarken suyu kapatın\n\nBu önlemlerle aylık %20-30 su tasarrufu sağlayabilirsiniz!'
  },
  ev: {
    keywords: ['ev', 'evde', 'hane', 'konut', 'evsel', 'mutfak', 'banyo', 'duş', 'musluk'],
    response: 'Evsel su kullanımı için öneriler:\n\n• Mutfak: Bulaşık makinesi kullanın (elde yıkamadan %50 az su)\n• Banyo: Duş süresini kısaltın, verimli duş başlığı kullanın\n• Çamaşır: Makineyi tam dolu çalıştırın, düşük sıcaklıkta yıkayın\n• Bahçe: Gece sulama yapın, damla sulama kullanın\n• Genel: Sızıntıları hemen onarın, su sayaçlarını takip edin\n\nOrtalama bir aile bu önlemlerle ayda 10-15 m³ su tasarrufu yapabilir.'
  },

  // Kaçak ve Altyapı
  kaçak: {
    keywords: ['kaçak', 'kayıp', 'sızıntı', 'şebeke', 'altyapı', 'boru', 'su kaybı', 'kaçak su'],
    response: `Şebekede kaybolan su:\n\n• Denizli: ${tr(USAGE.leakageRate)} (DESKİ Stratejik Planı)\n• Türkiye ortalaması: ${tr(USAGE.leakageTurkey)} (2024)\n• 2028 yasal hedefi: ${tr(USAGE.leakageTarget)}\n\nDESKİ 2024'te 11,5 milyon m³ kaybı önlediğini açıkladı.\n\nADSA 2.0 önerisi: sensörlerle erken tespit ve 48 saat içinde müdahale.`
  },
  şebeke: {
    keywords: ['şebeke', 'boru', 'hat', 'sistem', 'ağ', 'infrastructure'],
    response: `Denizli şebekesi:\n\n• 616 bin su abonesi (DESKİ, Kasım 2026)\n• Su kaybı: ${tr(USAGE.leakageRate)}\n• Akbaş suyunu arıtan tesisin kapasitesi: günde 100 bin m³\n\nBaşkarcı'daki 7.200 m³'lük yeni depo Aralık 2026'da tamamlandı.`
  },

  // Baraj ve Su Kaynakları
  baraj: {
    keywords: ['baraj', 'göl', 'rezervuar', 'su kaynağı', 'doluluk', 'seviye', 'kapasite'],
    response: (dams) => `Baraj ve göl dolulukları:\n\n${dams.map((d) => `• ${d.name}: ${tr(d.currentLevel)} (${d.dateLabel || formatDate(d.measuredAt)})`).join('\n')}\n\nKapasiteye göre ortalama ${tr(Math.round(averageLevel(dams)))}. Kaynaklar panelde yazıyor.`
  },
  yeraltı: {
    keywords: ['yeraltı', 'kuyu', 'yeraltı suyu', 'groundwater', 'akifer'],
    response: 'Yeraltı suyu, barajların azaldığı yıllarda şehri ayakta tutan yedek kaynaktır. Beslenmesinden hızlı çekildiğinde seviye düşer, kuyular derinleşir ve arazi çökebilir.\n\nÇözümler:\n• Yüzey suyunun payını artırmak\n• Yağmur suyu hasadı\n• Gri suyu yeniden kullanmak\n• Verimli sulama\n\nDenizli kuyuları için açık veri olmadığından portalda seviye gösterilmiyor.'
  },

  // Gri Su ve Geri Dönüşüm
  'gri su': {
    keywords: ['gri su', 'gri su geri dönüşüm', 'atık su', 'geri dönüşüm', 'arıtma', 'recycling'],
    response: 'Gri su; banyo, lavabo ve çamaşırdan çıkan, tuvalet suyu içermeyen atık sudur.\n\nArıtılıp şuralarda kullanılabilir:\n• Tuvalet rezervuarı\n• Bahçe sulama\n• Temizlik\n\nTasarruf sayfasındaki hesap, konut suyunun %8\'inin bu yolla kazanıldığını varsayar.'
  },

  // Akıllı Sulama
  'akıllı sulama': {
    keywords: ['akıllı sulama', 'damla sulama', 'sulama', 'tarım', 'tarla', 'bahçe', 'bitki'],
    response: 'Akıllı sulama, toprağın nemine ve hava tahminine bakarak yalnızca gerektiği kadar su verir.\n\n• Toprak nem sensörü\n• Hava durumu bağlantısı\n• Damla sulama\n• Gece sulaması\n\nDSİ verisine göre Denizli\'de sulama suyu 2025\'te 260, 2026\'da 351 milyon m³ oldu. En büyük tasarruf alanı burası.'
  },

  // Kuraklık ve İklim
  kuraklık: {
    keywords: ['kuraklık', 'kurak', 'yağış', 'yağmur', 'iklim', 'kuraklık riski', 'susuzluk'],
    response: `Denizli'de yağış:\n\n• 2010-2019 ortalaması 471 mm\n• 2020-2025 ortalaması 439 mm\n• 2026 yılı 700 mm'yi geçti, 2010'dan bu yana en yağışlı yıl\n\nYağış yıldan yıla çok değişiyor. 2024'te 365 mm yağmıştı. Yıllık grafik Kriz sayfasında (Open-Meteo, ERA5).`
  },
  iklim: {
    keywords: ['iklim değişikliği', 'iklim', 'sıcaklık', 'hava', 'meteoroloji'],
    response: `Denizli'de iklim:\n\n• En sıcak yıl 2024: ortalama 19,2°C\n• En kurak yıl 2020: 344 mm yağış\n• En yağışlı yıl 2026: 700 mm'nin üzerinde\n\nKaynak: Open-Meteo, ERA5 (2010-2026).`
  },

  // Fiyatlandırma ve Ekonomi
  fiyat: {
    keywords: ['fiyat', 'ücret', 'maliyet', 'fatura', 'tarife', 'para', 'tutar'],
    response: 'Denizli\'de su kademeli tarifeyle ücretlendirilir: tüketim arttıkça birim fiyat yükselir. DESKİ\'ye göre 616 bin abonenin %80\'i ilk kademede.\n\nGüncel tarife için deski.gov.tr adresine bakabilirsin.'
  },
  maliyet: {
    keywords: ['maliyet', 'ekonomi', 'yatırım', 'mali', 'finansal'],
    response: 'ADSA 2.0 bir öneri olduğu için kesin bir yatırım bütçesi yok. Tasarruf sayfasında tüketim ve kayıp oranını değiştirerek önlemlerin kaç m³ kazandırdığını görebilirsin.'
  },

  // Teknoloji ve Çözümler
  teknoloji: {
    keywords: ['teknoloji', 'ai', 'yapay zeka', 'iot', 'sensör', 'akıllı', 'dijital'],
    response: 'ADSA 2.0 teknolojileri:\n\n🤖 Yapay Zeka:\n• Kaçak tespit modelleri\n• Talep tahmin (LSTM)\n• Anomali tespiti\n• Otomatik öneriler\n\n📡 IoT Sensörler:\n• 500+ sensör ağı\n• Basınç, akış, kalite ölçümü\n• 7/24 izleme\n• Gerçek zamanlı veri\n\n💻 Platform:\n• Cloud-based veri toplama\n• Dashboard ve analitik\n• Mobil uygulama\n• API entegrasyonları\n\n🎯 Sonuç: %30+ verimlilik artışı hedefleniyor.'
  },
  sensör: {
    keywords: ['sensör', 'iot', 'akıllı sayaç', 'ölçüm', 'izleme'],
    response: 'Akıllı sensör sistemi:\n\n📊 Sensör sayısı: 500+\n📍 Konumlar:\n• Şebeke hatları\n• Barajlar ve göller\n• Kuyular\n• Endüstriyel tesisler\n\n📈 Ölçülen parametreler:\n• Su basıncı\n• Akış hızı\n• Su kalitesi\n• Sıcaklık\n• pH değeri\n\n⚡ Avantajlar:\n• Anlık veri\n• Erken uyarı\n• Otomatik raporlama\n• Kaçak tespiti\n• Verimlilik analizi'
  },

  // Moda ve Tekstil
  moda: {
    keywords: ['moda', 'tekstil', 'kıyafet', 'pamuk', 'kot', 'tişört', 'giyim'],
    response: 'Moda ve tekstil sektörü:\n\n👕 Su tüketimi:\n• 1 kot pantolon: 3,000-10,000 litre\n• 1 tişört: 2,000-3,000 litre\n• Küresel tekstil: 93 milyar m³/yıl\n\n🌊 Kirlilik:\n• Endüstriyel atık suyun %20\'si\n• Boyama ve terbiye süreçleri\n• Mikroplastik salınımı\n\n💡 Çözümler:\n• Organik pamuk\n• İkinci el kıyafet\n• Uzun süre kullanım\n• Sürdürülebilir moda\n\n🎯 Bireysel etki: İkinci el almak %90+ su tasarrufu sağlar!'
  },

  // Tarım
  tarım: {
    keywords: ['tarım', 'çiftçi', 'tarla', 'ekim', 'hasat', 'gıda', 'besin'],
    response: 'Tarım, dünyada çekilen tatlı suyun yaklaşık %70\'ini kullanıyor.\n\nDenizli\'de:\n• Tarım alanlarının %44\'ü sulanıyor\n• Sulama suyu 2025\'te 260, 2026\'da 351 milyon m³ (DSİ)\n\nDamla sulama, toprak nem sensörü ve gece sulaması en hızlı sonuç veren adımlar.'
  },

  // Sanayi
  sanayi: {
    keywords: ['sanayi', 'endüstri', 'fabrika', 'üretim', 'osb', 'organize'],
    response: 'Sanayi, dünyada çekilen tatlı suyun yaklaşık %20\'sini kullanıyor. Denizli\'de en çok su isteyen işler tekstil boyama ve terbiye.\n\nÖneriler:\n• Kapalı devre soğutma\n• Atık suyun geri kazanımı\n• Proses bazında ölçüm\n\nTesis bazında açık veri olmadığı için Endüstri ekranındaki rakamlar örnektir.'
  },

  // Genel Bilgiler
  merhaba: {
    keywords: ['merhaba', 'selam', 'hey', 'hello'],
    response: 'Merhaba! 👋\n\nBen Su Yönetimi Asistanıyım. Size şu konularda yardımcı olabilirim:\n\n💧 Tasarruf ve evsel kullanım\n🏭 Sanayi ve endüstri\n🌾 Tarım ve sulama\n💧 Kaçak ve altyapı\n🏔️ Baraj ve su kaynakları\n♻️ Gri su geri dönüşümü\n🌡️ Kuraklık ve iklim\n💰 Fiyat ve maliyet\n🤖 Teknoloji ve çözümler\n👕 Moda ve tekstil\n\nSorunuzu yazın veya "yardım" yazarak daha fazla bilgi alın!'
  },
  yardım: {
    keywords: ['yardım', 'help', 'destek', 'bilgi', 'hangi konu'],
    response: 'Size nasıl yardımcı olabilirim? 🤔\n\n📋 Popüler sorular:\n• "Tasarruf nasıl yapılır?"\n• "Kaçak oranı nedir?"\n• "Baraj durumu nasıl?"\n• "Gri su nedir?"\n• "Akıllı sulama nasıl çalışır?"\n• "Kuraklık riski var mı?"\n• "Su fiyatları ne kadar?"\n• "ADSA 2.0 nedir?"\n\n💡 İpuçları:\n• Sorunuzu doğal dilde yazabilirsiniz\n• Konu başlıklarını sorabilirsiniz\n• "Veri" yazarak istatistikler alabilirsiniz\n\nSorunuzu yazın, size en iyi şekilde yardımcı olayım!'
  },
  veri: {
    keywords: ['veri', 'istatistik', 'sayı', 'rakam', 'data', 'statistics'],
    response: (dams) => `Portaldaki veriler:\n\n• Akbaş Barajı: ${tr(dams[0].currentLevel)} (${formatDate(dams[0].measuredAt)}, DESKİ)\n• Şebeke kaybı: ${tr(USAGE.leakageRate)}\n• İl nüfusu: ${USAGE.population.toLocaleString('tr-TR')}\n• Kişi başı çekilen su: 255 L/gün (Türkiye, TÜİK 2024)\n• Sulama suyu: 351 milyon m³ (2026, DSİ)\n\nYağış ve nehir akışı canlı gelir. Kaynakların tamamı panelin altında.`
  },
  adsa: {
    keywords: ['adsa', 'adsa 2.0', 'proje', 'sistem', 'platform'],
    response: 'ADSA 2.0 - Akıllı Denizli Su Ağı 🌊\n\n🎯 Amaç: Sürdürülebilir ve verimli su yönetimi\n\n📅 Fazlar:\n• Faz 1 (0-6 ay): Temel altyapı, sensör ağı\n• Faz 2 (6-12 ay): AI analiz, tahmin modelleri\n• Faz 3 (12-24 ay): Toplumsal entegrasyon\n\n💡 Özellikler:\n• 500+ IoT sensör\n• AI kaçak tespit\n• Talep tahmin modelleri\n• Mobil uygulama\n• Vatandaş paneli\n• Endüstri paneli\n\n📊 Hedefler:\n• %30+ tasarruf\n• %25 kaçak oranı\n• %15 verimlilik artışı\n\nDaha fazla bilgi için "çözümler" veya "yol haritası" yazabilirsiniz!'
  }
};

// Hızlı butonlar
const quickActions = [
  { text: 'Tasarruf Önerileri', query: 'tasarruf nasıl yapılır' },
  { text: 'Baraj Durumu', query: 'baraj durumu' },
  { text: 'Kaçak Oranı', query: 'kaçak oranı nedir' },
  { text: 'Gri Su', query: 'gri su nedir' }
];

function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const { data: dams } = useRealTimeData(DataService.fetchDams);
  const initialMessage = {
    role: 'bot',
    text: 'Merhaba! 👋 Su yönetimi hakkında sorularınızı yanıtlamaya hazırım. Aşağıdaki hızlı butonlardan birini seçebilir veya sorunuzu yazabilirsiniz!'
  };
  const [messages, setMessages] = useState([initialMessage]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const findResponse = (question) => {
    const lowerQuestion = question.toLocaleLowerCase('tr').trim();

    // Boş soru kontrolü
    if (!lowerQuestion || lowerQuestion.length < 2) {
      return 'Lütfen daha detaylı bir soru sorun. "Yardım" yazarak destek alabilirsiniz.';
    }

    // Özel durumlar
    if (lowerQuestion.includes('teşekkür') || lowerQuestion.includes('sağol') || lowerQuestion.includes('thanks')) {
      return 'Rica ederim! Başka bir sorunuz varsa çekinmeyin. 😊';
    }

    // En iyi eşleşmeyi bul
    let bestMatch = null;
    let maxScore = 0;

    for (const [key, data] of Object.entries(knowledgeBase)) {
      let score = 0;

      // Keyword eşleştirme
      for (const keyword of data.keywords) {
        if (lowerQuestion.includes(keyword)) {
          score += keyword.length; // Uzun keyword'ler daha önemli
        }
      }

      // Tam eşleşme bonusu
      if (data.keywords.some(k => lowerQuestion === k || lowerQuestion.includes(k + ' nedir') || lowerQuestion.includes(k + ' nasıl'))) {
        score += 50;
      }

      if (score > maxScore) {
        maxScore = score;
        bestMatch = data;
      }
    }

    // Eşik değeri (minimum 3 karakter eşleşme)
    if (maxScore >= 3 && bestMatch) {
      const { response } = bestMatch;
      return typeof response === 'function' ? response(dams || DAMS) : response;
    }

    // Genel öneriler
    const suggestions = [
      'Tasarruf nasıl yapılır?',
      'Baraj durumu nedir?',
      'Kaçak oranı kaç?',
      'Gri su geri dönüşümü nedir?',
      'Akıllı sulama nasıl çalışır?',
      'Kuraklık riski var mı?'
    ];

    return `Üzgünüm, bu soruya tam olarak cevap veremiyorum. 😔\n\n💡 Şu konularda yardımcı olabilirim:\n${suggestions.map(s => `• ${s}`).join('\n')}\n\n"Yardım" yazarak daha fazla bilgi alabilirsiniz.`;
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = { role: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);

    setTimeout(() => {
      const botResponse = { role: 'bot', text: findResponse(input) };
      setMessages(prev => [...prev, botResponse]);
    }, 500);

    setInput('');
  };

  const handleQuickAction = (query) => {
    setInput(query);
    setTimeout(() => {
      const userMessage = { role: 'user', text: query };
      setMessages(prev => [...prev, userMessage]);

      setTimeout(() => {
        const botResponse = { role: 'bot', text: findResponse(query) };
        setMessages(prev => [...prev, botResponse]);
      }, 300);
    }, 100);
  };

  const resetConversation = () => {
    setMessages([initialMessage]);
    setInput('');
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-40 md:bottom-28 right-4 md:right-6 z-40 bg-gradient-to-r from-purple-500 to-pink-500 text-white p-4 rounded-full shadow-2xl hover:shadow-purple-500/50 transition-all duration-300 hover:scale-110"
        aria-label="Asistanı aç"
      >
        <MessageCircle className="w-6 h-6" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-40 md:bottom-28 right-4 md:right-6 z-40 w-80 md:w-96 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border-2 border-purple-200 dark:border-purple-700 overflow-hidden flex flex-col h-[500px]">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bot className="w-5 h-5" />
          <h3 className="font-bold">Su Yönetimi Asistanı</h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={resetConversation}
            className="hover:bg-white/20 p-1.5 rounded transition"
            title="Konuşmayı sıfırla"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={() => setIsOpen(false)}
            className="hover:bg-white/20 p-1 rounded transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.role === 'bot' && (
              <div className="bg-purple-100 dark:bg-purple-900/30 p-2 rounded-full">
                <Bot className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              </div>
            )}
            <div
              className={`max-w-[75%] p-3 rounded-lg whitespace-pre-line ${
                msg.role === 'user'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
              }`}
            >
              <p className="text-sm leading-relaxed">{msg.text}</p>
            </div>
            {msg.role === 'user' && (
              <div className="bg-blue-100 dark:bg-blue-900/30 p-2 rounded-full">
                <User className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              </div>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Actions (her zaman görünür) */}
      <div className="px-4 pb-2 space-y-2 border-t border-gray-200 dark:border-gray-700 pt-2">
        <p className="text-xs text-gray-500 dark:text-gray-400 font-semibold">Hızlı Erişim:</p>
        <div className="flex flex-wrap gap-2">
          {quickActions.map((action, index) => (
            <button
              key={index}
              onClick={() => handleQuickAction(action.query)}
              className="px-2 py-1 text-xs bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-lg hover:bg-purple-200 dark:hover:bg-purple-900/50 transition"
            >
              {action.text}
            </button>
          ))}
        </div>
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="p-4 border-t border-gray-200 dark:border-gray-700">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Sorunuzu yazın..."
            className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white text-sm"
          />
          <button
            type="submit"
            className="bg-purple-500 text-white p-2 rounded-lg hover:bg-purple-600 transition"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </form>
    </div>
  );
}

export default Chatbot;

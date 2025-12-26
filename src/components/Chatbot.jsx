import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, Send, X, Bot, User, Lightbulb, RotateCcw } from 'lucide-react';

// Gelişmiş soru-cevap veritabanı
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
    response: 'Kaçak su kayıpları hakkında:\n\n📊 Türkiye ortalaması: %33.5\n🎯 Denizli hedefi: %25 (2028)\n📈 Mevcut durum: %32\n\nADSA 2.0 çözümleri:\n• 500+ IoT sensör ile anlık tespit\n• AI destekli kaçak tespit sistemi\n• 48 saat içinde müdahale\n• Akıllı şebeke yönetimi\n\nBu sistemlerle %18-25 kaçak azaltma hedefleniyor.'
  },
  şebeke: {
    keywords: ['şebeke', 'boru', 'hat', 'sistem', 'ağ', 'infrastructure'],
    response: 'Şebeke altyapısı:\n\n• Denizli şebeke uzunluğu: ~2,500 km\n• Kaçak oranı: %32 (hedef: %25)\n• Akıllı sensör sayısı: 500+\n• Tespit süresi: 48 saat (önceden haftalar)\n\nYatırımlar:\n• Sensör ağı kurulumu\n• Otomatik kaçak tespit\n• Hızlı müdahale ekipleri\n• Veri analitik platformu'
  },
  
  // Baraj ve Su Kaynakları
  baraj: {
    keywords: ['baraj', 'göl', 'rezervuar', 'su kaynağı', 'doluluk', 'seviye', 'kapasite'],
    response: 'Denizli baraj durumu (Aralık 2025):\n\n📉 Genel doluluk: %20 (Kritik seviye)\n🏔️ Baraj sayısı: 6\n💧 Toplam kapasite: ~150 milyon m³\n\nKritik barajlar:\n• Akbaş Barajı: %34\n• Adıgüzel Barajı: %38\n• Gökpınar: %68\n\n⚠️ Uyarı: Yeraltı suyu kullanımı %80\'e çıktı. Acil önlemler gerekli!'
  },
  yeraltı: {
    keywords: ['yeraltı', 'kuyu', 'yeraltı suyu', 'groundwater', 'akifer'],
    response: 'Yeraltı suyu kullanımı:\n\n📊 Denizli\'de içme suyunun %80\'i yeraltı kuyularından\n⚠️ Sürdürülebilir seviye: %50-60\n🌍 Türkiye ortalaması: %65\n\nSorunlar:\n• Aşırı çekim\n• Seviye düşüşü\n• Toprak çökmesi riski\n\nÇözümler:\n• Yüzey suyu kullanımını artırma\n• Yağmur suyu hasadı\n• Gri su geri dönüşümü\n• Verimli sulama sistemleri'
  },
  
  // Gri Su ve Geri Dönüşüm
  'gri su': {
    keywords: ['gri su', 'gri su geri dönüşüm', 'atık su', 'geri dönüşüm', 'arıtma', 'recycling'],
    response: 'Gri su geri dönüşümü:\n\n💧 Gri su: Evsel atık sular (banyo, mutfak, çamaşır)\n♻️ Geri dönüşüm potansiyeli: %30-40\n💰 Tasarruf: Aylık 10-15 m³/hane\n\nKullanım alanları:\n• Bahçe sulama\n• Tuvalet rezervuarları\n• Temizlik\n• Araba yıkama\n\nSistem maliyeti: 5,000-15,000 TL\nGeri dönüş süresi: 2-3 yıl\n\nADSA 2.0 ile şehir genelinde %8 gri su geri dönüşümü hedefleniyor.'
  },
  
  // Akıllı Sulama
  'akıllı sulama': {
    keywords: ['akıllı sulama', 'damla sulama', 'sulama', 'tarım', 'tarla', 'bahçe', 'bitki'],
    response: 'Akıllı sulama sistemleri:\n\n🌱 Teknolojiler:\n• Toprak nem sensörleri\n• Hava durumu entegrasyonu\n• Otomatik sulama kontrolü\n• Mobil uygulama yönetimi\n\n💧 Tasarruf potansiyeli:\n• Damla sulama: %40-60\n• Gece sulaması: %20-30\n• Sensörlü sistem: %50-70\n\n💰 Yatırım: 2,000-8,000 TL/dönüm\n📈 Geri dönüş: 1-2 yıl\n\nADSA 2.0 ile tarım sektöründe %15 su tasarrufu hedefleniyor.'
  },
  
  // Kuraklık ve İklim
  kuraklık: {
    keywords: ['kuraklık', 'kurak', 'yağış', 'yağmur', 'iklim', 'kuraklık riski', 'susuzluk'],
    response: 'Kuraklık durumu ve önlemler:\n\n🌡️ İklim değişikliği etkileri:\n• Son 6 yılda yağış %15-20 azaldı\n• Sıcaklık artışı: +1.5°C\n• Buharlaşma artışı: %10-15\n\n⚠️ Risk seviyesi: Yüksek\n📅 Tahmin: 2026-2027\'de şiddetli kuraklık bekleniyor\n\n🛡️ ADSA 2.0 önlemleri:\n• Erken uyarı sistemi (72 saat önceden)\n• Talep tahmin modelleri\n• Acil müdahale planları\n• Vatandaş bilgilendirme\n• Kısıtlama protokolleri'
  },
  iklim: {
    keywords: ['iklim değişikliği', 'iklim', 'sıcaklık', 'hava', 'meteoroloji'],
    response: 'İklim değişikliği ve su yönetimi:\n\n📊 Denizli verileri:\n• Yağış trendi: Azalıyor (-%15-20)\n• Sıcaklık: Artıyor (+1.5°C)\n• Buharlaşma: Artıyor (+%10-15)\n• Kuraklık sıklığı: Artıyor\n\n🌍 Küresel etkiler:\n• Yağış rejimleri değişiyor\n• Ani seller ve uzun kuraklıklar\n• Su kalitesi riski\n• Ekosistem baskısı\n\n💡 Adaptasyon:\n• Verimli su kullanımı\n• Su geri dönüşümü\n• Erken uyarı sistemleri\n• Sürdürülebilir yönetim'
  },
  
  // Fiyatlandırma ve Ekonomi
  fiyat: {
    keywords: ['fiyat', 'ücret', 'maliyet', 'fatura', 'tarife', 'para', 'tutar'],
    response: 'Su fiyatlandırması:\n\n💰 Kademeli tarife sistemi:\n• İlk 10 m³: Düşük fiyat (temel ihtiyaç)\n• 10-20 m³: Orta fiyat\n• 20+ m³: Yüksek fiyat (aşırı tüketim)\n\n📊 Ortalama fatura:\n• Konut: 150-300 TL/ay\n• Endüstri: Değişken\n\n💡 Tasarruf etkisi:\n• %20 tasarruf → ~50-60 TL/ay kazanç\n• Yıllık: 600-720 TL\n\n🎯 ADSA 2.0 ile dinamik fiyatlandırma planlanıyor.'
  },
  maliyet: {
    keywords: ['maliyet', 'ekonomi', 'yatırım', 'mali', 'finansal'],
    response: 'Su yönetimi maliyetleri:\n\n💵 ADSA 2.0 yatırımı:\n• Faz 1 (0-6 ay): 15-20 milyon TL\n• Faz 2 (6-12 ay): 10-15 milyon TL\n• Faz 3 (12-24 ay): 20-25 milyon TL\n• Toplam: 45-60 milyon TL\n\n💰 Beklenen tasarruf:\n• Yıllık: 8-12 milyon TL\n• Geri dönüş: 4-6 yıl\n• 10 yıllık net kazanç: 40-60 milyon TL\n\n📈 Ekonomik faydalar:\n• Kaçak azaltma\n• Enerji tasarrufu\n• Altyapı ömrü uzaması\n• Çevresel faydalar'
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
    response: 'Tarım ve su kullanımı:\n\n🌾 Küresel durum:\n• Dünya suyunun %70\'i tarımda\n• Yoksul ülkelerde %90\'a çıkıyor\n• Et üretimi çok su yoğun\n\n💧 Denizli tarım:\n• Tarımsal tüketim: ~%40\n• Sulama verimliliği: %48 (hedef: %60+)\n• Yeraltı suyu bağımlılığı: Yüksek\n\n🎯 ADSA 2.0 hedefleri:\n• Akıllı sulama: %15 tasarruf\n• Damla sulama yaygınlaştırma\n• Toprak nem sensörleri\n• Gece sulaması teşviki\n\n💰 Çiftçi faydası: %20-30 su tasarrufu = maliyet düşüşü'
  },
  
  // Sanayi
  sanayi: {
    keywords: ['sanayi', 'endüstri', 'fabrika', 'üretim', 'osb', 'organize'],
    response: 'Sanayi ve su kullanımı:\n\n🏭 Küresel durum:\n• Dünya suyunun %20\'si sanayide\n• Zengin ülkelerde %50\'ye çıkıyor\n• Enerji üretimi su yoğun\n\n💧 Denizli sanayi:\n• Sanayi tüketimi: ~%25\n• Geri dönüşüm oranı: %30 (hedef: %50+)\n• Su verimliliği: Artıyor\n\n🎯 ADSA 2.0 çözümleri:\n• Kapalı devre soğutma\n• Atık su geri dönüşümü\n• Verimlilik optimizasyonu\n• Benchmarking sistemi\n\n💰 Endüstri faydası: %15-25 su tasarrufu = rekabet avantajı'
  },
  
  // Genel Bilgiler
  merhaba: {
    keywords: ['merhaba', 'selam', 'hey', 'hi', 'hello'],
    response: 'Merhaba! 👋\n\nBen Su Yönetimi Asistanıyım. Size şu konularda yardımcı olabilirim:\n\n💧 Tasarruf ve evsel kullanım\n🏭 Sanayi ve endüstri\n🌾 Tarım ve sulama\n💧 Kaçak ve altyapı\n🏔️ Baraj ve su kaynakları\n♻️ Gri su geri dönüşümü\n🌡️ Kuraklık ve iklim\n💰 Fiyat ve maliyet\n🤖 Teknoloji ve çözümler\n👕 Moda ve tekstil\n\nSorunuzu yazın veya "yardım" yazarak daha fazla bilgi alın!'
  },
  yardım: {
    keywords: ['yardım', 'help', 'destek', 'bilgi', 'nasıl', 'ne', 'hangi'],
    response: 'Size nasıl yardımcı olabilirim? 🤔\n\n📋 Popüler sorular:\n• "Tasarruf nasıl yapılır?"\n• "Kaçak oranı nedir?"\n• "Baraj durumu nasıl?"\n• "Gri su nedir?"\n• "Akıllı sulama nasıl çalışır?"\n• "Kuraklık riski var mı?"\n• "Su fiyatları ne kadar?"\n• "ADSA 2.0 nedir?"\n\n💡 İpuçları:\n• Sorunuzu doğal dilde yazabilirsiniz\n• Konu başlıklarını sorabilirsiniz\n• "Veri" yazarak istatistikler alabilirsiniz\n\nSorunuzu yazın, size en iyi şekilde yardımcı olayım!'
  },
  veri: {
    keywords: ['veri', 'istatistik', 'sayı', 'rakam', 'data', 'statistics'],
    response: '📊 Denizli Su Yönetimi Verileri:\n\n💧 Tüketim:\n• Günlük: ~85,000 m³\n• Kişi başı: 185 L/gün\n• Kaçak oranı: %32\n\n🏔️ Barajlar:\n• Genel doluluk: %20\n• Baraj sayısı: 6\n• Toplam kapasite: 150M m³\n\n🏭 Dağılım:\n• Konut: %35\n• Sanayi: %25\n• Tarım: %40\n\n📈 Hedefler (2028):\n• Kaçak: %25\n• Verimlilik: +%15\n• Tasarruf: %30\n\nDaha detaylı bilgi için spesifik sorular sorabilirsiniz!'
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
    const lowerQuestion = question.toLowerCase().trim();
    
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
      return bestMatch.response;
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
        aria-label="Chatbot aç"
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


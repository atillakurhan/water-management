import React from 'react';
import { Link } from 'react-router-dom';
import { Droplets, Mail, Phone, MapPin, Linkedin } from 'lucide-react';

function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gradient-to-r from-blue-600 via-cyan-600 to-blue-700 dark:from-blue-800 dark:via-cyan-800 dark:to-blue-900 text-white mt-auto relative z-10">
      <div className="container mx-auto px-4 py-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6">
          {/* Logo ve Açıklama */}
          <div className="col-span-1 sm:col-span-2 md:col-span-3 lg:col-span-2">
            <div className="flex items-center space-x-2 mb-2">
              <div className="bg-white/20 p-1.5 rounded-lg">
                <Droplets className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base md:text-lg font-bold">DESKİ × ADSA 2.0</h3>
                <p className="text-xs opacity-90">Akıllı Su Yönetim Platformu</p>
              </div>
            </div>
            <p className="text-xs opacity-80 mb-2 leading-relaxed">
              Yapay Zeka destekli Smart City su yönetim platformu ile 
              Denizli'nin su kaynaklarını optimize ediyoruz.
            </p>
            <div className="flex items-center gap-3 text-xs opacity-80">
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                <span>Denizli, Türkiye</span>
              </div>
            </div>
          </div>

          {/* Hızlı Linkler */}
          <div>
            <h4 className="font-bold mb-2 text-xs md:text-sm border-b border-white/20 pb-1">Hızlı Linkler</h4>
            <ul className="space-y-1.5 text-xs">
              <li>
                <Link 
                  to="/dashboard" 
                  className="opacity-80 hover:opacity-100 hover:underline transition-all duration-200 inline-block"
                  aria-label="Dashboard sayfasına git"
                >
                  Dashboard
                </Link>
              </li>
              <li>
                <Link 
                  to="/kriz-analizi" 
                  className="opacity-80 hover:opacity-100 hover:underline transition-all duration-200 inline-block"
                  aria-label="Kriz Analizi sayfasına git"
                >
                  Kriz Analizi
                </Link>
              </li>
              <li>
                <Link 
                  to="/adsa-cozumleri" 
                  className="opacity-80 hover:opacity-100 hover:underline transition-all duration-200 inline-block"
                  aria-label="ADSA Çözümleri sayfasına git"
                >
                  ADSA Çözümleri
                </Link>
              </li>
              <li>
                <Link 
                  to="/yol-haritasi" 
                  className="opacity-80 hover:opacity-100 hover:underline transition-all duration-200 inline-block"
                  aria-label="Yol Haritası sayfasına git"
                >
                  Yol Haritası
                </Link>
              </li>
            </ul>
          </div>

          {/* İletişim */}
          <div>
            <h4 className="font-bold mb-2 text-xs md:text-sm border-b border-white/20 pb-1">İletişim</h4>
            <ul className="space-y-1.5 text-xs opacity-80">
              <li className="flex items-center gap-1.5">
                <span className="text-base">📧</span>
                <a 
                  href="mailto:info@deski.gov.tr" 
                  className="hover:opacity-100 hover:underline transition-all duration-200 break-all"
                  aria-label="E-posta gönder: DESKİ"
                >
                  info@deski.gov.tr
                </a>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="text-base">📞</span>
                <a 
                  href="tel:02581234567" 
                  className="hover:opacity-100 hover:underline transition-all duration-200"
                  aria-label="Telefon ara: DESKİ"
                >
                  0258 123 45 67
                </a>
              </li>
            </ul>
          </div>

          {/* Yapımcı */}
          <div>
            <h4 className="font-bold mb-2 text-xs md:text-sm border-b border-white/20 pb-1">Yapımcı</h4>
            <p className="text-xs font-semibold mb-2 opacity-90">Atilla Kurhan</p>
            <ul className="space-y-1.5 text-xs opacity-80">
              <li className="flex items-start gap-1.5">
                <Mail className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                <a 
                  href="mailto:atillakurhan59@gmail.com" 
                  className="hover:opacity-100 hover:underline transition-all duration-200 break-all"
                  aria-label="E-posta gönder: Atilla Kurhan"
                >
                  atillakurhan59@gmail.com
                </a>
              </li>
              <li className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 flex-shrink-0" />
                <a 
                  href="tel:" 
                  className="hover:opacity-100 hover:underline transition-all duration-200"
                  aria-label="Telefon ara: "
                >
                  
                </a>
              </li>
              <li className="mt-2">
                <a 
                  href="https://www.linkedin.com/in/atilla-kurhan-b0923224a?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-white/20 hover:bg-white/30 hover:scale-105 transition-all duration-200 p-2 rounded-lg flex items-center gap-2 w-fit"
                  aria-label="LinkedIn profilini aç: Atilla Kurhan"
                >
                  <Linkedin className="w-4 h-4" />
                  <span className="text-xs font-medium">LinkedIn Profilim</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Alt Kısım */}
        <div className="border-t border-white/20 mt-4 pt-3">
          <div className="flex flex-col md:flex-row justify-between items-center gap-2 text-xs opacity-75">
            <p className="text-center md:text-left">
              © {currentYear} by <span className="font-semibold">Atilla Kurhan</span> Tarafından Hazırlanmıştır. Tüm hakları saklıdır.
            </p>
            <div className="flex items-center gap-3 flex-wrap justify-center">
              <Link 
                to="#" 
                className="hover:opacity-100 hover:underline transition-all duration-200"
                aria-label="Gizlilik Politikası"
              >
                Gizlilik Politikası
              </Link>
              <span className="opacity-50">•</span>
              <Link 
                to="#" 
                className="hover:opacity-100 hover:underline transition-all duration-200"
                aria-label="Kullanım Şartları"
              >
                Kullanım Şartları
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;


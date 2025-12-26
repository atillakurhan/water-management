import React, { useState, useEffect } from 'react';
import { Lightbulb, X, RefreshCw } from 'lucide-react';
import { waterFacts } from '../data/waterFacts';

function DidYouKnow() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentFact, setCurrentFact] = useState(null);
  const [isMinimized, setIsMinimized] = useState(false);

  // İlk bilgiyi yükle
  useEffect(() => {
    getRandomFact();
  }, []);

  // Her 30 saniyede bir yeni bilgi göster
  useEffect(() => {
    if (isOpen && !isMinimized) {
      const interval = setInterval(() => {
        getRandomFact();
      }, 30000); // 30 saniye

      return () => clearInterval(interval);
    }
  }, [isOpen, isMinimized]);

  const getRandomFact = () => {
    const randomIndex = Math.floor(Math.random() * waterFacts.length);
    setCurrentFact(waterFacts[randomIndex]);
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 bg-gradient-to-r from-blue-500 to-cyan-500 text-white p-4 rounded-full shadow-2xl hover:shadow-blue-500/50 transition-all duration-300 hover:scale-110 group"
        aria-label="Biliyor musun? aç"
      >
        <Lightbulb className="w-6 h-6 group-hover:rotate-12 transition-transform" />
        <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center animate-pulse">
          !
        </span>
      </button>
    );
  }

  return (
    <div
      className={`fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 transition-all duration-300 ${
        isMinimized ? 'w-16 h-16' : 'w-[calc(100vw-2rem)] md:w-80 max-w-md'
      }`}
      style={{ zIndex: 50 }}
    >
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border-2 border-blue-200 dark:border-blue-700 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white p-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5" />
            <h3 className="font-bold text-sm">Biliyor musun?</h3>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={getRandomFact}
              className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
              aria-label="Yeni bilgi"
              title="Yeni bilgi"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsMinimized(!isMinimized)}
              className="p-1.5 hover:bg-white/20 rounded-lg transition-colors text-xs"
              aria-label={isMinimized ? 'Genişlet' : 'Küçült'}
              title={isMinimized ? 'Genişlet' : 'Küçült'}
            >
              {isMinimized ? '⬆' : '⬇'}
            </button>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
              aria-label="Kapat"
              title="Kapat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        {!isMinimized && currentFact && (
          <div className="p-4 space-y-3 animate-fadeIn">
            <div className="text-xs font-semibold text-blue-600 dark:text-blue-400">
              {currentFact.category}
            </div>
            <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
              {currentFact.text}
            </p>
            <div className="flex items-center justify-between pt-2 border-t border-gray-200 dark:border-gray-700">
              <span className="text-xs text-gray-500 dark:text-gray-400">
                💡 Her 30 saniyede otomatik güncellenir
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default DidYouKnow;


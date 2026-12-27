import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import MobileNav from './MobileNav';
import Header from './Header';
import Footer from './Footer';
import DidYouKnow from './DidYouKnow';
import Chatbot from './Chatbot';

function Layout({ children }) {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-cyan-50 to-green-50 dark:from-gray-900 dark:via-blue-900 dark:to-gray-800 transition-colors flex flex-col">
      <Header menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      <p className="bg-amber-100 px-4 py-2 text-center text-sm text-amber-900 dark:bg-amber-900/40 dark:text-amber-100">
        Baraj, yağış ve nehir verisi açık kaynaklardan gelir, kaynağı ve tarihi yanında yazar. DESKİ'nin resmî uygulaması değildir.
      </p>
      <main className="pb-20 md:pb-8 flex-1">
        {children}
      </main>
      <Footer />
      <MobileNav currentPath={location.pathname} />
      <DidYouKnow />
      <Chatbot />
    </div>
  );
}

export default Layout;

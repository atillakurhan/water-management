import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Droplets, Menu, X, Home, AlertTriangle, Zap, Target, Calculator, Activity } from 'lucide-react';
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


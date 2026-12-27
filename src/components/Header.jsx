import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Droplets, Menu, X, Moon, Sun } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

function Header({ menuOpen, setMenuOpen }) {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();

  return (
    <header className="bg-gradient-to-r from-blue-600 via-cyan-600 to-blue-700 dark:from-blue-800 dark:via-cyan-800 dark:to-blue-900 text-white shadow-2xl sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 flex items-center">
        {/* Sol: Logo */}
        <Link to="/" className="flex items-center space-x-3 flex-shrink-0">
          <div className="bg-white/20 p-2 rounded-lg">
            <Droplets className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-xl font-bold">DESKİ × ADSA 2.0</h1>
            <p className="text-xs opacity-90">Akıllı Su Yönetimi</p>
          </div>
        </Link>

        {/* Orta: Menüler (Desktop) */}
        <nav className="hidden md:flex flex-1 justify-center space-x-2 text-sm">
          <NavLink to="/dashboard" isActive={location.pathname === '/' || location.pathname === '/dashboard'}>Panel</NavLink>
          <NavLink to="/kriz-analizi" isActive={location.pathname === '/kriz-analizi'}>Kriz</NavLink>
          <NavLink to="/adsa-cozumleri" isActive={location.pathname === '/adsa-cozumleri'}>Çözümler</NavLink>
          <NavLink to="/yol-haritasi" isActive={location.pathname === '/yol-haritasi'}>Yol Haritası</NavLink>
          <NavLink to="/tasarruf" isActive={location.pathname === '/tasarruf'}>Tasarruf</NavLink>
          <NavLink to="/simulasyon" isActive={location.pathname === '/simulasyon'}>Simülasyon</NavLink>
          <NavLink to="/vatandas" isActive={location.pathname === '/vatandas'}>Vatandaş</NavLink>
          <NavLink to="/endustri" isActive={location.pathname === '/endustri'}>Endüstri</NavLink>
        </nav>

        {/* Mobil: Hamburger Menü (Orta) */}
        <div className="md:hidden flex-1 flex justify-center">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? 'Menüyü kapat' : 'Menüyü aç'}
            className="bg-white/20 p-2 rounded-lg hover:bg-white/30 transition"
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Sağ: Dark Mode */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={toggleTheme}
            className="bg-white/20 p-2 rounded-lg hover:bg-white/30 transition"
            title={theme === 'light' ? 'Karanlık mod' : 'Aydınlık mod'}
          >
            {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav className="md:hidden bg-blue-700 px-4 py-3 space-y-2">
          <MobileNavLink to="/" onClick={() => setMenuOpen(false)}>Panel</MobileNavLink>
          <MobileNavLink to="/kriz-analizi" onClick={() => setMenuOpen(false)}>Kriz</MobileNavLink>
          <MobileNavLink to="/adsa-cozumleri" onClick={() => setMenuOpen(false)}>Çözümler</MobileNavLink>
          <MobileNavLink to="/yol-haritasi" onClick={() => setMenuOpen(false)}>Yol Haritası</MobileNavLink>
          <MobileNavLink to="/tasarruf" onClick={() => setMenuOpen(false)}>Tasarruf</MobileNavLink>
          <MobileNavLink to="/simulasyon" onClick={() => setMenuOpen(false)}>Simülasyon</MobileNavLink>
          <MobileNavLink to="/vatandas" onClick={() => setMenuOpen(false)}>Vatandaş</MobileNavLink>
          <MobileNavLink to="/endustri" onClick={() => setMenuOpen(false)}>Endüstri</MobileNavLink>
        </nav>
      )}
    </header>
  );
}

function NavLink({ to, children, isActive = false }) {
  return (
    <Link
      to={to}
      className={`px-3 py-2 rounded-lg transition-all duration-200 font-medium text-sm backdrop-blur-sm border ${
        isActive
          ? 'bg-white/30 hover:bg-white/40 border-white/50 shadow-lg scale-105'
          : 'bg-white/10 hover:bg-white/20 border-white/20 hover:border-white/40 hover:scale-105'
      }`}
    >
      {children}
    </Link>
  );
}

function MobileNavLink({ to, children, onClick }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className="block w-full text-left py-2 hover:bg-blue-600 rounded px-2"
    >
      {children}
    </Link>
  );
}

export default Header;

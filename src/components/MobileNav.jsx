import React from 'react';
import { Link } from 'react-router-dom';
import { Home, AlertTriangle, Zap, Target, Calculator, Activity } from 'lucide-react';

function MobileNav({ currentPath }) {
  const navItems = [
    { path: '/dashboard', icon: Home, label: 'Ana' },
    { path: '/kriz-analizi', icon: AlertTriangle, label: 'Kriz' },
    { path: '/adsa-cozumleri', icon: Zap, label: 'Çözüm' },
    { path: '/yol-haritasi', icon: Target, label: 'Yol' },
    { path: '/tasarruf', icon: Calculator, label: 'Tasarruf' },
    { path: '/simulasyon', icon: Activity, label: 'Sim' }
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 shadow-lg z-50">
      <div className="flex justify-around items-center py-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPath === item.path || (item.path === '/dashboard' && currentPath === '/');
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center justify-center py-2 px-3 rounded-lg transition ${
                isActive ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30' : 'text-gray-600 dark:text-gray-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs mt-1">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export default MobileNav;


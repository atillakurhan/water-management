import React from 'react';
import { AlertTriangle } from 'lucide-react';
import AnimatedNumber from './AnimatedNumber';

function StatCard({ icon, title, value, status, subtitle, animated = true, suffix = '', prefix = '' }) {
  const bg = status === 'critical' ? 'from-red-500 to-orange-500' : 'from-blue-500 to-cyan-500';
  
  // Sayısal değeri çıkar
  const numericValue = typeof value === 'number' ? value : (typeof value === 'string' ? parseFloat(value.replace(/[^0-9.]/g, '')) : 0);
  
  // Title'a göre suffix belirle
  const finalSuffix = suffix || (title.includes('Doluluk') || title.includes('Kaçak') ? '%' : 
                                title.includes('Tüketim') ? 'K m³' : 
                                title.includes('Akış') ? ' L/s' : '');
  
  return (
    <div className={`bg-gradient-to-br ${bg} text-white rounded-2xl shadow-lg p-6 hover:scale-105 transition`}>
      <div className="flex items-center justify-between mb-2">
        <div className="bg-white/20 p-3 rounded-lg">{React.cloneElement(icon, { className: 'w-6 h-6' })}</div>
        {status === 'critical' && <AlertTriangle className="w-5 h-5 animate-pulse" />}
      </div>
      <p className="text-sm opacity-90 mb-1">{title}</p>
      <p className="text-3xl font-bold min-h-[2.5rem] flex items-center">
        <span className="inline-block min-w-[140px] tabular-nums">
          {animated && !isNaN(numericValue) && numericValue !== 0 ? (
            <AnimatedNumber 
              value={numericValue} 
              decimals={finalSuffix === '%' ? 0 : (finalSuffix.includes('K') ? 0 : 1)}
              suffix={finalSuffix}
              prefix={prefix}
              duration={800}
            />
          ) : (
            `${prefix}${value}${finalSuffix}`
          )}
        </span>
      </p>
      {subtitle && <p className="text-xs opacity-75 mt-1">{subtitle}</p>}
    </div>
  );
}

export default StatCard;







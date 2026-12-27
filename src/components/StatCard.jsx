import React from 'react';
import { AlertTriangle } from 'lucide-react';
import AnimatedNumber from './AnimatedNumber';

function StatCard({ icon, title, value, status, subtitle, live, prefix = '', suffix = '', decimals = 0 }) {
  const bg = status === 'critical' ? 'from-red-500 to-orange-500' : 'from-blue-500 to-cyan-500';

  return (
    <div className={`bg-gradient-to-br ${bg} rounded-2xl p-6 text-white shadow-lg`}>
      <div className="mb-2 flex items-center justify-between">
        <div className="rounded-lg bg-white/20 p-3">{React.cloneElement(icon, { className: 'w-6 h-6' })}</div>
        {live && (
          <span className="flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-1 text-xs font-semibold">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
            Canlı
          </span>
        )}
        {!live && status === 'critical' && <AlertTriangle className="h-5 w-5" />}
      </div>
      <p className="mb-1 text-sm opacity-90">{title}</p>
      <p className="flex min-h-[2.5rem] items-center text-3xl font-bold tabular-nums">
        {typeof value === 'number'
          ? <AnimatedNumber value={value} decimals={decimals} prefix={prefix} suffix={suffix} duration={800} />
          : <span className="text-lg font-semibold opacity-90">Şu an alınamadı</span>}
      </p>
      {subtitle && <p className="mt-1 text-xs opacity-80">{subtitle}</p>}
    </div>
  );
}

export default StatCard;

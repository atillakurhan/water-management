import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

function ComparisonChart({ data, title, unit = '' }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const textColor = isDark ? '#e5e7eb' : '#374151';
  const calculateTrend = (current, previous) => {
    if (!previous || previous === 0) return null;
    const change = ((current - previous) / previous) * 100;
    return change;
  };

  // Doluluk gibi yüksek olması iyi olan değerlerde renk ters çalışır.
  const trendColor = (change, higherIsBetter) => {
    if (!change || Math.abs(change) < 0.05) return 'text-gray-500 dark:text-gray-400';
    return change > 0 === Boolean(higherIsBetter)
      ? 'text-green-600 dark:text-green-400'
      : 'text-red-500 dark:text-red-400';
  };

  const TrendIcon = ({ change, className }) => {
    const Icon = !change || Math.abs(change) < 0.05 ? Minus : change > 0 ? TrendingUp : TrendingDown;
    return <Icon className={`w-4 h-4 ${className}`} />;
  };

  return (
    <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl p-6">
      <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-4">{title}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <XAxis dataKey="name" tick={{ fill: textColor }} />
          <YAxis tick={{ fill: textColor }} />
          <Tooltip
            contentStyle={{
              backgroundColor: isDark ? '#1f2937' : '#ffffff',
              border: isDark ? '1px solid #4b5563' : '1px solid #e5e7eb',
              color: textColor
            }}
            labelStyle={{ color: textColor }}
            formatter={(value) => {
              return `${unit}${Number(value).toFixed(1)}`;
            }}
          />
          <Legend wrapperStyle={{ color: textColor }} />
          <Bar dataKey="denizli" fill="#3b82f6" name="Denizli" />
          <Bar dataKey="turkiye" fill="#94a3b8" name="Türkiye Ortalaması" />
        </BarChart>
      </ResponsiveContainer>

      <div className="mt-4 space-y-2">
        {data.map((item, index) => {
          const trend = calculateTrend(item.denizli, item.turkiye);
          return (
            <div key={index} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700/50 rounded">
              <span className="text-sm text-gray-700 dark:text-gray-300">{item.name}</span>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                  {unit}{item.denizli.toFixed(1)} / {unit}{item.turkiye.toFixed(1)}
                </span>
                <TrendIcon change={trend} className={trendColor(trend, item.higherIsBetter)} />
                {trend !== null && (
                  <span className={`text-xs font-bold ${trendColor(trend, item.higherIsBetter)}`}>
                    {trend > 0 ? '+' : ''}{(Math.abs(trend) < 0.05 ? 0 : trend).toFixed(1)}%
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ComparisonChart;

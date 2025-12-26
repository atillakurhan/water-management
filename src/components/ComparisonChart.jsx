import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, Cell } from 'recharts';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

function ComparisonChart({ data, title, unit = '' }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const textColor = isDark ? '#e5e7eb' : '#374151';
  const gridColor = isDark ? '#4b5563' : '#e5e7eb';
  const calculateTrend = (current, previous) => {
    if (!previous || previous === 0) return null;
    const change = ((current - previous) / previous) * 100;
    return change;
  };

  const getTrendIcon = (change) => {
    if (change === null) return <Minus className="w-4 h-4 text-gray-400 dark:text-gray-500" />;
    if (change > 0) return <TrendingUp className="w-4 h-4 text-red-500 dark:text-red-400" />;
    if (change < 0) return <TrendingDown className="w-4 h-4 text-green-500 dark:text-green-400" />;
    return <Minus className="w-4 h-4 text-gray-400 dark:text-gray-500" />;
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
              return typeof value === 'number' ? value.toFixed(2) + unit : value + unit;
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
                  {typeof item.denizli === 'number' ? item.denizli.toFixed(2) : item.denizli}{unit} vs {typeof item.turkiye === 'number' ? item.turkiye.toFixed(2) : item.turkiye}{unit}
                </span>
                {getTrendIcon(trend)}
                {trend !== null && (
                  <span className={`text-xs font-bold ${trend > 0 ? 'text-red-500 dark:text-red-400' : 'text-green-500 dark:text-green-400'}`}>
                    {trend > 0 ? '+' : ''}{trend.toFixed(1)}%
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


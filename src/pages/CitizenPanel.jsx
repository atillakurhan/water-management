import React, { useState, useEffect } from 'react';
import { User, Award, TrendingUp, Droplets, Trophy, Star, Target, Zap, Bell } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { DataService } from '../services/dataService';
import useRealTimeData from '../hooks/useRealTimeData';
import LoadingState from '../components/LoadingState';
import PDFExport from '../components/PDFExport';

function CitizenPanel() {
  const { data: usageData, loading } = useRealTimeData(DataService.fetchWaterUsage);
  const [userStats, setUserStats] = useState({
    points: 1250,
    level: 3,
    savings: 45, // m³/month
    streak: 12, // days
    achievements: ['İlk Adım', 'Tasarruf Ustası', 'Haftalık Şampiyon']
  });

  const [dailyUsage, setDailyUsage] = useState([
    { day: 'Pzt', usage: 120, target: 100 },
    { day: 'Sal', usage: 95, target: 100 },
    { day: 'Çar', usage: 88, target: 100 },
    { day: 'Per', usage: 102, target: 100 },
    { day: 'Cum', usage: 78, target: 100 },
    { day: 'Cmt', usage: 85, target: 100 },
    { day: 'Paz', usage: 92, target: 100 }
  ]);

  const recommendations = [
    { icon: <Droplets />, title: 'Duş süresini 2 dk azalt', savings: '8 m³/ay', points: 50 },
    { icon: <Zap />, title: 'Gri su geri dönüşümü', savings: '15 m³/ay', points: 100 },
    { icon: <Target />, title: 'Bahçe sulama saatlerini optimize et', savings: '12 m³/ay', points: 75 }
  ];

  const leaderboard = [
    { rank: 1, name: 'Ahmet Y.', points: 2450, savings: 89 },
    { rank: 2, name: 'Ayşe K.', points: 2300, savings: 82 },
    { rank: 3, name: 'Mehmet D.', points: 2150, savings: 76 },
    { rank: 4, name: 'Sen', points: userStats.points, savings: userStats.savings, isYou: true },
    { rank: 5, name: 'Fatma S.', points: 1100, savings: 58 }
  ];

  if (loading) return <LoadingState />;

  return (
    <div id="citizen-panel-content" className="container mx-auto px-4 py-6 space-y-6">
      <div className="text-center mb-8">
        <div className="flex items-center justify-end mb-4">
          <PDFExport elementId="citizen-panel-content" filename="vatandas-paneli-raporu" />
        </div>
        <User className="w-16 h-16 mx-auto text-blue-600 dark:text-blue-400 mb-4" />
        <h2 className="text-3xl font-bold text-blue-900 dark:text-blue-100 mb-2">Vatandaş Paneli</h2>
        <p className="text-gray-600 dark:text-gray-400">Kişisel su tasarrufu ve ödüller</p>
      </div>

      {/* User Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Trophy className="w-5 h-5 text-yellow-500" />
            <span className="text-sm text-gray-600 dark:text-gray-400">Puan</span>
          </div>
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{userStats.points.toLocaleString()}</p>
        </div>
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Star className="w-5 h-5 text-purple-500" />
            <span className="text-sm text-gray-600 dark:text-gray-400">Seviye</span>
          </div>
          <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">{userStats.level}</p>
        </div>
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Droplets className="w-5 h-5 text-green-500" />
            <span className="text-sm text-gray-600 dark:text-gray-400">Tasarruf</span>
          </div>
          <p className="text-2xl font-bold text-green-600 dark:text-green-400">{userStats.savings} m³</p>
        </div>
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-5 h-5 text-orange-500" />
            <span className="text-sm text-gray-600 dark:text-gray-400">Seri</span>
          </div>
          <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">{userStats.streak} gün</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Weekly Usage Chart */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl p-6">
          <h3 className="text-lg font-bold mb-4 text-gray-800 dark:text-gray-200">Haftalık Kullanım</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={dailyUsage}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="usage" fill="#3b82f6" name="Kullanım (L)" />
              <Bar dataKey="target" fill="#10b981" name="Hedef (L)" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Achievements */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl p-6">
          <h3 className="text-lg font-bold mb-4 text-gray-800 dark:text-gray-200 flex items-center gap-2">
            <Award className="w-5 h-5 text-yellow-500" />
            Rozetler
          </h3>
          <div className="space-y-3">
            {userStats.achievements.map((ach, idx) => (
              <div key={idx} className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
                <Trophy className="w-6 h-6 text-yellow-500" />
                <div>
                  <p className="font-semibold text-gray-800 dark:text-gray-200">{ach}</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Kazanıldı</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl p-6">
        <h3 className="text-lg font-bold mb-4 text-gray-800 dark:text-gray-200 flex items-center gap-2">
          <Bell className="w-5 h-5 text-blue-500" />
          AI Önerileri
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {recommendations.map((rec, idx) => (
            <div key={idx} className="p-4 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/30 dark:to-cyan-900/30 rounded-lg border border-blue-200 dark:border-blue-700">
              <div className="flex items-center gap-2 mb-2">
                {React.cloneElement(rec.icon, { className: 'w-5 h-5 text-blue-600 dark:text-blue-400' })}
                <h4 className="font-semibold text-gray-800 dark:text-gray-200">{rec.title}</h4>
              </div>
              <p className="text-sm text-green-600 dark:text-green-400 mb-1">Tasarruf: {rec.savings}</p>
              <p className="text-xs text-gray-600 dark:text-gray-400">+{rec.points} puan</p>
            </div>
          ))}
        </div>
      </div>

      {/* Leaderboard */}
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl p-6">
        <h3 className="text-lg font-bold mb-4 text-gray-800 dark:text-gray-200">Liderlik Tablosu</h3>
        <div className="space-y-2">
          {leaderboard.map((user) => (
            <div
              key={user.rank}
              className={`flex items-center justify-between p-3 rounded-lg ${
                user.isYou
                  ? 'bg-blue-100 dark:bg-blue-900/50 border-2 border-blue-500'
                  : 'bg-gray-50 dark:bg-gray-700/50'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className={`font-bold w-8 text-center ${
                  user.rank <= 3 ? 'text-yellow-500' : 'text-gray-600 dark:text-gray-400'
                }`}>
                  #{user.rank}
                </span>
                <span className="font-semibold text-gray-800 dark:text-gray-200">
                  {user.name} {user.isYou && '(Sen)'}
                </span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {user.savings} m³ tasarruf
                </span>
                <span className="font-bold text-blue-600 dark:text-blue-400">
                  {user.points.toLocaleString()} puan
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default CitizenPanel;



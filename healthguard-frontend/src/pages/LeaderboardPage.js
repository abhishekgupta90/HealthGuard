import React, { useEffect, useState } from 'react';
import { gameAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Trophy, Zap, Star } from 'lucide-react';

const TABS = ['All-Time', 'Weekly', 'My Zone'];

const MEDALS = ['🥇', '🥈', '🥉'];

export default function LeaderboardPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState(0);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const fetcher = tab === 0 ? gameAPI.getLeaderboard()
      : tab === 1 ? gameAPI.getWeeklyLeaderboard()
      : gameAPI.getZoneLeaderboard(user?.location || 'zone');

    fetcher.then(r => setData(r.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [tab]);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Trophy size={28} className="text-yellow-500" />
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Leaderboard</h1>
          <p className="text-slate-500 text-sm">Top community health heroes</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl border border-slate-100 p-1 flex gap-1 shadow-sm">
        {TABS.map((t, i) => (
          <button key={i} onClick={() => setTab(i)}
            className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
              tab === i
                ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}>
            {t}
          </button>
        ))}
      </div>

      {/* Top 3 podium */}
      {!loading && data.length >= 3 && (
        <div className="flex items-end justify-center gap-4 py-4">
          {[1, 0, 2].map(i => {
            const entry = data[i];
            if (!entry) return null;
            const heights = ['h-24','h-32','h-20'];
            return (
              <motion.div key={i}
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex flex-col items-center gap-2"
              >
                <div className="text-3xl">{MEDALS[i]}</div>
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-green-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                  {entry.userName?.[0]?.toUpperCase()}
                </div>
                <p className="text-xs font-semibold text-slate-700 text-center max-w-[80px] truncate">
                  {entry.userName}
                </p>
                <p className="text-xs text-blue-600 font-bold">{tab === 1 ? entry.weeklyXP : entry.totalXP} XP</p>
                <div className={`${heights[i === 0 ? 1 : i === 1 ? 0 : 2]} w-16 rounded-t-lg flex items-center justify-center font-bold text-white shadow-lg
                  ${i === 0 ? 'bg-gradient-to-t from-yellow-500 to-yellow-400' : i === 1 ? 'bg-gradient-to-t from-blue-600 to-blue-500' : 'bg-gradient-to-t from-slate-500 to-slate-400'}`}>
                  #{i + 1}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Full List */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-2xl animate-spin">🏆</div>
        ) : data.length === 0 ? (
          <div className="py-12 text-center text-slate-400">No data available yet</div>
        ) : data.map((entry, i) => {
          const isCurrentUser = entry.userName === user?.name;
          return (
            <motion.div key={i}
              initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`flex items-center gap-4 p-4 border-b border-slate-50 last:border-0 transition-all ${
                isCurrentUser ? 'bg-blue-50 border-l-4 border-l-blue-500' : 'hover:bg-slate-50'
              }`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm
                ${i === 0 ? 'bg-yellow-400 text-yellow-900' : i === 1 ? 'bg-slate-300 text-slate-700' : i === 2 ? 'bg-orange-300 text-orange-900' : 'bg-slate-100 text-slate-500'}`}>
                {i < 3 ? MEDALS[i] : `#${i + 1}`}
              </div>

              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-green-500 rounded-full flex items-center justify-center text-white font-bold">
                {entry.userName?.[0]?.toUpperCase()}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className={`font-semibold text-sm ${isCurrentUser ? 'text-blue-700' : 'text-slate-800'}`}>
                    {entry.userName} {isCurrentUser && '(You)'}
                  </p>
                  {entry.topBadgeIcon && <span className="text-sm">{entry.topBadgeIcon}</span>}
                </div>
                <p className="text-xs text-slate-400">{entry.levelTitle} • {entry.location || 'HealthGuard'}</p>
              </div>

              <div className="text-right">
                <div className="flex items-center gap-1 justify-end">
                  <Zap size={14} className="text-yellow-500" />
                  <p className="font-bold text-slate-800 text-sm">
                    {tab === 1 ? entry.weeklyXP : entry.totalXP} XP
                  </p>
                </div>
                <div className="flex items-center gap-1 justify-end mt-0.5">
                  <Star size={12} className="text-blue-500" />
                  <p className="text-xs text-slate-500">Lv. {entry.level} • {entry.badgeCount} badges</p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

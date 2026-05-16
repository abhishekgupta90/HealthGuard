import React from 'react';
import { motion } from 'framer-motion';
import { Zap, Flame, Trophy, Star } from 'lucide-react';

const XP_THRESHOLDS = [0, 100, 250, 500, 800, 1200, 1800, 2500, 3500, 5000];

/**
 * Compact game profile card — avatar, level badge, XP progress bar, streak.
 * Used in Navbar, Dashboard sidebar, GamePage.
 */
export default function GameProfileCard({ profile, userName }) {
  if (!profile) return null;

  const level       = profile.currentLevel  ?? 1;
  const totalXP     = profile.totalXP       ?? 0;
  const levelTitle  = profile.currentLevelTitle ?? 'Health Rookie';
  const streak      = profile.streak?.currentStreak ?? 0;
  const badgeCount  = profile.badges?.length ?? 0;

  const nextXP    = XP_THRESHOLDS[Math.min(level, 9)];
  const curFloor  = XP_THRESHOLDS[Math.max(level - 1, 0)];
  const pct       = nextXP > curFloor
    ? Math.min(((totalXP - curFloor) / (nextXP - curFloor)) * 100, 100)
    : 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-blue-700 to-green-600 rounded-2xl p-5 text-white shadow-lg"
    >
      {/* Top row */}
      <div className="flex items-center gap-3 mb-4">
        <div className="relative">
          <div className="w-14 h-14 bg-white bg-opacity-20 rounded-xl flex items-center justify-center text-2xl border border-white border-opacity-30">
            🏥
          </div>
          <div className="absolute -bottom-1.5 -right-1.5 bg-yellow-400 text-slate-900 text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center shadow">
            {level}
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-white truncate">{userName || 'HealthGuard Member'}</p>
          <p className="text-blue-100 text-xs">{levelTitle}</p>
        </div>
      </div>

      {/* XP bar */}
      <div className="mb-4">
        <div className="flex justify-between text-xs text-blue-100 mb-1">
          <span>{totalXP} XP</span>
          <span>Next: {nextXP} XP</span>
        </div>
        <div className="h-2.5 bg-white bg-opacity-20 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            className="h-full bg-yellow-400 rounded-full"
          />
        </div>
        <p className="text-right text-xs text-blue-200 mt-0.5">{Math.round(pct)}%</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { icon: <Zap size={13} />,   label: 'XP',     value: totalXP   },
          { icon: <Star size={13} />,  label: 'Level',  value: level     },
          { icon: <Flame size={13} />, label: 'Streak', value: `${streak}d` },
          { icon: <Trophy size={13}/>, label: 'Badges', value: badgeCount },
        ].map((s, i) => (
          <div key={i} className="bg-white bg-opacity-15 rounded-lg p-2 text-center">
            <div className="flex justify-center mb-0.5 text-blue-100">{s.icon}</div>
            <p className="text-sm font-bold leading-none">{s.value}</p>
            <p className="text-xs text-blue-200 mt-0.5 leading-none">{s.label}</p>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

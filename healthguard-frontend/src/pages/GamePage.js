import React, { useEffect, useState } from 'react';
import { gameAPI } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Zap, Flame, Trophy } from 'lucide-react';

function XPProgressBar({ current, next, current_floor }) {
  const pct = next > 0 ? Math.min(((current - current_floor) / (next - current_floor)) * 100, 100) : 100;
  return (
    <div className="w-full">
      <div className="flex justify-between text-xs text-slate-500 mb-1">
        <span>{current} XP</span>
        <span>Next: {next} XP</span>
      </div>
      <div className="h-3 bg-slate-200 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          className="h-full bg-gradient-to-r from-blue-500 to-green-500 rounded-full"
        />
      </div>
      <p className="text-xs text-slate-400 mt-1 text-center">{Math.round(pct)}% to next level</p>
    </div>
  );
}

const LEVEL_TITLES = [
  'Health Rookie','Community Watcher','Disease Reporter','Water Guardian',
  'Health Advocate','Alert Specialist','Outbreak Preventer',
  'Public Health Expert','Community Protector','Health Champion'
];

const XP_THRESHOLDS = [0,100,250,500,800,1200,1800,2500,3500,5000];

export default function GamePage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [levelUp, setLevelUp] = useState(false);

  useEffect(() => {
    gameAPI.getProfile().then(r => {
      setData(r.data);
    }).catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin text-4xl">⚡</div>
    </div>
  );

  const profile = data?.profile;
  const level = profile?.currentLevel ?? 1;
  const totalXP = profile?.totalXP ?? 0;
  const nextLevelXP = XP_THRESHOLDS[Math.min(level, 9)];
  const currentFloor = XP_THRESHOLDS[Math.max(level - 1, 0)];
  const badges = profile?.badges ?? [];
  const streak = profile?.streak ?? {};

  const ALL_BADGES = [
    { id:'first_responder', icon:'🩺', name:'First Responder', desc:'Submit first report' },
    { id:'on_a_streak', icon:'🔥', name:'On A Streak', desc:'7 consecutive days' },
    { id:'water_guardian', icon:'💧', name:'Water Guardian', desc:'Log water quality 5x' },
    { id:'community_hero', icon:'🏆', name:'Community Hero', desc:'Earn 500+ XP' },
    { id:'alert_trigger', icon:'🚨', name:'Alert Trigger', desc:'Trigger early warning' },
    { id:'lab_analyst', icon:'🧪', name:'Lab Analyst', desc:'10 water quality logs' },
    { id:'awareness_warrior', icon:'📢', name:'Awareness Warrior', desc:'Share 5 alerts' },
    { id:'health_champion', icon:'🌟', name:'Health Champion', desc:'Reach Level 10' },
    { id:'quick_reporter', icon:'⚡', name:'Quick Reporter', desc:'Report within 1hr' },
    { id:'verified_expert', icon:'🎖️', name:'Verified Expert', desc:'20 reports verified' },
  ];

  const earnedBadgeIds = badges.map(b => b.badgeId);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-slate-800">⭐ My Game Profile</h1>

      {/* Profile Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-blue-700 via-blue-600 to-green-600 rounded-2xl p-6 text-white shadow-xl"
      >
        <div className="flex items-start gap-5">
          {/* Avatar */}
          <div className="relative">
            <div className="w-20 h-20 bg-white bg-opacity-20 rounded-2xl flex items-center justify-center text-4xl shadow-lg border-2 border-white border-opacity-40">
              🏥
            </div>
            <div className="absolute -bottom-2 -right-2 bg-yellow-400 text-slate-900 text-xs font-bold rounded-full w-7 h-7 flex items-center justify-center shadow">
              {level}
            </div>
          </div>

          {/* Info */}
          <div className="flex-1">
            <h2 className="text-xl font-bold">{LEVEL_TITLES[level - 1]}</h2>
            <p className="text-blue-100 text-sm mb-3">Level {level} HealthGuard Member</p>
            <XPProgressBar current={totalXP} next={nextLevelXP} current_floor={currentFloor} />
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-4 gap-3 mt-5">
          {[
            { icon: <Zap size={16}/>, label: 'Total XP', value: totalXP },
            { icon: <Star size={16}/>, label: 'Level', value: level },
            { icon: <Flame size={16}/>, label: 'Streak', value: `${streak.currentStreak ?? 0}d` },
            { icon: <Trophy size={16}/>, label: 'Badges', value: badges.length },
          ].map((s, i) => (
            <div key={i} className="bg-white bg-opacity-15 rounded-xl p-3 text-center">
              <div className="flex justify-center mb-1 text-blue-100">{s.icon}</div>
              <p className="text-lg font-bold">{s.value}</p>
              <p className="text-xs text-blue-200">{s.label}</p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Level Road */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
        <h3 className="font-semibold text-slate-800 mb-4">🗺️ Level Journey</h3>
        <div className="flex items-center gap-1 overflow-x-auto pb-2">
          {LEVEL_TITLES.map((title, i) => {
            const lvl = i + 1;
            const isActive = lvl === level;
            const isDone = lvl < level;
            return (
              <div key={lvl} className="flex items-center">
                <div className={`flex flex-col items-center min-w-[64px] ${isActive ? 'scale-110' : ''} transition-transform`}>
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold border-2
                    ${isActive ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-200'
                    : isDone ? 'bg-green-500 text-white border-green-500'
                    : 'bg-slate-100 text-slate-400 border-slate-200'}`}>
                    {isDone ? '✓' : lvl}
                  </div>
                  <p className="text-center text-[9px] text-slate-500 mt-1 leading-tight max-w-[60px]">{title}</p>
                  <p className="text-[9px] text-slate-400">{XP_THRESHOLDS[i]}xp</p>
                </div>
                {i < 9 && <div className={`h-0.5 w-4 mx-0.5 ${isDone ? 'bg-green-500' : 'bg-slate-200'}`} />}
              </div>
            );
          })}
        </div>
      </div>

      {/* Badge Collection */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
        <h3 className="font-semibold text-slate-800 mb-4">🏅 Badge Collection ({badges.length}/{ALL_BADGES.length})</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {ALL_BADGES.map(badge => {
            const earned = earnedBadgeIds.includes(badge.id);
            return (
              <motion.div key={badge.id}
                whileHover={{ scale: 1.05 }}
                className={`rounded-xl p-4 text-center border-2 transition-all ${
                  earned
                    ? 'border-blue-200 bg-blue-50 badge-unlocked'
                    : 'border-slate-100 bg-slate-50 grayscale opacity-50'
                }`}
              >
                <div className="text-3xl mb-2">{badge.icon}</div>
                <p className={`text-xs font-semibold ${earned ? 'text-blue-700' : 'text-slate-400'}`}>
                  {badge.name}
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5">{badge.desc}</p>
                {earned && (
                  <span className="inline-block mt-1 text-[10px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full font-semibold">
                    ✓ Earned
                  </span>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* XP History */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
        <h3 className="font-semibold text-slate-800 mb-4">📜 XP History</h3>
        <div className="space-y-2 max-h-60 overflow-y-auto">
          {(profile?.xpHistory ?? []).slice().reverse().map((h, i) => (
            <div key={i} className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-slate-50">
              <div className="flex items-center gap-2">
                <span className="text-green-600 font-bold text-sm">+{h.points}</span>
                <span className="text-slate-600 text-sm">{h.reason}</span>
              </div>
              <span className="text-slate-400 text-xs">
                {h.timestamp ? new Date(h.timestamp).toLocaleDateString() : ''}
              </span>
            </div>
          ))}
          {(!profile?.xpHistory || profile.xpHistory.length === 0) && (
            <p className="text-slate-400 text-sm text-center py-4">No XP history yet. Submit a report to start!</p>
          )}
        </div>
      </div>
    </div>
  );
}

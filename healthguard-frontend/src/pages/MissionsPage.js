import React, { useEffect, useState } from 'react';
import { missionAPI } from '../services/api';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Target, Calendar, Star, CheckCircle } from 'lucide-react';

function MissionCard({ mission, onComplete, completed }) {
  const [loading, setLoading] = useState(false);
  const typeColors = {
    daily: 'from-blue-500 to-blue-600',
    weekly: 'from-green-500 to-green-600',
    special: 'from-purple-500 to-purple-600',
  };

  const handleComplete = async () => {
    setLoading(true);
    try {
      await onComplete(mission.missionId);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className={`bg-white rounded-xl shadow-sm border border-slate-100 p-5 card-hover ${
        completed ? 'opacity-70' : ''
      }`}
    >
      <div className="flex items-start gap-4">
        <div className={`bg-gradient-to-br ${typeColors[mission.type] || typeColors.daily} p-3 rounded-xl text-white`}>
          {mission.type === 'daily' ? <Calendar size={20} /> : mission.type === 'weekly' ? <Target size={20} /> : <Star size={20} />}
        </div>
        <div className="flex-1">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-semibold text-slate-800 text-sm">{mission.title}</h3>
              <p className="text-slate-500 text-xs mt-0.5">{mission.description}</p>
            </div>
            <span className="flex-shrink-0 bg-yellow-50 border border-yellow-200 text-yellow-700 text-xs font-bold px-2 py-1 rounded-full">
              +{mission.xpReward} XP
            </span>
          </div>

          <div className="flex items-center justify-between mt-3">
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium uppercase
              ${mission.type === 'daily' ? 'bg-blue-100 text-blue-700'
              : mission.type === 'weekly' ? 'bg-green-100 text-green-700'
              : 'bg-purple-100 text-purple-700'}`}>
              {mission.type}
            </span>

            {completed ? (
              <div className="flex items-center gap-1 text-green-600 text-xs font-medium">
                <CheckCircle size={14} />
                Completed!
              </div>
            ) : (
              <motion.button onClick={handleComplete} disabled={loading}
                whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                className="bg-gradient-to-r from-blue-600 to-green-600 text-white text-xs px-4 py-1.5 rounded-full font-medium disabled:opacity-50">
                {loading ? '⏳' : '✅ Complete'}
              </motion.button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function MissionsPage() {
  const [daily, setDaily] = useState([]);
  const [weekly, setWeekly] = useState([]);
  const [completed, setCompleted] = useState(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([missionAPI.getDaily(), missionAPI.getWeekly()])
      .then(([d, w]) => { setDaily(d.data || []); setWeekly(w.data || []); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleComplete = async (missionId) => {
    try {
      const { data } = await missionAPI.complete(missionId);
      toast.success(`Mission complete! +${data.xp?.xpEarned || 0} XP 🎯`);
      setCompleted(c => new Set([...c, missionId]));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to complete mission');
    }
  };

  const SAMPLE_SPECIALS = [
    { missionId:'sp1', type:'special', title:'Unlock 5 Badges', description:'Earn any 5 badges in HealthGuard', xpReward:300 },
    { missionId:'sp2', type:'special', title:'Reach Level 5', description:'Accumulate enough XP to reach Level 5', xpReward:500 },
    { missionId:'sp3', type:'special', title:'Help Prevent 1 Outbreak', description:'Submit a report that triggers an early warning', xpReward:1000 },
  ];

  if (loading) return <div className="flex items-center justify-center h-64 text-4xl animate-spin">🎯</div>;

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">🎯 Mission Board</h1>
        <p className="text-slate-500 text-sm">Complete missions to earn bonus XP and badges</p>
      </div>

      {/* Daily */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <Calendar size={18} className="text-blue-600" />
          <h2 className="font-bold text-slate-700">Daily Missions</h2>
          <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">Resets midnight</span>
        </div>
        <div className="space-y-3">
          {daily.length === 0 ? (
            <div className="bg-white rounded-xl border border-dashed border-slate-200 p-8 text-center text-slate-400">
              <Calendar size={32} className="mx-auto mb-2 opacity-40" />
              <p>No daily missions configured yet</p>
            </div>
          ) : daily.map(m => (
            <MissionCard key={m.missionId} mission={m}
              completed={completed.has(m.missionId)} onComplete={handleComplete} />
          ))}
        </div>
      </section>

      {/* Weekly */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <Target size={18} className="text-green-600" />
          <h2 className="font-bold text-slate-700">Weekly Missions</h2>
          <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Resets Monday</span>
        </div>
        <div className="space-y-3">
          {weekly.length === 0 ? (
            <div className="bg-white rounded-xl border border-dashed border-slate-200 p-8 text-center text-slate-400">
              <Target size={32} className="mx-auto mb-2 opacity-40" />
              <p>No weekly missions configured yet</p>
            </div>
          ) : weekly.map(m => (
            <MissionCard key={m.missionId} mission={m}
              completed={completed.has(m.missionId)} onComplete={handleComplete} />
          ))}
        </div>
      </section>

      {/* Special */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <Star size={18} className="text-purple-600" />
          <h2 className="font-bold text-slate-700">Special Missions</h2>
          <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">One-time</span>
        </div>
        <div className="space-y-3">
          {SAMPLE_SPECIALS.map(m => (
            <MissionCard key={m.missionId} mission={m}
              completed={completed.has(m.missionId)} onComplete={handleComplete} />
          ))}
        </div>
      </section>
    </div>
  );
}

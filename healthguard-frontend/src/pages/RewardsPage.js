import React, { useEffect, useState } from 'react';
import { rewardAPI, gameAPI } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { Gift, Zap, CheckCircle } from 'lucide-react';

const REWARD_ICONS = { 'Health Checkup':'🏥', 'Water Purifier':'💧', 'Certificate':'📜', 'Recognition':'🌟' };

export default function RewardsPage() {
  const [rewards, setRewards] = useState([]);
  const [profile, setProfile] = useState(null);
  const [redeemed, setRedeemed] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [confirmId, setConfirmId] = useState(null);

  useEffect(() => {
    Promise.all([rewardAPI.getAll(), gameAPI.getProfile()])
      .then(([r, p]) => {
        setRewards(r.data || []);
        setProfile(p.data?.profile);
        const redeemedIds = p.data?.profile?.rewardsRedeemed || [];
        setRedeemed(new Set(redeemedIds));
      }).catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleRedeem = async (rewardId) => {
    try {
      const { data } = await rewardAPI.redeem(rewardId);
      toast.success(`🎁 ${data.message}`);
      setRedeemed(r => new Set([...r, rewardId]));
      setProfile(p => p ? { ...p, totalXP: data.remainingXP } : p);
      setConfirmId(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Redemption failed');
      setConfirmId(null);
    }
  };

  const totalXP = profile?.totalXP ?? 0;

  if (loading) return <div className="flex items-center justify-center h-64 text-4xl animate-bounce">🎁</div>;

  const FALLBACK_REWARDS = rewards.length ? rewards : [
    { rewardId:'r1', title:'Free Health Checkup Coupon', description:'Get a free health checkup at partner hospitals', xpCost:500, partnerName:'Apollo Clinics', couponCode:'HGUARD500' },
    { rewardId:'r2', title:'Water Purifier Discount Voucher', description:'20% off on water purifiers', xpCost:300, partnerName:'Aquaguard', couponCode:'HGUARD300' },
    { rewardId:'r3', title:'Digital HealthGuard Certificate', description:'Official HealthGuard community hero certificate', xpCost:200, partnerName:'HealthGuard', couponCode:'HGUARD200' },
    { rewardId:'r4', title:'Community Recognition', description:'Featured on the HealthGuard community dashboard', xpCost:100, partnerName:'HealthGuard', couponCode:'HGUARD100' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">🎁 Reward Store</h1>
          <p className="text-slate-500 text-sm">Redeem your XP for real-world benefits</p>
        </div>
        <div className="bg-gradient-to-r from-yellow-400 to-orange-400 text-slate-900 px-4 py-2 rounded-xl font-bold flex items-center gap-2 shadow">
          <Zap size={18} />
          {totalXP} XP Available
        </div>
      </div>

      {/* Confirm modal */}
      <AnimatePresence>
        {confirmId && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl"
            >
              <div className="text-center text-4xl mb-3">🎁</div>
              <h3 className="text-lg font-bold text-center text-slate-800 mb-2">Confirm Redemption</h3>
              <p className="text-slate-500 text-sm text-center mb-4">
                Are you sure you want to redeem this reward?<br/>
                <span className="font-semibold text-red-500">
                  -{FALLBACK_REWARDS.find(r => r.rewardId === confirmId)?.xpCost} XP
                </span> will be deducted
              </p>
              <div className="flex gap-3">
                <button onClick={() => setConfirmId(null)}
                  className="flex-1 py-2 rounded-lg border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50">
                  Cancel
                </button>
                <motion.button onClick={() => handleRedeem(confirmId)}
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  className="flex-1 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-green-600 text-white text-sm font-medium">
                  ✅ Confirm Redeem
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {FALLBACK_REWARDS.map((reward, i) => {
          const isRedeemed = redeemed.has(reward.rewardId);
          const canAfford = totalXP >= reward.xpCost;
          const icon = Object.entries(REWARD_ICONS).find(([k]) => reward.title.includes(k))?.[1] || '🎁';

          return (
            <motion.div key={reward.rewardId}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              whileHover={{ y: -3 }}
              className={`bg-white rounded-xl shadow-sm border-2 p-5 card-hover ${
                isRedeemed ? 'border-green-200 bg-green-50' : canAfford ? 'border-blue-100' : 'border-slate-100 opacity-80'
              }`}
            >
              <div className="flex items-start gap-4">
                <div className="text-4xl">{icon}</div>
                <div className="flex-1">
                  <h3 className="font-bold text-slate-800 text-sm">{reward.title}</h3>
                  <p className="text-slate-500 text-xs mt-1">{reward.description}</p>
                  <p className="text-xs text-slate-400 mt-1">Partner: {reward.partnerName}</p>

                  <div className="flex items-center justify-between mt-4">
                    <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm font-bold
                      ${canAfford ? 'bg-yellow-100 text-yellow-700' : 'bg-slate-100 text-slate-500'}`}>
                      <Zap size={13} />
                      {reward.xpCost} XP
                    </div>

                    {isRedeemed ? (
                      <div className="flex items-center gap-1 text-green-600 text-xs font-medium">
                        <CheckCircle size={14} />
                        Redeemed
                      </div>
                    ) : (
                      <motion.button
                        onClick={() => canAfford && setConfirmId(reward.rewardId)}
                        whileHover={canAfford ? { scale: 1.05 } : {}}
                        whileTap={canAfford ? { scale: 0.95 } : {}}
                        disabled={!canAfford}
                        className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                          canAfford
                            ? 'bg-gradient-to-r from-blue-600 to-green-600 text-white shadow'
                            : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        <Gift size={12} />
                        {canAfford ? 'Redeem' : `Need ${reward.xpCost - totalXP} more XP`}
                      </motion.button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* XP progress note */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-700">
        <strong>💡 Earn more XP:</strong> Submit reports (+50), log water quality (+40), complete daily quiz (+20), unlock badges, and complete missions!
      </div>
    </div>
  );
}

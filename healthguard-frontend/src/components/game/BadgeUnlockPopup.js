import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Animated slide-in popup when a user earns a new badge.
 * Usage: <BadgeUnlockPopup badge={{ icon:'🩺', name:'First Responder' }} show={show} onClose={fn} />
 */
export default function BadgeUnlockPopup({ badge, show, onClose }) {
  useEffect(() => {
    if (show) {
      const t = setTimeout(onClose, 3500);
      return () => clearTimeout(t);
    }
  }, [show, onClose]);

  return (
    <AnimatePresence>
      {show && badge && (
        <motion.div
          initial={{ x: 300, opacity: 0 }}
          animate={{ x: 0,   opacity: 1 }}
          exit={{    x: 300, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 280, damping: 24 }}
          className="fixed bottom-6 right-6 z-50 max-w-xs w-full"
          onClick={onClose}
        >
          <div className="bg-white rounded-2xl shadow-2xl border-2 border-blue-200 p-4 flex items-center gap-4 cursor-pointer">
            {/* Animated badge icon */}
            <motion.div
              animate={{ rotate: [0, -15, 15, -10, 10, 0], scale: [1, 1.2, 1] }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-4xl flex-shrink-0"
              style={{ filter: 'drop-shadow(0 0 8px rgba(59,130,246,0.7))' }}
            >
              {badge.icon}
            </motion.div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider">
                Badge Unlocked!
              </p>
              <p className="text-sm font-bold text-slate-800 mt-0.5 truncate">
                {badge.name}
              </p>
              {badge.description && (
                <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                  {badge.description}
                </p>
              )}
            </div>
            {/* Progress ring */}
            <svg width="36" height="36" viewBox="0 0 36 36" className="flex-shrink-0">
              <circle cx="18" cy="18" r="15" fill="none" stroke="#e2e8f0" strokeWidth="3"/>
              <motion.circle
                cx="18" cy="18" r="15" fill="none"
                stroke="#1d4ed8" strokeWidth="3"
                strokeLinecap="round"
                initial={{ strokeDasharray: '0 94.2' }}
                animate={{ strokeDasharray: '94.2 94.2' }}
                transition={{ duration: 3.5, ease: 'linear' }}
                transform="rotate(-90 18 18)"
              />
            </svg>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

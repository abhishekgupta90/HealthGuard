import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Floating XP toast notification.
 * Usage: <XPNotification xp={50} reason="Report Submitted" show={show} onClose={fn} />
 */
export default function XPNotification({ xp, reason, show, onClose }) {
  useEffect(() => {
    if (show) {
      const t = setTimeout(onClose, 2800);
      return () => clearTimeout(t);
    }
  }, [show, onClose]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: -60, opacity: 0, scale: 0.8 }}
          animate={{ y: 0,   opacity: 1, scale: 1 }}
          exit={{    y: -60, opacity: 0, scale: 0.8 }}
          transition={{ type: 'spring', stiffness: 400, damping: 28 }}
          className="fixed top-20 left-1/2 -translate-x-1/2 z-50 pointer-events-none"
        >
          <div className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-green-600 text-white px-5 py-3 rounded-full shadow-xl font-semibold text-sm whitespace-nowrap">
            <motion.span
              animate={{ scale: [1, 1.4, 1] }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-yellow-300 text-base"
            >
              ⚡
            </motion.span>
            <span>+{xp} XP</span>
            {reason && (
              <span className="text-blue-100 font-normal">— {reason}</span>
            )}
            <span>🎉</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

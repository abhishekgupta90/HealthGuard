import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const LEVEL_TITLES = [
  '', 'Health Rookie', 'Community Watcher', 'Disease Reporter', 'Water Guardian',
  'Health Advocate', 'Alert Specialist', 'Outbreak Preventer',
  'Public Health Expert', 'Community Protector', 'Health Champion'
];

const LEVEL_EMOJIS = ['','🌱','👁️','📋','💧','📢','🚨','🛡️','🔬','🌍','🏆'];

/**
 * Full-screen confetti + level-up celebration modal.
 * Usage: <LevelUpModal level={newLevel} show={show} onClose={() => setShow(false)} />
 */
export default function LevelUpModal({ level, show, onClose }) {
  const canvasRef = useRef(null);
  const animRef  = useRef(null);

  useEffect(() => {
    if (!show || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx    = canvas.getContext('2d');
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;

    const COLORS = ['#1d4ed8','#16a34a','#f59e0b','#ec4899','#8b5cf6','#06b6d4'];
    const particles = Array.from({ length: 120 }, () => ({
      x:    Math.random() * canvas.width,
      y:    Math.random() * canvas.height - canvas.height,
      r:    Math.random() * 6 + 3,
      d:    Math.random() * 4 + 1,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      tilt:  Math.random() * 10 - 10,
      tiltAngle: 0,
      tiltAngleInc: (Math.random() * 0.07 + 0.05),
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.tiltAngle += p.tiltAngleInc;
        p.y         += (Math.cos(p.d) + 3 + p.r / 2) * 0.7;
        p.tilt       = Math.sin(p.tiltAngle - 1) * 15;

        ctx.beginPath();
        ctx.lineWidth = p.r;
        ctx.strokeStyle = p.color;
        ctx.moveTo(p.x + p.tilt + p.r / 3, p.y);
        ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r / 5);
        ctx.stroke();

        if (p.y > canvas.height) {
          p.y = -10;
          p.x = Math.random() * canvas.width;
        }
      });
      animRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(animRef.current);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [show]);

  useEffect(() => {
    if (show) {
      const t = setTimeout(onClose, 4500);
      return () => clearTimeout(t);
    }
  }, [show, onClose]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center"
          onClick={onClose}
        >
          {/* Confetti canvas */}
          <canvas
            ref={canvasRef}
            className="absolute inset-0 pointer-events-none"
            style={{ zIndex: 1 }}
          />

          {/* Dark overlay */}
          <div className="absolute inset-0 bg-black bg-opacity-60" style={{ zIndex: 2 }} />

          {/* Card */}
          <motion.div
            initial={{ scale: 0.3, y: 60, opacity: 0 }}
            animate={{ scale: 1,   y: 0,  opacity: 1 }}
            exit={{    scale: 0.5, y: -40, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 22, delay: 0.1 }}
            className="relative text-center bg-white rounded-3xl px-10 py-10 shadow-2xl max-w-sm w-full mx-4"
            style={{ zIndex: 3 }}
            onClick={e => e.stopPropagation()}
          >
            {/* Animated emoji */}
            <motion.div
              initial={{ rotate: -20, scale: 0 }}
              animate={{ rotate: [0, -10, 10, -5, 5, 0], scale: 1 }}
              transition={{ delay: 0.3, duration: 0.8, ease: 'easeOut' }}
              className="text-6xl mb-3"
            >
              {LEVEL_EMOJIS[level] || '🏆'}
            </motion.div>

            {/* Level up text */}
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0,  opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-sm font-semibold text-blue-600 uppercase tracking-widest mb-1"
            >
              Level Up!
            </motion.p>

            <motion.h2
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0,  opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="text-3xl font-bold text-slate-800 mb-1"
            >
              Level {level}
            </motion.h2>

            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0,  opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="text-lg font-semibold text-green-600 mb-4"
            >
              {LEVEL_TITLES[level] || 'Health Champion'}
            </motion.p>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
              className="text-slate-500 text-sm mb-6"
            >
              Congratulations! You've reached a new milestone in your HealthGuard journey! 🎉
            </motion.p>

            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.1 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onClose}
              className="bg-gradient-to-r from-blue-600 to-green-600 text-white px-8 py-3 rounded-xl font-semibold text-sm shadow-lg"
            >
              Keep Going! 🚀
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

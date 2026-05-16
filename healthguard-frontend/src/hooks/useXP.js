import { useState, useCallback } from 'react';

/**
 * Custom hook — wraps any XP-earning async action and tracks:
 *  - xpResult  : last XP response (xpEarned, totalXP, level, leveledUp, badgeUnlocked)
 *  - showLevelUp : triggers LevelUpModal
 *  - showBadge   : triggers BadgeUnlockPopup
 *  - showXP      : triggers XPNotification
 *
 * Usage:
 *   const { execute, xpResult, showLevelUp, showBadge, showXP,
 *           closeLevelUp, closeBadge, closeXP } = useXP();
 *
 *   const result = await execute(() => reportAPI.submit(data));
 */
export default function useXP() {
  const [xpResult,    setXpResult]    = useState(null);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [showBadge,   setShowBadge]   = useState(false);
  const [showXP,      setShowXP]      = useState(false);

  const execute = useCallback(async (asyncFn) => {
    const result = await asyncFn();
    const xp = result?.data?.xp ?? result?.data;

    if (xp?.xpEarned) {
      setXpResult(xp);
      setShowXP(true);

      if (xp.leveledUp)     setShowLevelUp(true);
      if (xp.badgeUnlocked) setShowBadge(true);
    }

    return result;
  }, []);

  return {
    execute,
    xpResult,
    showLevelUp,  closeLevelUp: () => setShowLevelUp(false),
    showBadge,    closeBadge:   () => setShowBadge(false),
    showXP,       closeXP:      () => setShowXP(false),
  };
}

import { useState, useEffect, useCallback } from 'react';
import { gameAPI } from '../services/api';

/**
 * Custom hook — fetches and caches the current user's game profile.
 * Exposes refresh() to re-fetch after XP-earning actions.
 *
 * Usage:
 *   const { profile, loading, refresh } = useGameProfile();
 */
export default function useGameProfile() {
  const [profile,  setProfile]  = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await gameAPI.getProfile();
      setProfile(data?.profile ?? data);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load game profile');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  return { profile, loading, error, refresh: fetchProfile };
}

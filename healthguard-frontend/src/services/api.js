import axios from 'axios';
import toast from 'react-hot-toast';

const API = axios.create({ baseURL: '/api', timeout: 15000 });

// Attach JWT token on every request
API.interceptors.request.use(config => {
  const token = localStorage.getItem('hg_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
}, err => Promise.reject(err));

// Global error handling
API.interceptors.response.use(
  res => res,
  err => {
    const msg = err.response?.data?.message || 'Something went wrong';
    if (err.response?.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
    } else if (err.response?.status !== 400) {
      toast.error(msg);
    }
    return Promise.reject(err);
  }
);

// ── Auth ─────────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
};

// ── Reports ──────────────────────────────────────────────────────────────────
export const reportAPI = {
  submit: (data) => API.post('/report', data),
  getAll: (params) => API.get('/reports', { params }),
  updateStatus: (id, status) => API.put(`/report/${id}?status=${status}`),
  getStats: () => API.get('/reports/stats'),
  getMapData: () => API.get('/reports/map-data'),
  getTrend: () => API.get('/reports/trend'),
  getByDisease: () => API.get('/reports/by-disease'),
  getBySource: () => API.get('/reports/by-source'),
  getByStatus: () => API.get('/reports/by-status'),
  exportCsv: () => API.get('/reports/export-csv', { responseType: 'blob' }),
  getDashboardStats: () => API.get('/dashboard/stats'),
};

// ── Water Quality ─────────────────────────────────────────────────────────────
export const waterAPI = {
  log: (data) => API.post('/water-quality', data),
  getAll: () => API.get('/water-quality'),
  getByLocation: (loc) => API.get(`/water-quality/${loc}`),
};

// ── Alerts ────────────────────────────────────────────────────────────────────
export const alertAPI = {
  trigger: (data) => API.post('/alert', data),
  getAll: () => API.get('/alerts'),
};

// ── Game ─────────────────────────────────────────────────────────────────────
export const gameAPI = {
  getProfile: () => API.get('/game/profile'),
  getBadges: () => API.get('/game/profile/badges'),
  getLeaderboard: () => API.get('/leaderboard'),
  getWeeklyLeaderboard: () => API.get('/leaderboard/weekly'),
  getZoneLeaderboard: (id) => API.get(`/leaderboard/zone/${id}`),
};

// ── Quiz ──────────────────────────────────────────────────────────────────────
export const quizAPI = {
  getToday: () => API.get('/quiz/today'),
  submit: (data) => API.post('/quiz/submit', data),
};

// ── Missions ──────────────────────────────────────────────────────────────────
export const missionAPI = {
  getDaily: () => API.get('/missions/daily'),
  getWeekly: () => API.get('/missions/weekly'),
  complete: (missionId) => API.post('/missions/complete', { missionId }),
};

// ── Rewards ───────────────────────────────────────────────────────────────────
export const rewardAPI = {
  getAll: () => API.get('/rewards'),
  redeem: (rewardId) => API.post('/rewards/redeem', { rewardId }),
};

export default API;

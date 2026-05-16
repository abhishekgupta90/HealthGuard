import React, { useEffect, useState } from 'react';
import { reportAPI, alertAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { AlertTriangle, FileText, Shield, Bell, TrendingUp, Droplets } from 'lucide-react';

const RISK_COLORS = { LOW:'#16a34a', MEDIUM:'#d97706', HIGH:'#dc2626', CRITICAL:'#1a1a1a' };
const PIE_COLORS = ['#1d4ed8','#16a34a','#d97706','#dc2626'];

function StatCard({ icon: Icon, title, value, subtitle, color = 'blue', delay = 0 }) {
  const colors = {
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
    red: 'from-red-500 to-red-600',
    orange: 'from-orange-500 to-orange-600',
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay }} whileHover={{ y: -2 }}
      className="bg-white rounded-xl shadow-sm border border-slate-100 p-5 card-hover"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-slate-500 text-sm font-medium">{title}</p>
          <p className="text-3xl font-bold text-slate-800 mt-1">{value ?? '—'}</p>
          {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
        </div>
        <div className={`bg-gradient-to-br ${colors[color]} p-3 rounded-xl`}>
          <Icon size={22} className="text-white" />
        </div>
      </div>
    </motion.div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [trend, setTrend] = useState([]);
  const [byDisease, setByDisease] = useState([]);
  const [bySource, setBySource] = useState([]);
  const [byStatus, setByStatus] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      reportAPI.getDashboardStats(),
      reportAPI.getTrend(),
      reportAPI.getByDisease(),
      reportAPI.getBySource(),
      reportAPI.getByStatus(),
      alertAPI.getAll(),
    ]).then(([s, t, d, src, st, al]) => {
      setStats(s.data);
      setTrend(t.data);
      setByDisease(d.data);
      setBySource(src.data);
      setByStatus(st.data);
      setAlerts(al.data?.slice(0, 5));
    }).catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin text-4xl">⏳</div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Welcome back, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-slate-500 text-sm">HealthGuard Community Health Dashboard</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Shield} title="Active Cases" value={stats?.totalActiveCases}
          subtitle="Across all zones" color="blue" delay={0.1} />
        <StatCard icon={AlertTriangle} title="High/Critical Zones" value={stats?.highCriticalZones}
          subtitle="Needs immediate attention" color="red" delay={0.2} />
        <StatCard icon={FileText} title="Pending Reports" value={stats?.pendingReports}
          subtitle="Awaiting verification" color="orange" delay={0.3} />
        <StatCard icon={Bell} title="Total Reports" value={stats?.totalReports}
          subtitle="All time submissions" color="green" delay={0.4} />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trend Chart */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
          className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={18} className="text-blue-600" />
            <h3 className="font-semibold text-slate-800">Cases — Last 30 Days</h3>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={d => d?.slice(5)} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#1d4ed8" strokeWidth={2}
                dot={{ fill: '#1d4ed8', r: 3 }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        {/* By Disease */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
          className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
          <div className="flex items-center gap-2 mb-4">
            <FileText size={18} className="text-green-600" />
            <h3 className="font-semibold text-slate-800">Cases by Disease</h3>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={byDisease}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="disease" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#16a34a" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* By Water Source */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
          <div className="flex items-center gap-2 mb-4">
            <Droplets size={18} className="text-blue-600" />
            <h3 className="font-semibold text-slate-800">By Water Source</h3>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={bySource} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis type="number" tick={{ fontSize: 10 }} />
              <YAxis dataKey="source" type="category" tick={{ fontSize: 9 }} width={80} />
              <Tooltip />
              <Bar dataKey="count" fill="#1d4ed8" radius={[0,4,4,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* By Status */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
          <h3 className="font-semibold text-slate-800 mb-4">Report Status</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={byStatus} dataKey="count" nameKey="status" cx="50%" cy="50%" outerRadius={75} label>
                {byStatus.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Alerts */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
          <div className="flex items-center gap-2 mb-4">
            <Bell size={18} className="text-red-500" />
            <h3 className="font-semibold text-slate-800">Recent Alerts</h3>
          </div>
          <div className="space-y-3">
            {alerts?.length === 0 ? (
              <p className="text-slate-400 text-sm text-center py-4">No recent alerts</p>
            ) : alerts?.map((a, i) => (
              <div key={i} className="flex items-start gap-3 p-2 rounded-lg hover:bg-slate-50">
                <span className={`text-xs font-bold px-2 py-1 rounded risk-${a.riskLevel}`}>
                  {a.riskLevel}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-700 truncate">{a.location}</p>
                  <p className="text-xs text-slate-400">{new Date(a.timestamp).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

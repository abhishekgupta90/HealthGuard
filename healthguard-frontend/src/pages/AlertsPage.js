import React, { useEffect, useState } from 'react';
import { alertAPI } from '../services/api';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Bell, AlertTriangle, Plus } from 'lucide-react';

export default function AlertsPage() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ location:'', riskLevel:'HIGH', message:'' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    alertAPI.getAll().then(r => setAlerts(r.data || [])).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleTrigger = async (e) => {
    e.preventDefault(); setSubmitting(true);
    try {
      const { data } = await alertAPI.trigger(form);
      toast.success('Alert triggered and emails sent! 🚨');
      setAlerts(a => [data.alert, ...a]);
      setShowForm(false); setForm({ location:'', riskLevel:'HIGH', message:'' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally { setSubmitting(false); }
  };

  const RISK_COLORS = { LOW:'border-green-200 bg-green-50', MEDIUM:'border-yellow-200 bg-yellow-50',
    HIGH:'border-red-200 bg-red-50', CRITICAL:'border-gray-800 bg-gray-900 text-white' };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">🚨 Alert System</h1>
          <p className="text-slate-500 text-sm">Monitor and trigger health alerts</p>
        </div>
        <motion.button onClick={() => setShowForm(!showForm)} whileHover={{ scale:1.02 }}
          className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium">
          <Plus size={16} /> Trigger Alert
        </motion.button>
      </div>

      {showForm && (
        <motion.form onSubmit={handleTrigger} initial={{ opacity:0, y:-10 }} animate={{ opacity:1, y:0 }}
          className="bg-white rounded-xl shadow-sm border border-red-100 p-5 space-y-4">
          <h3 className="font-semibold text-red-700">⚠️ Trigger New Alert</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Location</label>
              <input required value={form.location} onChange={e => setForm({...form,location:e.target.value})}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-red-400 focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Risk Level</label>
              <select value={form.riskLevel} onChange={e => setForm({...form,riskLevel:e.target.value})}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-red-400 focus:outline-none">
                {['LOW','MEDIUM','HIGH','CRITICAL'].map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Message / Action Required</label>
            <textarea required rows={2} value={form.message} onChange={e => setForm({...form,message:e.target.value})}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-red-400 focus:outline-none resize-none" />
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={() => setShowForm(false)}
              className="px-4 py-2 border border-slate-200 rounded-lg text-sm text-slate-600">Cancel</button>
            <motion.button type="submit" disabled={submitting} whileHover={{ scale:1.02 }}
              className="flex-1 bg-red-600 text-white py-2 rounded-lg text-sm font-semibold disabled:opacity-60">
              {submitting ? '⏳ Sending...' : '🚨 Send Alert + Email Notifications'}
            </motion.button>
          </div>
        </motion.form>
      )}

      <div className="space-y-3">
        {loading ? <div className="text-center py-12 text-2xl animate-pulse">🚨</div>
        : alerts.length === 0 ? (
          <div className="bg-white rounded-xl border border-dashed border-slate-200 p-12 text-center text-slate-400">
            <Bell size={36} className="mx-auto mb-2 opacity-30" />
            <p>No alerts yet</p>
          </div>
        ) : alerts.map((a, i) => (
          <motion.div key={i} initial={{ opacity:0, x:-10 }} animate={{ opacity:1, x:0 }} transition={{ delay:i*0.05 }}
            className={`rounded-xl border-2 p-4 ${RISK_COLORS[a.riskLevel] || RISK_COLORS.HIGH}`}>
            <div className="flex items-start gap-3">
              <AlertTriangle size={20} className={a.riskLevel === 'CRITICAL' ? 'text-red-400' : 'text-red-600 flex-shrink-0'} />
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <p className="font-bold text-sm">{a.location}</p>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full risk-${a.riskLevel}`}>{a.riskLevel}</span>
                </div>
                <p className={`text-sm mt-1 ${a.riskLevel === 'CRITICAL' ? 'text-gray-300' : 'text-slate-600'}`}>{a.message}</p>
                <div className={`text-xs mt-2 ${a.riskLevel === 'CRITICAL' ? 'text-gray-400' : 'text-slate-400'}`}>
                  {a.emailSent ? `📧 Emails sent to ${a.sentTo?.length || 0} officers` : 'No emails sent'}
                  {' • '}{a.timestamp ? new Date(a.timestamp).toLocaleString() : ''}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

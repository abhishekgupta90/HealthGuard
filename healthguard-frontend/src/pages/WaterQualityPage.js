import React, { useEffect, useState } from 'react';
import { waterAPI } from '../services/api';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Droplets, CheckCircle, XCircle } from 'lucide-react';

export default function WaterQualityPage() {
  const [records, setRecords] = useState([]);
  const [form, setForm] = useState({ location:'', sourceType:'', pH:'', turbidity:'', tds:'', coliformBacteria:'' });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    waterAPI.getAll().then(r => setRecords(r.data || [])).catch(console.error);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      const { data } = await waterAPI.log({
        ...form, pH: Number(form.pH), turbidity: Number(form.turbidity),
        tds: Number(form.tds), coliformBacteria: Number(form.coliformBacteria)
      });
      setResult(data);
      toast.success(`+${data.xp?.xpEarned} XP — Water quality logged! 💧`);
      setRecords(r => [data.waterQuality, ...r]);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally { setLoading(false); }
  };

  const SOURCES = ['MUNICIPAL_TAP','BOREWELL','RIVER','POND','RAINWATER','PACKAGED_WATER'];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">💧 Water Quality Monitoring</h1>
        <p className="text-slate-500 text-sm">Log water test results and earn <strong>+40 XP</strong></p>
      </div>

      {result && (
        <motion.div initial={{ opacity:0, y:-10 }} animate={{ opacity:1, y:0 }}
          className={`rounded-xl border-2 p-4 flex items-center gap-4 ${result.waterQuality?.isSafe ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
          {result.waterQuality?.isSafe
            ? <CheckCircle className="text-green-600 flex-shrink-0" size={24} />
            : <XCircle className="text-red-600 flex-shrink-0" size={24} />}
          <div>
            <p className={`font-bold ${result.waterQuality?.isSafe ? 'text-green-700' : 'text-red-700'}`}>
              {result.waterQuality?.isSafe ? '✅ Water is SAFE' : '⚠️ Water is UNSAFE'}
            </p>
            <p className="text-sm text-slate-600">{result.waterQuality?.safetyReason}</p>
            <p className="text-xs text-blue-600 font-semibold mt-1">+{result.xp?.xpEarned} XP earned!</p>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-slate-100 p-5 space-y-4">
          <h3 className="font-semibold text-slate-800">Log New Test</h3>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Location</label>
            <input required value={form.location} onChange={e => setForm({...form,location:e.target.value})}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
              placeholder="e.g. Bhopal Zone 3" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Source Type</label>
            <select required value={form.sourceType} onChange={e => setForm({...form,sourceType:e.target.value})}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-400 focus:outline-none">
              <option value="">Select source...</option>
              {SOURCES.map(s => <option key={s} value={s}>{s.replace(/_/g,' ')}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[['pH','pH (6.5–8.5)'],['turbidity','Turbidity (NTU)'],['tds','TDS (mg/L)'],['coliformBacteria','Coliform Bacteria']].map(([f,l]) => (
              <div key={f}>
                <label className="block text-xs font-medium text-slate-600 mb-1">{l}</label>
                <input type="number" step="any" required value={form[f]}
                  onChange={e => setForm({...form,[f]:e.target.value})}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
                  placeholder="0.0" />
              </div>
            ))}
          </div>
          <motion.button type="submit" disabled={loading} whileHover={{ scale:1.02 }} whileTap={{ scale:0.98 }}
            className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 text-white py-2.5 rounded-lg font-semibold text-sm disabled:opacity-60 flex items-center justify-center gap-2">
            {loading ? '⏳ Logging...' : <><Droplets size={15} /> Log Water Quality (+40 XP)</>}
          </motion.button>
          <div className="text-xs text-slate-400 space-y-0.5 bg-slate-50 rounded-lg p-3">
            <p>⚠️ Unsafe if: pH &lt;6.5 or &gt;8.5</p>
            <p>⚠️ Unsafe if: Coliform bacteria &gt;0 CFU/100mL</p>
            <p>⚠️ Unsafe if: Turbidity &gt;4 NTU</p>
          </div>
        </form>

        {/* Records */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
          <h3 className="font-semibold text-slate-800 mb-4">Recent Tests</h3>
          <div className="space-y-3 max-h-[420px] overflow-y-auto">
            {records.length === 0 ? (
              <p className="text-center text-slate-400 py-8">No records yet</p>
            ) : records.map((r, i) => (
              <div key={i} className={`p-3 rounded-xl border ${r.isSafe ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
                <div className="flex items-center justify-between mb-1">
                  <p className="font-semibold text-sm text-slate-800">{r.location}</p>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${r.isSafe ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'}`}>
                    {r.isSafe ? '✅ SAFE' : '⚠️ UNSAFE'}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1 text-xs text-slate-600">
                  <span>pH: {r.pH}</span>
                  <span>Turb: {r.turbidity}</span>
                  <span>TDS: {r.tds}</span>
                </div>
                <p className="text-xs text-slate-400 mt-1">{r.testDate} • {r.sourceType?.replace(/_/g,' ')}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

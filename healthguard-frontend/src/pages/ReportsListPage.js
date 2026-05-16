import React, { useEffect, useState } from 'react';
import { reportAPI } from '../services/api';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Download, Filter, Search } from 'lucide-react';

const STATUS_BADGE = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  VERIFIED: 'bg-blue-100 text-blue-700',
  RESOLVED: 'bg-green-100 text-green-700',
};

export default function ReportsListPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ location:'', disease:'', startDate:'', endDate:'' });

  const load = () => {
    setLoading(true);
    reportAPI.getAll(filters).then(r => setReports(r.data || []))
      .catch(console.error).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const updateStatus = async (id, status) => {
    try {
      await reportAPI.updateStatus(id, status);
      toast.success(`Status updated to ${status}`);
      load();
    } catch { toast.error('Update failed'); }
  };

  const exportCSV = async () => {
    try {
      const r = await reportAPI.exportCsv();
      const url = URL.createObjectURL(new Blob([r.data]));
      const a = document.createElement('a'); a.href = url; a.download = 'healthguard-reports.csv'; a.click();
      toast.success('CSV exported!');
    } catch { toast.error('Export failed'); }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800">📋 All Reports</h1>
        <motion.button onClick={exportCSV} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium">
          <Download size={15} /> Export CSV
        </motion.button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4 flex flex-wrap gap-3">
        <div className="flex items-center gap-2 text-slate-400"><Filter size={16} /></div>
        {['location','disease'].map(f => (
          <input key={f} placeholder={f.charAt(0).toUpperCase()+f.slice(1)} value={filters[f]}
            onChange={e => setFilters({...filters,[f]:e.target.value})}
            className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none" />
        ))}
        <input type="date" value={filters.startDate} onChange={e => setFilters({...filters,startDate:e.target.value})}
          className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none" />
        <input type="date" value={filters.endDate} onChange={e => setFilters({...filters,endDate:e.target.value})}
          className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none" />
        <motion.button onClick={load} whileHover={{ scale: 1.02 }}
          className="flex items-center gap-1 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium">
          <Search size={14} /> Search
        </motion.button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-x-auto">
        {loading ? (
          <div className="py-16 text-center text-2xl animate-spin">📋</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                {['Name','Age','Location','Disease','Risk','Status','Date','Action'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {reports.length === 0 ? (
                <tr><td colSpan={8} className="py-12 text-center text-slate-400">No reports found</td></tr>
              ) : reports.map((r, i) => (
                <motion.tr key={r.id} initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay: i*0.02 }}
                  className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">{r.name}</td>
                  <td className="px-4 py-3 text-slate-600">{r.age}</td>
                  <td className="px-4 py-3 text-slate-600 max-w-[150px] truncate">{r.location}</td>
                  <td className="px-4 py-3 text-slate-600">{r.diseaseType}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-bold risk-${r.riskLevel}`}>
                      {r.riskLevel}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${STATUS_BADGE[r.status]}`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{r.date}</td>
                  <td className="px-4 py-3">
                    {r.status !== 'RESOLVED' && (
                      <select value={r.status} onChange={e => updateStatus(r.id, e.target.value)}
                        className="text-xs border border-slate-200 rounded-lg px-2 py-1 bg-white focus:ring-1 focus:ring-blue-400 focus:outline-none">
                        <option value="PENDING">Pending</option>
                        <option value="VERIFIED">Verify</option>
                        <option value="RESOLVED">Resolve</option>
                      </select>
                    )}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

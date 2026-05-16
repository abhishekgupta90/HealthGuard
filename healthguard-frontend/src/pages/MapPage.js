import React, { useEffect, useState } from 'react';
import { reportAPI } from '../services/api';
import { motion } from 'framer-motion';
import { Map } from 'lucide-react';

const RISK_COLORS = { LOW:'#16a34a', MEDIUM:'#d97706', HIGH:'#dc2626', CRITICAL:'#000000' };

// Leaflet map rendered via dynamic script injection to avoid SSR issues
export default function MapPage() {
  const [mapData, setMapData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    reportAPI.getMapData()
      .then(r => setMapData(r.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (loading || mapReady) return;

    // Load Leaflet CSS
    if (!document.querySelector('link[href*="leaflet"]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }

    // Load Leaflet JS then init map
    if (!window.L) {
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.onload = () => initMap();
      document.head.appendChild(script);
    } else {
      initMap();
    }
    setMapReady(true);
  }, [loading, mapData]);

  const initMap = () => {
    if (document.getElementById('hg-map')._leaflet_id) return;
    const L = window.L;
    const map = L.map('hg-map').setView([22.9734, 78.6569], 5); // India center

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors | HealthGuard'
    }).addTo(map);

    mapData.forEach(point => {
      if (!point.lat || !point.lng) return;
      const color = RISK_COLORS[point.risk_level] || '#1d4ed8';
      const circle = L.circleMarker([point.lat, point.lng], {
        radius: 10,
        fillColor: color,
        color: '#fff',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.85
      });
      circle.bindPopup(`
        <div style="font-family:sans-serif;min-width:160px">
          <h4 style="margin:0 0 6px;font-weight:700;color:#1e293b">${point.location}</h4>
          <p style="margin:2px 0;font-size:12px"><strong>Disease:</strong> ${point.disease || 'N/A'}</p>
          <p style="margin:2px 0;font-size:12px"><strong>Risk:</strong>
            <span style="color:${color};font-weight:700">${point.risk_level}</span>
          </p>
          <p style="margin:2px 0;font-size:12px"><strong>Date:</strong> ${point.date || 'N/A'}</p>
        </div>
      `);
      circle.addTo(map);
    });

    // Legend
    const legend = L.control({ position: 'bottomright' });
    legend.onAdd = () => {
      const div = L.DomUtil.create('div', '');
      div.innerHTML = `
        <div style="background:white;padding:10px;border-radius:8px;box-shadow:0 2px 8px rgba(0,0,0,0.15);font-family:sans-serif;font-size:12px">
          <p style="font-weight:700;margin:0 0 6px;color:#1e293b">Risk Levels</p>
          ${Object.entries(RISK_COLORS).map(([k,c]) =>
            `<div style="display:flex;align-items:center;gap:6px;margin:3px 0">
              <div style="width:12px;height:12px;border-radius:50%;background:${c}"></div>
              <span>${k}</span>
            </div>`
          ).join('')}
        </div>`;
      return div;
    };
    legend.addTo(map);
  };

  const riskCounts = mapData.reduce((acc, p) => {
    acc[p.risk_level] = (acc[p.risk_level] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Map size={26} className="text-blue-600" />
        <div>
          <h1 className="text-2xl font-bold text-slate-800">🗺️ Disease Map</h1>
          <p className="text-slate-500 text-sm">Real-time affected zones — {mapData.length} locations tracked</p>
        </div>
      </div>

      {/* Summary chips */}
      <div className="flex flex-wrap gap-2">
        {Object.entries(riskCounts).map(([risk, count]) => (
          <span key={risk} className={`px-3 py-1 rounded-full text-xs font-bold risk-${risk}`}>
            {risk}: {count} zones
          </span>
        ))}
        {mapData.length === 0 && !loading && (
          <span className="text-slate-400 text-sm">No geo-tagged reports yet. Submit reports with latitude/longitude.</span>
        )}
      </div>

      {loading ? (
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm flex items-center justify-center h-96">
          <div className="animate-spin text-4xl">🗺️</div>
        </div>
      ) : (
        <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }}
          className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
          <div id="hg-map" style={{ height: '520px', width: '100%' }} />
        </motion.div>
      )}

      {/* Data table */}
      {mapData.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                {['Location','Disease','Risk Level','Date','Coordinates'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {mapData.map((p, i) => (
                <tr key={i} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium">{p.location}</td>
                  <td className="px-4 py-3 text-slate-600">{p.disease}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-bold risk-${p.risk_level}`}>{p.risk_level}</span>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{p.date}</td>
                  <td className="px-4 py-3 text-slate-400 text-xs">{p.lat?.toFixed(4)}, {p.lng?.toFixed(4)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

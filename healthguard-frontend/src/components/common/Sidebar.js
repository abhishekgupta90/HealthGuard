import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, FileText, Droplets, Map, Bell,
  Trophy, BookOpen, Target, Gift, Star, Shield, Users
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', roles: ['ADMIN','DOCTOR','COMMUNITY_MEMBER'] },
  { to: '/report', icon: FileText, label: 'Submit Report', roles: ['COMMUNITY_MEMBER','ADMIN'] },
  { to: '/reports', icon: Shield, label: 'All Reports', roles: ['ADMIN','DOCTOR'] },
  { to: '/water-quality', icon: Droplets, label: 'Water Quality', roles: ['ADMIN','DOCTOR','COMMUNITY_MEMBER'] },
  { to: '/map', icon: Map, label: 'Disease Map', roles: ['ADMIN','DOCTOR'] },
  { to: '/alerts', icon: Bell, label: 'Alerts', roles: ['ADMIN','DOCTOR'] },
  { divider: true, label: 'REWARDS SYSTEM' },
  { to: '/game', icon: Star, label: 'My Profile', roles: ['COMMUNITY_MEMBER','ADMIN'] },
  { to: '/leaderboard', icon: Trophy, label: 'Leaderboard', roles: ['COMMUNITY_MEMBER','ADMIN','DOCTOR'] },
  { to: '/quiz', icon: BookOpen, label: 'Daily Quiz', roles: ['COMMUNITY_MEMBER','ADMIN'] },
  { to: '/missions', icon: Target, label: 'Missions', roles: ['COMMUNITY_MEMBER','ADMIN'] },
  { to: '/rewards', icon: Gift, label: 'Reward Store', roles: ['COMMUNITY_MEMBER','ADMIN'] },
];

export default function Sidebar() {
  const { user } = useAuth();

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-gradient-to-b from-slate-900 to-slate-800 text-white flex flex-col z-50 shadow-xl">
      <div className="p-5 border-b border-slate-700">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-green-500 rounded-xl flex items-center justify-center text-xl shadow-lg">
            🏥
          </div>
          <div>
            <h1 className="font-bold text-white text-base">HealthGuard</h1>
            <p className="text-slate-400 text-xs">v1.0.0</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
        {NAV_ITEMS.map((item, i) => {
          if (item.divider) return (
            <div key={i} className="px-3 pt-4 pb-1">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {item.label}
              </span>
            </div>
          );
          if (item.roles && !item.roles.includes(user?.role)) return null;
          const Icon = item.icon;
          return (
            <NavLink key={item.to} to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-slate-700'
                }`
              }
            >
              <Icon size={17} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-700">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-green-500 rounded-full flex items-center justify-center text-sm font-bold">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-white font-medium truncate">{user?.name}</p>
            <p className="text-xs text-slate-400 truncate">{user?.location || 'HealthGuard User'}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Bell, LogOut, User } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Navbar() {
  const { user, logout } = useAuth();

  const roleColor = {
    ADMIN: 'bg-purple-100 text-purple-700',
    COMMUNITY_MEMBER: 'bg-green-100 text-green-700',
    DOCTOR: 'bg-blue-100 text-blue-700',
  };

  return (
    <header className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between sticky top-0 z-40 shadow-sm">
      <div className="flex items-center gap-3">
        <span className="text-2xl">🏥</span>
        <div>
          <span className="font-bold text-blue-700 text-lg">HealthGuard</span>
          <span className="text-slate-400 text-xs block -mt-1">Protecting Communities, One Report at a Time</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          className="relative p-2 rounded-full hover:bg-slate-100"
        >
          <Bell size={20} className="text-slate-600" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
        </motion.button>

        <div className="flex items-center gap-2 bg-slate-50 rounded-full px-3 py-1.5 border border-slate-200">
          <div className="w-7 h-7 bg-gradient-to-br from-blue-500 to-green-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-medium text-slate-800 leading-none">{user?.name}</p>
            <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${roleColor[user?.role]}`}>
              {user?.role?.replace('_', ' ')}
            </span>
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={logout}
          className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-red-500 transition-colors"
        >
          <LogOut size={16} />
          <span className="hidden sm:inline">Logout</span>
        </motion.button>
      </div>
    </header>
  );
}

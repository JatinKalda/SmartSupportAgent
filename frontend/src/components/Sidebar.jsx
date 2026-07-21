import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  PlusCircle, 
  Ticket, 
  BarChart3, 
  Settings, 
  LogOut,
  Sparkles,
  ShieldAlert,
  Users
} from 'lucide-react';
import { clearAuth, getUser, isAdmin } from '../services/auth';
import toast from 'react-hot-toast';

export default function Sidebar() {
  const navigate = useNavigate();
  const user = getUser() || { firstName: 'Agent', lastName: 'Operator', email: 'agent@smartsupport.ai' };

  const handleLogout = () => {
    clearAuth();
    toast.success('Logged out successfully.');
    navigate('/login');
  };

  const navItems = [
    { to: '/dashboard', label: 'Command Center', icon: LayoutDashboard },
    { to: '/create-ticket', label: 'Draft Ticket', icon: PlusCircle },
    { to: '/tickets', label: 'System Ledger', icon: Ticket },
  ];

  if (isAdmin()) {
    navItems.push({ to: '/analytics', label: 'AI Analytics', icon: BarChart3 });
    navItems.push({ to: '/users', label: 'User Accounts', icon: Users });
  }

  navItems.push({ to: '/settings', label: 'Config Parameters', icon: Settings });

  return (
    <aside className="w-72 bg-slate-950/60 border-r border-slate-900 flex flex-col h-screen sticky top-0 backdrop-blur-xl">
      {/* Title */}
      <div className="p-6 border-b border-slate-900/60 flex items-center gap-3">
        <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-primary-400 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/10 shrink-0">
          <Sparkles className="w-5 h-5 text-slate-950 stroke-[2.5]" />
        </div>
        <div>
          <h2 className="text-lg font-black text-slate-100 tracking-tight leading-none">
            Smart<span className="gold-text-glow font-black">Support</span>
          </h2>
          <span className="text-[9px] font-extrabold uppercase tracking-widest text-primary-400/80 mt-1 block">AI Operator Node</span>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => 
                `flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold tracking-wide transition-all duration-300 group ${
                  isActive 
                    ? 'text-slate-950 bg-gradient-to-r from-primary-500 to-primary-400 shadow-lg shadow-primary-500/10' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40 border border-transparent hover:border-slate-800/40'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={`w-4.5 h-4.5 shrink-0 transition-transform duration-300 group-hover:scale-105 ${
                    isActive ? 'text-slate-950 stroke-[2.5]' : 'text-slate-400 group-hover:text-primary-400'
                  }`} />
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* User profile info & logout */}
      <div className="p-4 border-t border-slate-900/60 bg-slate-950/40 space-y-4">
        <div className="flex items-center gap-3 px-2 py-1">
          <div className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-primary-400 font-extrabold shadow-sm shrink-0">
            {user.firstName[0]}{user.lastName[0]}
          </div>
          <div className="min-w-0">
            <h4 className="text-xs font-bold text-slate-200 truncate">{user.firstName} {user.lastName}</h4>
            <p className="text-[10px] text-slate-500 truncate font-semibold">{user.email}</p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold uppercase tracking-wider text-rose-400 hover:text-rose-300 hover:bg-rose-500/5 border border-transparent hover:border-rose-500/10 transition-all duration-300"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Disconnect Session</span>
        </button>
      </div>
    </aside>
  );
}
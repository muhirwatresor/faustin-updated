import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/app/dashboard', label: 'Dashboard', desc: 'Overview & analytics', roles: ['admin', 'user'] },
  { to: '/app/cases', label: 'Cases', desc: 'Case management', roles: ['admin', 'user'] },
  { to: '/app/hearings', label: 'Hearings', desc: 'Court sessions', roles: ['admin', 'user'] },
  { to: '/app/courts', label: 'Courts', desc: 'Court registry', roles: ['admin', 'user'] },
  { to: '/app/news', label: 'News', desc: 'News management', roles: ['admin'] },
  { to: '/app/users', label: 'Users', desc: 'User management', roles: ['admin'] },
  { to: '/app/documents', label: 'Documents', desc: 'Document vault', roles: ['admin', 'user'] },
  { to: '/app/settings', label: 'Settings', desc: 'Configuration', roles: ['admin'] },
];

const navLabels = {
  Dashboard: 'DB',
  Cases: 'CA',
  Hearings: 'HR',
  Courts: 'CR',
  News: 'NW',
  Users: 'US',
  Documents: 'DC',
  Settings: 'ST',
};

const Sidebar = ({ collapsed, setCollapsed }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <>
      {!collapsed && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 lg:hidden" onClick={() => setCollapsed(true)} />
      )}
      <aside className={`${collapsed ? '-translate-x-full lg:translate-x-0 lg:w-[72px]' : 'translate-x-0 w-64'} fixed lg:sticky top-0 left-0 z-40 lg:z-auto h-screen sidebar-transition bg-black text-white flex flex-col shadow-2xl shadow-black/20`}>
        {/* Header */}
        <div className="relative overflow-hidden flex-shrink-0 bg-black">
          <div className="relative p-4 lg:p-5 flex items-center gap-3">
            <button onClick={() => setCollapsed(!collapsed)} className="hidden lg:flex items-center justify-center w-8 h-8 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-all flex-shrink-0">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={collapsed ? "M13 5l7 7-7 7M5 5l7 7-7 7" : "M11 19l-7-7 7-7m8 14l-7-7 7-7"} />
              </svg>
            </button>
            <div className={`flex items-center gap-3 min-w-0 ${collapsed ? 'lg:hidden' : ''}`}>
              <div className="w-9 h-9 lg:w-10 lg:h-10 rounded-xl bg-orange-600 flex items-center justify-center text-lg flex-shrink-0 shadow-inner shadow-white/5">
                ⚖️
              </div>
              <div className="min-w-0">
                <h2 className="font-bold text-sm leading-tight truncate text-white">Faustin Legal</h2>
                <p className="text-[10px] text-white/50 truncate">Nsanzimana Faustin</p>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-3 lg:py-4 overflow-y-auto scrollbar-thin space-y-0.5">
          {navItems.filter(item => item.roles.includes(user?.role)).map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setCollapsed(true)}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 mx-2 lg:mx-3 px-3 lg:px-4 py-2.5 lg:py-3 rounded-xl text-sm transition-all duration-200 ${
                  isActive
                    ? 'bg-blue-600/20 text-blue-400 shadow-sm shadow-blue-600/5 border-l-[3px] border-blue-400 rounded-l-none'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200 border-l-[3px] border-transparent'
                }`
              }
            >
              <span className="text-xs font-bold uppercase w-7 h-7 flex items-center justify-center rounded-lg bg-slate-800 flex-shrink-0">
                {navLabels[item.label]}
              </span>
              <div className={`min-w-0 flex-1 ${collapsed ? 'lg:hidden' : ''}`}>
                <p className="font-medium truncate">{item.label}</p>
                <p className="text-[10px] text-slate-500 truncate leading-none mt-0.5">{item.desc}</p>
              </div>
              {collapsed && (
                <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-slate-800 text-white text-xs font-medium rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50 pointer-events-none border border-slate-700/50">
                  {item.label}
                </div>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Bottom */}
        <div className="border-t border-slate-800/60 p-3 lg:p-4 flex-shrink-0">
          <div className={`flex items-center gap-3 px-3 lg:px-4 py-2 ${collapsed ? 'lg:justify-center lg:px-0' : ''}`}>
            <div className="w-8 h-8 rounded-full bg-orange-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 shadow-sm">
              {user?.full_name?.charAt(0)?.toUpperCase() || user?.username?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className={`min-w-0 ${collapsed ? 'lg:hidden' : ''}`}>
              <p className="text-xs font-medium text-slate-300 truncate">{user?.full_name || user?.username}</p>
              <p className="text-[10px] text-slate-500 truncate capitalize">{user?.role || 'user'}</p>
            </div>
          </div>
          <button onClick={() => navigate('/')} className="flex items-center gap-3 w-full px-3 lg:px-4 py-2.5 rounded-xl text-xs text-slate-500 hover:text-slate-300 hover:bg-slate-800/60 transition-all group mt-1">
            <span className={collapsed ? 'lg:hidden' : ''}>&larr; Back to Home</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;

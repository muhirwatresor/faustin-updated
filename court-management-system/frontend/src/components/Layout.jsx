import { useState } from 'react';
import { Outlet, useNavigate, Link } from 'react-router-dom';
import Sidebar from './Sidebar';
import NotificationDropdown from './NotificationDropdown';
import NewsBar from './NewsBar';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const Layout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuth();
  const { dark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-900">
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-sm shadow-[0_1px_3px_rgba(0,0,0,0.06)] border-b border-slate-200 dark:border-slate-700 px-4 lg:px-6 py-3 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="lg:hidden px-3 py-1.5 bg-black text-white text-xs font-medium rounded-lg hover:bg-slate-800 transition-colors"
            >
              Menu
            </button>
            <h1 className="text-sm lg:text-base font-semibold text-slate-800 dark:text-slate-100 truncate">
              Welcome, {user?.full_name || user?.username}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={toggleTheme} className="px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors">
              {dark ? 'Light' : 'Dark'}
            </button>
            <NotificationDropdown />
            <Link to="/app/profile" className="px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors">
              Profile
            </Link>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 dark:bg-slate-700 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300">
              <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
              {user?.role === 'admin' ? 'Admin' : 'User'}
            </span>
            <button onClick={handleLogout} className="px-3 py-1.5 text-xs font-medium rounded-lg bg-orange-100 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 hover:bg-orange-200 dark:hover:bg-orange-900/40 transition-all">
              Logout
            </button>
          </div>
        </header>

        <NewsBar />

        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          <Outlet />
        </main>

        <footer className="bg-black/90 dark:bg-black border-t border-slate-800 px-6 py-5 text-center">
          <div className="flex flex-wrap items-center justify-center gap-4 mb-3">
            <a href="https://linkedin.com/in/faustin-nsanzimana" target="_blank" rel="noreferrer" className="text-orange-400 hover:text-orange-300 text-xs font-medium transition-colors">LinkedIn</a>
            <a href="https://twitter.com/faustin_nsanzimana" target="_blank" rel="noreferrer" className="text-blue-400 hover:text-blue-300 text-xs font-medium transition-colors">Twitter</a>
            <a href="https://github.com/faustin-nsanzimana" target="_blank" rel="noreferrer" className="text-slate-400 hover:text-white text-xs font-medium transition-colors">GitHub</a>
            <a href="https://facebook.com/faustin.nsanzimana" target="_blank" rel="noreferrer" className="text-blue-400 hover:text-blue-300 text-xs font-medium transition-colors">Facebook</a>
            <a href="https://instagram.com/faustin_nsanzimana" target="_blank" rel="noreferrer" className="text-orange-400 hover:text-orange-300 text-xs font-medium transition-colors">Instagram</a>
            <a href="https://wa.me/250788341274" target="_blank" rel="noreferrer" className="text-blue-400 hover:text-blue-300 text-xs font-medium transition-colors">WhatsApp</a>
            <a href="https://youtube.com/@faustin-nsanzimana" target="_blank" rel="noreferrer" className="text-orange-400 hover:text-orange-300 text-xs font-medium transition-colors">YouTube</a>
          </div>
          <p className="text-xs text-slate-500">
            Faustin Legal &copy; {new Date().getFullYear()} &mdash; Nsanzimana Faustin &mdash; Private Lawyer
          </p>
        </footer>
      </div>
    </div>
  );
};

export default Layout;

import { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function Settings() {
  const { dark, toggleTheme } = useTheme();
  const [tab, setTab] = useState('general');
  const [site, setSite] = useState({ site_name: '', site_email: '', site_phone: '' });
  const [notifications, setNotifications] = useState([]);
  const [replyText, setReplyText] = useState({});
  const [saving, setSaving] = useState(false);
  const [bgUrl, setBgUrl] = useState('');
  const [heroImageUrl, setHeroImageUrl] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('landingBgImage');
    if (saved) setBgUrl(saved);
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('heroImage');
    if (saved) setHeroImageUrl(saved);
  }, []);

  useEffect(() => {
    api.get('/settings').then(res => setSite(res.data)).catch(() => {});
    api.get('/notifications').then(res => setNotifications(res.data)).catch(() => {});
  }, []);

  const handleSiteUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try { await api.put('/settings', site); toast.success('Settings saved'); }
    catch (err) { toast.error('Save failed'); }
    finally { setSaving(false); }
  };

  const handleReply = async (id) => {
    if (!replyText[id]?.trim()) return toast.error('Please enter a reply');
    try {
      await api.put(`/notifications/${id}/reply`, { admin_reply: replyText[id] });
      toast.success('Reply sent');
      setReplyText({ ...replyText, [id]: '' });
      const res = await api.get('/notifications');
      setNotifications(res.data);
    } catch (err) { toast.error('Reply failed'); }
  };

  const markAllRead = async () => {
    try { await api.put('/notifications/read-all'); setNotifications(prev => prev.map(n => ({ ...n, is_read: 1 }))); toast.success('All marked as read'); }
    catch (err) { toast.error('Failed'); }
  };

  const saveBgImage = () => {
    localStorage.setItem('landingBgImage', bgUrl);
    toast.success('Landing page background updated');
  };

  const removeBgImage = () => {
    localStorage.removeItem('landingBgImage');
    setBgUrl('');
    toast.success('Landing page background removed');
  };

  const saveHeroImage = () => {
    localStorage.setItem('heroImage', heroImageUrl);
    toast.success('Hero image updated');
  };

  const removeHeroImage = () => {
    localStorage.removeItem('heroImage');
    setHeroImageUrl('');
    toast.success('Hero image removed');
  };

  const tabs = [
    { id: 'general', label: 'General' },
    { id: 'background', label: 'Background' },
    { id: 'notifications', label: 'Messages' },
    { id: 'appearance', label: 'Appearance' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="page-title dark:text-white">Settings</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Manage system configuration</p>
      </div>

      <div className="flex gap-1 bg-white dark:bg-slate-800 rounded-xl p-1.5 border border-slate-200 dark:border-slate-700 shadow-sm">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
              tab === t.id ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
            }`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'general' && (
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 lg:p-8">
          <h3 className="font-semibold text-lg text-slate-900 dark:text-white mb-6">Site Configuration</h3>
          <form onSubmit={handleSiteUpdate} className="space-y-4 max-w-lg">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Site Name</label>
              <input type="text" value={site.site_name} onChange={(e) => setSite({ ...site, site_name: e.target.value })}
                className="input-field dark:bg-slate-700 dark:border-slate-600 dark:text-white" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Site Email</label>
              <input type="email" value={site.site_email} onChange={(e) => setSite({ ...site, site_email: e.target.value })}
                className="input-field dark:bg-slate-700 dark:border-slate-600 dark:text-white" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Site Phone</label>
              <input type="text" value={site.site_phone} onChange={(e) => setSite({ ...site, site_phone: e.target.value })}
                className="input-field dark:bg-slate-700 dark:border-slate-600 dark:text-white" />
            </div>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </form>
        </div>
      )}

      {tab === 'background' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 lg:p-8">
            <h3 className="font-semibold text-lg text-slate-900 dark:text-white mb-2">Landing Page Background</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Set a custom background image for the landing page body by entering its URL or address.</p>
            <div className="space-y-4 max-w-lg">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Background Image URL</label>
                <input type="text" value={bgUrl} onChange={(e) => setBgUrl(e.target.value)}
                  placeholder="https://example.com/background.jpg"
                  className="input-field dark:bg-slate-700 dark:border-slate-600 dark:text-white" />
              </div>
              {bgUrl && (
                <div className="rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700">
                  <img src={bgUrl} alt="Preview" className="w-full h-40 object-cover" onError={(e) => { e.target.style.display = 'none'; }} />
                </div>
              )}
              <div className="flex gap-3">
                <button onClick={saveBgImage} className="btn-primary">
                  Apply Background
                </button>
                <button onClick={removeBgImage} className="btn-orange">
                  Remove Background
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 lg:p-8">
            <h3 className="font-semibold text-lg text-slate-900 dark:text-white mb-2">Hero Card Image</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Set an image for the hero card on the landing page (replaces the default text card).</p>
            <div className="space-y-4 max-w-lg">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Image URL / Address</label>
                <input type="text" value={heroImageUrl} onChange={(e) => setHeroImageUrl(e.target.value)}
                  placeholder="https://example.com/hero-image.jpg"
                  className="input-field dark:bg-slate-700 dark:border-slate-600 dark:text-white" />
              </div>
              {heroImageUrl && (
                <div className="rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700">
                  <img src={heroImageUrl} alt="Preview" className="w-full h-40 object-cover" onError={(e) => { e.target.style.display = 'none'; }} />
                </div>
              )}
              <div className="flex gap-3">
                <button onClick={saveHeroImage} className="btn-primary">
                  Apply Image
                </button>
                <button onClick={removeHeroImage} className="btn-orange">
                  Remove Image
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'notifications' && (
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 lg:p-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-lg text-slate-900 dark:text-white">Contact Messages</h3>
            <button onClick={markAllRead} className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-medium">
              Mark all read
            </button>
          </div>
          {notifications.length === 0 ? (
            <div className="text-center py-10 text-slate-400">
              <p className="text-sm">No messages from users yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {notifications.map(n => (
                <div key={n.id} className={`p-4 rounded-xl border ${
                  n.is_read ? 'border-slate-200 dark:border-slate-700' : 'border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-900/10'
                }`}>
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">{n.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{n.email} &middot; {new Date(n.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                    {!n.is_read && <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-[10px] font-medium">New</span>}
                  </div>
                  {n.subject && <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Subject: {n.subject}</p>}
                  <p className="text-sm text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-700/50 p-3 rounded-lg">{n.message}</p>
                  {n.admin_reply && (
                    <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                      <p className="text-xs font-medium text-blue-700 dark:text-blue-400 mb-1">Your Reply</p>
                      <p className="text-sm text-blue-600 dark:text-blue-300">{n.admin_reply}</p>
                    </div>
                  )}
                  {!n.admin_reply && (
                    <div className="mt-3 flex gap-2">
                      <input type="text" value={replyText[n.id] || ''} onChange={(e) => setReplyText({ ...replyText, [n.id]: e.target.value })}
                        placeholder="Write a reply..." className="input-field dark:bg-slate-700 dark:border-slate-600 dark:text-white text-sm flex-1" />
                      <button onClick={() => handleReply(n.id)} className="btn-primary px-4 py-2 text-sm">
                        Send
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'appearance' && (
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 lg:p-8">
          <h3 className="font-semibold text-lg text-slate-900 dark:text-white mb-6">Appearance</h3>
          <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl max-w-md">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-white">Dark Mode</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{dark ? 'Dark theme active' : 'Light theme active'}</p>
            </div>
            <button
              onClick={toggleTheme}
              className={`relative w-12 h-6 rounded-full transition-colors ${dark ? 'bg-blue-600' : 'bg-slate-300'}`}
            >
              <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${dark ? 'translate-x-6' : ''}`} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

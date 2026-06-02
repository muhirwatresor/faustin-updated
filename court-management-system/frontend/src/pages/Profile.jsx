import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';

const tabs = [
  { id: 'personal', label: 'Personal Info' },
  { id: 'cases', label: 'My Cases' },
  { id: 'hearings', label: 'My Hearings' },
  { id: 'security', label: 'Security' },
];

const statusClass = (s) => {
  if (s === 'active') return 'status-badge-active';
  if (s === 'pending') return 'status-badge-pending';
  if (s === 'resolved' || s === 'completed') return 'status-badge-resolved';
  return 'status-badge-closed';
};

export default function Profile() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [tab, setTab] = useState('personal');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [myCases, setMyCases] = useState([]);
  const [myHearings, setMyHearings] = useState([]);
  const [loadingData, setLoadingData] = useState(false);

  const [profile, setProfile] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    bio: user?.bio || '',
    address: user?.address || '',
  });
  const [passwords, setPasswords] = useState({ current_password: '', new_password: '', confirm_password: '' });
  const [avatar, setAvatar] = useState(user?.avatar || null);

  useEffect(() => {
    if (tab === 'cases') {
      setLoadingData(true);
      api.get('/users/dashboard').then(res => {
        setMyCases(res.data.recentCases || []);
        setLoadingData(false);
      }).catch(() => setLoadingData(false));
    }
    if (tab === 'hearings') {
      setLoadingData(true);
      api.get('/users/dashboard').then(res => {
        setMyHearings(res.data.upcomingHearings || []);
        setLoadingData(false);
      }).catch(() => setLoadingData(false));
    }
  }, [tab]);

  const avatarUrl = avatar ? `http://localhost:5000${avatar}` : null;

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return toast.error('Image must be under 5MB');
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('avatar', file);
      const res = await api.post('/auth/avatar', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      setAvatar(res.data.avatar);
      updateUser({ ...user, avatar: res.data.avatar });
      toast.success('Avatar updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally { setUploading(false); }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.put('/auth/profile', profile);
      localStorage.setItem('token', res.data.token);
      updateUser(res.data.user);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setSaving(false); }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwords.new_password !== passwords.confirm_password) return toast.error('Passwords do not match');
    if (passwords.new_password.length < 6) return toast.error('Password must be at least 6 characters');
    setSaving(true);
    try {
      await api.put('/auth/password', { current_password: passwords.current_password, new_password: passwords.new_password });
      toast.success('Password changed successfully');
      setPasswords({ current_password: '', new_password: '', confirm_password: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password change failed');
    } finally { setSaving(false); }
  };

  const initials = user?.full_name?.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'U';

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <button onClick={() => navigate(-1)} className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors mb-2 group">
            &larr; Back
          </button>
          <h1 className="page-title dark:text-white">My Profile</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Manage your account and view your information</p>
        </div>
      </div>

      {/* Avatar Card */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 lg:p-8 mb-6">
        <div className="relative flex flex-col sm:flex-row items-center gap-6">
          <div className="relative group">
            <div className="w-24 h-24 rounded-full bg-orange-600 flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-orange-500/20 overflow-hidden">
              {avatarUrl ? (
                <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                initials
              )}
            </div>
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="absolute -bottom-1 -right-1 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center shadow-md hover:bg-blue-700 transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
            >
              {uploading ? <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : '📷'}
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
          </div>
          <div className="text-center sm:text-left">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">{user?.full_name}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 capitalize">{user?.role} &middot; {user?.username}</p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 bg-white dark:bg-slate-800 rounded-xl p-1.5 border border-slate-200 dark:border-slate-700 shadow-sm mb-6">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
              tab === t.id ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
            }`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Personal Info Tab */}
      {tab === 'personal' && (
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 lg:p-8">
          <h3 className="font-semibold text-lg text-slate-900 dark:text-white mb-6">Personal Information</h3>
          <form onSubmit={handleProfileSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Full Name</label>
                <input type="text" value={profile.full_name} onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                  className="input-field dark:bg-slate-700 dark:border-slate-600 dark:text-white" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Email</label>
                <input type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  className="input-field dark:bg-slate-700 dark:border-slate-600 dark:text-white" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Phone</label>
                <input type="text" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  className="input-field dark:bg-slate-700 dark:border-slate-600 dark:text-white" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Address</label>
                <input type="text" value={profile.address} onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                  className="input-field dark:bg-slate-700 dark:border-slate-600 dark:text-white" placeholder="Kigali, Rwanda" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Bio / About</label>
              <textarea value={profile.bio} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} rows={4}
                className="input-field dark:bg-slate-700 dark:border-slate-600 dark:text-white resize-none" />
            </div>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      )}

      {/* My Cases Tab */}
      {tab === 'cases' && (
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 lg:p-8">
          <h3 className="font-semibold text-lg text-slate-900 dark:text-white mb-6">My Cases</h3>
          {loadingData ? (
            <div className="loading-spinner" />
          ) : myCases.length === 0 ? (
            <div className="text-center py-10 text-slate-400">
              <p className="text-sm">You have no cases yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {myCases.map(c => (
                <div key={c.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                  <div>
                    <p className="font-medium text-sm text-slate-800 dark:text-slate-200">{c.case_number}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{c.title}</p>
                  </div>
                  <div className="text-right">
                    <span className={statusClass(c.status)}>{c.status}</span>
                    <p className="text-xs text-slate-400 mt-1">{new Date(c.filed_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* My Hearings Tab */}
      {tab === 'hearings' && (
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 lg:p-8">
          <h3 className="font-semibold text-lg text-slate-900 dark:text-white mb-6">My Hearings</h3>
          {loadingData ? (
            <div className="loading-spinner" />
          ) : myHearings.length === 0 ? (
            <div className="text-center py-10 text-slate-400">
              <p className="text-sm">You have no upcoming hearings</p>
            </div>
          ) : (
            <div className="space-y-4">
              {myHearings.map(h => (
                <div key={h.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                  <div>
                    <p className="font-medium text-sm text-slate-800 dark:text-slate-200">{h.case_number}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{h.case_title}</p>
                  </div>
                  <div className="text-right text-sm">
                    <p className="font-medium text-blue-700 dark:text-blue-400">{new Date(h.hearing_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                    <p className="text-xs text-slate-400">{h.hearing_time?.substring(0, 5)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Security Tab */}
      {tab === 'security' && (
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 lg:p-8">
          <h3 className="font-semibold text-lg text-slate-900 dark:text-white mb-6">Change Password</h3>
          <form onSubmit={handlePasswordSubmit} className="space-y-5 max-w-lg">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Current Password</label>
              <input type="password" value={passwords.current_password} onChange={(e) => setPasswords({ ...passwords, current_password: e.target.value })}
                className="input-field dark:bg-slate-700 dark:border-slate-600 dark:text-white" required />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">New Password</label>
                <input type="password" value={passwords.new_password} onChange={(e) => setPasswords({ ...passwords, new_password: e.target.value })}
                  className="input-field dark:bg-slate-700 dark:border-slate-600 dark:text-white" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Confirm Password</label>
                <input type="password" value={passwords.confirm_password} onChange={(e) => setPasswords({ ...passwords, confirm_password: e.target.value })}
                  className="input-field dark:bg-slate-700 dark:border-slate-600 dark:text-white" required />
              </div>
            </div>
            <button type="submit" disabled={saving} className="btn-orange">
              {saving ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

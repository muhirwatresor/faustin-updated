import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const PIE_COLORS = ['#f97316', '#3b82f6', '#1e3a8a'];

const statusClass = (s) => {
  if (s === 'active') return 'status-badge-active';
  if (s === 'pending') return 'status-badge-pending';
  if (s === 'resolved' || s === 'completed') return 'status-badge-resolved';
  return 'status-badge-closed';
};

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState({ stats: {}, upcomingHearings: [], recentCases: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/users/dashboard').then(res => { setData(res.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-spinner" />;

  const { stats, upcomingHearings, recentCases } = data;

  const pieData = [
    { name: 'Pending', value: stats.pendingCases || 0 },
    { name: 'Active', value: stats.activeCases || 0 },
    { name: 'Resolved', value: stats.resolvedCases || 0 },
  ];

  const statCards = [
    { label: 'Total Cases', value: stats.totalCases, color: 'from-blue-600 to-blue-800' },
    { label: 'Active', value: stats.activeCases, color: 'from-orange-500 to-orange-700' },
    { label: 'Pending', value: stats.pendingCases, color: 'from-orange-400 to-orange-600' },
    { label: 'Resolved', value: stats.resolvedCases, color: 'from-blue-500 to-blue-700' },
    { label: 'Users', value: stats.totalUsers, color: 'from-black to-slate-800' },
    { label: 'Hearings', value: stats.totalHearings, color: 'from-blue-600 to-blue-800' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="text-slate-500 text-sm mt-1">Welcome back, <span className="font-medium text-slate-700">{user?.full_name}</span></p>
        </div>
        <Link to="/app/cases/create" className="btn-primary inline-flex items-center gap-2">
          + New Case
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {statCards.map((card, i) => (
          <div key={i} className="bg-white rounded-xl p-4 border border-slate-200/60 card-hover">
            <p className="text-2xl lg:text-3xl font-bold text-slate-900">{card.value}</p>
            <p className="text-xs text-slate-500 mt-1 font-medium">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Charts & Upcoming */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-900">Case Distribution</h3>
            <span className="text-xs text-slate-400">By status</span>
          </div>
          {stats.totalCases === 0 ? (
            <div className="flex items-center justify-center h-[300px] text-slate-400 text-sm">No data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                </Pie>
                <Legend verticalAlign="bottom" />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-900">Upcoming Hearings</h3>
            <Link to="/app/hearings" className="text-xs text-blue-600 font-medium hover:text-blue-700">View all</Link>
          </div>
          {upcomingHearings.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-[300px] text-slate-400">
              <p className="text-sm">No upcoming hearings</p>
              <Link to="/app/hearings/schedule" className="text-blue-600 text-xs font-medium mt-2 hover:underline">Schedule one</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingHearings.map(h => (
                <Link key={h.id} to={`/app/cases/${h.case_id}`} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors group">
                  <div className="min-w-0">
                    <p className="font-medium text-sm text-slate-800">{h.case_number}</p>
                    <p className="text-xs text-slate-500 truncate">{h.case_title}</p>
                  </div>
                  <div className="text-right text-sm flex-shrink-0 ml-4">
                    <p className="font-medium text-blue-700">{new Date(h.hearing_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                    <p className="text-xs text-slate-400">{h.hearing_time?.substring(0, 5)}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Cases */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-slate-900">Recent Cases</h3>
          <Link to="/app/cases" className="text-xs text-blue-600 font-medium hover:text-blue-700">View all</Link>
        </div>
        <div className="table-wrapper">
          <table className="w-full text-sm table-row-hover">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                <th className="pb-3 pr-4">No.</th>
                <th className="pb-3 pr-4">Title</th>
                <th className="pb-3 pr-4 hidden sm:table-cell">Type</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3">Filed</th>
              </tr>
            </thead>
            <tbody>
              {recentCases.map(c => (
                <tr key={c.id} className="border-b border-slate-100 last:border-0">
                  <td className="py-3 pr-4 font-medium text-blue-700">{c.case_number}</td>
                  <td className="py-3 pr-4 max-w-[200px] truncate text-slate-700">{c.title}</td>
                  <td className="py-3 pr-4 hidden sm:table-cell text-slate-500">{c.type}</td>
                  <td className="py-3 pr-4"><span className={statusClass(c.status)}>{c.status}</span></td>
                  <td className="py-3 text-slate-500 text-xs">{new Date(c.filed_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                </tr>
              ))}
              {recentCases.length === 0 && (
                <tr><td colSpan="5" className="py-8 text-center text-slate-400 text-sm">No cases filed yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

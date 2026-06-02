import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

const statusClass = (s) => {
  if (s === 'active') return 'status-badge-active';
  if (s === 'pending') return 'status-badge-pending';
  if (s === 'resolved') return 'status-badge-resolved';
  return 'status-badge-closed';
};

export default function Cases() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => { fetchCases(); }, []);

  const fetchCases = async () => {
    try { const res = await api.get('/cases'); setCases(res.data); }
    catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this case? This action cannot be undone.')) return;
    try { await api.delete(`/cases/${id}`); fetchCases(); }
    catch (err) { alert(err.response?.data?.message || 'Delete failed'); }
  };

  const filtered = cases.filter(c => {
    if (filter !== 'all' && c.status !== filter) return false;
    if (search && !c.title?.toLowerCase().includes(search.toLowerCase()) && !c.case_number?.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  if (loading) return <div className="loading-spinner" />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="page-title">Cases</h1>
          <p className="text-slate-500 text-sm mt-1">{cases.length} total case{cases.length !== 1 ? 's' : ''}</p>
        </div>
        <Link to="/app/cases/create" className="btn-primary">
          + New Case
        </Link>
      </div>

      <div className="flex flex-wrap gap-3 items-center">
        <div className="flex flex-wrap gap-1.5">
          {['all', 'pending', 'active', 'resolved', 'closed'].map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                filter === s ? 'bg-blue-700 text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
        <div className="relative ml-auto w-full sm:w-auto">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input type="text" placeholder="Search cases..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none w-full sm:w-64 transition-all" />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="table-wrapper">
          <table className="w-full text-sm table-row-hover">
            <thead className="bg-slate-50">
              <tr className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                <th className="p-4">Case No.</th>
                <th className="p-4">Title</th>
                <th className="p-4 hidden md:table-cell">Type</th>
                <th className="p-4 hidden lg:table-cell">Plaintiff</th>
                <th className="p-4 hidden lg:table-cell">Defendant</th>
                <th className="p-4">Status</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(c => (
                <tr key={c.id} className="border-t border-slate-100">
                  <td className="p-4 font-medium text-blue-700 whitespace-nowrap">{c.case_number}</td>
                  <td className="p-4 max-w-[200px] truncate text-slate-700">{c.title}</td>
                  <td className="p-4 text-slate-500 hidden md:table-cell"><span className="px-2 py-0.5 bg-slate-100 rounded text-xs">{c.type}</span></td>
                  <td className="p-4 text-slate-600 hidden lg:table-cell">{c.plaintiff}</td>
                  <td className="p-4 text-slate-600 hidden lg:table-cell">{c.defendant}</td>
                  <td className="p-4"><span className={statusClass(c.status)}>{c.status}</span></td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      <Link to={`/app/cases/${c.id}`} className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 text-xs font-medium transition-colors">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                        View
                      </Link>
                      <button onClick={() => handleDelete(c.id)} className="inline-flex items-center gap-1 text-red-500 hover:text-red-700 text-xs font-medium transition-colors">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan="7" className="p-12 text-center text-slate-400 text-sm">No cases found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

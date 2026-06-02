import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';

const statusClass = (s) => {
  if (s === 'completed') return 'status-badge-completed';
  if (s === 'scheduled') return 'status-badge-scheduled';
  if (s === 'cancelled') return 'status-badge-cancelled';
  return 'status-badge-adjourned';
};

export default function Hearings() {
  const [hearings, setHearings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchHearings(); }, []);

  const fetchHearings = async () => {
    try { const res = await api.get('/hearings'); setHearings(res.data); }
    catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleStatusUpdate = async (id, status) => {
    try { await api.put(`/hearings/${id}`, { status }); toast.success(`Hearing marked as ${status}`); fetchHearings(); }
    catch (err) { toast.error('Update failed'); }
  };

  if (loading) return <div className="loading-spinner" />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="page-title">Hearings</h1>
          <p className="text-slate-500 text-sm mt-1">{hearings.length} total hearing{hearings.length !== 1 ? 's' : ''}</p>
        </div>
        <Link to="/app/hearings/schedule" className="btn-primary inline-flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Schedule Hearing
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="table-wrapper">
          <table className="w-full text-sm table-row-hover">
            <thead className="bg-slate-50">
              <tr className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                <th className="p-4">Case</th>
                <th className="p-4">Date</th>
                <th className="p-4 hidden sm:table-cell">Time</th>
                <th className="p-4 hidden md:table-cell">Venue</th>
                <th className="p-4">Status</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {hearings.map(h => (
                <tr key={h.id} className="border-t border-slate-100">
                  <td className="p-4">
                    <Link to={`/app/cases/${h.case_id}`} className="text-blue-700 font-medium hover:underline">{h.case_number}</Link>
                    <p className="text-xs text-slate-400 truncate max-w-[180px]">{h.case_title}</p>
                  </td>
                  <td className="p-4 text-slate-700 whitespace-nowrap">
                    {new Date(h.hearing_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                  <td className="p-4 text-slate-500 hidden sm:table-cell">{h.hearing_time?.substring(0, 5)}</td>
                  <td className="p-4 text-slate-500 hidden md:table-cell">{h.venue || <span className="text-slate-300">—</span>}</td>
                  <td className="p-4"><span className={statusClass(h.status)}>{h.status}</span></td>
                  <td className="p-4">
                    {h.status === 'scheduled' ? (
                      <div className="flex gap-1.5">
                        <button onClick={() => handleStatusUpdate(h.id, 'completed')} className="px-2 py-1 text-xs font-medium bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors">Complete</button>
                        <button onClick={() => handleStatusUpdate(h.id, 'adjourned')} className="px-2 py-1 text-xs font-medium bg-orange-50 text-orange-700 rounded-lg hover:bg-orange-100 transition-colors">Adjourn</button>
                        <button onClick={() => handleStatusUpdate(h.id, 'cancelled')} className="px-2 py-1 text-xs font-medium bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors">Cancel</button>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
              {hearings.length === 0 && (
                <tr><td colSpan="6" className="p-12 text-center text-slate-400 text-sm">No hearings scheduled</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

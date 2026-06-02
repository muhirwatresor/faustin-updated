import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function Courts() {
  const { user } = useAuth();
  const [courts, setCourts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { api.get('/courts').then(res => setCourts(res.data)).catch(() => {}).finally(() => setLoading(false)); }, []);

  if (loading) return <div className="loading-spinner" />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="page-title">Courts</h1>
          <p className="text-slate-500 text-sm mt-1">{courts.length} court{courts.length !== 1 ? 's' : ''} registered</p>
        </div>
        {user?.role === 'admin' && (
          <Link to="/app/courts/create" className="btn-primary inline-flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            New Court
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {courts.map(ct => (
          <div key={ct.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 card-hover">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <span className="text-3xl">🏛️</span>
                <div>
                  <h3 className="font-semibold text-slate-900">{ct.name}</h3>
                  <p className="text-sm text-slate-500">{ct.location}</p>
                </div>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                ct.status === 'active' ? 'bg-blue-50 text-blue-700 border border-blue-200' : 'bg-slate-50 text-slate-600 border border-slate-200'
              }`}>{ct.status}</span>
            </div>
            <div className="space-y-2 text-xs text-slate-500 border-t border-slate-100 pt-3">
              {ct.jurisdiction && (
                <div className="flex justify-between">
                  <span>Jurisdiction</span>
                  <span className="font-medium text-slate-700">{ct.jurisdiction}</span>
                </div>
              )}
              {ct.judge_name && (
                <div className="flex justify-between">
                  <span>Presiding Judge</span>
                  <span className="font-medium text-slate-700">{ct.judge_name}</span>
                </div>
              )}
            </div>
          </div>
        ))}
        {courts.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center py-16 text-slate-400">
            <span className="text-5xl mb-4">🏛️</span>
            <p className="text-sm font-medium">No courts registered</p>
            {user?.role === 'admin' && (
              <Link to="/app/courts/create" className="text-blue-600 text-xs font-medium mt-2 hover:underline">Register a court</Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

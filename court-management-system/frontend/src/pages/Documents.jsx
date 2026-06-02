import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

export default function Documents() {
  const [cases, setCases] = useState([]);
  const [selectedCase, setSelectedCase] = useState('');
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/cases').then(res => setCases(res.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (selectedCase) {
      api.get(`/documents/case/${selectedCase}`).then(res => setDocuments(res.data)).catch(() => setDocuments([]));
    } else { setDocuments([]); }
  }, [selectedCase]);

  if (loading) return <div className="loading-spinner" />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="page-title">Document Manager</h1>
        <p className="text-slate-500 text-sm mt-1">View and manage case documents</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="mb-6">
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Select a Case</label>
          <select value={selectedCase} onChange={(e) => setSelectedCase(e.target.value)}
            className="input-field bg-white max-w-xl">
            <option value="">— Select a case to view documents —</option>
            {cases.map(c => <option key={c.id} value={c.id}>{c.case_number} — {c.title?.substring(0, 80)}</option>)}
          </select>
        </div>

        {selectedCase ? (
          <>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                <span className="w-1 h-5 bg-blue-500 rounded-full" />
                Case Documents
              </h3>
              <Link to={`/app/cases/${selectedCase}`} className="text-xs text-blue-600 font-medium hover:text-blue-700 transition-colors">
                View Case &rarr;
              </Link>
            </div>
            <div className="table-wrapper">
              <table className="w-full text-sm table-row-hover">
                <thead className="bg-slate-50">
                  <tr className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    <th className="p-3">File Name</th>
                    <th className="p-3 hidden sm:table-cell">Type</th>
                    <th className="p-3 hidden md:table-cell">Size</th>
                    <th className="p-3 hidden lg:table-cell">Uploaded By</th>
                    <th className="p-3">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {documents.map(d => (
                    <tr key={d.id} className="border-t border-slate-100">
                      <td className="p-3">
                        <div className="flex items-center gap-2.5">
                          <span className="text-lg">📄</span>
                          <span className="font-medium text-slate-800 truncate max-w-[250px]">{d.original_name}</span>
                        </div>
                      </td>
                      <td className="p-3 text-slate-500 hidden sm:table-cell">
                        <span className="px-2 py-0.5 bg-slate-100 rounded text-xs">{d.file_type?.split('/')[1] || d.file_type || 'unknown'}</span>
                      </td>
                      <td className="p-3 text-slate-500 hidden md:table-cell">{d.file_size ? `${(d.file_size / 1024).toFixed(1)} KB` : <span className="text-slate-300">—</span>}</td>
                      <td className="p-3 text-slate-500 hidden lg:table-cell">{d.uploaded_by_name || 'N/A'}</td>
                      <td className="p-3 text-slate-500 text-xs whitespace-nowrap">
                        {new Date(d.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                    </tr>
                  ))}
                  {documents.length === 0 && (
                    <tr><td colSpan="5" className="p-8 text-center text-slate-400 text-sm">No documents for this case</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="text-center py-12 text-slate-400">
            <span className="text-4xl block mb-3">📄</span>
            <p className="text-sm">Select a case to view its documents</p>
          </div>
        )}
      </div>
    </div>
  );
}

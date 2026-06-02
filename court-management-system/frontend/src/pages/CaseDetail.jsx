import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';

const statusClass = (s) => {
  if (s === 'active') return 'status-badge-active';
  if (s === 'pending') return 'status-badge-pending';
  if (s === 'resolved') return 'status-badge-resolved';
  return 'status-badge-closed';
};

const hearingStatusClass = (s) => {
  if (s === 'completed') return 'status-badge-completed';
  if (s === 'scheduled') return 'status-badge-scheduled';
  if (s === 'cancelled') return 'status-badge-cancelled';
  return 'status-badge-adjourned';
};

export default function CaseDetail() {
  const { id } = useParams();
  const [caseData, setCaseData] = useState(null);
  const [hearings, setHearings] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, [id]);

  const fetchData = async () => {
    try {
      const [caseRes, hearingRes, docRes] = await Promise.all([
        api.get(`/cases/${id}`),
        api.get(`/hearings/case/${id}`),
        api.get(`/documents/case/${id}`)
      ]);
      setCaseData(caseRes.data);
      setHearings(hearingRes.data);
      setDocuments(docRes.data);
    } catch (err) { toast.error('Failed to load case'); }
    finally { setLoading(false); }
  };

  const handleStatusChange = async (newStatus) => {
    try { await api.put(`/cases/${id}`, { status: newStatus }); toast.success('Status updated'); fetchData(); }
    catch (err) { toast.error('Update failed'); }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('case_id', id);
    try { await api.post('/documents/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } }); toast.success('Document uploaded'); fetchData(); }
    catch (err) { toast.error('Upload failed'); }
  };

  if (loading) return <div className="loading-spinner" />;
  if (!caseData) return <div className="text-center py-20 text-slate-400">Case not found</div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <Link to="/app/cases" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 transition-colors mb-2 group">
            <svg className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            Back to Cases
          </Link>
          <h1 className="page-title">{caseData.case_number}</h1>
          <p className="text-slate-500 text-sm mt-1">{caseData.title}</p>
        </div>
        <div className="flex items-center gap-2">
          <select value={caseData.status} onChange={(e) => handleStatusChange(e.target.value)}
            className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none bg-white">
            <option value="pending">Pending</option>
            <option value="active">Active</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-blue-600 rounded-full" />
              Case Details
            </h3>
            <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Type</span>
                <span className="font-medium text-slate-800"><span className="px-2 py-0.5 bg-slate-100 rounded text-xs">{caseData.type}</span></span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Status</span>
                <span className={statusClass(caseData.status)}>{caseData.status}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Plaintiff</span>
                <span className="font-medium text-slate-800">{caseData.plaintiff}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Defendant</span>
                <span className="font-medium text-slate-800">{caseData.defendant}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Court</span>
                <span className="font-medium text-slate-800">{caseData.court_name || <span className="text-slate-400">Not assigned</span>}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Judge</span>
                <span className="font-medium text-slate-800">{caseData.judge || <span className="text-slate-400">Not assigned</span>}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Filed Date</span>
                <span className="font-medium text-slate-800">{new Date(caseData.filed_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Filed By</span>
                <span className="font-medium text-slate-800">{caseData.filed_by_name || 'N/A'}</span>
              </div>
            </div>
            {caseData.description && (
              <div className="mt-4 pt-4 border-t border-slate-100">
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">Description</p>
                <p className="text-sm text-slate-700 leading-relaxed">{caseData.description}</p>
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                <span className="w-1 h-5 bg-orange-500 rounded-full" />
                Hearings
              </h3>
              <Link to="/app/hearings/schedule" state={{ caseId: parseInt(id), caseNumber: caseData.case_number }}
                className="btn-primary text-xs px-3 py-1.5">
                + Schedule
              </Link>
            </div>
            {hearings.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-sm">No hearings scheduled for this case</div>
            ) : (
              <div className="space-y-3">
                {hearings.map(h => (
                  <div key={h.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-800">
                        {new Date(h.hearing_date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                        <span className="text-slate-400 mx-1.5">at</span>
                        {h.hearing_time?.substring(0, 5)}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">{h.venue || 'No venue specified'}</p>
                      {h.notes && <p className="text-xs text-slate-400 mt-1 italic">{h.notes}</p>}
                    </div>
                    <span className={`ml-3 flex-shrink-0 ${hearingStatusClass(h.status)}`}>{h.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-blue-500 rounded-full" />
              Documents
            </h3>
            <label className="flex items-center justify-center gap-2 p-4 border-2 border-dashed border-slate-200 rounded-xl cursor-pointer hover:border-blue-400 hover:bg-blue-50/50 transition-all mb-4">
              <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
              <span className="text-sm font-medium text-slate-500">Upload Document</span>
              <input type="file" onChange={handleFileUpload} className="hidden" />
            </label>
            {documents.length === 0 ? (
              <p className="text-center text-slate-400 text-sm py-4">No documents uploaded</p>
            ) : (
              <div className="space-y-2">
                {documents.map(d => (
                  <div key={d.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                    <span className="text-lg">📄</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-slate-800 truncate">{d.original_name}</p>
                      <p className="text-xs text-slate-400">
                        {d.uploaded_by_name || 'N/A'} &middot; {new Date(d.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <span className="w-1 h-5 bg-blue-500 rounded-full" />
              Quick Actions
            </h3>
            <div className="space-y-2">
              <Link to="/app/hearings/schedule" state={{ caseId: parseInt(id), caseNumber: caseData.case_number }}
                className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors text-sm text-slate-700">
                <span>📅</span> Schedule Hearing
              </Link>
              <Link to="/app/cases" className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors text-sm text-slate-700">
                <span>📁</span> All Cases
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

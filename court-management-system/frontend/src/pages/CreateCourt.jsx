import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function CreateCourt() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', location: '', jurisdiction: '', judge_name: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.location) { toast.error('Name and location are required'); return; }
    setLoading(true);
    try { await api.post('/courts', form); toast.success('Court created successfully'); navigate('/app/courts'); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed to create court'); }
    finally { setLoading(false); }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <button onClick={() => navigate('/app/courts')} className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 transition-colors mb-2 group">
          <svg className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          Back to Courts
        </button>
        <h1 className="page-title">Register New Court</h1>
        <p className="text-slate-500 text-sm mt-1">Add a new court to the registry</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 lg:p-8 space-y-5">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Court Name *</label>
          <input type="text" name="name" value={form.name} onChange={handleChange} required placeholder="e.g., Supreme Court of Rwanda" className="input-field" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Location *</label>
          <input type="text" name="location" value={form.location} onChange={handleChange} required placeholder="e.g., Kigali, Rwanda" className="input-field" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Jurisdiction</label>
            <input type="text" name="jurisdiction" value={form.jurisdiction} onChange={handleChange} placeholder="e.g., National - Appellate" className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Presiding Judge</label>
            <input type="text" name="judge_name" value={form.judge_name} onChange={handleChange} placeholder="e.g., Hon. Justice Name" className="input-field" />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button type="submit" disabled={loading} className="btn-primary inline-flex items-center justify-center gap-2 min-w-[160px]">
            {loading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : null}
            {loading ? 'Creating...' : 'Create Court'}
          </button>
          <button type="button" onClick={() => navigate('/app/courts')} className="btn-outline">Cancel</button>
        </div>
      </form>
    </div>
  );
}

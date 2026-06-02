import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function CreateCase() {
  const navigate = useNavigate();
  const [courts, setCourts] = useState([]);
  const [form, setForm] = useState({
    case_number: '', title: '', type: '', description: '', plaintiff: '', defendant: '', court_id: '', judge: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => { api.get('/courts').then(res => setCourts(res.data)).catch(() => {}); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/cases', form);
      toast.success('Case created successfully');
      navigate('/app/cases');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create case');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div>
        <button onClick={() => navigate('/app/cases')} className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 transition-colors mb-2 group">
          <svg className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          Back to Cases
        </button>
        <h1 className="page-title">Create New Case</h1>
        <p className="text-slate-500 text-sm mt-1">File a new case in the court system</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 lg:p-8 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Case Number *</label>
            <input type="text" name="case_number" value={form.case_number} onChange={handleChange} required
              placeholder="e.g., CIV-001-2024" className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Case Type *</label>
            <select name="type" value={form.type} onChange={handleChange} required className="input-field bg-white">
              <option value="">Select type</option>
              <option value="Civil">Civil</option>
              <option value="Criminal">Criminal</option>
              <option value="Commercial">Commercial</option>
              <option value="Constitutional">Constitutional</option>
              <option value="Family">Family</option>
              <option value="Labour">Labour</option>
              <option value="International Law">International Law</option>
              <option value="Human Rights">Human Rights</option>
              <option value="Arbitration">Arbitration</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Case Title *</label>
          <input type="text" name="title" value={form.title} onChange={handleChange} required
            placeholder="e.g., Nsanzimana vs Republic of Rwanda" className="input-field" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Plaintiff *</label>
            <input type="text" name="plaintiff" value={form.plaintiff} onChange={handleChange} required
              placeholder="Name of plaintiff" className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Defendant *</label>
            <input type="text" name="defendant" value={form.defendant} onChange={handleChange} required
              placeholder="Name of defendant" className="input-field" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Court</label>
            <select name="court_id" value={form.court_id} onChange={handleChange} className="input-field bg-white">
              <option value="">Select court</option>
              {courts.map(ct => <option key={ct.id} value={ct.id}>{ct.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Presiding Judge</label>
            <input type="text" name="judge" value={form.judge} onChange={handleChange}
              placeholder="e.g., Hon. Justice Name" className="input-field" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
          <textarea name="description" value={form.description} onChange={handleChange} rows={4}
            placeholder="Enter case details, background, and relevant information..."
            className="input-field resize-none" />
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button type="submit" disabled={loading} className="btn-primary inline-flex items-center justify-center gap-2 min-w-[160px]">
            {loading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : null}
            {loading ? 'Creating...' : 'Create Case'}
          </button>
          <button type="button" onClick={() => navigate('/app/cases')} className="btn-outline">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

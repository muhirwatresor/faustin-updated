import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function ScheduleHearing() {
  const navigate = useNavigate();
  const location = useLocation();
  const [cases, setCases] = useState([]);
  const [form, setForm] = useState({
    case_id: location.state?.caseId || '',
    hearing_date: '',
    hearing_time: '',
    venue: '',
    notes: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => { api.get('/cases').then(res => setCases(res.data)).catch(() => {}); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.case_id || !form.hearing_date || !form.hearing_time) {
      toast.error('Case, date, and time are required');
      return;
    }
    setLoading(true);
    try {
      await api.post('/hearings', form);
      toast.success('Hearing scheduled successfully');
      navigate('/app/hearings');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to schedule');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <button onClick={() => navigate('/app/hearings')} className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 transition-colors mb-2 group">
          <svg className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          Back to Hearings
        </button>
        <h1 className="page-title">Schedule Hearing</h1>
        <p className="text-slate-500 text-sm mt-1">Set a new court hearing date and details</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 lg:p-8 space-y-5">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Case *</label>
          <select name="case_id" value={form.case_id} onChange={handleChange} required className="input-field bg-white">
            <option value="">Select a case</option>
            {cases.map(c => <option key={c.id} value={c.id}>{c.case_number} — {c.title?.substring(0, 60)}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Date *</label>
            <input type="date" name="hearing_date" value={form.hearing_date} onChange={handleChange} required className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Time *</label>
            <input type="time" name="hearing_time" value={form.hearing_time} onChange={handleChange} required className="input-field" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Venue</label>
          <input type="text" name="venue" value={form.venue} onChange={handleChange}
            placeholder="e.g., Courtroom 3, Supreme Court of Rwanda" className="input-field" />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Notes</label>
          <textarea name="notes" value={form.notes} onChange={handleChange} rows={3}
            placeholder="Any additional information about this hearing..."
            className="input-field resize-none" />
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button type="submit" disabled={loading} className="btn-primary inline-flex items-center justify-center gap-2 min-w-[180px]">
            {loading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : null}
            {loading ? 'Scheduling...' : 'Schedule Hearing'}
          </button>
          <button type="button" onClick={() => navigate('/app/hearings')} className="btn-outline">Cancel</button>
        </div>
      </form>
    </div>
  );
}

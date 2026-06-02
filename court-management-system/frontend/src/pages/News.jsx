import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function News() {
  const [news, setNews] = useState([]);
  const [form, setForm] = useState({ title: '', imageUrl: '', description: '' });
  const [editing, setEditing] = useState(null);

  const loadNews = async () => {
    try {
      const res = await api.get('/news');
      setNews(res.data);
    } catch {}
  };

  useEffect(() => { loadNews(); }, []);

  const addOrUpdate = async () => {
    if (!form.title.trim() || !form.description.trim()) return toast.error('Title and description required');
    try {
      if (editing) {
        await api.put(`/news/${editing.id}`, form);
        toast.success('News updated');
      } else {
        await api.post('/news', form);
        toast.success('News added');
      }
      setForm({ title: '', imageUrl: '', description: '' });
      setEditing(null);
      loadNews();
    } catch { toast.error('Failed to save news'); }
  };

  const editItem = (item) => {
    setForm({ title: item.title, imageUrl: item.imageUrl, description: item.description });
    setEditing(item);
  };

  const deleteItem = async (id) => {
    try {
      await api.delete(`/news/${id}`);
      toast.success('News deleted');
      loadNews();
    } catch { toast.error('Failed to delete news'); }
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl mx-auto">
      <div>
        <h1 className="page-title dark:text-white">News Management</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Add, edit, or delete news. Visible on all pages.</p>
      </div>

      {/* Form */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6">
        <h3 className="font-semibold text-slate-900 dark:text-white mb-4">{editing ? 'Edit News' : 'Add News'}</h3>
        <div className="space-y-4 max-w-lg">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Title</label>
            <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="News title" className="input-field dark:bg-slate-700 dark:border-slate-600 dark:text-white" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Image URL / Address</label>
            <input type="text" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              placeholder="https://example.com/news-image.jpg" className="input-field dark:bg-slate-700 dark:border-slate-600 dark:text-white" />
          </div>
          {form.imageUrl && (
            <div className="rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700">
              <img src={form.imageUrl} alt="" className="w-full h-32 object-cover" onError={(e) => { e.target.style.display = 'none'; }} />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3}
              placeholder="News description..." className="input-field dark:bg-slate-700 dark:border-slate-600 dark:text-white resize-none" />
          </div>
          <div className="flex gap-2">
            <button onClick={addOrUpdate} className="btn-primary text-sm">
              {editing ? 'Update News' : 'Add News'}
            </button>
            {editing && (
              <button onClick={() => { setForm({ title: '', imageUrl: '', description: '' }); setEditing(null); }} className="btn-orange text-sm">
                Cancel
              </button>
            )}
          </div>
        </div>
      </div>

      {/* List */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6">
        <h3 className="font-semibold text-slate-900 dark:text-white mb-4">All News ({news.length})</h3>
        {news.length === 0 ? (
          <p className="text-sm text-slate-400 dark:text-slate-500 text-center py-6">No news added yet</p>
        ) : (
          <div className="space-y-4">
            {news.map(item => (
              <div key={item.id} className="flex gap-4 p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                {item.imageUrl && (
                  <img src={item.imageUrl} alt="" className="w-20 h-20 rounded-lg object-cover flex-shrink-0" onError={(e) => { e.target.style.display = 'none'; }} />
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-900 dark:text-white">{item.title}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{item.description}</p>
                  <p className="text-[10px] text-slate-400 mt-1">{new Date(item.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                </div>
                <div className="flex flex-col gap-1 flex-shrink-0">
                  <button onClick={() => editItem(item)} className="px-3 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors">Edit</button>
                  <button onClick={() => deleteItem(item.id)} className="px-3 py-1 text-xs font-medium bg-orange-100 text-orange-700 rounded-lg hover:bg-orange-200 transition-colors">Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

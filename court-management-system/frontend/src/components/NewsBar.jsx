import { useState, useEffect } from 'react';
import api from '../api/axios';

export default function NewsBar() {
  const [news, setNews] = useState([]);

  useEffect(() => {
    api.get('/news').then(res => setNews(res.data)).catch(() => {});
  }, []);

  if (news.length === 0) return null;

  return (
    <div className="bg-black/80 backdrop-blur-sm border-b border-white/10 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-wrap gap-4">
          {news.map(item => (
            <div key={item.id} className="flex items-center gap-3 bg-white/5 rounded-lg px-4 py-2 border border-white/10 min-w-0">
              {item.imageUrl && (
                <img src={item.imageUrl} alt="" className="w-8 h-8 rounded-md object-cover flex-shrink-0" onError={(e) => { e.target.style.display = 'none'; }} />
              )}
              <div className="min-w-0">
                <p className="text-sm font-medium text-white truncate">{item.title}</p>
                <p className="text-xs text-slate-400 truncate max-w-md">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

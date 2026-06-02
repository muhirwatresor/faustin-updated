import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';


export default function Landing() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [contact, setContact] = useState({ name: '', email: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [bgImage, setBgImage] = useState('');
  const [notifs, setNotifs] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const notifRef = useRef(null);
  const [news, setNews] = useState([]);
  const [heroImage, setHeroImage] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('landingBgImage');
    if (saved) setBgImage(saved);
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('heroImage');
    if (saved) setHeroImage(saved);
  }, []);

  useEffect(() => {
    api.get('/news').then(res => setNews(res.data.slice(0, 3))).catch(() => {});
  }, []);

  useEffect(() => {
    if (bgImage) {
      document.body.style.backgroundImage = `url(${bgImage})`;
      document.body.style.backgroundSize = 'cover';
      document.body.style.backgroundAttachment = 'fixed';
      document.body.style.backgroundPosition = 'center';
      document.body.style.backgroundRepeat = 'no-repeat';
    } else {
      document.body.style.backgroundImage = '';
      document.body.style.backgroundSize = '';
      document.body.style.backgroundAttachment = '';
      document.body.style.backgroundPosition = '';
      document.body.style.backgroundRepeat = '';
    }
    return () => {
      document.body.style.backgroundImage = '';
      document.body.style.backgroundSize = '';
      document.body.style.backgroundAttachment = '';
      document.body.style.backgroundPosition = '';
      document.body.style.backgroundRepeat = '';
    };
  }, [bgImage]);

  useEffect(() => {
    if (user) navigate('/app/dashboard', { replace: true });
  }, [user, navigate]);

  useEffect(() => {
    if (user) {
      api.get('/notifications').then(res => {
        setNotifs(res.data);
        setUnread(res.data.filter(n => !n.is_read).length);
      }).catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    const handleClick = (e) => { if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false); };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleContact = async (e) => {
    e.preventDefault();
    if (!contact.name || !contact.email || !contact.message) {
      return toast.error('Please fill in all required fields');
    }
    setSending(true);
    try {
      await api.post('/notifications/contact', contact);
      setSent(true);
      setContact({ name: '', email: '', subject: '', message: '' });
      toast.success('Message sent successfully!');
    } catch (err) {
      toast.error('Failed to send message');
    } finally { setSending(false); }
  };

  return (
    <div className="min-h-screen">
      <div className="fixed inset-0 backdrop-blur-sm bg-black/20 z-0 pointer-events-none" />
      <div className="relative z-10">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-slate-900/80 backdrop-blur-md border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <span className="text-3xl">⚖️</span>
              <span className="font-bold text-lg text-white">Faustin <span className="text-orange-400">Legal</span></span>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <Link to="/" className="px-3 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors">Home</Link>
              <Link to="/about" className="px-3 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors">About</Link>
              <Link to="/news" className="px-3 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors">News</Link>
              <a href="#contact" className="px-3 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors">Contact</a>
              {user && (
                <div className="relative" ref={notifRef}>
                  <button onClick={() => setNotifOpen(!notifOpen)} className="relative px-3 py-1.5 text-xs font-medium bg-white/10 text-slate-300 hover:bg-white/20 hover:text-white rounded-lg transition-colors">
                    Feedback
                    {unread > 0 && (
                      <span className="ml-1.5 px-1.5 py-0.5 bg-orange-500 text-white text-[10px] font-bold rounded-full">
                        {unread > 9 ? '9+' : unread}
                      </span>
                    )}
                  </button>
                  {notifOpen && (
                    <div className="absolute right-0 mt-2 w-80 bg-black/90 backdrop-blur-md rounded-xl shadow-xl border border-white/10 z-50 max-h-96 overflow-y-auto">
                      <div className="p-3 border-b border-white/10">
                        <p className="text-sm font-medium text-white">Feedback</p>
                        <p className="text-xs text-slate-400">{unread} unread</p>
                      </div>
                      {notifs.length === 0 ? (
                        <div className="p-6 text-center text-sm text-slate-500">No feedback yet</div>
                      ) : (
                        notifs.map(n => (
                          <div key={n.id} className={`p-3 border-b border-white/5 ${!n.is_read ? 'bg-white/5' : ''}`}>
                            <p className="text-sm font-medium text-white">{n.subject || 'Message'}</p>
                            <p className="text-xs text-slate-400 mt-0.5">{n.message}</p>
                            {n.admin_reply && (
                              <div className="mt-2 p-2 bg-orange-500/10 rounded-lg border border-orange-500/20">
                                <p className="text-[10px] font-medium text-orange-400 mb-0.5">Admin Reply:</p>
                                <p className="text-xs text-orange-300">{n.admin_reply}</p>
                              </div>
                            )}
                            <p className="text-[10px] text-slate-500 mt-1">{new Date(n.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</p>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              )}
              {user ? (
                <Link to="/app/dashboard" className="px-4 py-2 text-sm font-medium bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-all shadow-lg shadow-orange-600/20">
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link to="/login" className="px-3 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors">
                    Sign In
                  </Link>
                  <Link to="/register" className="px-5 py-2 text-sm font-medium bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-all shadow-lg shadow-orange-600/20">
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section - Redesigned */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-40 left-20 w-96 h-96 bg-orange-500 rounded-full blur-[150px] opacity-20 animate-pulse" />
          <div className="absolute bottom-40 right-20 w-80 h-80 bg-orange-300 rounded-full blur-[120px] opacity-15" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-orange-600 rounded-full blur-[200px] opacity-5" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(251,146,60,0.15),transparent_70%)]" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-24 pb-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="text-left">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-orange-500/10 border border-orange-500/20 rounded-full text-orange-300 text-sm font-medium mb-6">
                <span className="w-2 h-2 bg-orange-400 rounded-full animate-pulse" />
             
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
                Private Lawyer<br />
                <span className="bg-gradient-to-r from-orange-400 to-orange-600 bg-clip-text text-transparent">Case &amp; Client Portal</span>
              </h1>
              <p className="text-lg sm:text-xl text-slate-300 mb-6 leading-relaxed">
                A private, secure, and intelligent case collaboration platform built around
                expertise in international criminal law, economic law, arbitration, and human rights.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/register" className="px-8 py-3.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-xl font-semibold hover:from-orange-600 hover:to-orange-700 transition-all shadow-lg shadow-orange-600/30 text-center">
                  Get Started Free
                </Link>
                <Link to="/login" className="px-8 py-3.5 bg-white/10 text-white rounded-xl font-semibold hover:bg-white/20 transition-all border border-white/20 text-center backdrop-blur-sm">
                  Sign In
                </Link>
              </div>
            </div>
            <div className="block">
              <div className="relative">
                <div className="w-full max-w-lg mx-auto relative">
                  <div className="absolute inset-0 bg-gradient-to-br from-orange-500/20 to-orange-600/5 rounded-3xl rotate-6" />
                  <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-transparent rounded-3xl -rotate-3" />
                  <div className="relative bg-black/40 backdrop-blur-sm rounded-3xl border border-white/10 overflow-hidden">
                    {heroImage ? (
                      <img src={heroImage} alt="Faustin Legal" className="w-full h-auto object-cover rounded-3xl" onError={(e) => { e.target.style.display = 'none'; }} />
                    ) : (
                      <div className="p-8 flex flex-col justify-center">
                        <span className="text-6xl block mb-6 text-center">⚖️</span>
                        <h3 className="text-2xl font-bold text-white text-center mb-2">Faustin Legal</h3>
                        <p className="text-orange-400 text-center font-medium">Trusted Legal Platform</p>
                        <div className="mt-6 grid grid-cols-2 gap-3">
                          {['Security', 'Speed', 'Precision', 'Justice'].map((tag, i) => (
                            <div key={i} className="px-4 py-2 bg-orange-500/10 rounded-lg border border-orange-500/20 text-orange-300 text-sm text-center font-medium">
                              {tag}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="relative border-y border-white/10 bg-black/40 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: 'LL.M.', label: "Int'l Economic & Business Law", icon: '🌍' },
              { value: 'LL.M.', label: 'Public International Law', icon: '⚖️' },
              { value: 'LL.B.', label: 'Bachelor of Laws', icon: '📜' },
              { value: '✓', label: 'Published Researcher', icon: '📖' },
            ].map((item, i) => (
              <div key={i} className="group">
                <span className="text-3xl block mb-3">{item.icon}</span>
                <div className="text-2xl font-bold bg-gradient-to-r from-orange-400 to-orange-600 bg-clip-text text-transparent">{item.value}</div>
                <div className="text-sm text-slate-400 mt-1">{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features - Redesigned */}
      <section className="py-24 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-orange-500/5 to-transparent" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-sm font-medium text-orange-400 uppercase tracking-widest">Platform Features</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mt-3 mb-4">Complete Legal Practice Management</h2>
            <p className="text-slate-400 max-w-2xl mx-auto text-lg">Built for legal professionals who demand precision, security, and efficiency in every aspect of their practice.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: '📁', title: 'Case Management', desc: 'File, track, and manage cases across all legal domains — from international criminal law to human rights and arbitration.' },
              { icon: '💬', title: 'Secure Client Chat', desc: 'End-to-end encrypted messaging with clients. All communications logged and fully auditable.' },
              { icon: '📅', title: 'Hearing Calendar', desc: 'Track court dates, filing deadlines, and hearing schedules with automated reminders.' },
              { icon: '📄', title: 'Document Vault', desc: 'Secure document repository with version control and e-signature for legal filings.' },
              { icon: '🔒', title: 'Role-Based Access', desc: 'Granular permissions for admin and users with complete audit trail of all actions.' },
              { icon: '📊', title: 'Analytics Dashboard', desc: 'Real-time insights with case distribution charts, metrics, and revenue tracking.' },
            ].map((feat, i) => (
              <div key={i} className="group p-6 bg-black/40 backdrop-blur-sm rounded-xl border border-white/10 hover:border-orange-400/50 hover:shadow-lg hover:shadow-orange-500/10 transition-all duration-300">
                <div className="w-12 h-12 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-2xl mb-4 group-hover:bg-orange-500/20 transition-colors">
                  {feat.icon}
                </div>
                <h3 className="font-semibold text-white mb-2">{feat.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* News Preview */}
      {news.length > 0 && (
        <section className="py-20 bg-black/30 backdrop-blur-sm border-y border-white/5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <span className="text-sm font-medium text-orange-400 uppercase tracking-widest">Latest Updates</span>
              <h2 className="text-3xl sm:text-4xl font-bold text-white mt-3 mb-4">News &amp; Announcements</h2>
              <p className="text-slate-400 max-w-2xl mx-auto">Stay informed with the latest updates from Faustin Legal.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {news.map(item => (
                <div key={item.id} className="group bg-black/40 backdrop-blur-sm rounded-xl border border-white/10 overflow-hidden hover:border-orange-400/50 hover:shadow-lg hover:shadow-orange-500/10 transition-all duration-300">
                  {item.imageUrl && (
                    <div className="h-40 overflow-hidden">
                      <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" onError={(e) => { e.target.style.display = 'none'; }} />
                    </div>
                  )}
                  <div className="p-5">
                    <p className="text-xs text-orange-400 font-medium mb-1">{new Date(item.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                    <h3 className="font-semibold text-white mb-1">{item.title}</h3>
                    <p className="text-sm text-slate-400 line-clamp-2">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="text-center mt-8">
              <Link to="/news" className="inline-flex items-center gap-2 px-6 py-3 bg-orange-600 text-white rounded-xl font-medium hover:bg-orange-700 transition-all shadow-lg shadow-orange-600/20">
                View All News
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Contact Section - Redesigned */}
      <section id="contact" className="py-24 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-orange-500/5 to-transparent" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-sm font-medium text-orange-400 uppercase tracking-widest">Get In Touch</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mt-3 mb-4">Let's Talk Justice</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">Have a legal matter to discuss? Want to collaborate? Send a message and I will respond promptly.</p>
          </div>
          <div className="grid lg:grid-cols-2 gap-12 items-start max-w-5xl mx-auto">
            <div className="space-y-4">
              {[
                { label: 'Email', value: 'faustinsanzimana47@gmail.com', icon: '✉️' },
                { label: 'Phone', value: '+250 788 341 274', icon: '📞' },
                { label: 'Location', value: 'Kigali, Rwanda', icon: '📍' },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-4 p-4 bg-black/40 backdrop-blur-sm rounded-xl border border-white/10 hover:border-orange-400/30 transition-colors">
                  <div className="w-12 h-12 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-xl">
                    {item.icon}
                  </div>
                  <div>
                    <p className="text-xs font-medium text-orange-400 uppercase tracking-wider">{item.label}</p>
                    <p className="text-sm font-medium text-white">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="bg-black/40 backdrop-blur-sm rounded-2xl border border-white/10 p-6 lg:p-8">
              <h3 className="font-semibold text-lg text-white mb-6">Send a Message</h3>
              {sent ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 flex items-center justify-center mx-auto mb-4 text-2xl">
                    ✓
                  </div>
                  <h4 className="font-semibold text-white mb-2">Message Sent!</h4>
                  <p className="text-sm text-slate-400 mb-4">Thank you for reaching out. I will respond shortly.</p>
                  <button onClick={() => setSent(false)} className="text-orange-400 text-sm font-medium hover:underline">
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleContact} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1.5">Name *</label>
                      <input type="text" value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })}
                        className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-slate-400 focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 outline-none transition-all" placeholder="Your name" required />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1.5">Email *</label>
                      <input type="email" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })}
                        className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-slate-400 focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 outline-none transition-all" placeholder="your@email.com" required />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1.5">Subject</label>
                    <input type="text" value={contact.subject} onChange={(e) => setContact({ ...contact, subject: e.target.value })}
                      className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-slate-400 focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 outline-none transition-all" placeholder="How can I help you?" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1.5">Message *</label>
                    <textarea value={contact.message} onChange={(e) => setContact({ ...contact, message: e.target.value })} rows={4}
                      className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-slate-400 focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 outline-none transition-all resize-none" placeholder="Your message..." required />
                  </div>
                  <button type="submit" disabled={sending} className="w-full px-6 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-xl font-medium hover:from-orange-600 hover:to-orange-700 transition-all shadow-lg shadow-orange-600/20 disabled:opacity-50">
                    {sending ? 'Sending...' : 'Send Message'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* About Preview */}
      <section className="py-20 bg-black/30 backdrop-blur-sm border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="text-sm font-medium text-orange-400 uppercase tracking-widest">About</span>
              <h2 className="text-3xl sm:text-4xl font-bold text-white mt-3 mb-4">Nsanzimana Faustin</h2>
              <p className="text-slate-300 leading-relaxed mb-6">
                Legal scholar with dual LL.M. qualifications in Public International Law and International
                Economic &amp; Business Law. Published researcher and advocate committed to justice.
              </p>
              <div className="space-y-2 text-sm text-slate-400">
                {[
                  'LL.M. — International Economic & Business Law',
                  'LL.M. — Public International Law',
                  'LL.B. — Bachelor of Laws, Kigali Independent University',
                  'Legal Intern, Court of Appeal of Rwanda',
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-orange-400 flex-shrink-0" />
                    {item}
                  </div>
                ))}
              </div>
              <Link to="/about" className="inline-flex items-center gap-2 mt-6 px-6 py-2.5 bg-orange-600 text-white rounded-xl font-medium hover:bg-orange-700 transition-all shadow-lg shadow-orange-600/20">
                Learn More
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                'Public International Law', 'Human Rights Law',
                'International Criminal Law', 'International Arbitration',
                'Legal Research & Writing', 'Contract & Legal Drafting',
              ].map((item, i) => (
                <div key={i} className="p-4 bg-black/40 backdrop-blur-sm rounded-xl border border-white/10 hover:border-orange-400/30 transition-colors">
                  <p className="font-medium text-sm text-white">{item}</p>
                  <p className="text-xs text-slate-500 mt-1">Expertise</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-2xl">⚖️</span>
                <span className="font-bold text-white">Faustin Legal</span>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">
                Kigali, Rwanda<br />+250 788 341 274<br />faustinsanzimana47@gmail.com
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-3">Quick Links</h4>
              <div className="space-y-2 text-sm">
                <Link to="/" className="block text-slate-400 hover:text-orange-400 transition-colors">Home</Link>
                <Link to="/about" className="block text-slate-400 hover:text-orange-400 transition-colors">About</Link>
                <Link to="/news" className="block text-slate-400 hover:text-orange-400 transition-colors">News</Link>
                <Link to="/login" className="block text-slate-400 hover:text-orange-400 transition-colors">Sign In</Link>
                <Link to="/register" className="block text-slate-400 hover:text-orange-400 transition-colors">Create Account</Link>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-3">Platforms</h4>
              <div className="space-y-2 text-sm">
                <a href="https://linkedin.com/in/faustin-nsanzimana" target="_blank" rel="noreferrer" className="block text-orange-400 hover:text-orange-300 transition-colors">LinkedIn</a>
                <a href="https://twitter.com/faustin_nsanzimana" target="_blank" rel="noreferrer" className="block text-blue-400 hover:text-blue-300 transition-colors">Twitter</a>
                <a href="https://github.com/faustin-nsanzimana" target="_blank" rel="noreferrer" className="block text-slate-400 hover:text-white transition-colors">GitHub</a>
                <a href="https://facebook.com/faustin.nsanzimana" target="_blank" rel="noreferrer" className="block text-blue-400 hover:text-blue-300 transition-colors">Facebook</a>
                <a href="https://instagram.com/faustin_nsanzimana" target="_blank" rel="noreferrer" className="block text-orange-400 hover:text-orange-300 transition-colors">Instagram</a>
              </div>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-slate-800 text-center text-xs text-slate-500">
            &copy; {new Date().getFullYear()} Faustin Legal &mdash; Nsanzimana Faustin, Private Lawyer. All rights reserved.
          </div>
        </div>
      </footer>
      </div>
    </div>
  );
}

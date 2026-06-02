import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function About() {
  const [bgImage, setBgImage] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('landingBgImage');
    if (saved) setBgImage(saved);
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

  return (
    <div className="min-h-screen">
      <div className="fixed inset-0 backdrop-blur-sm bg-black/20 z-0 pointer-events-none" />
      <div className="relative z-10">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-slate-900/80 backdrop-blur-md border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <Link to="/">
                <span className="text-3xl">⚖️</span>
              </Link>
              <Link to="/" className="font-bold text-lg text-white">Faustin <span className="text-orange-400">Legal</span></Link>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <Link to="/" className="px-3 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors">Home</Link>
              <Link to="/about" className="px-3 py-2 text-sm font-medium text-orange-400 border-b border-orange-400">About</Link>
              <Link to="/news" className="px-3 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors">News</Link>
              <a href="/#contact" className="px-3 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors">Contact</a>
              <Link to="/login" className="px-3 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors">Sign In</Link>
              <Link to="/register" className="px-5 py-2 text-sm font-medium bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors shadow-sm">Get Started</Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-16 overflow-hidden">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-6xl block mb-6">⚖️</span>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">About Faustin Legal</h1>
          <p className="text-lg text-slate-300 max-w-3xl mx-auto">
            A secure, intelligent case and client collaboration platform built around legal excellence
            and a commitment to justice.
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="py-16 bg-black/30 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-white mb-4">Our Mission</h2>
              <p className="text-slate-300 leading-relaxed mb-4">
                Faustin Legal is a private, secure, and intelligent case management system designed
                for legal professionals who demand precision, security, and efficiency.
              </p>
              <p className="text-slate-300 leading-relaxed mb-4">
                Founded by Nsanzimana Faustin — a dual LL.M. legal scholar with expertise in Public
                International Law and International Economic &amp; Business Law — this platform bridges
                the gap between traditional legal practice and modern digital case management.
              </p>
              <p className="text-slate-300 leading-relaxed">
                We believe that a jurist is not defined by a single branch of law, but by mastery
                of the architecture of justice.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { value: '2+', label: 'Years Practice' },
                { value: 'Dual', label: 'LL.M. Degrees' },
                { value: '100%', label: 'Secure Platform' },
                { value: '24/7', label: 'Client Access' },
              ].map((item, i) => (
                <div key={i} className="p-6 bg-white/5 rounded-xl border border-white/10 text-center">
                  <div className="text-2xl font-bold text-orange-400">{item.value}</div>
                  <div className="text-sm text-slate-400 mt-1">{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-white text-center mb-12">Platform Features</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: '📁', title: 'Case Management', desc: 'File, track, and manage cases across all legal domains.' },
              { icon: '💬', title: 'Secure Client Chat', desc: 'End-to-end encrypted messaging with clients.' },
              { icon: '📅', title: 'Hearing Calendar', desc: 'Track court dates and filing deadlines.' },
              { icon: '📄', title: 'Document Vault', desc: 'Secure document repository with version control.' },
              { icon: '🔒', title: 'Role-Based Access', desc: 'Granular permissions for admin and users.' },
              { icon: '📊', title: 'Analytics Dashboard', desc: 'Real-time insights and practice metrics.' },
            ].map((feat, i) => (
              <div key={i} className="p-6 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 hover:border-orange-400/50 transition-all">
                <span className="text-3xl block mb-3">{feat.icon}</span>
                <h3 className="font-semibold text-white mb-2">{feat.title}</h3>
                <p className="text-sm text-slate-400">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lawyer Bio */}
      <section className="py-16 bg-black/30 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <span className="text-5xl block mb-4">⚖️</span>
            <h2 className="text-3xl font-bold text-white mb-2">Nsanzimana Faustin</h2>
            <p className="text-orange-400 font-medium mb-6">Legal Scholar &amp; Private Lawyer</p>
            <p className="text-slate-300 leading-relaxed mb-6">
              Dual LL.M. qualified legal scholar in Public International Law and International Economic
              &amp; Business Law. Published researcher and advocate committed to justice at the highest level.
            </p>
            <div className="flex flex-wrap justify-center gap-3 text-sm text-slate-400">
              <span className="px-3 py-1 bg-white/5 rounded-full border border-white/10">Public International Law</span>
              <span className="px-3 py-1 bg-white/5 rounded-full border border-white/10">Human Rights</span>
              <span className="px-3 py-1 bg-white/5 rounded-full border border-white/10">International Criminal Law</span>
              <span className="px-3 py-1 bg-white/5 rounded-full border border-white/10">Arbitration</span>
              <span className="px-3 py-1 bg-white/5 rounded-full border border-white/10">Legal Research</span>
              <span className="px-3 py-1 bg-white/5 rounded-full border border-white/10">Contract Drafting</span>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Info */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-white mb-8">Get In Touch</h2>
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Email</p>
                <p className="text-sm font-medium text-white">faustinsanzimana47@gmail.com</p>
              </div>
              <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Phone</p>
                <p className="text-sm font-medium text-white">+250 788 341 274</p>
              </div>
              <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Location</p>
                <p className="text-sm font-medium text-white">Kigali, Rwanda</p>
              </div>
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
              <p className="text-sm text-slate-400">Kigali, Rwanda<br />+250 788 341 274<br />faustinsanzimana47@gmail.com</p>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-3">Quick Links</h4>
              <div className="space-y-2 text-sm">
                <Link to="/" className="block text-slate-400 hover:text-orange-400 transition-colors">Home</Link>
                <Link to="/about" className="block text-orange-400 transition-colors">About</Link>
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

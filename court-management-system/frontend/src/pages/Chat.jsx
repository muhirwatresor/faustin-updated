import { useState } from 'react';
import { FiMessageSquare, FiSend, FiUser } from '../components/Icons';

const MOCK_CONTACTS = [
  { id: 1, name: 'Alice Mukamana', role: 'Client', lastMsg: 'Thank you for the update on case #1234', unread: 2, online: true },
  { id: 2, name: 'Jean Pierre Habimana', role: 'Opposing Counsel', lastMsg: 'Please find attached the settlement offer', unread: 0, online: false },
  { id: 3, name: 'Diane Uwimana', role: 'Client', lastMsg: 'When is the next hearing scheduled?', unread: 1, online: true },
];

const MOCK_MESSAGES = [
  { id: 1, from: 'them', text: 'Good morning, I wanted to check on the status of my case.', time: '09:15 AM' },
  { id: 2, from: 'me', text: 'Good morning! Your case is progressing well. The hearing has been scheduled for next Tuesday.', time: '09:20 AM' },
  { id: 3, from: 'them', text: 'That\'s great news. What time should I arrive?', time: '09:22 AM' },
  { id: 4, from: 'me', text: 'Please arrive by 9:00 AM. The courtroom is on the 3rd floor, Room 305.', time: '09:25 AM' },
  { id: 5, from: 'them', text: 'Perfect, I will be there. Thank you!', time: '09:30 AM' },
];

export default function Chat() {
  const [activeChat, setActiveChat] = useState(1);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState(MOCK_MESSAGES);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    setMessages([...messages, { id: Date.now(), from: 'me', text: message, time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) }]);
    setMessage('');
  };

  return (
    <div className="h-[calc(100vh-10rem)] flex gap-0 animate-fade-in">
      {/* Contacts sidebar */}
      <div className="w-72 lg:w-80 bg-white dark:bg-slate-800 rounded-l-xl border border-slate-200 dark:border-slate-700 flex flex-col flex-shrink-0">
        <div className="p-4 border-b border-slate-100 dark:border-slate-700">
          <h2 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            Secure Chat
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">End-to-end encrypted</p>
        </div>
        <div className="flex-1 overflow-y-auto">
          {MOCK_CONTACTS.map(contact => (
            <button
              key={contact.id}
              onClick={() => setActiveChat(contact.id)}
              className={`w-full p-4 flex items-start gap-3 text-left transition-colors border-b border-slate-50 dark:border-slate-700/50 ${
                activeChat === contact.id ? 'bg-blue-50 dark:bg-blue-900/10' : 'hover:bg-slate-50 dark:hover:bg-slate-700/30'
              }`}
            >
              <div className="relative flex-shrink-0">
                <div className="w-10 h-10 rounded-full bg-orange-600 flex items-center justify-center text-white text-sm font-bold">
                  {contact.name.charAt(0)}
                </div>
                {contact.online && <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-blue-500 border-2 border-white dark:border-slate-800 rounded-full" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{contact.name}</p>
                  {contact.unread > 0 && (
                    <span className="w-5 h-5 bg-orange-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center flex-shrink-0">{contact.unread}</span>
                  )}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{contact.role}</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 truncate mt-0.5">{contact.lastMsg}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 flex flex-col bg-white dark:bg-slate-800 rounded-r-xl border border-l-0 border-slate-200 dark:border-slate-700">
        {activeChat ? (
          <>
            <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold">
                {MOCK_CONTACTS.find(c => c.id === activeChat)?.name.charAt(0) || '?'}
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">{MOCK_CONTACTS.find(c => c.id === activeChat)?.name}</p>
                <p className="text-xs text-blue-500">Online</p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map(msg => (
                <div key={msg.id} className={`flex ${msg.from === 'me' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[75%] p-3 rounded-2xl ${msg.from === 'me' ? 'bg-blue-600 text-white rounded-br-md' : 'bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white rounded-bl-md'}`}>
                    <p className="text-sm">{msg.text}</p>
                    <p className={`text-[10px] mt-1 ${msg.from === 'me' ? 'text-blue-200' : 'text-slate-400'}`}>{msg.time}</p>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={sendMessage} className="p-4 border-t border-slate-100 dark:border-slate-700 flex gap-3">
              <input type="text" value={message} onChange={(e) => setMessage(e.target.value)}
                placeholder="Type your message..." className="input-field dark:bg-slate-700 dark:border-slate-600 dark:text-white flex-1" />
              <button type="submit" className="btn-primary px-5 py-2.5">
                Send
              </button>
            </form>
          </>
        ) : (
          <div className="flex items-center justify-center h-full text-slate-400">
            <div className="text-center">
              <FiMessageSquare className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="text-sm">Select a conversation to start chatting</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

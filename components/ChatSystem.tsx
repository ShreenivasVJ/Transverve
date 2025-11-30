import React, { useState, useEffect, useRef } from 'react';
import { User, ChatMessage } from '../types';
import { translateText } from '../services/geminiService';
import { Send, User as UserIcon, Globe } from 'lucide-react';

interface ChatSystemProps {
  currentUser: User;
}

// Mock other users
const OTHER_USERS: User[] = [
  { id: 'u2', name: 'Maria Garcia', role: 'STUDENT', email: 'm@test.com', avatar: 'https://picsum.photos/200/200' },
  { id: 'u3', name: 'Hiroshi Tanaka', role: 'PROFESSIONAL', email: 'h@test.com', avatar: 'https://picsum.photos/201/201' },
];

const ChatSystem: React.FC<ChatSystemProps> = ({ currentUser }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Simulate receiving a message
  useEffect(() => {
    const timer = setTimeout(() => {
        if (messages.length === 0) {
            receiveMockMessage("Hola! ¿Cómo estás?", 'u2', 'es');
        }
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const receiveMockMessage = async (text: string, userId: string, sourceLang: string) => {
    let displayText = text;
    let originalText = undefined;

    // Translate incoming if needed
    if (selectedLanguage !== sourceLang) {
        try {
            const translated = await translateText(text, sourceLang, selectedLanguage);
            originalText = text;
            displayText = translated;
        } catch (e) {
            console.error("Translation failed for incoming message");
        }
    }

    const newUser = OTHER_USERS.find(u => u.id === userId);
    
    setMessages(prev => [...prev, {
        id: Date.now().toString(),
        senderId: userId,
        text: displayText,
        originalText: originalText,
        timestamp: new Date()
    }]);
  };

  const handleSend = () => {
    if (!input.trim()) return;

    const newMessage: ChatMessage = {
        id: Date.now().toString(),
        senderId: currentUser.id,
        text: input, // We assume user sends in their selected language
        timestamp: new Date()
    };

    setMessages(prev => [...prev, newMessage]);
    setInput('');

    // Simulate response after delay
    setTimeout(() => {
        receiveMockMessage("Genial, me encanta esta aplicación.", 'u2', 'es');
    }, 3000);
  };

  return (
    <div className="flex h-[calc(100vh-140px)] bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Sidebar - Users */}
      <div className="w-64 border-r border-slate-100 hidden md:flex flex-col">
        <div className="p-4 border-b border-slate-100 font-bold text-slate-700">Active Users</div>
        <div className="flex-1 overflow-y-auto">
            {OTHER_USERS.map(u => (
                <div key={u.id} className="flex items-center p-4 hover:bg-slate-50 cursor-pointer">
                    <img src={u.avatar} className="w-10 h-10 rounded-full mr-3" />
                    <div>
                        <div className="text-sm font-semibold">{u.name}</div>
                        <div className="text-xs text-slate-500">{u.role}</div>
                    </div>
                </div>
            ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="h-16 border-b border-slate-100 flex items-center justify-between px-6 bg-slate-50/50">
            <span className="font-semibold text-slate-700">Global Classroom</span>
            <div className="flex items-center space-x-2 text-sm text-slate-600">
                <Globe size={16} />
                <span>Translate to:</span>
                <select 
                    value={selectedLanguage}
                    onChange={(e) => setSelectedLanguage(e.target.value)}
                    className="bg-transparent font-bold text-blue-600 focus:outline-none"
                >
                    <option value="en">English</option>
                    <option value="es">Spanish</option>
                    <option value="fr">French</option>
                    <option value="ja">Japanese</option>
                </select>
            </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/30">
            {messages.map(msg => {
                const isMe = msg.senderId === currentUser.id;
                const sender = isMe ? currentUser : OTHER_USERS.find(u => u.id === msg.senderId);
                
                return (
                    <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[70%] rounded-2xl p-4 ${isMe ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-800'}`}>
                            {!isMe && <div className="text-xs font-bold mb-1 opacity-70">{sender?.name}</div>}
                            <div className="text-sm">{msg.text}</div>
                            {msg.originalText && (
                                <div className="mt-2 pt-2 border-t border-black/10 text-xs opacity-70 italic">
                                    Original: {msg.originalText}
                                </div>
                            )}
                            <div className="text-[10px] mt-1 opacity-50 text-right">
                                {msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </div>
                        </div>
                    </div>
                );
            })}
            <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-slate-100 bg-white">
            <div className="flex items-center space-x-2">
                <input 
                    type="text" 
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    placeholder="Type a message..."
                    className="flex-1 p-3 rounded-full border border-slate-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
                <button 
                    onClick={handleSend}
                    className="p-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors"
                >
                    <Send size={20} />
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ChatSystem;

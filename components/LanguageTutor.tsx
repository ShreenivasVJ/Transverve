import React, { useState } from 'react';
import { askTutor } from '../services/geminiService';
import { Sparkles, BookOpen, Send, Lightbulb } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const LanguageTutor: React.FC = () => {
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [context, setContext] = useState('General grammar and vocabulary');

  const handleAsk = async () => {
    if (!query.trim()) return;
    setIsThinking(true);
    setResponse(''); // Clear previous
    try {
      const result = await askTutor(query, context);
      setResponse(result);
    } catch (e) {
      setResponse("I'm having trouble thinking right now. Please try again.");
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-8 rounded-2xl text-white shadow-lg">
        <h2 className="text-3xl font-bold mb-2 flex items-center gap-2">
          <Sparkles className="text-yellow-300" />
          AI Language Tutor
        </h2>
        <p className="text-indigo-100 max-w-2xl">
          I use advanced reasoning to explain complex grammar rules, cultural nuances, and vocabulary differences. Ask me anything!
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Settings / Context */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 h-fit">
          <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
            <BookOpen size={20} className="text-blue-600" />
            Learning Context
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Focus Area</label>
              <select 
                value={context}
                onChange={(e) => setContext(e.target.value)}
                className="w-full p-2 border border-slate-300 rounded-lg text-sm"
              >
                <option>General grammar and vocabulary</option>
                <option>Business communication</option>
                <option>Slang and informal speech</option>
                <option>Academic writing</option>
                <option>Travel survival phrases</option>
              </select>
            </div>
            <div className="p-4 bg-blue-50 rounded-lg text-sm text-blue-800">
              <p className="flex items-start gap-2">
                <Lightbulb size={16} className="mt-0.5 shrink-0" />
                <span>Tip: Ask "Why do we use 'ser' vs 'estar'?" or "Explain the subjunctive mood in French."</span>
              </p>
            </div>
          </div>
        </div>

        {/* Chat Area */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white p-6 rounded-xl border border-slate-200 min-h-[400px] max-h-[600px] overflow-y-auto flex flex-col">
            {response ? (
              <div className="prose prose-slate max-w-none">
                <ReactMarkdown>{response}</ReactMarkdown>
              </div>
            ) : isThinking ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-400 space-y-4">
                <div className="relative w-16 h-16">
                  <div className="absolute inset-0 border-4 border-slate-200 rounded-full"></div>
                  <div className="absolute inset-0 border-4 border-purple-500 rounded-full border-t-transparent animate-spin"></div>
                </div>
                <p className="font-medium animate-pulse">Thinking deeply...</p>
                <span className="text-xs bg-slate-100 px-2 py-1 rounded">Budget: 32k tokens</span>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-400">
                <Sparkles size={48} className="mb-4 text-slate-200" />
                <p>Enter a question to start learning.</p>
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <input 
              type="text" 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
              placeholder="Ask a difficult language question..."
              className="flex-1 p-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 shadow-sm"
            />
            <button 
              onClick={handleAsk}
              disabled={isThinking || !query}
              className="px-6 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md transition-colors disabled:opacity-50"
            >
              <Send size={24} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LanguageTutor;

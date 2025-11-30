import React, { useState, useRef } from 'react';
import { SUPPORTED_LANGUAGES } from '../types';
import { translateText, generateSpeech } from '../services/geminiService';
import { ArrowRightLeft, Volume2, Copy, FileText, Check, Loader2, X, Languages } from 'lucide-react';

const TranslationModule: React.FC = () => {
  const [sourceText, setSourceText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [sourceLang, setSourceLang] = useState('en');
  const [targetLang, setTargetLang] = useState('es');
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeTab, setActiveTab] = useState<'text' | 'document'>('text');

  const handleTranslate = async () => {
    if (!sourceText.trim()) return;
    setIsLoading(true);
    try {
      const result = await translateText(sourceText, sourceLang, targetLang);
      setTranslatedText(result);
    } catch (error) {
      console.error(error);
      setTranslatedText("Error during translation. Please check your connection.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleTTS = async (text: string) => {
    if (!text) return;
    setIsSpeaking(true);
    try {
      const audioBuffer = await generateSpeech(text);
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const buffer = await audioContext.decodeAudioData(audioBuffer);
      const source = audioContext.createBufferSource();
      source.buffer = buffer;
      source.connect(audioContext.destination);
      source.onended = () => setIsSpeaking(false);
      source.start(0);
    } catch (error) {
      console.error("TTS Error", error);
      setIsSpeaking(false);
    }
  };

  const handleSwapLanguages = () => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setSourceText(translatedText);
    setTranslatedText(sourceText);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const text = event.target?.result as string;
      setSourceText(text); // Load into source text for translation
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800">Translator</h2>
        <div className="flex bg-white rounded-lg p-1 border border-slate-200 shadow-sm">
          <button 
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'text' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-50'}`}
            onClick={() => setActiveTab('text')}
          >
            Text
          </button>
          <button 
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'document' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-50'}`}
            onClick={() => setActiveTab('document')}
          >
            Documents
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {/* Language Controls */}
        <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/50">
          <select 
            value={sourceLang}
            onChange={(e) => setSourceLang(e.target.value)}
            className="bg-transparent font-semibold text-slate-700 focus:outline-none cursor-pointer"
          >
            {SUPPORTED_LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.name}</option>)}
          </select>

          <button 
            onClick={handleSwapLanguages}
            className="p-2 hover:bg-slate-200 rounded-full text-slate-500 transition-colors"
          >
            <ArrowRightLeft size={20} />
          </button>

          <select 
            value={targetLang}
            onChange={(e) => setTargetLang(e.target.value)}
            className="bg-transparent font-semibold text-blue-600 focus:outline-none cursor-pointer"
          >
            {SUPPORTED_LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.name}</option>)}
          </select>
        </div>

        {/* Input/Output Areas */}
        <div className="grid grid-cols-1 md:grid-cols-2 h-[400px] md:h-[500px]">
          {/* Source */}
          <div className="p-6 border-b md:border-b-0 md:border-r border-slate-100 relative group">
            {activeTab === 'document' && !sourceText && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/90 z-10">
                <FileText size={48} className="text-slate-300 mb-4" />
                <p className="text-slate-500 mb-4">Upload .txt or .md file to translate</p>
                <input 
                  type="file" 
                  accept=".txt,.md" 
                  onChange={handleFileUpload} 
                  className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
              </div>
            )}
            <textarea 
              className="w-full h-full resize-none outline-none text-lg text-slate-700 bg-transparent placeholder-slate-400"
              placeholder="Enter text here..."
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
            />
            <div className="absolute bottom-4 left-6 text-xs text-slate-400">
              {sourceText.length} chars
            </div>
            {sourceText && (
              <button 
                onClick={() => setSourceText('')}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            )}
          </div>

          {/* Target */}
          <div className="p-6 bg-slate-50/30 relative">
            {isLoading ? (
              <div className="flex h-full items-center justify-center text-blue-600">
                <Loader2 className="animate-spin" size={32} />
              </div>
            ) : (
              <>
                <div className="w-full h-full text-lg text-slate-800 whitespace-pre-wrap overflow-y-auto">
                  {translatedText || <span className="text-slate-400 italic">Translation will appear here...</span>}
                </div>
                {translatedText && (
                  <div className="absolute bottom-4 right-6 flex items-center space-x-2">
                    <button 
                      onClick={() => handleTTS(translatedText)}
                      disabled={isSpeaking}
                      className={`p-2 rounded-full transition-colors ${isSpeaking ? 'bg-blue-100 text-blue-600' : 'hover:bg-slate-200 text-slate-500'}`}
                    >
                      <Volume2 size={20} />
                    </button>
                    <button 
                      onClick={() => navigator.clipboard.writeText(translatedText)}
                      className="p-2 hover:bg-slate-200 rounded-full text-slate-500 transition-colors"
                    >
                      <Copy size={20} />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      
      <div className="flex justify-end">
        <button
          onClick={handleTranslate}
          disabled={isLoading || !sourceText}
          className="px-8 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl shadow-lg shadow-blue-600/20 transition-all flex items-center space-x-2"
        >
          {isLoading ? <Loader2 className="animate-spin" /> : <Languages size={20} />}
          <span>Translate</span>
        </button>
      </div>
    </div>
  );
};

export default TranslationModule;
import React, { useState } from 'react';
import { generateImage, generateVideo, analyzeImage, searchWeb } from '../services/geminiService';
import { Image, Video, Search, Loader2, Sparkles, AlertCircle } from 'lucide-react';

const MediaLab: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'image_gen' | 'video_gen' | 'analysis'>('image_gen');
  
  // States
  const [prompt, setPrompt] = useState('');
  const [resultMedia, setResultMedia] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [analysisFile, setAnalysisFile] = useState<File | null>(null);
  const [analysisResult, setAnalysisResult] = useState('');
  
  // Options
  const [aspectRatio, setAspectRatio] = useState('1:1'); // Default for image

  // Veo Key Selection
  const checkVeoKey = async () => {
    if (activeTab === 'video_gen' && (window as any).aistudio) {
        const hasKey = await (window as any).aistudio.hasSelectedApiKey();
        if (!hasKey) {
            await (window as any).aistudio.openSelectKey();
            // Force re-init of service if needed, but for now we assume global process.env or re-injection handled by lib
        }
    }
  };

  const handleGenerate = async () => {
    if (!prompt) return;
    setIsLoading(true);
    setResultMedia('');
    try {
        if (activeTab === 'image_gen') {
            const res = await generateImage(prompt, aspectRatio);
            setResultMedia(res);
        } else if (activeTab === 'video_gen') {
            await checkVeoKey();
            // Veo supports 16:9 or 9:16
            const veoRatio = aspectRatio === '16:9' || aspectRatio === '9:16' ? aspectRatio : '16:9';
            const res = await generateVideo(prompt, veoRatio as any);
            setResultMedia(res);
        }
    } catch (e) {
        console.error(e);
        alert('Generation failed. Ensure you have quota or correct permissions.');
    } finally {
        setIsLoading(false);
    }
  };

  const handleAnalyze = async () => {
    if (!analysisFile) return;
    setIsLoading(true);
    try {
        const res = await analyzeImage(analysisFile, prompt);
        setAnalysisResult(res);
    } catch (e) {
        console.error(e);
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Sparkles className="text-purple-600" />
            Media Lab
        </h2>

        {/* Tabs */}
        <div className="flex space-x-4 border-b border-slate-200">
            {[
                { id: 'image_gen', label: 'Image Generation', icon: Image },
                { id: 'video_gen', label: 'Veo Video', icon: Video },
                { id: 'analysis', label: 'Visual Analysis', icon: Search },
            ].map(tab => (
                <button
                    key={tab.id}
                    onClick={() => { setActiveTab(tab.id as any); setPrompt(''); setResultMedia(''); }}
                    className={`flex items-center space-x-2 py-3 px-1 border-b-2 transition-colors ${
                        activeTab === tab.id 
                        ? 'border-blue-600 text-blue-600' 
                        : 'border-transparent text-slate-500 hover:text-slate-700'
                    }`}
                >
                    <tab.icon size={18} />
                    <span className="font-medium">{tab.label}</span>
                </button>
            ))}
        </div>

        {/* Content */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm min-h-[400px]">
            {activeTab === 'analysis' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                        <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:bg-slate-50 transition-colors">
                            <input 
                                type="file" 
                                accept="image/*"
                                onChange={(e) => setAnalysisFile(e.target.files?.[0] || null)}
                                className="hidden" 
                                id="file-upload"
                            />
                            <label htmlFor="file-upload" className="cursor-pointer block">
                                <Search size={48} className="mx-auto text-slate-300 mb-4" />
                                <span className="text-blue-600 font-semibold">Click to upload image</span>
                                <p className="text-xs text-slate-400 mt-2">Supports JPG, PNG</p>
                            </label>
                            {analysisFile && <p className="mt-4 font-semibold text-slate-700">{analysisFile.name}</p>}
                        </div>
                        <textarea
                            value={prompt}
                            onChange={e => setPrompt(e.target.value)}
                            placeholder="Ask something about the image (optional)..."
                            className="w-full p-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            rows={3}
                        />
                        <button
                            onClick={handleAnalyze}
                            disabled={!analysisFile || isLoading}
                            className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
                        >
                            {isLoading ? 'Analyzing...' : 'Analyze Image'}
                        </button>
                    </div>
                    <div className="bg-slate-50 rounded-xl p-6 overflow-y-auto max-h-[500px]">
                        <h4 className="font-bold text-slate-700 mb-2">Analysis Result</h4>
                        {analysisResult ? (
                            <p className="text-slate-600 whitespace-pre-wrap">{analysisResult}</p>
                        ) : (
                            <p className="text-slate-400 italic">Result will appear here...</p>
                        )}
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="md:col-span-1 space-y-6">
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">Prompt</label>
                            <textarea
                                value={prompt}
                                onChange={e => setPrompt(e.target.value)}
                                placeholder={`Describe the ${activeTab === 'image_gen' ? 'image' : 'video'} you want to create...`}
                                className="w-full h-32 p-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                            />
                        </div>
                        
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">Aspect Ratio</label>
                            <div className="grid grid-cols-3 gap-2">
                                {activeTab === 'image_gen' 
                                    ? ['1:1', '3:4', '4:3', '16:9'].map(r => (
                                        <button 
                                            key={r} 
                                            onClick={() => setAspectRatio(r)}
                                            className={`py-2 text-xs rounded border ${aspectRatio === r ? 'bg-blue-50 border-blue-500 text-blue-700' : 'border-slate-200 text-slate-600'}`}
                                        >
                                            {r}
                                        </button>
                                      ))
                                    : ['16:9', '9:16'].map(r => (
                                        <button 
                                            key={r} 
                                            onClick={() => setAspectRatio(r)}
                                            className={`py-2 text-xs rounded border ${aspectRatio === r ? 'bg-blue-50 border-blue-500 text-blue-700' : 'border-slate-200 text-slate-600'}`}
                                        >
                                            {r}
                                        </button>
                                      ))
                                }
                            </div>
                        </div>

                        {activeTab === 'video_gen' && (
                             <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-lg text-xs text-yellow-800 flex gap-2">
                                <AlertCircle size={16} className="shrink-0" />
                                Veo generation requires a paid billing project key. You may be prompted to select one.
                             </div>
                        )}

                        <button
                            onClick={handleGenerate}
                            disabled={!prompt || isLoading}
                            className="w-full py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            {isLoading ? <Loader2 className="animate-spin" /> : <Sparkles size={18} />}
                            Generate
                        </button>
                    </div>

                    <div className="md:col-span-2 bg-slate-900 rounded-xl flex items-center justify-center relative overflow-hidden min-h-[300px]">
                        {isLoading && (
                            <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white z-10">
                                <Loader2 className="animate-spin mb-2" size={32} />
                                <p>Creating magic...</p>
                            </div>
                        )}
                        
                        {resultMedia ? (
                            activeTab === 'video_gen' ? (
                                <video src={resultMedia} controls className="max-w-full max-h-full" />
                            ) : (
                                <img src={resultMedia} alt="Generated" className="max-w-full max-h-full object-contain" />
                            )
                        ) : (
                            <div className="text-slate-500 text-center">
                                <Sparkles size={48} className="mx-auto mb-4 opacity-20" />
                                <p>Your creation will appear here</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    </div>
  );
};

export default MediaLab;

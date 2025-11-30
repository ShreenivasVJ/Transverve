import React, { useEffect, useRef, useState } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";
import { Mic, MicOff, Volume2, Activity, Wifi } from 'lucide-react';
import { base64ToUint8Array, decodeAudioData, arrayBufferToBase64 } from '../services/geminiService';

// We define a simpler local interface for the component state
type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

const LiveConversation: React.FC = () => {
  const [status, setStatus] = useState<ConnectionStatus>('disconnected');
  const [isMuted, setIsMuted] = useState(false);
  const [volumeLevel, setVolumeLevel] = useState(0); // For visualizing audio
  
  // Refs for audio processing
  const audioContextRef = useRef<AudioContext | null>(null);
  const inputContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  
  // Ref for the active session promise
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  // Keep track of the actual session object to close it later
  const sessionObjectRef = useRef<any>(null);

  const startSession = async () => {
    try {
      setStatus('connecting');
      
      // Initialize Audio Contexts
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      inputContextRef.current = new AudioContextClass({ sampleRate: 16000 });
      audioContextRef.current = new AudioContextClass({ sampleRate: 24000 });
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const apiKey = process.env.API_KEY || '';
      const ai = new GoogleGenAI({ apiKey });

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
          },
          systemInstruction: 'You are a helpful, multilingual translator assistant named TransVerve. You help users practice languages.',
        },
        callbacks: {
          onopen: () => {
            console.log('Live Session Opened');
            setStatus('connected');
            setupAudioInput(stream, sessionPromise);
          },
          onmessage: async (message: LiveServerMessage) => {
             handleServerMessage(message);
          },
          onclose: () => {
            console.log('Live Session Closed');
            setStatus('disconnected');
            cleanup();
          },
          onerror: (err) => {
            console.error('Live Session Error', err);
            setStatus('error');
            cleanup();
          }
        }
      });
      
      sessionPromiseRef.current = sessionPromise;
      // Capture the session object once resolved
      sessionPromise.then(sess => {
          sessionObjectRef.current = sess;
      });

    } catch (err) {
      console.error("Failed to start session:", err);
      setStatus('error');
    }
  };

  const setupAudioInput = (stream: MediaStream, sessionPromise: Promise<any>) => {
    if (!inputContextRef.current) return;
    
    const context = inputContextRef.current;
    const source = context.createMediaStreamSource(stream);
    const processor = context.createScriptProcessor(4096, 1, 1);
    
    processor.onaudioprocess = (e) => {
      if (isMuted) return;
      
      const inputData = e.inputBuffer.getChannelData(0);
      
      // Simple volume meter logic
      let sum = 0;
      for(let i=0; i<inputData.length; i++) sum += inputData[i] * inputData[i];
      setVolumeLevel(Math.sqrt(sum / inputData.length) * 100);

      // Create PCM Blob (16-bit)
      const l = inputData.length;
      const int16 = new Int16Array(l);
      for (let i = 0; i < l; i++) {
        int16[i] = inputData[i] * 32768;
      }
      
      const blob = {
        data: arrayBufferToBase64(int16.buffer),
        mimeType: 'audio/pcm;rate=16000'
      };

      sessionPromise.then(session => {
        session.sendRealtimeInput({ media: blob });
      });
    };

    source.connect(processor);
    processor.connect(context.destination);
    
    sourceRef.current = source;
    processorRef.current = processor;
  };

  const handleServerMessage = async (message: LiveServerMessage) => {
    // Check for Audio
    const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
    if (base64Audio && audioContextRef.current) {
        const ctx = audioContextRef.current;
        nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
        
        try {
            const audioBuffer = await decodeAudioData(
                base64ToUint8Array(base64Audio),
                ctx,
                24000,
                1
            );
            
            const source = ctx.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(ctx.destination);
            
            source.addEventListener('ended', () => {
                sourcesRef.current.delete(source);
            });
            
            source.start(nextStartTimeRef.current);
            nextStartTimeRef.current += audioBuffer.duration;
            sourcesRef.current.add(source);
            
        } catch (err) {
            console.error("Audio decode error", err);
        }
    }
    
    // Check for Interruption
    if (message.serverContent?.interrupted) {
        sourcesRef.current.forEach(s => s.stop());
        sourcesRef.current.clear();
        nextStartTimeRef.current = 0;
    }
  };

  const cleanup = () => {
    if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
    }
    if (processorRef.current && sourceRef.current) {
        sourceRef.current.disconnect();
        processorRef.current.disconnect();
    }
    if (inputContextRef.current) inputContextRef.current.close();
    if (audioContextRef.current) audioContextRef.current.close();
    
    // Close live session
    if (sessionObjectRef.current) {
        // Unfortunately specific close method might not be exposed on the interface cleanly in all versions, 
        // but typically session.close() if available or just dropping the connection.
        // We rely on 'onclose' callback logic.
    }
    
    setVolumeLevel(0);
  };
  
  // Stop session manually
  const stopSession = () => {
     // Trigger cleanup which stops tracks
     cleanup(); 
     setStatus('disconnected');
  };

  useEffect(() => {
    return () => cleanup();
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-8">
        <div className="text-center space-y-4">
            <h2 className="text-3xl font-bold text-slate-800">Live Conversation</h2>
            <p className="text-slate-500 max-w-md mx-auto">
                Practice your pronunciation and conversational skills with Gemini Live. 
                Speak naturally in any supported language.
            </p>
        </div>

        {/* Status Indicator */}
        <div className={`
            w-64 h-64 rounded-full flex items-center justify-center relative transition-all duration-500
            ${status === 'connected' ? 'bg-blue-50' : 'bg-slate-100'}
        `}>
            {/* Ripple Effect when speaking */}
            {status === 'connected' && (
                <div 
                    className="absolute inset-0 rounded-full border-4 border-blue-200 animate-ping opacity-20"
                    style={{ animationDuration: volumeLevel > 1 ? '1s' : '0s' }}
                />
            )}
            
            <div className={`
                w-48 h-48 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300
                ${status === 'connected' ? 'bg-gradient-to-br from-blue-500 to-indigo-600' : 'bg-slate-300'}
                ${status === 'error' ? 'bg-red-400' : ''}
            `}>
                {status === 'connecting' ? (
                    <Activity className="text-white animate-spin" size={64} />
                ) : status === 'connected' ? (
                    <div className="text-white flex flex-col items-center">
                        <Volume2 size={64} className={volumeLevel > 5 ? 'animate-pulse' : ''} />
                        <span className="mt-4 font-semibold tracking-wider">LISTENING</span>
                    </div>
                ) : (
                    <MicOff className="text-slate-500" size={64} />
                )}
            </div>
        </div>

        {/* Controls */}
        <div className="flex items-center space-x-6">
            {status === 'disconnected' || status === 'error' ? (
                <button 
                    onClick={startSession}
                    className="flex items-center space-x-2 px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-full font-bold text-lg shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all"
                >
                    <Mic size={24} />
                    <span>Start Conversation</span>
                </button>
            ) : (
                <>
                    <button 
                        onClick={() => setIsMuted(!isMuted)}
                        className={`p-4 rounded-full border-2 ${isMuted ? 'border-red-500 text-red-500 bg-red-50' : 'border-slate-300 text-slate-600 hover:bg-slate-100'}`}
                    >
                        {isMuted ? <MicOff size={24} /> : <Mic size={24} />}
                    </button>
                    <button 
                        onClick={stopSession}
                        className="px-8 py-3 bg-red-500 hover:bg-red-600 text-white rounded-full font-semibold shadow-lg transition-colors"
                    >
                        End Call
                    </button>
                </>
            )}
        </div>
        
        {status === 'error' && (
            <p className="text-red-500">Connection failed. Please try again.</p>
        )}
    </div>
  );
};

export default LiveConversation;

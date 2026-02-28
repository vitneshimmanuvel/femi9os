
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Sparkles, Image as ImageIcon, Video, Mic, Search, Globe, ChevronRight, Play, Loader2, Key } from 'lucide-react';
import { geminiService, audioUtils } from '../services/gemini';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';

const AIInnovationLab: React.FC = () => {
  const [activeTool, setActiveTool] = useState<'image' | 'video' | 'search' | 'voice'>('image');
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  // Key Selection State
  const [hasApiKey, setHasApiKey] = useState(false);

  useEffect(() => {
    const checkKey = async () => {
      if ((window as any).aistudio?.hasSelectedApiKey) {
        const has = await (window as any).aistudio.hasSelectedApiKey();
        setHasApiKey(has);
      } else {
        // Fallback for demo environment if not in specific container
        setHasApiKey(true);
      }
    };
    checkKey();
  }, []);

  const handleOpenKeySelector = async () => {
    if ((window as any).aistudio?.openSelectKey) {
      await (window as any).aistudio.openSelectKey();
      setHasApiKey(true); // Proceed as per instruction race condition handling
    }
  };

  const handleGenerateImage = async () => {
    if (!prompt) return;
    setLoading(true);
    try {
      const url = await geminiService.generateAdImage(prompt, '16:9', '1K');
      setResult(url);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateVideo = async () => {
    if (!prompt) return;
    setLoading(true);
    setResult(null);
    try {
      const videoUrl = await geminiService.generatePromoVideo(prompt, '16:9');
      setResult(videoUrl);
    } catch (e) {
      console.error(e);
      alert("Video generation failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!prompt) return;
    setLoading(true);
    try {
      const data = await geminiService.searchMarketTrends(prompt);
      setResult(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">AI Innovation Lab</h2>
          <p className="text-gray-500">Supercharge Femi9 branding with Google Gemini multimodal intelligence.</p>
        </div>
        {!hasApiKey && (
          <button 
            onClick={handleOpenKeySelector}
            className="flex items-center gap-2 px-4 py-2 bg-amber-100 text-amber-700 rounded-lg font-medium hover:bg-amber-200 transition-colors"
          >
            <Key size={18} />
            Connect API Key
          </button>
        )}
      </div>

      <div className="flex gap-2 bg-white p-1 rounded-2xl border border-gray-100 shadow-sm w-fit">
        <ToolTab active={activeTool === 'image'} onClick={() => {setActiveTool('image'); setResult(null);}} icon={ImageIcon} label="Imagen 3 Pro" />
        <ToolTab active={activeTool === 'video'} onClick={() => {setActiveTool('video'); setResult(null);}} icon={Video} label="Veo 3.1" />
        <ToolTab active={activeTool === 'search'} onClick={() => {setActiveTool('search'); setResult(null);}} icon={Globe} label="Search Grounding" />
        <ToolTab active={activeTool === 'voice'} onClick={() => {setActiveTool('voice'); setResult(null);}} icon={Mic} label="Live Voice" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-xl">
            <h3 className="text-xl font-bold mb-4">
              {activeTool === 'image' ? 'Generate High-Quality Product Ads' : 
               activeTool === 'video' ? 'Animate Branding Concepts' : 
               activeTool === 'search' ? 'Market Intelligence' : 'Voice Interaction'}
            </h3>
            
            {activeTool === 'voice' ? (
              <LiveVoiceSession />
            ) : (
              <>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={
                    activeTool === 'image' ? "E.g., A premium artistic advertisement for Femi9 pads featuring soft cotton and fresh citrus accents, 8k resolution..." :
                    activeTool === 'video' ? "E.g., Slow cinematic flyover of an eco-friendly factory producing organic cotton products, soft sunlight..." :
                    "What are the latest sustainability trends in feminine hygiene in India?"
                  }
                  className="w-full h-40 p-4 bg-gray-50 rounded-2xl border border-gray-100 focus:ring-2 focus:ring-[#004a2d] outline-none transition-all resize-none mb-6"
                />
                
                <button
                  disabled={loading || !prompt}
                  onClick={activeTool === 'image' ? handleGenerateImage : activeTool === 'video' ? handleGenerateVideo : handleSearch}
                  className="w-full py-4 bg-[#004a2d] text-white rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-[#003621] disabled:opacity-50 transition-all shadow-lg"
                >
                  {loading ? <Loader2 className="animate-spin" /> : <Sparkles />}
                  {loading ? 'Processing with Gemini...' : 'Generate with Gemini'}
                </button>
              </>
            )}
          </div>
          
          <div className="bg-amber-50 border border-amber-100 p-6 rounded-2xl">
            <h4 className="flex items-center gap-2 text-amber-800 font-bold mb-2">
              <Sparkles size={18} /> Tip for Better Results
            </h4>
            <p className="text-amber-700 text-sm">
              Use descriptive language. Instead of "organic pads", try "Macro photography of an organic cotton sanitary pad on a bed of fresh jasmine flowers, natural soft lighting."
            </p>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-gray-100 shadow-xl flex flex-col min-h-[500px] overflow-hidden">
          <div className="p-6 border-b border-gray-50 bg-gray-50/50 flex items-center justify-between">
            <span className="font-bold text-gray-700">Output Preview</span>
            {loading && <span className="text-xs font-medium text-[#004a2d] animate-pulse">Computing Multimodal Data...</span>}
          </div>
          
          <div className="flex-1 flex items-center justify-center p-8 bg-gray-50">
            {loading ? (
              <div className="text-center space-y-4">
                <Loader2 size={48} className="animate-spin text-[#004a2d] mx-auto" />
                <p className="text-gray-500 font-medium">Gemini is synthesizing your request...</p>
                {activeTool === 'video' && <p className="text-xs text-amber-600">Video generation may take 1-3 minutes. Please wait.</p>}
              </div>
            ) : result ? (
              <div className="w-full animate-in zoom-in-95 duration-500">
                {activeTool === 'image' && <img src={result} className="w-full rounded-2xl shadow-2xl" alt="Gemini Output" />}
                {activeTool === 'video' && <video src={result} controls autoPlay className="w-full rounded-2xl shadow-2xl" />}
                {activeTool === 'search' && (
                  <div className="prose prose-sm max-w-none space-y-6">
                    <div className="p-6 bg-white rounded-2xl border border-gray-200">
                      <p className="whitespace-pre-wrap leading-relaxed">{result.text}</p>
                    </div>
                    {result.sources.length > 0 && (
                      <div className="space-y-2">
                        <h5 className="font-bold flex items-center gap-2 text-gray-700">
                          <Globe size={16} /> Grounded Sources
                        </h5>
                        <div className="grid grid-cols-1 gap-2">
                          {result.sources.map((chunk: any, i: number) => (
                            chunk.web && (
                              <a key={i} href={chunk.web.uri} target="_blank" rel="noreferrer" className="flex items-center justify-between p-3 bg-white border border-gray-100 rounded-xl hover:border-[#004a2d] transition-colors group">
                                <div className="flex flex-col">
                                  <span className="text-xs font-bold text-gray-900 line-clamp-1">{chunk.web.title}</span>
                                  <span className="text-[10px] text-gray-400 line-clamp-1">{chunk.web.uri}</span>
                                </div>
                                <ChevronRight size={14} className="text-gray-300 group-hover:text-[#004a2d]" />
                              </a>
                            )
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center text-gray-300">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  {activeTool === 'image' ? <ImageIcon size={40} /> : activeTool === 'video' ? <Video size={40} /> : activeTool === 'search' ? <Search size={40} /> : <Mic size={40} />}
                </div>
                <p className="font-medium">Output will appear here</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const ToolTab: React.FC<{ active: boolean; onClick: () => void; icon: any; label: string }> = ({ active, onClick, icon: Icon, label }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-6 py-3 rounded-xl transition-all font-bold ${
      active ? 'bg-[#004a2d] text-white shadow-lg' : 'text-gray-500 hover:bg-gray-50'
    }`}
  >
    <Icon size={18} />
    <span>{label}</span>
  </button>
);

const LiveVoiceSession: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const startSession = async () => {
    setIsActive(true);
    // Create Gemini instance right before use
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
    
    audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Store the session promise as per coding guidelines to avoid race conditions.
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            const source = inputCtx.createMediaStreamSource(stream);
            const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const int16 = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i++) int16[i] = inputData[i] * 32768;
              
              // CRITICAL: Always use the session promise to send data to avoid stale closures.
              sessionPromise.then((session) => {
                session.sendRealtimeInput({ 
                  media: { 
                    data: audioUtils.encode(new Uint8Array(int16.buffer)), 
                    mimeType: 'audio/pcm;rate=16000' 
                  }
                });
              });
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputCtx.destination);
          },
          onmessage: async (msg: LiveServerMessage) => {
            const base64Audio = msg.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (base64Audio && audioContextRef.current) {
              const ctx = audioContextRef.current;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              const buffer = await audioUtils.decodeAudioData(audioUtils.decode(base64Audio), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = buffer;
              source.connect(ctx.destination);
              
              // Handle model turn interruption.
              if (msg.serverContent?.interrupted) {
                for (const s of sourcesRef.current) {
                  s.stop();
                }
                sourcesRef.current.clear();
                nextStartTimeRef.current = 0;
                return;
              }

              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              sourcesRef.current.add(source);
              source.onended = () => {
                sourcesRef.current.delete(source);
              };
            }
          },
          onclose: () => setIsActive(false),
          onerror: (e) => console.error("Live API Error", e)
        },
        config: {
          responseModalities: [Modality.AUDIO],
          systemInstruction: "You are the Femi9 Live Agent. Speak naturally and helpfully about our period care products."
        }
      });
      
      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error(err);
      setIsActive(false);
    }
  };

  const stopSession = () => {
    if (sessionRef.current) {
      sessionRef.current.close();
      sessionRef.current = null;
    }
    setIsActive(false);
  };

  return (
    <div className="flex flex-col items-center justify-center py-10 space-y-6">
      <div className={`w-32 h-32 rounded-full flex items-center justify-center transition-all duration-500 ${isActive ? 'bg-[#004a2d] scale-110 shadow-[0_0_40px_rgba(0,74,45,0.4)]' : 'bg-gray-100'}`}>
        <Mic size={48} className={isActive ? 'text-white animate-pulse' : 'text-gray-400'} />
      </div>
      <div className="text-center">
        <h4 className="font-bold text-lg">{isActive ? 'Session Active' : 'Start Voice Conversation'}</h4>
        <p className="text-sm text-gray-500">{isActive ? 'Listening and responding in real-time...' : 'Click below to talk to Femi9 Live Assistant'}</p>
      </div>
      <button
        onClick={isActive ? stopSession : startSession}
        className={`px-10 py-4 rounded-2xl font-bold transition-all ${isActive ? 'bg-rose-500 text-white hover:bg-rose-600' : 'bg-[#004a2d] text-white hover:bg-[#003621]'}`}
      >
        {isActive ? 'End Conversation' : 'Connect Now'}
      </button>
    </div>
  );
};

export default AIInnovationLab;

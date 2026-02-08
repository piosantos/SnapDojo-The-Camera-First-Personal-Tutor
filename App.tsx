import React, { useState } from 'react';
import { Settings, ChevronDown, ChevronUp, Zap, Hexagon, Terminal, Loader2, BrainCircuit, Volume2 } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { DojoMode, ImageState, LessonData } from './types';
import { CameraFeed } from './components/CameraFeed';
import { ImagePreview } from './components/ImagePreview';
import { QuizCard } from './components/QuizCard';

const App: React.FC = () => {
  // State
  const [mode, setMode] = useState<DojoMode>(DojoMode.HYPE_MAN);
  const [isContextOpen, setIsContextOpen] = useState<boolean>(false);
  const [contextText, setContextText] = useState<string>('');
  const [activeImage, setActiveImage] = useState<ImageState | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [lessonData, setLessonData] = useState<LessonData | null>(null);

  // Handlers
  const handleCapture = (dataUrl: string, source: 'camera' | 'upload') => {
    setActiveImage({
      dataUrl,
      source,
      timestamp: Date.now()
    });
    // Reset lesson when image changes
    setLessonData(null);
  };

  const handleClearImage = () => {
    setActiveImage(null);
    setLessonData(null);
  };

  const safeParse = (text: string): LessonData => {
    // Regex to find the first JSON object in the string (handles markdown code blocks)
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("No JSON found in response");
    }
    try {
      return JSON.parse(jsonMatch[0]);
    } catch (e) {
      throw new Error("JSON parse failed");
    }
  };

  const handleSpeak = (text: string) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 1.1; 
    
    // Better voice selection
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => 
      v.name.includes('Google') || 
      v.name.includes('Premium') || 
      v.name.includes('Natural')
    );
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    window.speechSynthesis.speak(utterance);
  };

  const handleGenerate = async () => {
    if (!activeImage?.dataUrl) return;

    setIsLoading(true);
    setLessonData(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      // Prepare Image Part
      // activeImage.dataUrl is "data:image/jpeg;base64,..."
      const [mimeTypePrefix, base64Data] = activeImage.dataUrl.split(';base64,');
      const mimeType = mimeTypePrefix.split(':')[1] || 'image/jpeg';

      const prompt = `
        Curriculum Context: ${contextText || "None provided."}
        Mode: ${mode}
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: mimeType,
                data: base64Data
              }
            },
            {
              text: prompt
            }
          ]
        },
        config: {
          systemInstruction: `You are an expert tutor. Analyze the image deeply. Ground your answer in the Curriculum Context if provided. Adjust tone to ${mode}. Output STRICT JSON only. No markdown. Schema:
{
  "topic": "string (Main Concept)",
  "explanation": "string (2 paragraphs, clear and adapted to Mode)",
  "analogy": "string (A creative real-world analogy)",
  "quiz": [
    {"question": "string", "options": ["A", "B", "C"], "correct_idx": 0}
  ] (Generate exactly 3 distinct quiz questions),
  "audio_script": "string (A 30-word energetic summary for TTS)"
}

correct_idx must be an integer (0, 1, or 2).`,
          thinkingConfig: { thinkingBudget: 1024 }
        }
      });

      const generatedText = response.text;
      
      if (!generatedText) {
        throw new Error("Empty response from Sensei.");
      }

      const parsedData = safeParse(generatedText);
      setLessonData(parsedData);

    } catch (error) {
      console.error("Generation failed:", error);
      alert('Sensei blinked. Try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cyber-dark text-cyan-400 selection:bg-cyan-500/30 selection:text-cyan-100 pb-20">
      
      {/* --- HEADER --- */}
      <header className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-md border-b border-cyan-900/50 shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Hexagon className="w-8 h-8 text-cyan-500 fill-cyan-500/20" />
            <h1 className="font-display text-2xl font-bold tracking-wider bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
              SnapDojo
            </h1>
          </div>

          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-purple-600 rounded blur opacity-20 group-hover:opacity-40 transition-opacity" />
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as DojoMode)}
              disabled={isLoading}
              className="relative bg-slate-900 border border-cyan-700 text-cyan-300 text-sm rounded px-3 py-1.5 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 cursor-pointer font-mono uppercase tracking-wide disabled:opacity-50"
            >
              {Object.values(DojoMode).map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pt-8 space-y-8">
        
        {/* --- CONTEXT AREA --- */}
        <section className="bg-slate-900/50 border border-cyan-900/30 rounded-lg overflow-hidden transition-all duration-300">
          <button 
            onClick={() => setIsContextOpen(!isContextOpen)}
            className="w-full flex items-center justify-between px-4 py-3 bg-slate-900 hover:bg-slate-800 border-b border-cyan-900/20 transition-colors"
          >
            <div className="flex items-center gap-2 text-cyan-500">
              <Terminal className="w-4 h-4" />
              <span className="font-mono text-sm tracking-wider font-semibold">
                SYSTEM CONTEXT <span className="text-cyan-700 font-normal ml-2">// OPTIONAL</span>
              </span>
            </div>
            {isContextOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          
          <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isContextOpen ? 'max-h-60 opacity-100' : 'max-h-0 opacity-0'}`}>
            <div className="p-4">
              <textarea
                value={contextText}
                onChange={(e) => setContextText(e.target.value)}
                placeholder="Paste curriculum standards, learning objectives, or specific questions here..."
                className="w-full min-h-[100px] bg-slate-950 border border-cyan-900/50 rounded p-3 text-sm font-mono text-cyan-300 placeholder-cyan-900 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 resize-y"
              />
            </div>
          </div>
        </section>

        {/* --- INPUT GRID --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
          {/* Left: Camera */}
          <div className="space-y-2">
            <h2 className="text-xs font-mono text-cyan-600 tracking-widest uppercase mb-1 flex items-center gap-2">
              <span className="w-2 h-2 bg-cyan-500 rounded-full animate-pulse" />
              Visual Input Feed
            </h2>
            <CameraFeed onCapture={handleCapture} />
          </div>

          {/* Right: Preview */}
          <div className="space-y-2">
            <h2 className="text-xs font-mono text-purple-400 tracking-widest uppercase mb-1 flex items-center gap-2">
               <span className="w-2 h-2 bg-purple-500 rounded-full" />
               Target Lock
            </h2>
            <ImagePreview imageState={activeImage} onClear={handleClearImage} />
          </div>
        </div>

        {/* --- ACTION PANEL --- */}
        <div className="pt-4">
          <button 
            onClick={handleGenerate}
            disabled={!activeImage || isLoading}
            className={`
              relative w-full group overflow-hidden rounded-md p-1
              ${(!activeImage || isLoading) ? 'opacity-75 cursor-not-allowed grayscale' : 'cursor-pointer'}
              transition-all duration-300
            `}
          >
            {/* Animated Border Gradient */}
            <div className={`absolute inset-0 bg-gradient-to-r from-cyan-500 via-purple-500 to-cyan-500 ${isLoading ? 'animate-pulse' : 'animate-[shimmer_2s_linear_infinite]'} opacity-75 group-hover:opacity-100 transition-opacity`} />
            
            {/* Button Content */}
            <div className="relative bg-slate-950 rounded py-4 px-6 flex items-center justify-center gap-3 transition-transform group-active:scale-[0.99]">
              {isLoading ? (
                 <Loader2 className="w-6 h-6 text-cyan-400 animate-spin" />
              ) : (
                <Zap className={`w-6 h-6 ${activeImage ? 'text-yellow-400 fill-yellow-400 animate-pulse' : 'text-slate-600'}`} />
              )}
              
              <span className="font-display text-xl md:text-2xl font-bold tracking-widest text-white group-hover:text-cyan-100 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]">
                {isLoading ? "SENSEI IS ANALYZING..." : "GENERATE DOJO LESSON"}
              </span>
            </div>
          </button>
          
          {!activeImage && !isLoading && (
            <p className="text-center text-xs text-cyan-800 font-mono mt-2">
              > ERROR: NO SUBJECT DETECTED. PLEASE SNAP OR UPLOAD IMAGE.
            </p>
          )}
        </div>

        {/* --- RESULTS CONTAINER --- */}
        <div className="border-t border-cyan-900/30 pt-8 pb-12">
          <h3 className="text-sm font-mono text-cyan-600 mb-6 uppercase tracking-widest flex items-center gap-2">
            // Output Stream
            {lessonData && <span className="text-green-400 text-xs ml-auto font-bold animate-pulse">[DATA RECEIVED]</span>}
          </h3>
          
          <div id="results-area" className="min-h-[100px]">
            {isLoading ? (
               <div className="py-20 border border-cyan-500/20 bg-slate-900/30 rounded-lg flex flex-col items-center justify-center gap-6 animate-pulse">
                 <BrainCircuit className="w-16 h-16 text-cyan-500/50 animate-bounce" />
                 <div className="flex flex-col items-center gap-2">
                   <div className="font-mono text-lg text-cyan-400 tracking-wider">NEURAL LINK ESTABLISHED</div>
                   <div className="font-mono text-xs text-cyan-700">DECODING PATTERNS...</div>
                 </div>
               </div>
            ) : lessonData ? (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
                
                {/* Header Section with Topic and TTS */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-cyan-900/50 pb-4">
                  <div>
                    <div className="text-xs font-mono text-purple-400 mb-1">LESSON TOPIC</div>
                    <h2 className="text-3xl md:text-4xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400 drop-shadow-[0_0_15px_rgba(34,211,238,0.4)]">
                      {lessonData.topic}
                    </h2>
                  </div>
                  
                  <button 
                    onClick={() => handleSpeak(lessonData.audio_script)}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-900 border border-cyan-500/30 rounded-full hover:bg-cyan-900/30 hover:border-cyan-400 transition-all group"
                  >
                    <Volume2 className="w-4 h-4 text-cyan-400 group-hover:animate-pulse" />
                    <span className="font-mono text-sm text-cyan-300">LISTEN TO SENSEI</span>
                  </button>
                </div>

                {/* Content Cards */}
                <div className="grid md:grid-cols-5 gap-6">
                  
                  {/* Explanation Card (Main) */}
                  <div className="md:col-span-3 bg-slate-950 border border-cyan-900 rounded-xl p-6 md:p-8 relative overflow-hidden shadow-[0_0_30px_rgba(6,182,212,0.05)]">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500 to-transparent" />
                    <h4 className="text-cyan-500 font-mono text-sm mb-4 uppercase tracking-widest flex items-center gap-2">
                      <Terminal className="w-4 h-4" /> Core Analysis
                    </h4>
                    <p className="text-slate-300 leading-loose text-lg font-body">
                      {lessonData.explanation}
                    </p>
                  </div>

                  {/* Analogy Card (Side) */}
                  <div className="md:col-span-2 bg-slate-900/60 border border-purple-900/50 rounded-xl p-6 relative overflow-hidden flex flex-col justify-center">
                    <div className="absolute -right-4 -top-4 text-purple-900/10 rotate-12">
                      <Hexagon className="w-32 h-32" />
                    </div>
                    <h4 className="text-purple-400 font-mono text-sm mb-3 uppercase tracking-widest z-10">
                      Real World Link
                    </h4>
                    <blockquote className="relative z-10 border-l-2 border-purple-500 pl-4 italic text-purple-100/90 text-lg leading-relaxed my-auto">
                      "{lessonData.analogy}"
                    </blockquote>
                  </div>
                </div>

                {/* Interactive Quiz Section */}
                <div className="mt-12">
                  <h3 className="text-2xl font-display text-white mb-6 flex items-center gap-3">
                    <Zap className="w-6 h-6 text-yellow-400" /> 
                    <span className="bg-clip-text text-transparent bg-gradient-to-r from-yellow-400 to-orange-500">
                      KNOWLEDGE CHECK
                    </span>
                  </h3>
                  
                  <div className="grid gap-6">
                    {lessonData.quiz.map((q, idx) => (
                      <QuizCard key={`${lessonData.topic}-${activeImage?.timestamp}-q-${idx}`} question={q} index={idx} />
                    ))}
                  </div>
                </div>

              </div>
            ) : (
              <div className="h-40 flex flex-col items-center justify-center border-2 border-dashed border-cyan-900/30 rounded-xl bg-slate-900/20 text-cyan-900/50 font-mono">
                <div className="mb-2 text-4xl opacity-20">WAITING...</div>
                <div className="text-sm tracking-widest">AWAITING INPUT STREAM</div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Aesthetic Background Elements */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-900/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-cyan-900/10 rounded-full blur-[100px]" />
        <div className="absolute top-[20%] right-[10%] w-[20%] h-[20%] bg-blue-900/5 rounded-full blur-[80px]" />
      </div>

      <style>{`
        @keyframes shimmer {
          0% { background-position: 0% 50%; }
          100% { background-position: 200% 50%; }
        }
      `}</style>
    </div>
  );
};

export default App;
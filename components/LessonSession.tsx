
import React, { useState, useEffect, useRef } from 'react';
import { Lesson, LessonContent, LessonStep, QuizQuestion, Subject, SimulationGuide } from '../types';
import { getLessonData } from '../services/lessonContent';
import { chatWithTutor, getInitialChatQuestion } from '../services/geminiService';
import { Button } from './Button';
import { ParabolaSim } from './simulations/ParabolaSim';
import { SlopeSim } from './simulations/SlopeSim';
import { ChemistrySim } from './simulations/ChemistrySim';
import { NetworkSim } from './simulations/NetworkSim';
import { GovernanceSim } from './simulations/GovernanceSim';
import { LoadingScreen } from './LoadingScreen';
import { IMAGES } from '../services/imageAssets';

interface LessonSessionProps {
  lesson: Lesson;
  subject: Subject;
  onComplete: () => void;
  onExit: () => void;
  isDebugMode?: boolean;
}

export const LessonSession: React.FC<LessonSessionProps> = ({ lesson, subject, onComplete, onExit, isDebugMode }) => {
  const [currentStep, setCurrentStep] = useState<LessonStep>('THEORY');
  
  // Content Data
  const [theoryContent, setTheoryContent] = useState<LessonContent | null>(null);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[] | null>(null);
  const [simGuide, setSimGuide] = useState<SimulationGuide | null>(null);
  
  // Theory State
  const [currentSlide, setCurrentSlide] = useState(0);

  // Gamification State
  const [hearts, setHearts] = useState(3);
  const [xp, setXp] = useState(0);

  // Quiz State
  const [currentQuizIdx, setCurrentQuizIdx] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);

  // Chat State
  const [chatHistory, setChatHistory] = useState<{role: 'user' | 'model', text: string}[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatInitialized, setChatInitialized] = useState(false);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  // Load static content instantly on mount
  useEffect(() => {
    const data = getLessonData(subject, lesson.id);
    setTheoryContent(data.theory);
    setQuizQuestions(data.quiz);
    setSimGuide(data.simulation);
  }, [lesson, subject]);

  // Handle Chat Init
  useEffect(() => {
    if (currentStep === 'CHAT' && !chatInitialized) {
        setChatInitialized(true);
        const initChat = async () => {
             setChatHistory([{ role: 'model', text: 'Iniciando enlace con Profesor Fabi10...' }]);
             const initialQ = await getInitialChatQuestion(subject, lesson.title);
             setChatHistory([{ role: 'model', text: `👨‍🏫 ${initialQ}` }]);
        };
        initChat();
    }
  }, [currentStep, chatInitialized, subject, lesson.title]);

  useEffect(() => {
    if (chatScrollRef.current) {
        chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatHistory]);

  // --- HELPERS ---

  const renderRichText = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <span key={i} className="text-neon-green font-bold drop-shadow-[0_0_5px_rgba(0,255,148,0.5)] animate-pulse">{part.slice(2, -2)}</span>;
      }
      return <span key={i}>{part}</span>;
    });
  };

  // --- HANDLERS ---

  const handleNextSlide = () => {
    if (theoryContent && currentSlide < theoryContent.slides.length - 1) {
      setCurrentSlide(s => s + 1);
      setXp(x => x + 10);
    } else {
      setCurrentStep('QUIZ');
    }
  };

  const handleQuizAnswer = (idx: number) => {
    if (!quizQuestions || feedback) return;
    
    const isCorrect = idx === quizQuestions[currentQuizIdx].correctAnswer;
    
    if (isCorrect) {
       setFeedback('correct');
       setXp(x => x + 50);
       setTimeout(() => {
         setFeedback(null);
         if (currentQuizIdx < quizQuestions.length - 1) {
            setCurrentQuizIdx(p => p + 1);
         } else {
            setCurrentStep('CHAT');
         }
       }, 1500);
    } else {
       setFeedback('wrong');
       setHearts(h => h - 1);
       if (hearts <= 1) {
          // Game Over logic handled in render
       }
       setTimeout(() => {
          setFeedback(null); 
       }, 1500);
    }
  };

  const handleChatSend = async () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput;
    setChatInput('');
    setChatHistory(prev => [...prev, { role: 'user', text: userMsg }]);
    
    await new Promise(r => setTimeout(r, 600));

    try {
        const historyForAi = chatHistory.map(m => ({ role: m.role, parts: [{ text: m.text }] }));
        const response = await chatWithTutor(historyForAi, userMsg, subject);
        setChatHistory(prev => [...prev, { role: 'model', text: response || "..." }]);
        setXp(x => x + 15);
    } catch (e) {
        console.error(e);
        setChatHistory(prev => [...prev, { role: 'model', text: "Error de conexión. Intenta de nuevo." }]);
    }
  };

  // --- RENDER ---

  if (!theoryContent || !simGuide) return <LoadingScreen message="Cargando Módulos..." />;

  // Game Over Screen
  if (hearts <= 0) {
    return (
      <div className="fixed inset-0 bg-cyber-bg flex flex-col items-center justify-center p-8 text-center animate-cyber-enter z-50">
         <div className="absolute inset-0 bg-red-900/20 z-0 animate-pulse"></div>
         <h1 className="text-8xl mb-4 relative z-10 animate-bounce-small">☠️</h1>
         <h2 className="text-5xl font-black text-neon-red mb-4 relative z-10 tracking-widest">MISIÓN FALLIDA</h2>
         <p className="text-gray-300 mb-8 text-xl relative z-10">Tus escudos de energía se han agotado.</p>
         <Button onClick={onExit} variant="danger" size="lg" className="w-full max-w-sm relative z-10 shadow-neon-red hover:scale-105">ABORTAR Y REINICIAR</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cyber-bg text-white flex flex-col z-50 overflow-x-hidden page-transition-enter">
       
       {/* Background Decoration */}
       <div className="fixed top-0 left-0 w-full h-full pointer-events-none opacity-20 z-0 bg-[radial-gradient(circle_at_50%_50%,_rgba(188,19,254,0.1),transparent_70%)]"></div>

       {/* HUD HEADER - Sticky */}
       <div className="sticky top-0 h-16 md:h-20 flex items-center justify-between px-4 md:px-8 bg-cyber-card/90 border-b border-white/5 backdrop-blur-xl z-50 shadow-lg flex-none animate-slide-up">
          <Button variant="ghost" onClick={onExit} className="!p-2 text-xs font-mono border border-gray-700 hover:border-white transition-all hover:translate-x-[-2px]">
            ← SALIR
          </Button>
          
          <div className="flex items-center gap-4 md:gap-8">
             {isDebugMode && (
                 <button onClick={onComplete} className="bg-green-500 text-black px-2 py-1 rounded text-xs font-bold animate-pulse hover:scale-110">
                     🛠️ WIN (BETA)
                 </button>
             )}
             <div className="flex items-center gap-2 bg-black/40 px-3 py-1 md:py-2 rounded-lg border border-red-900/50">
                <span className="text-neon-red animate-pulse text-lg md:text-xl">❤️</span>
                <span key={hearts} className="font-mono font-bold text-lg md:text-xl animate-cyber-enter">{hearts}</span>
             </div>
             <div className="flex items-center gap-2 bg-black/40 px-3 py-1 md:py-2 rounded-lg border border-purple-900/50">
                <span className="text-neon-purple text-lg md:text-xl">✨</span>
                <span key={xp} className="font-mono font-bold text-lg md:text-xl text-neon-purple animate-cyber-enter">{xp}</span>
             </div>
          </div>
       </div>

       {/* MAIN CONTENT AREA */}
       {/* Use key={currentStep} to trigger entry animation on step change */}
       <div key={currentStep} className="flex-grow flex flex-col w-full max-w-7xl mx-auto z-10 relative animate-cyber-enter">
          
          {/* STEP 1: THEORY SLIDES */}
          {currentStep === 'THEORY' && theoryContent && (
             <div className="flex flex-col md:flex-row flex-1">
                
                {/* Image Section */}
                <div className="w-full md:w-1/2 min-h-[300px] md:h-auto relative overflow-hidden bg-black border-b md:border-b-0 md:border-r border-gray-800 group flex-shrink-0 md:sticky md:top-20 md:h-[calc(100vh-80px)]">
                    <img 
                      key={currentSlide}
                      src={theoryContent.slides[currentSlide].imageUrl}
                      alt="Visual aid"
                      className="w-full h-full object-cover opacity-80 animate-cyber-fade transition-transform duration-1000 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-cyber-bg via-transparent to-transparent opacity-80"></div>
                </div>

                {/* Content Section */}
                <div className="w-full md:w-1/2 flex flex-col p-6 md:p-12 bg-cyber-bg/95 min-h-[500px]">
                    <div className="flex gap-2 mb-6">
                       {theoryContent.slides.map((_, i) => (
                          <div key={i} className={`h-1 rounded-full transition-all duration-500 ${i === currentSlide ? 'w-12 bg-neon-blue shadow-[0_0_8px_#00EAFF]' : 'w-4 bg-gray-800'}`}></div>
                       ))}
                    </div>

                    {/* Animate text content specifically */}
                    <div key={`text-${currentSlide}`} className="animate-slide-up">
                        <h1 className="text-3xl md:text-4xl font-black mb-6 text-transparent bg-clip-text bg-gradient-to-br from-white to-gray-400">
                            {theoryContent.slides[currentSlide].title}
                        </h1>
                        
                        <div className="flex-grow mb-8">
                            <p className="text-lg md:text-xl text-gray-300 leading-relaxed font-light">
                                {renderRichText(theoryContent.slides[currentSlide].content)}
                            </p>
                        </div>

                        {/* PROFESSOR FABI10 TIP */}
                        <div className="mt-4 mb-8 bg-blue-900/10 border border-neon-blue/20 p-4 rounded-2xl flex gap-4 items-center shadow-lg animate-cyber-enter" style={{ animationDelay: '300ms' }}>
                           <div className="relative flex-shrink-0">
                                <img src={IMAGES.avatars.professor} alt="Prof. Fabi10" className="w-14 h-14 rounded-full border-2 border-neon-blue object-cover" />
                                <div className="absolute -bottom-1 -right-1 bg-neon-blue text-black text-[10px] font-bold px-1.5 rounded">PRO</div>
                           </div>
                           <div>
                                <h4 className="text-neon-blue font-bold text-xs uppercase tracking-wider mb-1">Profesor Fabi10 dice:</h4>
                                <p className="text-sm text-gray-300 italic">
                                    "{theoryContent.slides[currentSlide].fabiTip}"
                                </p>
                           </div>
                        </div>
                    </div>

                    <div className="mt-auto pt-8">
                        <Button onClick={handleNextSlide} fullWidth variant="primary" size="lg" className="shadow-neon-blue tracking-widest text-sm md:text-base hover:scale-[1.02]">
                            {currentSlide < theoryContent.slides.length - 1 ? 'SIGUIENTE DATO →' : 'INICIAR EVALUACIÓN ⚡'}
                        </Button>
                    </div>
                </div>
             </div>
          )}

          {/* STEP 2: QUIZ */}
          {currentStep === 'QUIZ' && quizQuestions && (
             <div className="flex items-center justify-center p-4 md:py-12 flex-1">
                <div className="max-w-2xl w-full flex flex-col gap-6 my-auto">
                    <div className="text-center animate-slide-up">
                        <span className="inline-block px-3 py-1 rounded border border-neon-blue text-neon-blue text-xs font-mono mb-2">FASE 2: VERIFICACIÓN</span>
                        <h2 className="text-xl md:text-2xl font-bold text-gray-400">Pregunta {currentQuizIdx + 1} / {quizQuestions.length}</h2>
                    </div>

                    <div key={currentQuizIdx} className="bg-cyber-card p-6 md:p-10 rounded-3xl border border-gray-700 shadow-2xl relative animate-cyber-enter">
                        <p className="text-lg md:text-2xl font-medium leading-relaxed">{quizQuestions[currentQuizIdx].question}</p>
                    </div>

                    <div className="grid gap-3 pb-8">
                        {quizQuestions[currentQuizIdx].options.map((opt, i) => (
                            <button 
                                key={i}
                                onClick={() => handleQuizAnswer(i)}
                                disabled={feedback !== null}
                                className={`w-full text-left p-4 md:p-5 rounded-2xl border-2 transition-all font-bold text-sm md:text-lg animate-slide-up
                                    ${feedback === null 
                                        ? 'border-gray-800 bg-slate-900/40 hover:border-neon-blue hover:bg-slate-800 hover:translate-x-2' 
                                        : i === quizQuestions[currentQuizIdx].correctAnswer
                                            ? 'border-neon-green bg-neon-green/10 text-neon-green scale-105'
                                            : feedback === 'wrong' && 'border-gray-800 opacity-20 grayscale'
                                    }
                                `}
                                style={{ animationDelay: `${i * 100}ms`, animationFillMode: 'forwards' }}
                            >
                                <div className="flex items-center justify-between">
                                    <span>{opt}</span>
                                    {feedback === 'correct' && i === quizQuestions[currentQuizIdx].correctAnswer && (
                                        <span className="animate-bounce-small">✨</span>
                                    )}
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
             </div>
          )}

          {/* STEP 3: CHAT */}
          {currentStep === 'CHAT' && (
             <div className="flex flex-col h-[calc(100vh-80px)] md:h-auto md:min-h-[600px] max-w-4xl mx-auto w-full p-4">
                <div className="flex-none mb-4 text-center border-b border-gray-800 pb-4 animate-slide-up">
                    <div className="flex items-center justify-center gap-3">
                        <div className="w-12 h-12 rounded-full border-2 border-neon-purple overflow-hidden">
                            <img src={IMAGES.avatars.professor} alt="Fabi10" className="w-full h-full object-cover" />
                        </div>
                        <h2 className="text-xl font-black text-white tracking-widest">PROFESOR FABI10</h2>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto mb-4 pr-2 space-y-4 min-h-0 bg-slate-900/20 rounded-xl p-2 border border-white/5" ref={chatScrollRef}>
                    {chatHistory.map((msg, i) => (
                        <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-cyber-enter`}>
                            <div className={`p-4 rounded-2xl max-w-[85%] text-sm md:text-base shadow-lg ${
                                msg.role === 'user' 
                                ? 'bg-neon-blue/10 border border-neon-blue/50 text-white rounded-tr-sm' 
                                : 'bg-gray-800 border border-gray-600 rounded-tl-sm'
                            }`}>
                                <p className="leading-relaxed">{msg.text}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="flex-none pb-4 md:pb-8 animate-slide-up">
                    <div className="flex gap-2">
                        <input 
                            type="text" 
                            value={chatInput} 
                            onChange={(e) => setChatInput(e.target.value)} 
                            placeholder="Escribe tu respuesta..."
                            className="flex-grow bg-black border border-gray-700 rounded-xl px-4 py-3 focus:outline-none focus:border-neon-purple focus:shadow-[0_0_15px_rgba(188,19,254,0.3)] transition-all text-white"
                            onKeyDown={(e) => e.key === 'Enter' && handleChatSend()}
                            autoFocus
                        />
                        <Button onClick={handleChatSend} variant="secondary" className="px-6 hover:scale-105">➔</Button>
                    </div>
                    {chatHistory.length > 2 && (
                        <div className="mt-4 animate-bounce">
                            <Button fullWidth variant="primary" onClick={() => setCurrentStep('SIMULATION')} className="shadow-neon-green py-3 text-lg hover:scale-[1.02]">
                                 IR AL LABORATORIO 🔬
                            </Button>
                        </div>
                    )}
                </div>
             </div>
          )}

          {/* STEP 4: SIMULATION */}
          {currentStep === 'SIMULATION' && (
              <div className="flex flex-col items-center p-2 md:p-6 flex-1 justify-center animate-cyber-enter">
                  <div className="w-full max-w-5xl bg-black/40 rounded-[1rem] md:rounded-[2rem] border border-gray-800 backdrop-blur-md shadow-2xl relative flex flex-col overflow-hidden min-h-[600px]">
                    <div className="p-4 md:p-8 flex-1 flex flex-col">
                        <div className="mb-4 text-center">
                            <span className="text-neon-purple text-xs font-bold tracking-[0.2em] uppercase animate-pulse">Simulación Activa</span>
                        </div>
                        {subject === 'physics' && <ParabolaSim guide={simGuide} onSuccess={onComplete} />}
                        {subject === 'math' && <SlopeSim guide={simGuide} onSuccess={onComplete} />}
                        {subject === 'chemistry' && <ChemistrySim guide={simGuide} onSuccess={onComplete} />}
                        {subject === 'global_perspective' && <NetworkSim guide={simGuide} onSuccess={onComplete} />}
                        {subject === 'history' && <GovernanceSim guide={simGuide} onSuccess={onComplete} />}
                    </div>
                  </div>
              </div>
          )}

       </div>
    </div>
  );
};
import React, { useState, useEffect, useRef } from 'react';
import { Play, Check, ChevronRight, RefreshCw, Star, Trophy, ArrowRight, Volume2, VolumeX } from 'lucide-react';

// --- Assets & Icons (Creating Pixel Art styles via CSS) ---

const PixelFont = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Kanit:wght@400;600&display=swap');
    
    .font-pixel {
      font-family: 'Press Start 2P', monospace; 
    }
    .font-thai {
      font-family: 'Kanit', sans-serif;
    }
    .text-shadow {
      text-shadow: 2px 2px 0px #000;
    }
    .text-shadow-lg {
      text-shadow: 4px 4px 0px #000;
    }
    .box-pixel {
      box-shadow: 4px 4px 0px #000;
      border: 2px solid #000;
    }
    .pixel-btn:active {
      transform: translate(2px, 2px);
      box-shadow: 2px 2px 0px #000;
    }
    @keyframes float {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-10px); }
    }
    .animate-float {
      animation: float 2s ease-in-out infinite;
    }
    .bg-sky-gradient {
      background: linear-gradient(180deg, #3B82F6 0%, #60A5FA 50%, #93C5FD 100%);
    }
  `}</style>
);

// --- Sound Engine (8-Bit Style) ---
// ฟังก์ชันสำหรับเสียงเอฟเฟกต์ (เล่นครั้งเดียวจบ)
const play8BitSound = (type) => {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  
  const ctx = new AudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  
  osc.connect(gain);
  gain.connect(ctx.destination);
  
  const now = ctx.currentTime;
  
  if (type === 'correct') {
    osc.type = 'square';
    osc.frequency.setValueAtTime(987.77, now); // B5
    osc.frequency.exponentialRampToValueAtTime(1318.51, now + 0.1); // E6
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
    osc.start(now);
    osc.stop(now + 0.4);
  } else if (type === 'wrong') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.linearRampToValueAtTime(50, now + 0.3);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.3);
    osc.start(now);
    osc.stop(now + 0.3);
  } else if (type === 'click') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(600, now);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
    osc.start(now);
    osc.stop(now + 0.1);
  } else if (type === 'start') {
    osc.type = 'square';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.linearRampToValueAtTime(880, now + 0.3);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.3);
    osc.start(now);
    osc.stop(now + 0.3);
  } else if (type === 'win') {
    osc.type = 'square';
    [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'square';
        o.connect(g);
        g.connect(ctx.destination);
        o.frequency.value = freq;
        g.gain.setValueAtTime(0.05, now + i*0.1);
        g.gain.exponentialRampToValueAtTime(0.001, now + i*0.1 + 0.3);
        o.start(now + i*0.1);
        o.stop(now + i*0.1 + 0.3);
    });
  }
};

// --- Game Data (Pool of Questions) ---
const questionPool = [
  {
    id: 1,
    question: "ระยะห่างระหว่างจุด A(1, 2) และ B(4, 6) คือข้อใด?",
    options: ["3 หน่วย", "4 หน่วย", "5 หน่วย", "6 หน่วย"],
    correctIndex: 2
  },
  {
    id: 2,
    question: "สมการในข้อใด คือสมการของ 'วงกลม'?",
    options: ["x² + y² = 25", "y = x² + 2", "x²/4 + y²/9 = 1", "y = 2x + 1"],
    correctIndex: 0
  },
  {
    id: 3,
    question: "จุดยอด (Vertex) ของพาราโบลา y = (x - 2)² + 3 คือ?",
    options: ["(2, 3)", "(-2, 3)", "(2, -3)", "(3, 2)"],
    correctIndex: 0
  },
  {
    id: 4,
    question: "ข้อใดคือความชัน (m) ของเส้นตรง 2x - 3y + 6 = 0",
    options: ["2", "-2", "2/3", "3/2"],
    correctIndex: 2
  },
  {
    id: 5,
    question: "สมการ x²/a² - y²/b² = 1 เป็นสมการของกราฟใด?",
    options: ["วงรี", "ไฮเพอร์โบลา", "พาราโบลา", "วงกลม"],
    correctIndex: 1
  },
  {
    id: 6,
    question: "จุดโฟกัสของพาราโบลา y² = 12x คือข้อใด?",
    options: ["(0, 3)", "(3, 0)", "(0, -3)", "(-3, 0)"],
    correctIndex: 1
  },
  {
    id: 7,
    question: "กราฟวงรีที่มีแกนเอกอยู่บนแกน X จะมีสมการในรูปแบบใด?",
    options: ["x²/a² + y²/b² = 1 (a>b)", "x²/b² + y²/a² = 1 (a>b)", "x² - y² = 1", "y = ax² + bx + c"],
    correctIndex: 0
  }
];

// --- Utility: Shuffle Function ---
const shuffleArray = (array) => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

// --- Components ---

const BrickFloor = () => (
  <div className="flex w-full h-16 bg-[#D95763] border-t-2 border-black overflow-hidden relative mt-auto">
    <div className="absolute inset-0 grid grid-cols-8 grid-rows-3 gap-0.5">
      {Array.from({ length: 32 }).map((_, i) => (
        <div key={i} className="bg-[#FF9D8D] border border-[#8B3626] w-full h-full"></div>
      ))}
    </div>
  </div>
);

const Pipe = ({ height = "h-32", hasPiranha = false, hasMushroom = false }) => (
  <div className={`relative w-20 ${height} flex flex-col items-center justify-end mx-2`}>
    {hasMushroom && (
      <div className="absolute -top-10 w-12 h-12 animate-float z-0">
        <svg viewBox="0 0 100 100">
          <path d="M50 10 C20 10 5 35 5 55 H95 C95 35 80 10 50 10 Z" fill="#FF0000" stroke="black" strokeWidth="3"/>
          <circle cx="30" cy="35" r="8" fill="white" />
          <circle cx="70" cy="35" r="8" fill="white" />
          <circle cx="50" cy="20" r="6" fill="white" />
          <path d="M25 55 L25 85 Q25 95 50 95 Q75 95 75 85 L75 55 Z" fill="#FFE4B5" stroke="black" strokeWidth="3"/>
          <circle cx="40" cy="70" r="2" fill="black" />
          <circle cx="60" cy="70" r="2" fill="black" />
        </svg>
      </div>
    )}
    
    <div className="w-24 h-10 bg-[#00AA00] border-2 border-black z-10 relative">
        <div className="absolute top-1 left-2 w-1 h-6 bg-[#66FF66] opacity-50"></div>
    </div>
    <div className="w-20 flex-grow bg-[#00AA00] border-l-2 border-r-2 border-black relative">
        <div className="absolute top-0 left-2 w-1 h-full bg-[#66FF66] opacity-50"></div>
    </div>
  </div>
);

const Coin = ({ label }) => (
  <div className="w-16 h-16 bg-[#FFD700] rounded-full border-4 border-[#B8860B] flex items-center justify-center animate-float mb-4 shadow-lg relative overflow-hidden">
    <div className="absolute top-2 left-2 w-3 h-3 bg-white rounded-full opacity-60"></div>
    <span className="font-pixel text-[#B8860B] text-2xl font-bold">{label || "$"}</span>
  </div>
);

const Cloud = ({ className }) => (
   <svg className={`absolute text-white opacity-80 ${className}`} width="60" height="40" viewBox="0 0 100 60">
     <path fill="currentColor" d="M10,40 Q0,40 0,30 Q0,10 20,10 Q25,0 40,0 Q60,0 65,15 Q75,10 85,15 Q100,20 100,35 Q100,50 85,50 L10,50 Z" />
   </svg>
);

// --- Screens ---

const StartScreen = ({ onStart }) => (
  <div className="flex flex-col items-center justify-between h-full pt-10 pb-0 bg-sky-gradient relative overflow-hidden">
    <Cloud className="top-10 left-10 scale-150" />
    <Cloud className="top-20 right-10" />

    {/* Decor */}
    <div className="relative mb-4">
      <div className="flex flex-col items-center animate-bounce">
        <div className="w-0 h-0 border-l-[25px] border-l-transparent border-r-[25px] border-r-transparent border-b-[40px] border-b-yellow-400 mb-[-5px] drop-shadow-md z-10"></div>
        <div className="w-12 h-12 bg-green-400 border-2 border-black rotate-12 z-0"></div>
        <div className="w-12 h-12 bg-red-500 rounded-full border-2 border-black absolute -left-10 top-5"></div>
      </div>
      <div className="mt-2 flex justify-center">
         <div className="w-32 h-12 bg-[#D35400] border-2 border-black flex items-center justify-center">
             <div className="text-white font-bold font-pixel text-2xl">!</div>
         </div>
      </div>
    </div>

    {/* Title */}
    <div className="text-center z-10">
      <h1 className="font-pixel text-5xl text-white text-shadow-lg leading-tight">MATH</h1>
      <h1 className="font-pixel text-5xl text-white text-shadow-lg leading-tight mt-2">PUZZLE</h1>
      <p className="font-thai text-blue-900 mt-4 font-bold bg-white/30 px-4 py-1 rounded-full">เรขาคณิตวิเคราะห์ & ภาคตัดกรวย</p>
    </div>

    {/* Button */}
    <button 
      onClick={() => {
        play8BitSound('start');
        onStart();
      }}
      className="mt-8 px-8 py-4 bg-[#FFD700] border-4 border-black rounded-full font-pixel text-xl hover:bg-[#FFC000] active:scale-95 transition-transform box-pixel text-black"
    >
      LET'S PLAY!
    </button>

    {/* Bottom */}
    <div className="w-full flex justify-around items-end mt-auto px-4 z-10 pb-0">
      <div className="flex flex-col items-center">
        <Coin label="1" />
        <Pipe height="h-32" />
      </div>
      <div className="flex flex-col items-center">
        <Coin label="I" />
        <Pipe height="h-20" />
      </div>
      <div className="flex flex-col items-center">
        <Coin label="0" />
        <Pipe height="h-32" />
      </div>
    </div>
    <BrickFloor />
  </div>
);

const HowToPlayScreen = ({ onNext }) => (
  <div className="flex flex-col items-center justify-between h-full pt-8 bg-sky-gradient relative">
     <div className="w-3/4 max-w-xs mb-4">
        <div className="text-center text-white font-pixel text-xs mb-1">Loading...</div>
        <div className="h-6 w-full bg-gray-700 border-2 border-black rounded-full relative overflow-hidden">
            <div className="absolute top-0 left-0 h-full bg-red-500 w-2/3 flex items-center">
                 <div className="ml-2 text-white text-[10px]">❤️</div>
            </div>
        </div>
     </div>

     <div className="text-center mb-6">
        <h2 className="font-pixel text-3xl text-white text-shadow">HOW TO PLAY</h2>
     </div>

     <div className="flex flex-col gap-6 w-full max-w-xs px-4 z-10">
        {["Read the question", "Choose an answer", "Complete and send"].map((step, idx) => (
            <div key={idx} className="bg-black border-2 border-white rounded-md p-4 text-center box-pixel">
                <p className="text-white font-pixel text-xs md:text-sm">{step}</p>
            </div>
        ))}
     </div>

     <button 
        onClick={() => {
            play8BitSound('click');
            onNext();
        }}
        className="mt-4 bg-red-500 text-white font-pixel px-6 py-2 border-2 border-black rounded hover:bg-red-600 box-pixel z-10"
     >
        START GAME
     </button>

     <div className="w-full flex justify-center gap-8 items-end mt-auto z-0">
        <div className="flex flex-col items-center"><Coin /><Pipe height="h-24" /></div>
        <div className="flex flex-col items-center"><Coin /><Pipe height="h-16" /></div>
        <div className="flex flex-col items-center"><Coin /><Pipe height="h-24" /></div>
     </div>
     <BrickFloor />
  </div>
);

const QuizScreen = ({ questionData, onAnswer, onNextQuestion, isAnswered, selectedOption, isCorrect }) => {
    
    const getOptionStyle = (index) => {
        // Base style
        let baseStyle = "flex items-center gap-4 text-left p-2 rounded border-2 border-transparent w-full transition-all ";
        
        if (isAnswered) {
            if (index === questionData.correctIndex) {
                // เฉลยข้อถูก (สีเขียว)
                return baseStyle + "bg-green-500 border-black text-white scale-105 shadow-lg";
            }
            if (index === selectedOption && index !== questionData.correctIndex) {
                // ข้อที่ตอบผิด (สีแดง)
                return baseStyle + "bg-red-500 border-black text-white opacity-80";
            }
            // ข้ออื่นๆ ลดความเด่นลง
            return baseStyle + "opacity-50 grayscale";
        } else {
            // ยังไม่ตอบ
            return baseStyle + "hover:bg-gray-800 hover:border-white";
        }
    };

    return (
        <div className="flex flex-col items-center h-full pt-6 bg-sky-gradient relative">
            
            <div className="w-11/12 max-w-md bg-black border-4 border-white rounded-xl p-6 relative box-pixel mb-auto mt-4">
                {/* Character */}
                <div className="absolute -right-2 top-4 transform translate-x-1/2 md:translate-x-0">
                     <div className="relative w-16 h-16">
                        <div className="absolute top-0 left-0 w-6 h-8 bg-white rounded-full border border-black flex items-center justify-center">
                            <div className="w-2 h-4 bg-black rounded-full"></div>
                        </div>
                        <div className="absolute top-0 right-4 w-6 h-8 bg-white rounded-full border border-black flex items-center justify-center">
                            <div className="w-2 h-4 bg-black rounded-full"></div>
                        </div>
                        <div className={`absolute bottom-0 left-2 w-10 h-6 rounded-full border border-black transition-colors ${isAnswered ? (isCorrect ? 'bg-green-400' : 'bg-red-500') : 'bg-red-500'}`}></div>
                     </div>
                </div>

                <h3 className="text-center font-pixel text-white text-lg mb-6 tracking-widest text-shadow">QUESTION</h3>
                
                <div className="text-white font-thai text-center text-lg mb-8 leading-relaxed">
                    {questionData.question}
                </div>

                <div className="flex flex-col gap-3">
                    {questionData.options.map((opt, idx) => (
                        <button 
                            key={idx}
                            onClick={() => !isAnswered && onAnswer(idx)}
                            disabled={isAnswered}
                            className={getOptionStyle(idx)}
                        >
                            <span className="font-pixel text-sm w-4 text-yellow-400">{idx + 1}.</span>
                            <span className="font-pixel text-xs md:text-sm text-white uppercase font-thai">
                                {opt}
                            </span>
                            {isAnswered && idx === questionData.correctIndex && <Check className="ml-auto text-white" size={20} />}
                        </button>
                    ))}
                </div>

                {/* Feedback & Next Button */}
                {isAnswered && (
                    <div className="mt-6 flex flex-col items-center animate-bounce">
                        <div className={`font-pixel text-sm mb-2 ${isCorrect ? 'text-green-400' : 'text-red-400'}`}>
                            {isCorrect ? "CORRECT!" : "WRONG!"}
                        </div>
                        <button 
                            onClick={() => {
                                play8BitSound('click');
                                onNextQuestion();
                            }}
                            className="bg-yellow-400 text-black font-pixel px-4 py-2 border-2 border-black rounded flex items-center gap-2 hover:bg-yellow-300 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-x-1 active:translate-y-1 transition-all"
                        >
                            NEXT <ArrowRight size={16} />
                        </button>
                    </div>
                )}
            </div>

            <div className="w-full flex justify-between items-end mt-4 px-2">
                <Pipe height="h-32" />
                <Pipe height="h-20" hasMushroom={true} />
                <Pipe height="h-32" />
            </div>
            <BrickFloor />
        </div>
    );
};

const SummaryScreen = ({ score, total, onRestart }) => {
  useEffect(() => {
    // เล่นเสียงชนะเมื่อเข้าหน้าสรุป
    play8BitSound('win');
  }, []);

  return (
  <div className="flex flex-col items-center justify-between h-full pt-10 bg-sky-gradient">
    <div className="text-center">
        <h2 className="font-pixel text-3xl text-white text-shadow-lg mb-2">SUMMARY</h2>
    </div>

    <div className="text-white font-pixel text-xl text-shadow mt-4 bg-black/50 p-4 rounded-lg border-2 border-white">
        SCORE: {score} / {total}
    </div>

    <div className="flex items-end justify-center w-full px-8 mt-8 mb-auto">
        <div className="flex flex-col items-center">
            <Coin label="2" />
            <div className="w-20 h-24 bg-[#D35400] border-2 border-black flex flex-col items-center justify-center box-pixel opacity-80"></div>
        </div>
        <div className="flex flex-col items-center mx-2 z-10">
            <div className="mb-4 animate-bounce">
                <Star fill="gold" size={48} stroke="black" strokeWidth={3} />
            </div>
            <div className="w-24 h-32 bg-[#F1C40F] border-2 border-black flex flex-col items-center justify-center relative box-pixel">
                <div className="font-pixel text-4xl text-white text-shadow">1</div>
            </div>
        </div>
        <div className="flex flex-col items-center">
            <Coin label="3" />
            <div className="w-20 h-20 bg-[#D35400] border-2 border-black flex flex-col items-center justify-center box-pixel opacity-80"></div>
        </div>
    </div>
    
    <div className="w-full absolute bottom-24 flex justify-center z-20">
         <button 
            onClick={() => {
                play8BitSound('start');
                onRestart();
            }}
            className="bg-white px-6 py-3 border-4 border-black font-pixel rounded-lg shadow-lg active:scale-95 flex items-center gap-2 text-xl hover:bg-gray-100"
         >
            <RefreshCw size={24}/> PLAY AGAIN
         </button>
    </div>

    <BrickFloor />
  </div>
  );
};

// --- Main App Controller ---

export default function App() {
  const [screen, setScreen] = useState('start'); 
  const [questions, setQuestions] = useState([]); 
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  
  // States for immediate feedback
  const [isAnswered, setIsAnswered] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isCorrect, setIsCorrect] = useState(false);

  // --- Background Music System ---
  const [isMusicOn, setIsMusicOn] = useState(false);
  const audioCtxRef = useRef(null);
  const nextNoteTimeRef = useRef(0);
  const timerRef = useRef(null);
  const melodyIndexRef = useRef(0);

  // ทำนองเพลง (คล้ายธีมมาริโอ้) [ความถี่(Hz), ความยาว(วินาที)]
  const MARIO_THEME_NOTES = [
    { f: 659.25, d: 0.15 }, { f: 659.25, d: 0.15 }, { f: 0, d: 0.15 }, { f: 659.25, d: 0.15 },
    { f: 0, d: 0.15 }, { f: 523.25, d: 0.15 }, { f: 659.25, d: 0.3 }, { f: 783.99, d: 0.3 },
    { f: 0, d: 0.3 }, { f: 392.00, d: 0.3 },
    // Loop
    { f: 523.25, d: 0.25 }, { f: 392.00, d: 0.25 }, { f: 329.63, d: 0.25 }, 
    { f: 440.00, d: 0.25 }, { f: 493.88, d: 0.25 }, { f: 466.16, d: 0.15 }, { f: 440.00, d: 0.25 }
  ];

  const playNote = (ctx, freq, duration, time) => {
     if (freq > 0) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square'; // เสียงแบบ 8-bit เหลี่ยมๆ
        osc.frequency.value = freq;
        osc.connect(gain);
        gain.connect(ctx.destination);
        // ลดความดังลงให้เป็นเพลงคลอเบาๆ
        gain.gain.setValueAtTime(0.02, time); 
        gain.gain.exponentialRampToValueAtTime(0.001, time + duration - 0.05);
        osc.start(time);
        osc.stop(time + duration);
     }
  };

  const scheduler = () => {
     // จัดตารางเล่นโน้ตล่วงหน้า
     while (nextNoteTimeRef.current < audioCtxRef.current.currentTime + 0.1) {
        const note = MARIO_THEME_NOTES[melodyIndexRef.current];
        playNote(audioCtxRef.current, note.f, note.d, nextNoteTimeRef.current);
        nextNoteTimeRef.current += note.d;
        melodyIndexRef.current = (melodyIndexRef.current + 1) % MARIO_THEME_NOTES.length;
     }
     timerRef.current = requestAnimationFrame(scheduler);
  };

  useEffect(() => {
     if (isMusicOn) {
        // เริ่มระบบเสียงถ้ายังไม่มี
        if (!audioCtxRef.current) {
            audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
        }
        // Resume ถ้าถูก suspend (Browser Policy)
        if (audioCtxRef.current.state === 'suspended') {
            audioCtxRef.current.resume();
        }
        nextNoteTimeRef.current = audioCtxRef.current.currentTime + 0.1;
        melodyIndexRef.current = 0;
        scheduler();
     } else {
        // หยุดเพลง
        if (timerRef.current) cancelAnimationFrame(timerRef.current);
     }
     return () => {
        if (timerRef.current) cancelAnimationFrame(timerRef.current);
     };
  }, [isMusicOn]);

  const toggleMusic = () => {
    setIsMusicOn(!isMusicOn);
  };

  const startGame = () => {
    // เริ่มเพลงอัตโนมัติเมื่อกดเล่น (ถ้าอยากให้เงียบก่อน ให้ลบบรรทัดนี้)
    if (!isMusicOn) setIsMusicOn(true);
    setScreen('howto');
  };

  const startQuiz = () => {
    const shuffled = shuffleArray(questionPool).slice(0, 5); 
    setQuestions(shuffled);
    setScore(0);
    setCurrentQuestionIndex(0);
    resetQuestionState();
    setScreen('game');
  };

  const resetQuestionState = () => {
    setIsAnswered(false);
    setSelectedOption(null);
    setIsCorrect(false);
  };

  const handleAnswer = (optionIndex) => {
    if (isAnswered) return;

    const currentQ = questions[currentQuestionIndex];
    const correct = optionIndex === currentQ.correctIndex;

    setIsAnswered(true);
    setSelectedOption(optionIndex);
    setIsCorrect(correct);

    if (correct) {
      play8BitSound('correct');
      setScore(prev => prev + 1);
    } else {
      play8BitSound('wrong');
    }
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      resetQuestionState();
    } else {
      setScreen('summary');
    }
  };

  return (
    <div className="min-h-screen bg-gray-800 flex items-center justify-center font-thai select-none">
      <PixelFont />
      
      <div className="w-full max-w-md h-[850px] max-h-screen bg-white shadow-2xl relative overflow-hidden flex flex-col">
        
        {/* Music Toggle Button (มุมขวาบน) */}
        <button 
            onClick={toggleMusic}
            className="absolute top-4 right-4 z-50 bg-black/50 p-2 rounded-full text-white border-2 border-white hover:bg-black/70 active:scale-95 transition-all"
        >
            {isMusicOn ? <Volume2 size={24} /> : <VolumeX size={24} />}
        </button>

        {screen === 'start' && (
          <StartScreen onStart={startGame} />
        )}

        {screen === 'howto' && (
          <HowToPlayScreen onNext={startQuiz} />
        )}

        {screen === 'game' && questions.length > 0 && (
          <QuizScreen 
            questionData={questions[currentQuestionIndex]} 
            onAnswer={handleAnswer} 
            onNextQuestion={handleNextQuestion}
            isAnswered={isAnswered}
            selectedOption={selectedOption}
            isCorrect={isCorrect}
          />
        )}

        {screen === 'summary' && (
          <SummaryScreen 
            score={score} 
            total={questions.length} 
            onRestart={() => setScreen('start')} 
          />
        )}

      </div>
    </div>
  );
}
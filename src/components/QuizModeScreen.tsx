import { useState, useEffect, useMemo, useRef } from 'react';
import { EcoQuizQuestion, QuizRunRecord } from '../types';
import { ECO_QUIZ_QUESTIONS } from '../data/gameData';
import { sound } from '../utils/audio';
import { 
  Award, 
  Sparkles, 
  RotateCcw, 
  Home, 
  History, 
  HelpCircle, 
  Flame, 
  CheckCircle2, 
  XCircle, 
  ArrowRight, 
  Trophy,
  Brain,
  Lightbulb
} from 'lucide-react';

interface QuizModeScreenProps {
  onBackToMenu: () => void;
  onOpenQuizHistory: () => void;
  onUnlockAchievement?: (achId: string) => void;
  onQuizCompletedFeedback?: (message: string) => void;
}

interface ShuffledQuestion extends EcoQuizQuestion {
  shuffledOptions: string[];
  shuffledCorrectIndex: number;
}

export default function QuizModeScreen({
  onBackToMenu,
  onOpenQuizHistory,
  onUnlockAchievement,
  onQuizCompletedFeedback
}: QuizModeScreenProps) {
  // Select 15 randomized questions on mount
  const quizSet = useMemo<ShuffledQuestion[]>(() => {
    // Clone and shuffle questions
    const shuffledPool = [...ECO_QUIZ_QUESTIONS].sort(() => Math.random() - 0.5);
    const selected = shuffledPool.slice(0, 15);

    // Shuffle options for each question
    return selected.map(q => {
      const originalCorrectOption = q.options[q.correctIndex];
      const shuffledOptions = [...q.options].sort(() => Math.random() - 0.5);
      const shuffledCorrectIndex = shuffledOptions.indexOf(originalCorrectOption);

      return {
        ...q,
        shuffledOptions,
        shuffledCorrectIndex
      };
    });
  }, []);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [isQuizCompleted, setIsQuizCompleted] = useState(false);
  const [isNewHighScore, setIsNewHighScore] = useState(false);
  const [prevHighScore, setPrevHighScore] = useState(0);
  const [timeSpent, setTimeSpent] = useState(0);

  const startTimeRef = useRef<number>(Date.now());
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // High score tracking
  useEffect(() => {
    try {
      const savedBest = localStorage.getItem('cpa_quiz_high_score');
      if (savedBest) {
        setPrevHighScore(parseInt(savedBest, 10) || 0);
      }
    } catch {
      // ignore
    }

    timerRef.current = setInterval(() => {
      setTimeSpent(prev => prev + 1);
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const currentQ = quizSet[currentIndex];

  const handleSelectOption = (optionIndex: number) => {
    if (isAnswered || isQuizCompleted) return;

    setSelectedOption(optionIndex);
    setIsAnswered(true);

    const isCorrect = optionIndex === currentQ.shuffledCorrectIndex;

    if (isCorrect) {
      sound.playCorrect();
      const currentStreak = streak + 1;
      setStreak(currentStreak);
      if (currentStreak > maxStreak) setMaxStreak(currentStreak);

      const streakBonus = Math.min((currentStreak - 1) * 20, 100);
      const earned = 100 + streakBonus;
      setScore(prev => prev + earned);
      setCorrectCount(prev => prev + 1);
    } else {
      sound.playWrong();
      setStreak(0);
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex + 1 < quizSet.length) {
      sound.playClick();
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      handleFinishQuiz();
    }
  };

  const handleFinishQuiz = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    const finalTime = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
    
    // Determine rank title based on score & accuracy
    const totalAttempted = isAnswered ? currentIndex + 1 : currentIndex;
    const accuracyVal = totalAttempted > 0 ? Math.round((correctCount / totalAttempted) * 100) : 0;

    let rank = '🌱 Sahabat Alam Pemula';
    if (correctCount >= 14) rank = '🏆 Master Konservasi Bumi Paripurna';
    else if (correctCount >= 11) rank = '🌿 Pakar Daur Ulang Tangguh';
    else if (correctCount >= 8) rank = '🍃 Pejuang Lingkungan Aktif';
    else if (correctCount >= 5) rank = '🌱 Sahabat Alam Peduli';

    // High score check
    let isNewHigh = false;
    try {
      const savedBest = localStorage.getItem('cpa_quiz_high_score');
      const currentBest = savedBest ? parseInt(savedBest, 10) || 0 : 0;
      if (score > currentBest) {
        isNewHigh = true;
        setIsNewHighScore(true);
        localStorage.setItem('cpa_quiz_high_score', score.toString());
      }
    } catch {
      // ignore
    }

    // Save to quiz history
    const now = new Date();
    const formattedDate = `${now.getDate()} ${['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][now.getMonth()]} ${now.getFullYear()}, ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const newRecord: QuizRunRecord = {
      id: `quiz_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      date: formattedDate,
      score,
      correctCount,
      totalQuestions: 15,
      accuracy: accuracyVal,
      rankTitle: rank,
      timeSpentSeconds: finalTime,
      highestStreak: maxStreak
    };

    try {
      const savedHistory = localStorage.getItem('cpa_quiz_history');
      const parsed: QuizRunRecord[] = savedHistory ? JSON.parse(savedHistory) : [];
      const updated = [newRecord, ...parsed].slice(0, 50);
      localStorage.setItem('cpa_quiz_history', JSON.stringify(updated));
    } catch {
      // ignore
    }

    // Trigger quiz achievements
    if (totalAttempted >= 15 || currentIndex >= 14) {
      if (onUnlockAchievement) {
        onUnlockAchievement('ach_quiz_complete');
        if (correctCount === 15 || accuracyVal === 100) {
          onUnlockAchievement('ach_quiz_perfect');
          try {
            localStorage.setItem('cpa_quiz_perfect_done', 'true');
          } catch {
            // ignore
          }
        }
      }
    } else if (onUnlockAchievement) {
      onUnlockAchievement('ach_quiz_complete');
    }

    sound.playLevelComplete();
    
    // Provide feedback and directly return to menu as requested
    const feedbackMsg = accuracyVal === 100 
      ? `🌟 Luar Biasa! Kuis Selesai dengan Skor 100% Sempurna (+${score} Poin)!`
      : `🎉 Kuis Selesai! Skor: +${score} Poin (${correctCount}/15 Benar) tersimpan.`;
    
    if (onQuizCompletedFeedback) {
      onQuizCompletedFeedback(feedbackMsg);
    }
    
    // Direct return to menu immediately
    onBackToMenu();
  };

  const getCategoryBadge = (cat: EcoQuizQuestion['category']) => {
    switch (cat) {
      case 'organik':
        return { label: 'Sampah Organik 🍌', bg: 'bg-lime-950/80 text-lime-300 border-lime-500' };
      case 'anorganik':
        return { label: 'Sampah Anorganik 🥤', bg: 'bg-sky-950/80 text-sky-300 border-sky-500' };
      case 'b3':
        return { label: 'Limbah B3 ☠️', bg: 'bg-rose-950/80 text-rose-300 border-rose-500' };
      case 'ocean':
        return { label: 'Ekosistem Samudra 🌊', bg: 'bg-blue-950/80 text-blue-300 border-blue-500' };
      case '3r':
        return { label: 'Prinsip 3R (Reduce, Reuse, Recycle) ♻️', bg: 'bg-emerald-950/80 text-emerald-300 border-emerald-500' };
      case 'global':
      default:
        return { label: 'Fakta Lingkungan Global 🌍', bg: 'bg-teal-950/80 text-teal-300 border-teal-500' };
    }
  };

  return (
    <div id="screen-quiz-mode" className="relative flex-1 w-full h-full flex flex-col justify-between p-2 sm:p-3 md:p-4 select-none overflow-hidden bg-slate-950">
      {/* Background Decorative Gradient & Particle Aura */}
      <div className="absolute inset-0 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:20px_20px] opacity-25 pointer-events-none" />
      <div className="absolute top-0 inset-x-0 h-40 bg-gradient-to-b from-emerald-900/40 via-teal-950/20 to-transparent pointer-events-none" />

      {/* Top Header HUD: Score, Streak, Question Counter & 'Selesaikan Quiz' button */}
      <div className="relative z-20 w-full max-w-2xl mx-auto flex items-center justify-between gap-1 sm:gap-2 shrink-0 flex-nowrap">
        {/* Left Side: Question Progress Indicator */}
        <div className="flex items-center gap-1 shrink-0">
          <div className="cartoon-hud rounded-lg sm:rounded-xl px-1.5 sm:px-3 py-0.5 sm:py-1 flex items-center gap-1 text-[10px] sm:text-xs md:text-sm font-black text-emerald-950 bg-emerald-200 border-1.5 sm:border-2 border-emerald-300 shadow-xs shrink-0 whitespace-nowrap">
            <Brain className="w-3 h-3 sm:w-4 sm:h-4 text-emerald-800 shrink-0" />
            <span>Soal {currentIndex + 1}/15</span>
          </div>

          {streak > 1 && (
            <div className="cartoon-badge bg-amber-400 text-amber-950 px-1.5 sm:px-2 py-0.5 rounded-full text-[9px] sm:text-xs font-black border border-amber-300 shadow-xs flex items-center gap-0.5 anim-pop shrink-0">
              <Flame className="w-2.5 h-2.5 fill-amber-950 text-amber-950" />
              <span>x{streak}</span>
            </div>
          )}
        </div>

        {/* Center: Realtime Quiz Score */}
        <div className="cartoon-hud rounded-lg sm:rounded-xl px-2 sm:px-3 py-0.5 sm:py-1 flex items-center gap-1 text-[10px] sm:text-xs md:text-sm font-black text-amber-950 bg-amber-300 border-1.5 sm:border-2 border-amber-400 shadow-xs shrink-0 whitespace-nowrap">
          <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-950 fill-amber-900 shrink-0" />
          <span>{score} Pts</span>
        </div>

        {/* Right Side: Persistent 'Selesaikan Quiz' button */}
        <button
          id="btn-quiz-finish-early"
          onClick={() => {
            sound.playClick();
            handleFinishQuiz();
          }}
          className="bg-rose-600 hover:bg-rose-500 text-white font-black text-[9px] sm:text-xs px-2 sm:px-3 py-1 rounded-lg sm:rounded-xl border-1.5 sm:border-2 border-rose-300 shadow-xs flex items-center gap-1 cursor-pointer transition-transform active:scale-95 shrink-0 whitespace-nowrap"
          title="Selesaikan quiz sekarang dan simpan skor ke histori"
        >
          <CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
          <span className="hidden xs:inline">Selesaikan</span>
          <span className="xs:hidden">Selesai</span>
        </button>
      </div>

      {/* Progress Bar of 15 questions */}
      <div className="relative z-20 w-full max-w-2xl mx-auto my-1.5 shrink-0">
        <div className="bg-emerald-950/80 rounded-full h-2 sm:h-2.5 p-0.5 border border-emerald-600/60 shadow-inner overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-amber-400 via-emerald-400 to-teal-300 rounded-full transition-all duration-300"
            style={{ width: `${((currentIndex + (isAnswered ? 1 : 0)) / 15) * 100}%` }}
          />
        </div>
      </div>

      {/* Main Question & Answer Arena */}
      {!isQuizCompleted ? (
        <div className="relative z-10 flex-1 w-full max-w-2xl mx-auto flex flex-col justify-center gap-2 sm:gap-3 my-auto overflow-y-auto px-1 py-1">
          {/* Question Card Box */}
          <div className="cartoon-card p-3 sm:p-4 md:p-5 w-full text-slate-800 shadow-xl border-3 border-emerald-400 bg-white/95 rounded-2xl sm:rounded-3xl anim-pop">
            {/* Category Pill */}
            {currentQ && (
              <div className="flex items-center justify-between mb-2">
                <span className={`text-[9px] sm:text-[10px] font-black px-2.5 py-0.5 rounded-full border shadow-xs ${getCategoryBadge(currentQ.category).bg}`}>
                  {getCategoryBadge(currentQ.category).label}
                </span>
                <span className="text-[10px] text-slate-400 font-black">
                  Benar: {correctCount} / {currentIndex + (isAnswered ? 1 : 0)}
                </span>
              </div>
            )}

            {/* Question Text */}
            <h2 className="text-sm sm:text-base md:text-lg font-black text-slate-900 leading-snug mb-1">
              {currentQ?.question}
            </h2>
          </div>

          {/* 4 Shuffled Options Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2 w-full">
            {currentQ?.shuffledOptions.map((option, idx) => {
              const isChosen = selectedOption === idx;
              const isCorrectTarget = idx === currentQ.shuffledCorrectIndex;

              let btnStyle = 'bg-white hover:bg-emerald-50 text-slate-800 border-2 border-slate-300 hover:border-emerald-400 shadow-sm';
              let iconElement = <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 text-xs font-black flex items-center justify-center shrink-0">{String.fromCharCode(65 + idx)}</span>;

              if (isAnswered) {
                if (isCorrectTarget) {
                  btnStyle = 'bg-emerald-500 text-white border-2 border-emerald-300 shadow-md ring-2 ring-emerald-300 anim-pop';
                  iconElement = <CheckCircle2 className="w-5 h-5 text-white fill-emerald-600 shrink-0" />;
                } else if (isChosen && !isCorrectTarget) {
                  btnStyle = 'bg-rose-500 text-white border-2 border-rose-300 shadow-md anim-pop';
                  iconElement = <XCircle className="w-5 h-5 text-white fill-rose-600 shrink-0" />;
                } else {
                  btnStyle = 'bg-slate-100/70 text-slate-400 border-2 border-slate-200 opacity-60';
                }
              }

              return (
                <button
                  key={idx}
                  id={`btn-quiz-opt-${idx}`}
                  disabled={isAnswered}
                  onClick={() => handleSelectOption(idx)}
                  className={`p-2.5 sm:p-3 rounded-xl sm:rounded-2xl flex items-center gap-2 text-xs sm:text-sm font-bold text-left transition-all transform cursor-pointer active:scale-98 ${btnStyle}`}
                >
                  {iconElement}
                  <span className="flex-1 leading-snug">{option}</span>
                </button>
              );
            })}
          </div>

          {/* Explanation & Next Step Banner once answered */}
          {isAnswered && currentQ && (
            <div className="cartoon-card p-3 sm:p-3.5 bg-gradient-to-r from-emerald-900 to-teal-950 border-2 border-emerald-400 text-white rounded-2xl shadow-xl flex flex-col gap-2 anim-pop">
              <div className="flex items-start gap-2">
                <Lightbulb className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                <div className="flex-1 text-[11px] sm:text-xs">
                  <p className="font-extrabold text-amber-300 mb-0.5">{currentQ.factTag}</p>
                  <p className="text-emerald-100 leading-relaxed">{currentQ.explanation}</p>
                </div>
              </div>

              {/* Next Question Button */}
              <button
                id="btn-quiz-next"
                onClick={handleNextQuestion}
                className="w-full btn-cartoon-yellow py-2 sm:py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 text-xs sm:text-sm font-black uppercase tracking-wider cursor-pointer shadow-md transition-transform active:scale-95"
              >
                <span>{currentIndex + 1 < quizSet.length ? 'Lanjut ke Soal Berikutnya' : 'Lihat Hasil Akhir Quiz'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Quiz Complete Results Summary View */
        <div className="relative z-10 flex-1 w-full max-w-md mx-auto flex flex-col items-center justify-center gap-3 my-auto p-2">
          <div className="cartoon-card p-4 sm:p-6 w-full text-center shadow-2xl bg-white rounded-3xl border-4 border-emerald-400 anim-pop">
            {/* Top Icon & Fanfare */}
            <div className="relative inline-block mb-1">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-tr from-amber-400 to-yellow-300 border-3 border-amber-500 flex items-center justify-center text-3xl sm:text-4xl shadow-lg mx-auto anim-float">
                🏆
              </div>
              <span className="absolute -top-1 -right-1 text-2xl anim-twinkle">✨</span>
            </div>

            <h2 className="text-lg sm:text-2xl font-black text-emerald-950 mb-0.5">
              Quiz Selesai! 🎉
            </h2>

            {/* New High Score Announcement */}
            {isNewHighScore && (
              <div className="my-1.5 inline-flex items-center gap-1.5 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-amber-950 text-xs font-black px-3 py-1 rounded-full border border-white shadow-md anim-glow">
                <Trophy className="w-3.5 h-3.5 fill-current" />
                <span>REKOR SKOR BARU KUIS! 🌟</span>
              </div>
            )}

            {/* Final Points Banner */}
            <div className="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-3 my-2 shadow-inner">
              <span className="text-[11px] font-extrabold text-emerald-800 block">Total Poin yang Didapat:</span>
              <span className="text-2xl sm:text-3xl font-black text-emerald-950 tracking-tight flex items-center justify-center gap-1">
                <Sparkles className="w-5 h-5 text-amber-500 fill-amber-400" />
                +{score} Poin
              </span>
            </div>

            {/* Performance Stats Grid */}
            <div className="grid grid-cols-3 gap-1.5 my-2 text-center text-slate-800">
              <div className="bg-slate-100 p-2 rounded-xl border border-slate-200">
                <span className="text-[10px] text-slate-500 font-bold block">Jawaban Benar</span>
                <span className="text-xs sm:text-sm font-black text-emerald-700">{correctCount} / 15</span>
              </div>
              <div className="bg-slate-100 p-2 rounded-xl border border-slate-200">
                <span className="text-[10px] text-slate-500 font-bold block">Akurasi</span>
                <span className="text-xs sm:text-sm font-black text-teal-700">
                  {Math.round((correctCount / 15) * 100)}%
                </span>
              </div>
              <div className="bg-slate-100 p-2 rounded-xl border border-slate-200">
                <span className="text-[10px] text-slate-500 font-bold block">Waktu Selesai</span>
                <span className="text-xs sm:text-sm font-black text-indigo-700">{timeSpent}s</span>
              </div>
            </div>

            {/* Saved Notification */}
            <p className="text-[10px] text-emerald-800 font-extrabold bg-emerald-100/90 py-1 px-2.5 rounded-xl border border-emerald-200 my-2 flex items-center justify-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
              <span>Skor kuis berhasil tersimpan di Histori Skor & High Score!</span>
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col gap-2 mt-3">
              <button
                id="btn-quiz-open-history"
                onClick={() => {
                  sound.playClick();
                  onOpenQuizHistory();
                }}
                className="w-full bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white py-2 px-3 rounded-xl flex items-center justify-center gap-2 text-xs sm:text-sm font-black cursor-pointer shadow-md transition-transform active:scale-95"
              >
                <History className="w-4 h-4" />
                <span>Lihat Histori Skor Kuis</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  id="btn-quiz-retry"
                  onClick={() => {
                    sound.playClick();
                    window.location.reload();
                  }}
                  className="btn-cartoon-yellow py-2 px-2.5 rounded-xl flex items-center justify-center gap-1.5 text-xs font-black cursor-pointer shadow-sm transition-transform active:scale-95"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Main Kuis Lagi</span>
                </button>

                <button
                  id="btn-quiz-return-home"
                  onClick={() => {
                    sound.playClick();
                    onBackToMenu();
                  }}
                  className="btn-cartoon-white py-2 px-2.5 rounded-xl flex items-center justify-center gap-1.5 text-xs font-black cursor-pointer shadow-sm transition-transform active:scale-95"
                >
                  <Home className="w-3.5 h-3.5 text-emerald-800" />
                  <span>Menu Utama</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

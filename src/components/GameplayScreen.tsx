import React, { useState, useEffect, useRef } from 'react';
import { LevelConfig } from '../types';
import { LEVEL_DATA } from '../data/gameData';
import { sound } from '../utils/audio';
import { Pause, RotateCcw, Heart, Sparkles, Lightbulb } from 'lucide-react';
import Level1Catch from './minigames/Level1Catch';
import Level2Sort from './minigames/Level2Sort';
import Level3QuickTap from './minigames/Level3QuickTap';
import Level4RiverClean from './minigames/Level4RiverClean';
import Level5Conveyor from './minigames/Level5Conveyor';
import Level6CityDefense from './minigames/Level6CityDefense';
import { PauseModal, LevelCompleteModal } from './Modals';
import EcoQuizChallengeModal from './EcoQuizChallengeModal';

interface GameplayScreenProps {
  levelId: number;
  survivalLives: number;
  onLevelComplete: (levelId: number, score: number, earnedStars: number) => void;
  onNextLevel: (nextLevelId: number) => void;
  onBackToMenu: () => void;
  onAllComplete: () => void;
  onLoseSurvivalLife: () => void;
  onGoldenTrashCatch: () => void;
  onHealSurvivalLife?: () => void;
}

export default function GameplayScreen({
  levelId,
  survivalLives,
  onLevelComplete,
  onNextLevel,
  onBackToMenu,
  onAllComplete,
  onLoseSurvivalLife,
  onGoldenTrashCatch,
  onHealSurvivalLife
}: GameplayScreenProps) {
  const currentConfig: LevelConfig = LEVEL_DATA.find(l => l.id === levelId) || LEVEL_DATA[0];

  const [score, setScore] = useState(0);
  const [progress, setProgress] = useState(0);
  const [timeLeft, setTimeLeft] = useState(currentConfig.timeLimit || 25);
  const [isPaused, setIsPaused] = useState(false);
  const [modalState, setModalState] = useState<'none' | 'pause' | 'complete'>('none');
  const [goldenNotification, setGoldenNotification] = useState(false);
  const [quizModalOpen, setQuizModalOpen] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(3);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize level and run self-healing sanitization & 3-second countdown
  useEffect(() => {
    setScore(0);
    setProgress(0);
    setTimeLeft(currentConfig.timeLimit || 25);
    setIsPaused(false);
    setModalState('none');
    setCountdown(3);

    // Auto-health guard: ensure audio context is ready
    sound.resume();
  }, [levelId, currentConfig]);

  // Countdown timer effect (3 -> 2 -> 1 -> MULAI!)
  useEffect(() => {
    if (countdown === null || modalState !== 'none') return;

    if (countdown > 0) {
      sound.playTick();
      const timer = setTimeout(() => {
        setCountdown((prev) => (prev !== null ? prev - 1 : null));
      }, 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0) {
      sound.playCorrect();
      const timer = setTimeout(() => {
        setCountdown(null);
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [countdown, modalState]);

  // Timer logic for timer-based levels (Level 1)
  useEffect(() => {
    if (currentConfig.system !== 'timer' || isPaused || modalState !== 'none' || countdown !== null) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          setTimeout(() => {
            sound.playWrong();
            onLoseSurvivalLife(); // -1 nyawa on timeout
          }, 0);
          return currentConfig.timeLimit || 25;
        }
        if (prev <= 6) {
          sound.playTick();
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [currentConfig.system, isPaused, modalState, onLoseSurvivalLife, currentConfig.timeLimit]);

  const handleScore = (pts: number) => {
    setScore(prev => prev + pts);
  };

  const handleProgress = (curr: number) => {
    setProgress(curr);
  };

  const handleGoldenCatch = () => {
    onGoldenTrashCatch();
    setGoldenNotification(true);
    setTimeout(() => setGoldenNotification(false), 2000);
  };

  const handleLevelCompleted = () => {
    sound.playLevelComplete();
    onLevelComplete(levelId, score, 3);
    setModalState('complete');
  };

  const handleResume = () => {
    setIsPaused(false);
    setModalState('none');
  };

  const handleRetry = () => {
    setScore(0);
    setProgress(0);
    setTimeLeft(currentConfig.timeLimit || 25);
    setIsPaused(false);
    setModalState('none');
    setCountdown(3);
  };

  const handleNext = () => {
    if (levelId < LEVEL_DATA.length) {
      onNextLevel(levelId + 1);
    } else {
      onAllComplete();
    }
  };

  const progressPercent = Math.min(100, Math.round((progress / currentConfig.targetCount) * 100));

  return (
    <div id="screen-gameplay" className="relative flex-1 w-full flex flex-col justify-between select-none overflow-hidden">
      {/* Cartoon Background Image with Soft Vibrant Overlay */}
      <img
        src={currentConfig.bgUrl}
        alt={currentConfig.bgDescription}
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover z-0 pointer-events-none filter brightness-95"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900/40 via-transparent to-slate-950/75 z-0 pointer-events-none" />

      {/* 3-Second Countdown Overlay before Level Starts */}
      {countdown !== null && (
        <div className="absolute inset-0 z-50 bg-black/65 backdrop-blur-xs flex flex-col items-center justify-center p-4 select-none anim-fade">
          <div className="flex flex-col items-center text-center gap-3 anim-pop">
            {/* Level Badge Header */}
            <div className="cartoon-hud px-3.5 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-black text-emerald-950 bg-emerald-300 border-2 border-emerald-400 shadow-md flex items-center gap-1.5">
              <span className="text-base sm:text-lg">{currentConfig.icon}</span>
              <span>Level {levelId}: {currentConfig.name}</span>
            </div>

            {/* Giant Countdown Number or "MULAI!" */}
            <div className="relative my-2">
              {countdown > 0 ? (
                <div
                  key={countdown}
                  className="w-24 h-24 sm:w-32 sm:h-32 rounded-3xl bg-gradient-to-tr from-amber-400 to-yellow-300 border-4 border-white shadow-[0_0_40px_rgba(251,191,36,0.8)] flex items-center justify-center anim-pop"
                >
                  <span className="text-5xl sm:text-7xl font-black text-amber-950 drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]">
                    {countdown}
                  </span>
                </div>
              ) : (
                <div
                  key="go"
                  className="px-8 py-3.5 sm:px-12 sm:py-5 rounded-3xl bg-gradient-to-r from-emerald-500 to-teal-400 border-4 border-white shadow-[0_0_40px_rgba(16,185,129,0.8)] flex items-center justify-center anim-pop"
                >
                  <span className="text-2xl sm:text-4xl font-black text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.4)] tracking-wide">
                    MULAI! 🚀
                  </span>
                </div>
              )}
            </div>

            {/* Prepare Info */}
            <div className="bg-slate-900/90 border border-emerald-400/50 px-4 py-1.5 rounded-xl shadow-lg max-w-xs">
              <p className="text-[11px] sm:text-xs text-emerald-200 font-extrabold flex items-center justify-center gap-1">
                <span>🎯 Target:</span>
                <span>{currentConfig.targetCount} Sampah</span>
              </p>
              <p className="text-[10px] text-slate-300 font-bold mt-0.5">
                Bersiaplah membersihkan lingkungan!
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Golden Trash Discovery Banner */}
      {goldenNotification && (
        <div className="absolute top-14 left-4 right-4 z-40 bg-amber-400 text-amber-950 font-black text-xs sm:text-sm py-2 px-4 rounded-2xl shadow-2xl text-center border-2 border-white flex items-center justify-center gap-2 anim-pop ring-4 ring-yellow-300">
          <Sparkles className="w-4 h-4 text-amber-900 fill-amber-300" />
          <span>✨ SAMPAH EMAS 1% DIDAPATKAN! (+0.5 Nyawa & Achievement Terbuka!) ✨</span>
        </div>
      )}

      {/* Top Cartoon HUD Bar */}
      <div className="relative z-20 px-1.5 sm:px-3 py-1 flex items-center justify-between gap-1 sm:gap-2 max-w-md md:max-w-3xl lg:max-w-4xl mx-auto w-full flex-nowrap">
        {/* Survival Lives Indicator */}
        <div className="cartoon-hud rounded-lg sm:rounded-xl px-1.5 sm:px-2.5 py-0.5 sm:py-1 flex items-center gap-1 text-[10px] sm:text-xs md:text-sm font-black text-rose-900 bg-rose-100 border-1.5 sm:border-2 border-rose-300 shadow-xs shrink-0 whitespace-nowrap">
          <Heart className="w-3 h-3 sm:w-4 sm:h-4 text-rose-500 fill-rose-500 shrink-0" />
          <span>{survivalLives.toFixed(1)}</span>
          <span className="hidden xs:inline">Nyawa</span>
        </div>

        {/* Timer if applicable */}
        {currentConfig.system === 'timer' && (
          <div className={`cartoon-hud rounded-lg sm:rounded-xl px-1.5 sm:px-2.5 py-0.5 sm:py-1 flex items-center gap-1 text-[10px] sm:text-xs md:text-sm font-black shrink-0 whitespace-nowrap ${
            timeLeft <= 6 ? 'text-rose-700 border-1.5 sm:border-2 border-rose-400 anim-timer-alert bg-rose-100' : 'text-blue-950 border-1.5 sm:border-2 border-blue-300 bg-blue-100'
          }`}>
            <span>⏱️</span>
            <span>{timeLeft}s</span>
          </div>
        )}

        {/* Trash Count Progress */}
        <div className="cartoon-hud rounded-lg sm:rounded-xl px-1.5 sm:px-2.5 py-0.5 sm:py-1 flex items-center gap-1 text-[10px] sm:text-xs md:text-sm font-black text-emerald-950 bg-emerald-200 border-1.5 sm:border-2 border-emerald-300 shadow-xs shrink-0 whitespace-nowrap">
          <span>🧹</span>
          <span>{progress}/{currentConfig.targetCount}</span>
        </div>

        {/* Action Controls: Kuis Edukasi & Pause */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            id="btn-game-quiz"
            onClick={() => {
              sound.playClick();
              setQuizModalOpen(true);
            }}
            className="btn-cartoon-yellow px-1.5 sm:px-2.5 py-1 rounded-lg sm:rounded-xl flex items-center gap-1 text-[10px] sm:text-xs font-black cursor-pointer shadow-xs active:scale-90"
            title="Tantangan Kuis Edukasi (+Poin & Nyawa)"
          >
            <Lightbulb className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-900 fill-amber-300 shrink-0" />
            <span className="hidden xs:inline">Kuis 💡</span>
          </button>

          {/* Pause Button */}
          <button
            id="btn-game-pause"
            onClick={() => {
              sound.playClick();
              setIsPaused(true);
              setModalState('pause');
            }}
            className="btn-cartoon-white w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl flex items-center justify-center cursor-pointer shadow-xs active:scale-90"
            title="Jeda Game"
          >
            <Pause className="w-3 h-3 sm:w-4 sm:h-4 text-slate-800 fill-current" />
          </button>
        </div>
      </div>

      {/* Progress Bar & Level Badge */}
      <div className="relative z-20 px-2 sm:px-3 max-w-md md:max-w-3xl lg:max-w-4xl mx-auto w-full mb-0.5 sm:mb-1">
        <div className="flex items-center justify-between text-[9px] sm:text-xs font-black text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] mb-0.5 px-0.5">
          <span className="flex items-center gap-1 truncate">
            {currentConfig.icon} Level {levelId}: {currentConfig.name}
          </span>
          <span className="text-amber-300 shrink-0 ml-1">{progressPercent}%</span>
        </div>
        <div className="bg-emerald-950/60 rounded-full h-2 sm:h-3 p-0.5 border border-white/60 shadow-inner overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-amber-400 via-emerald-400 to-teal-300 rounded-full transition-all duration-300 shadow-xs"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Center Interactive Game Arena */}
      <div className="relative z-10 flex-1 w-full max-w-md md:max-w-3xl lg:max-w-4xl mx-auto p-1 sm:p-2 flex flex-col overflow-hidden min-h-0">
        {levelId === 1 && (
          <Level1Catch
            targetCount={currentConfig.targetCount}
            onScore={handleScore}
            onProgress={handleProgress}
            onComplete={handleLevelCompleted}
            onGameOver={() => onLoseSurvivalLife()}
            onGoldenTrashCatch={handleGoldenCatch}
            isPaused={isPaused || modalState !== 'none' || countdown !== null}
          />
        )}
        {levelId === 2 && (
          <Level2Sort
            targetCount={currentConfig.targetCount}
            onScore={handleScore}
            onProgress={handleProgress}
            onComplete={handleLevelCompleted}
            onLoseLife={onLoseSurvivalLife}
            onGoldenTrashCatch={handleGoldenCatch}
            isPaused={isPaused || modalState !== 'none' || countdown !== null}
          />
        )}
        {levelId === 3 && (
          <Level3QuickTap
            targetCount={currentConfig.targetCount}
            onScore={handleScore}
            onProgress={handleProgress}
            onComplete={handleLevelCompleted}
            onLoseLife={onLoseSurvivalLife}
            onGoldenTrashCatch={handleGoldenCatch}
            isPaused={isPaused || modalState !== 'none' || countdown !== null}
          />
        )}
        {levelId === 4 && (
          <Level4RiverClean
            targetCount={currentConfig.targetCount}
            onScore={handleScore}
            onProgress={handleProgress}
            onComplete={handleLevelCompleted}
            onLoseLife={onLoseSurvivalLife}
            onGoldenTrashCatch={handleGoldenCatch}
            isPaused={isPaused || modalState !== 'none' || countdown !== null}
          />
        )}
        {levelId === 5 && (
          <Level5Conveyor
            targetCount={currentConfig.targetCount}
            onScore={handleScore}
            onProgress={handleProgress}
            onComplete={handleLevelCompleted}
            onLoseLife={onLoseSurvivalLife}
            onGoldenTrashCatch={handleGoldenCatch}
            isPaused={isPaused || modalState !== 'none' || countdown !== null}
          />
        )}
        {levelId === 6 && (
          <Level6CityDefense
            targetCount={currentConfig.targetCount}
            onScore={handleScore}
            onProgress={handleProgress}
            onComplete={handleLevelCompleted}
            onLoseLife={onLoseSurvivalLife}
            onGoldenTrashCatch={handleGoldenCatch}
            isPaused={isPaused || modalState !== 'none' || countdown !== null}
          />
        )}
      </div>

      {/* Modals */}
      {modalState === 'pause' && (
        <PauseModal
          onResume={handleResume}
          onRetry={handleRetry}
          onMenu={onBackToMenu}
        />
      )}

      {modalState === 'complete' && (
        <LevelCompleteModal
          score={score}
          stars={3}
          feedback="Misi Selesai! Kamu berhasil menjaga kebersihan lingkungan pada level ini!"
          eduFact="+0.5 Nyawa Pertahanan Bertambah! Terus pertahankan kelestarian bumi!"
          hasNextLevel={levelId < LEVEL_DATA.length}
          onNext={handleNext}
          onRetry={handleRetry}
          onMenu={onBackToMenu}
        />
      )}

      {/* Educational Trivia Quiz Modal */}
      {quizModalOpen && (
        <EcoQuizChallengeModal
          isOpen={quizModalOpen}
          onClose={() => setQuizModalOpen(false)}
          onCorrectBonus={(pts) => handleScore(pts)}
          onHealLife={onHealSurvivalLife}
        />
      )}
    </div>
  );
}

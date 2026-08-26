/**
 * Clean Planet Adventure - Survival Mode & Eco Quest
 * @license Apache-2.0
 */

import { useState, useRef, useEffect } from 'react';
import { GameScreen, AdventureRunRecord } from './types';
import { LEVEL_DATA, LEVEL_STORIES, ACHIEVEMENTS_LIST } from './data/gameData';
import { sound } from './utils/audio';

import Navbar from './components/Navbar';
import HomeScreen from './components/HomeScreen';
import GameplayScreen from './components/GameplayScreen';
import InfiniteModeScreen from './components/InfiniteModeScreen';
import InfiniteHistoryModal from './components/InfiniteHistoryModal';
import QuizModeScreen from './components/QuizModeScreen';
import QuizHistoryModal from './components/QuizHistoryModal';
import StoryModal from './components/StoryModal';
import BadEndingModal from './components/BadEndingModal';
import AdventureHistoryModal from './components/AdventureHistoryModal';
import AchievementsModal from './components/AchievementsModal';
import RecycleMascotModal from './components/RecycleMascotModal';
import SelfHealingModal from './components/SelfHealingModal';
import ResetAllModal from './components/ResetAllModal';
import DeveloperProfileModal from './components/DeveloperProfileModal';
import AutoHealErrorBoundary from './components/AutoHealErrorBoundary';
import LoadingScreen from './components/LoadingScreen';
import IntroSequence from './components/IntroSequence';
import { AllCompleteModal } from './components/Modals';
import GrandCompletionScreen from './components/GrandCompletionScreen';
import { selfHealing, DiagnosticReport } from './utils/selfHealingEngine';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<GameScreen>('home');
  const [activeLevelId, setActiveLevelId] = useState<number>(1);
  const [isMuted, setIsMuted] = useState<boolean>(sound.isMuted());

  // Survival state
  const [survivalLives, setSurvivalLives] = useState<number>(5.0);
  const [trashCleanedInRun, setTrashCleanedInRun] = useState<number>(0);
  const [goldenTrashCaughtInRun, setGoldenTrashCaughtInRun] = useState<boolean>(false);
  const hasRecordedRunRef = useRef<boolean>(false);

  // Persistence - History & Achievements (with deduplication and key sanitization)
  const [runHistory, setRunHistory] = useState<AdventureRunRecord[]>(() => {
    try {
      const saved = localStorage.getItem('cpa_adventure_history');
      if (!saved) return [];
      const parsed: AdventureRunRecord[] = JSON.parse(saved);
      if (!Array.isArray(parsed)) return [];

      // Deduplicate and ensure unique IDs without rapid overcounting
      const seenIds = new Set<string>();
      const sanitized: AdventureRunRecord[] = [];

      for (let i = 0; i < parsed.length; i++) {
        const item = parsed[i];
        if (!item || !item.outcome) continue;

        let id = item.id;
        if (!id || seenIds.has(id)) {
          id = `run_${Date.now()}_${i}_${Math.random().toString(36).substring(2, 7)}`;
        }
        seenIds.add(id);

        // Check if previous sanitized item is an identical rapid duplicate (same outcome, level, and date)
        if (sanitized.length > 0) {
          const prev = sanitized[sanitized.length - 1];
          if (
            prev.outcome === item.outcome &&
            prev.reachedLevel === item.reachedLevel &&
            prev.date === item.date &&
            prev.trashCleaned === item.trashCleaned
          ) {
            continue; // Skip overcounted duplicate
          }
        }

        sanitized.push({ ...item, id });
      }

      return sanitized;
    } catch {
      return [];
    }
  });

  const [unlockedAchievements, setUnlockedAchievements] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('cpa_achievements');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Loading States
  const [isAppLoading, setIsAppLoading] = useState<boolean>(true);
  const [levelLoadingInfo, setLevelLoadingInfo] = useState<{
    isLoading: boolean;
    levelId: number;
  }>({
    isLoading: false,
    levelId: 1
  });

  // Modals state
  const [storyModalOpen, setStoryModalOpen] = useState(false);
  const [badEndingModalOpen, setBadEndingModalOpen] = useState(false);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [quizHistoryModalOpen, setQuizHistoryModalOpen] = useState(false);
  const [infiniteHistoryModalOpen, setInfiniteHistoryModalOpen] = useState(false);
  const [achievementsModalOpen, setAchievementsModalOpen] = useState(false);
  const [recycleMascotModalOpen, setRecycleMascotModalOpen] = useState(false);
  const [developersModalOpen, setDevelopersModalOpen] = useState(false);
  const [selfHealingModalOpen, setSelfHealingModalOpen] = useState(false);
  const [resetAllModalOpen, setResetAllModalOpen] = useState(false);
  const [allCompleteModalOpen, setAllCompleteModalOpen] = useState(false);
  const [grandCompletionScreenOpen, setGrandCompletionScreenOpen] = useState(false);
  const [autoHealToast, setAutoHealToast] = useState<string | null>(null);

  // Initialize auto diagnostics and background music
  useEffect(() => {
    // Start background music system
    sound.startBGM();

    // Initial silent self-repair on boot
    selfHealing.runDiagnostics(true);

    const unsubscribe = selfHealing.subscribe((report: DiagnosticReport) => {
      if (report.status === 'repaired' && report.fixedIssues.length > 0) {
        setAutoHealToast(`Auto-Fix 🛡️: ${report.fixedIssues[0]}`);
        setTimeout(() => setAutoHealToast(null), 4000);
      }
    });

    return unsubscribe;
  }, []);

  // Helper to unlock achievement
  const triggerUnlockAchievement = (achId: string) => {
    setUnlockedAchievements((prev) => {
      if (prev.includes(achId)) return prev;
      const updated = [...prev, achId];
      localStorage.setItem('cpa_achievements', JSON.stringify(updated));
      return updated;
    });
  };

  const handleToggleMute = () => {
    const muted = sound.toggleMute();
    setIsMuted(muted);
  };

  // Helper to record run history
  const recordRun = (outcome: 'VICTORY' | 'BAD_ENDING' | 'SURRENDER', finalLevel: number, finalLives: number) => {
    const now = new Date();
    const formattedDate = `${now.getDate()} ${['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][now.getMonth()]} ${now.getFullYear()}, ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const newRecord: AdventureRunRecord = {
      id: `run_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      date: formattedDate,
      outcome,
      survivedLevels: outcome === 'VICTORY' ? LEVEL_DATA.length : Math.max(0, finalLevel - 1),
      reachedLevel: finalLevel,
      finalLives: Math.max(0, Number(finalLives.toFixed(1))),
      trashCleaned: trashCleanedInRun,
      goldenTrashCaught: goldenTrashCaughtInRun
    };

    setRunHistory((prev) => {
      // Guard against rapid duplicate runs
      if (prev.length > 0) {
        const last = prev[0];
        if (
          last.outcome === outcome &&
          last.reachedLevel === finalLevel &&
          last.date === formattedDate &&
          last.trashCleaned === trashCleanedInRun
        ) {
          return prev;
        }
      }

      const updated = [newRecord, ...prev];
      try {
        localStorage.setItem('cpa_adventure_history', JSON.stringify(updated.slice(0, 100)));
      } catch {
        // storage fallback
      }

      if (updated.length >= 3) {
        triggerUnlockAchievement('ach_veteran');
      }

      return updated;
    });
  };

  // Start new survival run with fresh 5 lives
  const handleStartSurvivalAdventure = () => {
    hasRecordedRunRef.current = false;
    setSurvivalLives(5.0);
    setActiveLevelId(1);
    setTrashCleanedInRun(0);
    setGoldenTrashCaughtInRun(false);
    setBadEndingModalOpen(false);
    setAllCompleteModalOpen(false);
    setStoryModalOpen(true);
  };

  const handleStartGameplay = () => {
    setStoryModalOpen(false);
    setLevelLoadingInfo({ isLoading: true, levelId: activeLevelId });
  };

  const handleFinishLevelLoading = () => {
    setLevelLoadingInfo(prev => ({ ...prev, isLoading: false }));
    setCurrentScreen('gameplay');
  };

  // Lose 1 life when failing in a level - strictly triggers Bad Ending once
  const handleLoseSurvivalLife = () => {
    setSurvivalLives((prev) => {
      const nextLives = Math.max(0, Number((prev - 1.0).toFixed(1)));

      if (nextLives <= 0) {
        if (!hasRecordedRunRef.current) {
          hasRecordedRunRef.current = true;
          recordRun('BAD_ENDING', activeLevelId, 0);
          triggerUnlockAchievement('ach_first_loss');
          setTimeout(() => {
            setBadEndingModalOpen(true);
          }, 300);
        }
        return 0;
      }
      return nextLives;
    });
  };

  // Golden Trash Found (1% chance item)
  const handleGoldenTrashCatch = () => {
    setGoldenTrashCaughtInRun(true);
    triggerUnlockAchievement('ach_golden_trash');
    // Award +0.5 life bonus with gain life audio
    sound.playGainLife();
    setSurvivalLives((prev) => Math.min(5.0, prev + 0.5));
  };

  const handleHealSurvivalLife = (amount = 0.5) => {
    sound.playGainLife();
    setSurvivalLives((prev) => Math.min(5.0, Number((prev + amount).toFixed(1))));
  };

  // Clear level: +0.5 life reward and trigger achievement checks
  const handleLevelCompleted = (levelId: number, score: number) => {
    setTrashCleanedInRun(prev => prev + LEVEL_DATA[levelId - 1]?.targetCount || 10);

    // Gain +0.5 life (capped at 5.0)
    sound.playGainLife();
    setSurvivalLives((prev) => {
      const newLives = Math.min(5.0, prev + 0.5);
      if (newLives >= 5.0) {
        triggerUnlockAchievement('ach_full_lives');
      }
      return newLives;
    });

    // Check specific achievements
    if (levelId === 1) triggerUnlockAchievement('ach_first_win');
    if (levelId === 3) triggerUnlockAchievement('ach_protect_nature');
    if (levelId === 4) triggerUnlockAchievement('ach_clean_river');
    if (levelId === 5) triggerUnlockAchievement('ach_conveyor_master');
    if (levelId === 6) {
      triggerUnlockAchievement('ach_city_savior');
      triggerUnlockAchievement('ach_all_victory');
    }
  };

  const handleNextLevel = (nextLevelId: number) => {
    setActiveLevelId(nextLevelId);
    setStoryModalOpen(true);
  };

  const handleAllVictory = () => {
    if (!hasRecordedRunRef.current) {
      hasRecordedRunRef.current = true;
      recordRun('VICTORY', 6, survivalLives);
      triggerUnlockAchievement('ach_all_victory');
      try {
        localStorage.setItem('cpa_main_completed', 'true');
      } catch {
        // ignore
      }
      setAllCompleteModalOpen(true);
    }
  };

  const handleClearHistory = () => {
    try {
      localStorage.removeItem('cpa_adventure_history');
      localStorage.setItem('cpa_adventure_history', JSON.stringify([]));
    } catch {
      // ignore
    }
    setRunHistory([]);
    sound.playTrashBin();
  };

  const handleResetAll = () => {
    try {
      localStorage.removeItem('cpa_adventure_history');
      localStorage.removeItem('cpa_achievements');
      localStorage.removeItem('cpa_high_scores');
      localStorage.removeItem('cpa_main_completed');
      localStorage.removeItem('clean_planet_infinite_history_v1');
      localStorage.removeItem('clean_planet_infinite_best_score');
      localStorage.removeItem('cpa_grand_thanks_shown');
      localStorage.setItem('cpa_adventure_history', JSON.stringify([]));
      localStorage.setItem('cpa_achievements', JSON.stringify([]));
      sessionStorage.clear();
    } catch (e) {
      console.warn('Reset all storage error:', e);
    }
    setRunHistory([]);
    setUnlockedAchievements([]);
    setSurvivalLives(5.0);
    setActiveLevelId(1);
    setTrashCleanedInRun(0);
    setGoldenTrashCaughtInRun(false);
    setCurrentScreen('home');
    setGrandCompletionScreenOpen(false);
    setHistoryModalOpen(false);
    setInfiniteHistoryModalOpen(false);
    setAchievementsModalOpen(false);
    setSelfHealingModalOpen(false);
    setBadEndingModalOpen(false);
    setAllCompleteModalOpen(false);
    setResetAllModalOpen(false);
    setStoryModalOpen(false);
    sound.playLevelComplete();
    setAutoHealToast('Game berhasil di-reset total dari awal seperti baru! 🌟');
    setTimeout(() => setAutoHealToast(null), 4000);
  };

  // Cheat Code "Sampah" from Developer Profile (Rafif): Instantly unlock ALL achievements, levels, quiz, and trigger grand thanks screen
  const handleCompleteAllCheat = () => {
    const allIds = ACHIEVEMENTS_LIST.map(a => a.id);
    setUnlockedAchievements(allIds);
    setSurvivalLives(5.0);
    setActiveLevelId(6);

    try {
      localStorage.setItem('cpa_achievements', JSON.stringify(allIds));
      localStorage.setItem('cpa_main_completed', 'true');
      localStorage.setItem('cpa_quiz_perfect_done', 'true');
      localStorage.setItem('cpa_quiz_history', JSON.stringify([
        {
          date: 'Cheat Code Pengembang',
          score: 15,
          totalQuestions: 15,
          accuracy: 100,
          passed: true
        }
      ]));
      localStorage.setItem('cpa_grand_thanks_shown', 'true');
    } catch {
      // ignore
    }

    // Close all other modals and immediately display the Grand Completion Celebration Screen
    setDevelopersModalOpen(false);
    setStoryModalOpen(false);
    setBadEndingModalOpen(false);
    setHistoryModalOpen(false);
    setQuizHistoryModalOpen(false);
    setInfiniteHistoryModalOpen(false);
    setAchievementsModalOpen(false);
    setRecycleMascotModalOpen(false);
    setSelfHealingModalOpen(false);
    setResetAllModalOpen(false);
    setAllCompleteModalOpen(false);
    setCurrentScreen('home');

    // Show celebratory toast and screen
    setAutoHealToast('⚡ KODE RAHASIA DIAKTIFKAN: Seluruh Game & Pencapaian 100% Selesai! 🏆');
    setGrandCompletionScreenOpen(true);
    sound.playFanfare();
    setTimeout(() => setAutoHealToast(null), 5000);
  };

  const bestLevel = runHistory.reduce((max, r) => Math.max(max, r.reachedLevel), 1);

  // Mode Infinite & Quiz unlock condition: must finish all 6 main levels (ach_all_victory or victory in history)
  const isMainLevelsCompleted = unlockedAchievements.includes('ach_all_victory') ||
    runHistory.some(r => r.outcome === 'VICTORY' || r.reachedLevel >= 6 || r.survivedLevels >= 6) ||
    localStorage.getItem('cpa_main_completed') === 'true';

  const isInfiniteUnlocked = isMainLevelsCompleted;
  const isQuizUnlocked = isMainLevelsCompleted;

  // Check 100% total game completion: All achievements unlocked AND Quiz completed AND Main levels completed
  const allAchievementsUnlocked = ACHIEVEMENTS_LIST.every(a => unlockedAchievements.includes(a.id));
  const isQuiz100PercentDone = unlockedAchievements.includes('ach_quiz_complete') ||
    unlockedAchievements.includes('ach_quiz_perfect') ||
    localStorage.getItem('cpa_quiz_perfect_done') === 'true' ||
    Boolean(localStorage.getItem('cpa_quiz_history'));

  const isGame100PercentCompleted = allAchievementsUnlocked && isQuiz100PercentDone && isMainLevelsCompleted;

  // Auto trigger Grand Celebration Screen once when 100% completion is reached
  useEffect(() => {
    if (isGame100PercentCompleted) {
      try {
        const hasShown = localStorage.getItem('cpa_grand_thanks_shown');
        if (!hasShown) {
          localStorage.setItem('cpa_grand_thanks_shown', 'true');
          setGrandCompletionScreenOpen(true);
        }
      } catch {
        // ignore
      }
    }
  }, [isGame100PercentCompleted]);

  return (
    <AutoHealErrorBoundary>
      <main className="w-full min-h-screen bg-slate-950 bg-[radial-gradient(#10b981_1.5px,transparent_1.5px)] [background-size:24px_24px] flex flex-col items-center justify-center relative overflow-hidden font-sans p-0 sm:p-2 md:p-4">
        {/* Game Screen Frame: Mobile responsive + Compact Crisp Arcade Frame on Laptop */}
        <div className="w-full h-[100dvh] md:h-[88vh] md:max-h-[760px] md:min-h-[560px] max-w-full md:max-w-2xl lg:max-w-3xl md:rounded-[2rem] bg-emerald-950 flex flex-col relative shadow-[0_25px_60px_rgba(0,0,0,0.85)] md:border-[5px] md:border-slate-800 ring-0 md:ring-4 ring-emerald-500/30 overflow-hidden">
          {/* Top Navbar */}
          <Navbar
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
            onOpenHistory={() => setHistoryModalOpen(true)}
            onOpenAchievements={() => setAchievementsModalOpen(true)}
            onOpenQuizHistory={() => setQuizHistoryModalOpen(true)}
            onOpenInfiniteHistory={() => setInfiniteHistoryModalOpen(true)}
            onOpenSelfHealing={() => setSelfHealingModalOpen(true)}
            onOpenDevelopers={() => setDevelopersModalOpen(true)}
            onGoHome={() => setCurrentScreen('home')}
            lives={survivalLives}
            currentLevel={activeLevelId}
            unlockedAchievementsCount={unlockedAchievements.length}
            isHome={currentScreen === 'home'}
          />

          {/* Background Auto-Heal Notification Toast */}
          {autoHealToast && (
            <div className="absolute top-14 left-1/2 -translate-x-1/2 z-40 bg-emerald-900/95 border-2 border-emerald-400 text-white px-3 py-1.5 rounded-full text-xs font-black shadow-lg anim-pop flex items-center gap-1.5">
              <span>🛡️</span>
              <span className="text-emerald-200">{autoHealToast}</span>
            </div>
          )}

          {/* Screen Routing */}
        {currentScreen === 'home' && (
          <HomeScreen
            onStartAdventure={handleStartSurvivalAdventure}
            onStartQuiz={() => setCurrentScreen('quiz')}
            onOpenQuizHistory={() => setQuizHistoryModalOpen(true)}
            onStartInfinite={() => setCurrentScreen('infinite')}
            onOpenInfiniteHistory={() => setInfiniteHistoryModalOpen(true)}
            onOpenHistory={() => setHistoryModalOpen(true)}
            onOpenAchievements={() => setAchievementsModalOpen(true)}
            onOpenRecycleMascot={() => setRecycleMascotModalOpen(true)}
            onOpenDevelopers={() => setDevelopersModalOpen(true)}
            onOpenSelfHealing={() => setSelfHealingModalOpen(true)}
            onOpenResetAll={() => setResetAllModalOpen(true)}
            onReplayGrandCompletion={() => setGrandCompletionScreenOpen(true)}
            bestLevel={bestLevel}
            totalRuns={runHistory.length}
            unlockedAchievementsCount={unlockedAchievements.length}
            isInfiniteUnlocked={isInfiniteUnlocked}
            isQuizUnlocked={isQuizUnlocked}
            isGame100PercentCompleted={isGame100PercentCompleted}
            lives={survivalLives}
          />
        )}

        {currentScreen === 'gameplay' && (
          <GameplayScreen
            levelId={activeLevelId}
            survivalLives={survivalLives}
            onLevelComplete={handleLevelCompleted}
            onNextLevel={handleNextLevel}
            onBackToMenu={() => setCurrentScreen('home')}
            onAllComplete={handleAllVictory}
            onLoseSurvivalLife={handleLoseSurvivalLife}
            onGoldenTrashCatch={handleGoldenTrashCatch}
            onHealSurvivalLife={handleHealSurvivalLife}
          />
        )}

        {currentScreen === 'quiz' && (
          <QuizModeScreen
            onBackToMenu={() => setCurrentScreen('home')}
            onOpenQuizHistory={() => setQuizHistoryModalOpen(true)}
            onUnlockAchievement={triggerUnlockAchievement}
            onQuizCompletedFeedback={(msg) => {
              setAutoHealToast(msg);
              setTimeout(() => setAutoHealToast(null), 4000);
            }}
          />
        )}

        {currentScreen === 'infinite' && (
          <InfiniteModeScreen
            onBackToMenu={() => setCurrentScreen('home')}
            onOpenInfiniteHistory={() => setInfiniteHistoryModalOpen(true)}
          />
        )}

        {/* Global Modals */}
        {storyModalOpen && (
          <StoryModal
            levelNumber={activeLevelId}
            story={LEVEL_STORIES[activeLevelId - 1]}
            onStart={handleStartGameplay}
            onClose={() => setStoryModalOpen(false)}
          />
        )}

        {badEndingModalOpen && (
          <BadEndingModal
            reachedLevel={activeLevelId}
            totalTrashCleaned={trashCleanedInRun}
            onRestartAdventure={handleStartSurvivalAdventure}
            onOpenHistory={() => {
              setBadEndingModalOpen(false);
              setHistoryModalOpen(true);
            }}
            onGoHome={() => {
              setBadEndingModalOpen(false);
              setCurrentScreen('home');
            }}
          />
        )}

        {historyModalOpen && (
          <AdventureHistoryModal
            history={runHistory}
            onClose={() => setHistoryModalOpen(false)}
            onClearHistory={handleClearHistory}
            onOpenResetAll={() => {
              setHistoryModalOpen(false);
              setResetAllModalOpen(true);
            }}
            onGoHome={() => {
              setHistoryModalOpen(false);
              setCurrentScreen('home');
            }}
          />
        )}

        {quizHistoryModalOpen && (
          <QuizHistoryModal
            isOpen={quizHistoryModalOpen}
            onClose={() => setQuizHistoryModalOpen(false)}
            onPlayQuiz={() => {
              setQuizHistoryModalOpen(false);
              setCurrentScreen('quiz');
            }}
          />
        )}

        {infiniteHistoryModalOpen && (
          <InfiniteHistoryModal
            isOpen={infiniteHistoryModalOpen}
            onClose={() => setInfiniteHistoryModalOpen(false)}
            onPlayInfinite={isInfiniteUnlocked ? () => {
              setInfiniteHistoryModalOpen(false);
              setCurrentScreen('infinite');
            } : undefined}
          />
        )}

        {achievementsModalOpen && (
          <AchievementsModal
            unlockedIds={unlockedAchievements}
            onClose={() => setAchievementsModalOpen(false)}
          />
        )}

        {recycleMascotModalOpen && (
          <RecycleMascotModal
            onClose={() => setRecycleMascotModalOpen(false)}
          />
        )}

        {developersModalOpen && (
          <DeveloperProfileModal
            isOpen={developersModalOpen}
            onClose={() => setDevelopersModalOpen(false)}
            onCompleteAllCheat={handleCompleteAllCheat}
          />
        )}

        {selfHealingModalOpen && (
          <SelfHealingModal
            onClose={() => setSelfHealingModalOpen(false)}
          />
        )}

        {resetAllModalOpen && (
          <ResetAllModal
            isOpen={resetAllModalOpen}
            onClose={() => setResetAllModalOpen(false)}
            onConfirmResetAll={handleResetAll}
          />
        )}

        {allCompleteModalOpen && (
          <AllCompleteModal
            totalScore={survivalLives * 100 + trashCleanedInRun * 10}
            onOpenCertificate={() => {
              setAllCompleteModalOpen(false);
              setAchievementsModalOpen(true);
            }}
            onHome={() => {
              setAllCompleteModalOpen(false);
              setCurrentScreen('home');
            }}
          />
        )}

        {/* 100% Full Game Completion Celebration Screen (Fades away slowly) */}
        {grandCompletionScreenOpen && (
          <GrandCompletionScreen
            onDismiss={() => setGrandCompletionScreenOpen(false)}
          />
        )}

        {/* Level Transition Loading Screen */}
        {levelLoadingInfo.isLoading && (
          <LoadingScreen
            onComplete={handleFinishLevelLoading}
            title={`Memuat Level ${levelLoadingInfo.levelId}...`}
            subtitle={LEVEL_DATA[levelLoadingInfo.levelId - 1]?.name || 'Menyiapkan Aksi Pahlawan Bumi'}
            durationMs={1300}
          />
        )}

        {/* Initial App Opening Sequence (Title 3s -> Black screen early stage warning) */}
        {isAppLoading && (
          <IntroSequence
            onComplete={() => setIsAppLoading(false)}
          />
        )}
      </div>
    </main>
  </AutoHealErrorBoundary>
  );
}

import React, { useState, useEffect, useRef } from 'react';
import { FALLING_TRASH_ITEMS, GOLDEN_TRASH_ITEMS, CARTOON_ASSETS } from '../data/gameData';
import { sound } from '../utils/audio';
import { saveInfiniteRun, getUserBestInfiniteScore } from '../data/infiniteHistoryData';
import { Heart, Trophy, Zap, Pause, RotateCcw, Shield, Sparkles, ArrowLeft, Crown, History } from 'lucide-react';
import Trash3D from './Trash3D';

interface InfiniteItem {
  id: number;
  emoji: string;
  name: string;
  x: number; // 8% to 88%
  y: number; // 0% to 100%
  speed: number; // pixels per tick
  isGolden?: boolean;
  isHazard?: boolean;
  isLifeBonus?: boolean;
  points: number;
}

interface InfiniteModeScreenProps {
  onBackToMenu: () => void;
  onOpenInfiniteHistory: () => void;
}

export default function InfiniteModeScreen({
  onBackToMenu,
  onOpenInfiniteHistory
}: InfiniteModeScreenProps) {
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(5);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [trashCleaned, setTrashCleaned] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(3);
  const [items, setItems] = useState<InfiniteItem[]>([]);
  const [floatingTexts, setFloatingTexts] = useState<{ id: number; text: string; x: number; y: number; color: string }[]>([]);
  const [bestScore, setBestScore] = useState(() => getUserBestInfiniteScore());
  const [isNewRecord, setIsNewRecord] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const animationFrameRef = useRef<number | null>(null);
  const spawnTimerRef = useRef<NodeJS.Timeout | null>(null);
  const idCounter = useRef(1);
  const textIdCounter = useRef(1);
  const difficultyRef = useRef(1);
  const startTimeRef = useRef<number>(Date.now());
  const goldenCaughtRef = useRef<number>(0);
  const gameOverTriggeredRef = useRef<boolean>(false);
  const scoreRef = useRef<number>(0);
  const trashCleanedRef = useRef<number>(0);
  const maxComboRef = useRef<number>(0);

  // Countdown timer effect
  useEffect(() => {
    if (countdown === null || isGameOver) return;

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
  }, [countdown, isGameOver]);

  // Synchronize score refs
  useEffect(() => {
    scoreRef.current = score;
  }, [score]);

  useEffect(() => {
    trashCleanedRef.current = trashCleaned;
  }, [trashCleaned]);

  useEffect(() => {
    maxComboRef.current = maxCombo;
  }, [maxCombo]);

  // Difficulty scales up with score
  useEffect(() => {
    difficultyRef.current = 1 + Math.min(3.5, score / 1500);
  }, [score]);

  // Main game loop for moving items
  useEffect(() => {
    if (isGameOver || isPaused || countdown !== null) return;

    const updateLoop = () => {
      if (gameOverTriggeredRef.current) return;

      setItems((prevItems) => {
        if (gameOverTriggeredRef.current) return prevItems;

        const nextItems: InfiniteItem[] = [];
        let missedCount = 0;

        for (const item of prevItems) {
          const nextY = item.y + item.speed * 0.22 * difficultyRef.current;

          // If reached bottom without being clicked
          if (nextY >= 88) {
            if (!item.isHazard && !item.isLifeBonus) {
              missedCount++;
            }
          } else {
            nextItems.push({
              ...item,
              y: nextY
            });
          }
        }

        if (missedCount > 0 && !gameOverTriggeredRef.current) {
          sound.playWrong();
          setCombo(0);
          setLives((prevLives) => {
            if (gameOverTriggeredRef.current) return 0;
            const updated = prevLives - 1; // subtract 1 life on miss batch
            if (updated <= 0) {
              gameOverTriggeredRef.current = true;
              setTimeout(() => {
                handleGameOver();
              }, 0);
              return 0;
            }
            return updated;
          });
        }

        return nextItems;
      });

      if (!gameOverTriggeredRef.current) {
        animationFrameRef.current = requestAnimationFrame(updateLoop);
      }
    };

    animationFrameRef.current = requestAnimationFrame(updateLoop);

    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [isGameOver, isPaused, countdown]);

  // Spawn loop
  useEffect(() => {
    if (isGameOver || isPaused || countdown !== null) {
      if (spawnTimerRef.current) clearInterval(spawnTimerRef.current);
      return;
    }

    const spawnRate = Math.max(550, 1400 - Math.floor(score / 500) * 100);

    spawnTimerRef.current = setInterval(() => {
      setItems((prev) => {
        if (prev.length >= 8) return prev; // max on screen

        const rand = Math.random();
        let emoji = '🥤';
        let name = 'Gelas Plastik';
        let isGolden = false;
        let isHazard = false;
        let isLifeBonus = false;
        let points = 100;

        if (rand < 0.04) {
          // Golden Trash 4%
          const g = GOLDEN_TRASH_ITEMS[Math.floor(Math.random() * GOLDEN_TRASH_ITEMS.length)];
          emoji = g.emoji;
          name = g.name;
          isGolden = true;
          points = 1000;
        } else if (rand < 0.12) {
          // Life bonus 8%
          emoji = '💖';
          name = 'Ekstra Nyawa';
          isLifeBonus = true;
          points = 250;
        } else if (rand < 0.22) {
          // Hazard Toxic Bomb 10%
          emoji = '☠️';
          name = 'Limbah Racun (Jangan Klik!)';
          isHazard = true;
          points = -300;
        } else {
          const t = FALLING_TRASH_ITEMS[Math.floor(Math.random() * FALLING_TRASH_ITEMS.length)];
          emoji = t.emoji;
          name = t.name;
          points = 100;
        }

        const newItem: InfiniteItem = {
          id: idCounter.current++,
          emoji,
          name,
          x: Math.floor(Math.random() * 76) + 10,
          y: -5,
          speed: Math.random() * 1.5 + 1.2,
          isGolden,
          isHazard,
          isLifeBonus,
          points
        };

        return [...prev, newItem];
      });
    }, spawnRate);

    return () => {
      if (spawnTimerRef.current) clearInterval(spawnTimerRef.current);
    };
  }, [isGameOver, isPaused, score]);

  const addFloatingText = (text: string, x: number, y: number, color = 'text-amber-300') => {
    const id = textIdCounter.current++;
    setFloatingTexts(prev => [...prev, { id, text, x, y, color }]);
    setTimeout(() => {
      setFloatingTexts(prev => prev.filter(t => t.id !== id));
    }, 900);
  };

  const handleItemClick = (item: InfiniteItem, e?: React.SyntheticEvent) => {
    if (isGameOver || isPaused || gameOverTriggeredRef.current) return;
    if (e) e.stopPropagation();

    // Remove item from screen
    setItems(prev => prev.filter(i => i.id !== item.id));

    if (item.isHazard) {
      sound.playWrong();
      setCombo(0);
      addFloatingText('BAHAYA! -1 Nyawa ☠️', item.x, item.y, 'text-rose-400');
      setLives(prev => {
        if (gameOverTriggeredRef.current) return 0;
        const next = prev - 1;
        if (next <= 0) {
          gameOverTriggeredRef.current = true;
          setTimeout(() => {
            handleGameOver();
          }, 0);
          return 0;
        }
        return next;
      });
      return;
    }

    if (item.isLifeBonus) {
      sound.playPop();
      sound.playFanfare();
      setLives(prev => Math.min(5, prev + 1));
      addFloatingText('+1 NYAWA! 💖', item.x, item.y, 'text-pink-300');
      setScore(prev => {
        const next = prev + 250;
        scoreRef.current = next;
        return next;
      });
      return;
    }

    if (item.isGolden) {
      sound.playFanfare();
      goldenCaughtRef.current += 1;
      const earned = 1000 + combo * 100;
      setScore(prev => {
        const next = prev + earned;
        scoreRef.current = next;
        return next;
      });
      setTrashCleaned(prev => {
        const next = prev + 1;
        trashCleanedRef.current = next;
        return next;
      });
      setCombo(prev => {
        const next = prev + 1;
        if (next > maxComboRef.current) {
          maxComboRef.current = next;
          setMaxCombo(next);
        }
        return next;
      });
      addFloatingText(`✨ EMAS +${earned}! ✨`, item.x, item.y, 'text-yellow-300');
      return;
    }

    // Normal trash
    sound.playPop();
    const comboBonus = Math.floor(combo * 20);
    const totalPts = item.points + comboBonus;
    setScore(prev => {
      const next = prev + totalPts;
      scoreRef.current = next;
      return next;
    });
    setTrashCleaned(prev => {
      const next = prev + 1;
      trashCleanedRef.current = next;
      return next;
    });
    setCombo(prev => {
      const next = prev + 1;
      if (next > maxComboRef.current) {
        maxComboRef.current = next;
        setMaxCombo(next);
      }
      return next;
    });

    addFloatingText(combo >= 3 ? `+${totalPts} (${combo}x Combo!)` : `+${totalPts}`, item.x, item.y, 'text-emerald-300');
  };

  const handleGameOver = () => {
    if (isGameOver) return;
    gameOverTriggeredRef.current = true;
    setIsGameOver(true);

    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    if (spawnTimerRef.current) clearInterval(spawnTimerRef.current);

    sound.playGameOver();

    const duration = Math.max(1, Math.floor((Date.now() - startTimeRef.current) / 1000));
    const finalScore = scoreRef.current;
    const finalTrash = trashCleanedRef.current;
    const finalMaxCombo = maxComboRef.current;
    const finalGolden = goldenCaughtRef.current;

    const { isHighScore } = saveInfiniteRun({
      score: finalScore,
      trashCollected: finalTrash,
      maxCombo: finalMaxCombo,
      durationSeconds: duration,
      goldenTrashCount: finalGolden
    });

    if (isHighScore) {
      setIsNewRecord(true);
      setBestScore(finalScore);
    }
  };

  const handleRestart = () => {
    gameOverTriggeredRef.current = false;
    scoreRef.current = 0;
    trashCleanedRef.current = 0;
    maxComboRef.current = 0;
    goldenCaughtRef.current = 0;

    setScore(0);
    setLives(5);
    setCombo(0);
    setMaxCombo(0);
    setTrashCleaned(0);
    setIsGameOver(false);
    setIsPaused(false);
    setCountdown(3);
    setItems([]);
    setIsNewRecord(false);
    startTimeRef.current = Date.now();
    setBestScore(getUserBestInfiniteScore());
  };

  return (
    <div className="relative flex-1 w-full flex flex-col justify-between select-none overflow-hidden bg-slate-950">
      {/* Background with Paradise & Eco Overlay */}
      <img
        src={CARTOON_ASSETS.level1Bg}
        alt="Infinite Mode Background"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover z-0 pointer-events-none filter brightness-75"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/70 via-emerald-950/40 to-slate-950/80 z-0 pointer-events-none" />

      {/* 3-Second Countdown Overlay before Infinite Run Starts */}
      {countdown !== null && (
        <div className="absolute inset-0 z-50 bg-black/65 backdrop-blur-xs flex flex-col items-center justify-center p-4 select-none anim-fade">
          <div className="flex flex-col items-center text-center gap-3 anim-pop">
            {/* Badge Header */}
            <div className="cartoon-hud px-4 py-1.5 rounded-full text-xs sm:text-sm font-black text-amber-950 bg-amber-300 border-2 border-amber-400 shadow-md flex items-center gap-1.5">
              <span className="text-base sm:text-lg">♾️</span>
              <span>Mode Infinite: Bersihkan Sampah!</span>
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
            <div className="bg-slate-900/90 border border-amber-400/50 px-4 py-1.5 rounded-xl shadow-lg max-w-xs">
              <p className="text-[11px] sm:text-xs text-amber-200 font-extrabold flex items-center justify-center gap-1">
                <span>🛡️ Jaga Garis Pertahanan Bumi!</span>
              </p>
              <p className="text-[10px] text-slate-300 font-bold mt-0.5">
                Jangan sampai sampah menyentuh bagian bawah!
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Top HUD */}
      <div className="relative z-20 px-1.5 sm:px-4 py-1.5 flex items-center justify-between gap-1 max-w-md md:max-w-3xl mx-auto w-full flex-nowrap">
        {/* Back & Pause */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => {
              sound.playClick();
              onBackToMenu();
            }}
            className="btn-cartoon-white w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl flex items-center justify-center cursor-pointer shadow-xs active:scale-90"
            title="Kembali ke Menu"
          >
            <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-800" />
          </button>

          <button
            onClick={() => {
              sound.playClick();
              setIsPaused(!isPaused);
            }}
            className="btn-cartoon-white w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl flex items-center justify-center cursor-pointer shadow-xs active:scale-90"
            title={isPaused ? 'Lanjutkan' : 'Jeda'}
          >
            <Pause className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-800" />
          </button>
        </div>

        {/* Lives */}
        <div className="cartoon-hud rounded-lg sm:rounded-xl px-1.5 sm:px-3 py-0.5 sm:py-1 flex items-center gap-1 text-[10px] sm:text-xs md:text-sm font-black text-rose-900 bg-rose-100 border-1.5 sm:border-2 border-rose-300 shadow-xs shrink-0 whitespace-nowrap">
          <Heart className="w-3 h-3 sm:w-4 sm:h-4 text-rose-500 fill-rose-500 shrink-0" />
          <span>{lives}</span>
          <span className="hidden xs:inline">Nyawa</span>
        </div>

        {/* Score & Combo */}
        <div className="flex items-center gap-1 shrink-0">
          <div className="cartoon-hud rounded-lg sm:rounded-xl px-1.5 sm:px-3 py-0.5 sm:py-1 flex items-center gap-1 text-[10px] sm:text-xs md:text-sm font-black text-amber-950 bg-amber-200 border-1.5 sm:border-2 border-amber-300 shadow-xs shrink-0 whitespace-nowrap">
            <Trophy className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-600 fill-amber-500 shrink-0" />
            <span>{score.toLocaleString()}</span>
          </div>

          {combo > 1 && (
            <div className="cartoon-badge bg-gradient-to-r from-orange-500 to-amber-500 text-white text-[9px] sm:text-xs font-black px-1.5 py-0.5 rounded-full border border-yellow-200 shadow-xs anim-pop flex items-center gap-0.5 shrink-0">
              <Zap className="w-2.5 h-2.5 fill-current" />
              <span>{combo}x</span>
            </div>
          )}
        </div>
      </div>

      {/* Interactive Fall Area */}
      <div
        ref={containerRef}
        className="relative z-10 flex-1 w-full max-w-md md:max-w-2xl mx-auto overflow-hidden my-1"
      >
        {/* Falling items (compact on mobile) */}
        {items.map((item) => (
          <div
            key={item.id}
            onClick={(e) => handleItemClick(item, e)}
            onTouchStart={(e) => handleItemClick(item, e)}
            style={{
              left: `${item.x}%`,
              top: `${item.y}%`,
              transform: 'translate(-50%, -50%)'
            }}
            className="absolute z-20 cursor-pointer p-1 sm:p-2 transition-transform hover:scale-125 active:scale-90 select-none touch-manipulation"
          >
            <div className={`relative ${item.isGolden ? 'anim-glow' : item.isHazard ? 'anim-wobble' : 'anim-float'}`}>
              <Trash3D
                emoji={item.emoji}
                size="sm"
                isGolden={item.isGolden}
                showShadow={true}
              />
              {item.isGolden && (
                <Sparkles className="w-3.5 h-3.5 text-amber-300 absolute -top-1 -right-1 animate-spin" />
              )}
            </div>
          </div>
        ))}

        {/* Floating Scores and Combos */}
        {floatingTexts.map((f) => (
          <div
            key={f.id}
            style={{
              left: `${f.x}%`,
              top: `${f.y}%`,
              transform: 'translate(-50%, -50%)'
            }}
            className={`absolute z-30 pointer-events-none text-xs sm:text-sm font-black drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] anim-pop ${f.color}`}
          >
            {f.text}
          </div>
        ))}

        {/* Bottom Defense Line Indicator */}
        <div className="absolute bottom-2 inset-x-4 h-1.5 rounded-full bg-gradient-to-r from-emerald-500/40 via-teal-400/80 to-emerald-500/40 border border-emerald-300/40 shadow-inner flex items-center justify-center">
          <span className="text-[8px] sm:text-[9px] font-black text-emerald-200 uppercase tracking-widest bg-emerald-950/80 px-2 py-0.5 rounded-full border border-emerald-500/30">
            Garis Pertahanan Bumi 🛡️
          </span>
        </div>
      </div>

      {/* Bottom Floating Stats Bar */}
      <div className="relative z-20 px-3 py-1.5 max-w-md md:max-w-2xl mx-auto w-full flex items-center justify-between text-[11px] font-bold text-emerald-200">
        <div className="flex items-center gap-1">
          <span>🧹 Sampah: {trashCleaned}</span>
        </div>
        <div className="flex items-center gap-1">
          <Crown className="w-3 h-3 text-amber-400" />
          <span>Rekor Terbaik: {Math.max(score, bestScore).toLocaleString()} Pts</span>
        </div>
      </div>

      {/* Pause Modal */}
      {isPaused && !isGameOver && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="cartoon-card w-full max-w-xs p-5 rounded-3xl text-center flex flex-col items-center gap-3 anim-pop">
            <div className="w-12 h-12 rounded-2xl bg-amber-400 border-3 border-white flex items-center justify-center text-2xl shadow-md">
              ⏸️
            </div>
            <h2 className="text-xl font-black text-slate-800">Game Dijeda</h2>
            <p className="text-xs text-slate-600 font-bold">
              Skor kamu saat ini: <span className="text-emerald-600 font-black">{score.toLocaleString()} Pts</span>
            </p>
            <div className="flex flex-col gap-2 w-full mt-2">
              <button
                onClick={() => {
                  sound.playClick();
                  setIsPaused(false);
                }}
                className="w-full btn-cartoon-yellow py-2.5 rounded-xl font-black text-sm uppercase cursor-pointer"
              >
                Lanjutkan Main
              </button>
              <button
                onClick={() => {
                  sound.playClick();
                  onOpenInfiniteHistory();
                }}
                className="w-full btn-cartoon-white py-2 rounded-xl font-black text-xs cursor-pointer flex items-center justify-center gap-1.5"
              >
                <History className="w-3.5 h-3.5 text-teal-700" />
                <span>Lihat Riwayat Skor Infinite</span>
              </button>
              <button
                onClick={() => {
                  sound.playClick();
                  onBackToMenu();
                }}
                className="text-xs text-slate-500 hover:text-slate-700 font-bold pt-1 cursor-pointer"
              >
                Kembali ke Menu Utama
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Game Over Modal */}
      {isGameOver && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="cartoon-card w-full max-w-sm p-6 rounded-3xl text-center flex flex-col items-center gap-3.5 anim-pop border-4 border-amber-400">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-400 to-yellow-300 border-3 border-white flex items-center justify-center text-3xl shadow-lg anim-jelly">
              🏆
            </div>

            <div>
              <h2 className="text-2xl font-black text-slate-900 leading-tight">
                Permainan Selesai!
              </h2>
              <p className="text-xs font-bold text-slate-600 mt-0.5">
                Kamu telah bertahan membersihkan <span className="text-emerald-600 font-black">{trashCleaned}</span> sampah!
              </p>
            </div>

            {/* Score Showcase */}
            <div className="w-full bg-amber-50 border-2 border-amber-200 rounded-2xl p-3.5 flex flex-col items-center">
              <span className="text-[10px] font-black text-amber-800 uppercase tracking-wider">
                Total Poin Skor
              </span>
              <span className="text-3xl font-black text-amber-600 my-0.5">
                {score.toLocaleString()}
              </span>
              {isNewRecord && (
                <span className="text-[10px] font-black text-white bg-rose-500 px-2.5 py-0.5 rounded-full shadow-xs anim-pop">
                  ✨ REKOR BARU DITETAPKAN! ✨
                </span>
              )}
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-2 w-full mt-1">
              <button
                onClick={() => {
                  sound.playClick();
                  handleRestart();
                }}
                className="w-full btn-cartoon-yellow py-3 rounded-2xl font-black text-base uppercase cursor-pointer flex items-center justify-center gap-2 shadow-lg"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Main Lagi</span>
              </button>

              <button
                onClick={() => {
                  sound.playFanfare();
                  onOpenInfiniteHistory();
                }}
                className="w-full bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-500 hover:to-cyan-500 text-white py-2.5 rounded-2xl font-black text-xs sm:text-sm cursor-pointer shadow-md flex items-center justify-center gap-2 border border-white/40"
              >
                <History className="w-4 h-4 text-cyan-200" />
                <span>Lihat Catatan Riwayat Poin</span>
              </button>

              <button
                onClick={() => {
                  sound.playClick();
                  onBackToMenu();
                }}
                className="text-xs text-slate-500 hover:text-slate-800 font-bold pt-1 cursor-pointer"
              >
                Kembali ke Menu Utama
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

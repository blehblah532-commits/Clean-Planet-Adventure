import React, { useState } from 'react';
import { AdventureRunRecord } from '../types';
import { sound } from '../utils/audio';
import { History, X, Trophy, Skull, Calendar, Sparkles, Trash2, Home, RotateCcw, AlertCircle } from 'lucide-react';

interface AdventureHistoryModalProps {
  history: AdventureRunRecord[];
  onClose: () => void;
  onClearHistory: () => void;
  onOpenResetAll?: () => void;
  onGoHome?: () => void;
}

export default function AdventureHistoryModal({
  history,
  onClose,
  onClearHistory,
  onOpenResetAll,
  onGoHome
}: AdventureHistoryModalProps) {
  const [showConfirmClear, setShowConfirmClear] = useState(false);
  const [clearedToast, setClearedToast] = useState(false);

  // Exact 1:1 count for wins and losses
  const totalRuns = history.length;
  const victories = history.filter(h => h.outcome === 'VICTORY').length;
  const badEndings = history.filter(h => h.outcome === 'BAD_ENDING' || h.outcome === 'SURRENDER').length;
  const bestLevel = history.reduce((max, h) => Math.max(max, h.reachedLevel), 0);

  const handleReturnToMenu = () => {
    sound.playClick();
    onClose();
    if (onGoHome) {
      onGoHome();
    }
  };

  const handleConfirmClearHistory = () => {
    sound.playTrashBin();
    onClearHistory();
    setShowConfirmClear(false);
    setClearedToast(true);
    setTimeout(() => setClearedToast(false), 2500);
  };

  return (
    <div id="adventure-history-modal" className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm anim-pop select-none">
      <div className="bg-white rounded-3xl p-4 sm:p-6 w-full max-w-lg shadow-2xl border-4 border-emerald-400 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b-2 border-slate-100 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center border-2 border-emerald-300">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-800 leading-tight">
                Riwayat Petualangan
              </h2>
              <p className="text-[11px] text-slate-500 font-bold">
                Setiap 1x Menang atau Kalah tercatat 1 poin
              </p>
            </div>
          </div>

          <button
            onClick={() => { sound.playClick(); onClose(); }}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer transition-transform active:scale-90"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* In-modal Toast Feedback */}
        {clearedToast && (
          <div className="mt-2 p-2 bg-emerald-500 text-white text-xs font-bold text-center rounded-xl anim-pop">
            ✓ Riwayat petualangan berhasil dikosongkan!
          </div>
        )}

        {/* Overview Stats Summary (1 victory = +1, 1 defeat = +1) */}
        <div className="grid grid-cols-4 gap-2 my-3 shrink-0">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-2 text-center">
            <span className="text-[10px] font-bold text-slate-500 block">Total Main</span>
            <span className="text-sm sm:text-base font-black text-slate-800">{totalRuns}</span>
          </div>
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-2 text-center">
            <span className="text-[10px] font-bold text-emerald-700 block">Kemenangan</span>
            <span className="text-sm sm:text-base font-black text-emerald-800">{victories} 🏆</span>
          </div>
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-2 text-center">
            <span className="text-[10px] font-bold text-rose-700 block">Kekalahan</span>
            <span className="text-sm sm:text-base font-black text-rose-800">{badEndings} 💀</span>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-2 text-center">
            <span className="text-[10px] font-bold text-amber-700 block">Level Rekor</span>
            <span className="text-sm sm:text-base font-black text-amber-800">Lvl {bestLevel || 1}</span>
          </div>
        </div>

        {/* Confirmation Banner for Clear History */}
        {showConfirmClear && (
          <div className="mb-3 p-3 bg-rose-50 border-2 border-rose-300 rounded-2xl anim-pop shrink-0">
            <div className="flex items-center gap-2 text-rose-900 text-xs font-black mb-2">
              <AlertCircle className="w-4 h-4 text-rose-600" />
              <span>Hapus semua daftar riwayat permainan ini?</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                id="btn-confirm-clear-history"
                onClick={handleConfirmClearHistory}
                className="flex-1 bg-rose-600 hover:bg-rose-700 active:scale-95 text-white text-xs font-black py-1.5 px-3 rounded-xl uppercase transition-transform cursor-pointer"
              >
                Ya, Hapus Riwayat
              </button>
              <button
                onClick={() => { sound.playClick(); setShowConfirmClear(false); }}
                className="bg-slate-200 hover:bg-slate-300 active:scale-95 text-slate-700 text-xs font-bold py-1.5 px-3 rounded-xl uppercase transition-transform cursor-pointer"
              >
                Batal
              </button>
            </div>
          </div>
        )}

        {/* Scrollable History Cards List */}
        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 min-h-[160px]">
          {history.length === 0 ? (
            <div className="text-center py-10 text-slate-400 font-bold text-xs">
              <span className="text-3xl block mb-2">📜</span>
              Belum ada riwayat petualangan. Mulai petualangan pertamamu sekarang!
            </div>
          ) : (
            history.map((record, index) => {
              const isVictory = record.outcome === 'VICTORY';
              return (
                <div
                  key={`${record.id || 'rec'}_${index}`}
                  className={`p-3 rounded-2xl border-2 transition-all flex items-center justify-between ${
                    isVictory
                      ? 'bg-emerald-50/80 border-emerald-300'
                      : 'bg-rose-50/80 border-rose-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-lg border-2 shrink-0 ${
                      isVictory
                        ? 'bg-emerald-200 border-emerald-400 text-emerald-900'
                        : 'bg-rose-200 border-rose-300 text-rose-900'
                    }`}>
                      {isVictory ? '🏆' : '💀'}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-black px-2 py-0.5 rounded-md uppercase ${
                          isVictory
                            ? 'bg-emerald-600 text-white'
                            : 'bg-rose-600 text-white'
                        }`}>
                          {isVictory ? 'Menang Paripurna (+1)' : 'Kalah (Bad Ending) (+1)'}
                        </span>
                        <span className="text-[11px] font-black text-slate-700">
                          Sampai Level {record.reachedLevel}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 text-[10px] text-slate-500 font-bold mt-1">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          {record.date}
                        </span>
                        <span>🧹 {record.trashCleaned} Sampah</span>
                        <span>❤️ {record.finalLives} Nyawa</span>
                      </div>
                    </div>
                  </div>

                  {/* Golden Trash Badge if caught */}
                  {record.goldenTrashCaught && (
                    <div className="bg-amber-300 text-amber-950 text-[10px] font-black px-2 py-1 rounded-xl border border-amber-400 flex items-center gap-1 shrink-0 anim-glow">
                      <Sparkles className="w-3 h-3 text-amber-900" />
                      <span>Emas 0.5%!</span>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer actions */}
        <div className="pt-3 border-t-2 border-slate-100 flex flex-wrap items-center justify-between gap-2 shrink-0 mt-2">
          {/* Clear History & Reset All Buttons */}
          <div className="flex items-center gap-2">
            {history.length > 0 && !showConfirmClear && (
              <button
                id="btn-trigger-clear-history"
                onClick={() => {
                  sound.playClick();
                  setShowConfirmClear(true);
                }}
                className="text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 py-1.5 px-2.5 rounded-xl font-black text-[11px] flex items-center gap-1 cursor-pointer transition-all active:scale-95"
                title="Hapus riwayat saja"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                <span>Hapus Riwayat</span>
              </button>
            )}

            {onOpenResetAll && (
              <button
                id="btn-open-reset-all-from-history"
                onClick={() => {
                  sound.playClick();
                  onOpenResetAll();
                }}
                className="text-amber-800 hover:text-amber-950 bg-amber-50 hover:bg-amber-100 border border-amber-300 py-1.5 px-2.5 rounded-xl font-black text-[11px] flex items-center gap-1 cursor-pointer transition-all active:scale-95"
                title="Reset seluruh game dari nol"
              >
                <RotateCcw className="w-3.5 h-3.5 text-amber-700" />
                <span>Reset Total Game</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <button
              id="btn-history-back-to-menu"
              onClick={handleReturnToMenu}
              className="btn-cartoon-yellow py-2 px-3 sm:px-4 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer uppercase shadow-xs active:scale-95"
            >
              <Home className="w-3.5 h-3.5 text-amber-950" />
              <span>Kembali ke Menu</span>
            </button>

            <button
              onClick={() => { sound.playClick(); onClose(); }}
              className="btn-cartoon-green py-2 px-3 sm:px-4 rounded-xl text-xs font-black uppercase cursor-pointer active:scale-95"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

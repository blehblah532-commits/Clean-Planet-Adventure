import React, { useState, useEffect } from 'react';
import { ECO_QUIZ_QUESTIONS } from '../data/gameData';
import { EcoQuizQuestion } from '../types';
import { sound } from '../utils/audio';
import { Lightbulb, CheckCircle2, XCircle, Sparkles, Award, ArrowRight, Heart } from 'lucide-react';

interface EcoQuizChallengeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCorrectBonus: (points: number) => void;
  onHealLife?: () => void;
}

export default function EcoQuizChallengeModal({
  isOpen,
  onClose,
  onCorrectBonus,
  onHealLife
}: EcoQuizChallengeModalProps) {
  const [currentQuiz, setCurrentQuiz] = useState<EcoQuizQuestion | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  // Pick random question on open
  useEffect(() => {
    if (isOpen) {
      const q = ECO_QUIZ_QUESTIONS[Math.floor(Math.random() * ECO_QUIZ_QUESTIONS.length)];
      setCurrentQuiz(q);
      setSelectedIndex(null);
      setHasAnswered(false);
      setIsCorrect(false);
    }
  }, [isOpen]);

  if (!isOpen || !currentQuiz) return null;

  const handleSelectOption = (index: number) => {
    if (hasAnswered) return;

    setSelectedIndex(index);
    setHasAnswered(true);

    const correct = index === currentQuiz.correctIndex;
    setIsCorrect(correct);

    if (correct) {
      sound.playFanfare();
      onCorrectBonus(50);
      if (onHealLife) onHealLife();
    } else {
      sound.playWrong();
    }
  };

  const handleNextOrClose = () => {
    sound.playClick();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/80 backdrop-blur-md anim-fade-in">
      <div className="relative w-full max-w-md bg-slate-900 border-4 border-amber-400 rounded-3xl p-4 sm:p-5 text-white shadow-[0_16px_40px_rgba(0,0,0,0.8),0_0_30px_rgba(251,191,36,0.3)] flex flex-col items-center select-none anim-pop">
        {/* Glow Header Icon */}
        <div className="w-14 h-14 -mt-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-300 border-3 border-white flex items-center justify-center shadow-lg text-2xl anim-jelly">
          <Lightbulb className="w-7 h-7 text-amber-950 fill-amber-300" />
        </div>

        {/* Badge & Title */}
        <div className="flex items-center gap-1.5 mt-2 bg-amber-400/20 text-amber-300 text-[10px] sm:text-xs font-black px-3 py-0.5 rounded-full border border-amber-400/40 uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          Kuis Edukasi Peduli Sampah
        </div>

        <h3 className="text-sm sm:text-base font-black text-center text-amber-100 mt-2 mb-3 leading-snug">
          {currentQuiz.question}
        </h3>

        {/* 4 Answer Options */}
        <div className="w-full flex flex-col gap-2 my-1">
          {currentQuiz.options.map((option, idx) => {
            let btnStyle = 'bg-slate-800/90 border-slate-700 hover:bg-slate-700 hover:border-amber-400 text-slate-100';

            if (hasAnswered) {
              if (idx === currentQuiz.correctIndex) {
                btnStyle = 'bg-emerald-600/95 border-emerald-300 text-white shadow-emerald-600/50 shadow-md font-black';
              } else if (idx === selectedIndex) {
                btnStyle = 'bg-rose-600/95 border-rose-300 text-white shadow-rose-600/50 shadow-md';
              } else {
                btnStyle = 'bg-slate-800/40 border-slate-800 text-slate-500 opacity-60';
              }
            }

            return (
              <button
                key={idx}
                disabled={hasAnswered}
                onClick={() => handleSelectOption(idx)}
                className={`w-full p-2.5 sm:p-3 rounded-2xl border-2 text-left text-xs sm:text-sm font-bold flex items-center justify-between transition-all active:scale-98 cursor-pointer ${btnStyle}`}
              >
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-slate-900/60 border border-white/20 flex items-center justify-center text-[10px] font-black shrink-0">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span>{option}</span>
                </div>

                {hasAnswered && idx === currentQuiz.correctIndex && (
                  <CheckCircle2 className="w-5 h-5 text-white shrink-0 ml-1" />
                )}
                {hasAnswered && idx === selectedIndex && idx !== currentQuiz.correctIndex && (
                  <XCircle className="w-5 h-5 text-white shrink-0 ml-1" />
                )}
              </button>
            );
          })}
        </div>

        {/* Explanation & Fact Box */}
        {hasAnswered && (
          <div className="w-full mt-2 anim-fade-in flex flex-col gap-1.5">
            <div className={`p-2.5 rounded-2xl border ${
              isCorrect ? 'bg-emerald-950/70 border-emerald-500/60' : 'bg-rose-950/70 border-rose-500/60'
            }`}>
              <div className="flex items-center gap-1.5 font-black text-xs mb-1">
                {isCorrect ? (
                  <span className="text-emerald-300 flex items-center gap-1">
                    <Award className="w-4 h-4 text-emerald-400" />
                    Benar Sekali! (+50 Poin & +0.5 Nyawa)
                  </span>
                ) : (
                  <span className="text-rose-300 flex items-center gap-1">
                    <XCircle className="w-4 h-4 text-rose-400" />
                    Jawaban Belum Tepat!
                  </span>
                )}
              </div>
              <p className="text-[11px] sm:text-xs text-slate-200 leading-relaxed">
                {currentQuiz.explanation}
              </p>
            </div>

            {/* Fact Tag Pill */}
            <div className="text-[10px] text-amber-200 bg-amber-950/80 px-2.5 py-1 rounded-xl border border-amber-500/40 text-center font-bold">
              {currentQuiz.factTag}
            </div>

            {/* Continue Button */}
            <button
              onClick={handleNextOrClose}
              className="mt-1.5 w-full btn-cartoon-green py-2.5 px-4 rounded-2xl text-xs sm:text-sm font-black flex items-center justify-center gap-2 cursor-pointer shadow-lg active:scale-95 transition-transform"
            >
              <span>Lanjutkan Petualangan</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {!hasAnswered && (
          <button
            onClick={onClose}
            className="mt-2 text-xs text-slate-400 hover:text-slate-200 font-bold py-1 px-3 underline cursor-pointer"
          >
            Lewati Kuis
          </button>
        )}
      </div>
    </div>
  );
}

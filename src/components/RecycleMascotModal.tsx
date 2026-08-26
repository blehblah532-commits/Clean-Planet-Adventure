import React, { useState } from 'react';
import { RECYCLE_FAQS, findRecycleAnswer, RecycleFAQ } from '../data/recycleBotData';
import { sound } from '../utils/audio';
import { X, Search, HelpCircle, Sparkles, Send, MessageCircle } from 'lucide-react';

interface RecycleMascotModalProps {
  onClose: () => void;
}

export default function RecycleMascotModal({ onClose }: RecycleMascotModalProps) {
  const [selectedFaq, setSelectedFaq] = useState<RecycleFAQ | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [customReply, setCustomReply] = useState<{ answer: string; emoji: string } | null>(null);

  const handleSelectFaq = (faq: RecycleFAQ) => {
    sound.playClick();
    setSelectedFaq(faq);
    setCustomReply(null);
  };

  const handleAskQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    sound.playClick();
    const result = findRecycleAnswer(searchQuery);
    setCustomReply(result);
    setSelectedFaq(null);
  };

  return (
    <div id="recycle-mascot-modal" className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-emerald-950/80 backdrop-blur-sm anim-pop">
      <div className="bg-white rounded-3xl p-4 sm:p-6 w-full max-w-lg shadow-2xl border-4 border-emerald-400 flex flex-col max-h-[92vh] overflow-hidden">
        {/* Header with Cartoon Mascot */}
        <div className="flex items-center justify-between pb-3 border-b-2 border-emerald-100 shrink-0">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center text-3xl border-2 border-emerald-300 shadow-md anim-float">
                ♻️
              </div>
              <span className="absolute -top-1 -right-1 text-xs">✨</span>
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-emerald-950 flex items-center gap-1.5 leading-tight">
                Tanya Si Recycle
                <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">
                  Duta Sampah
                </span>
              </h2>
              <p className="text-[11px] text-slate-500 font-bold">
                Tanyakan apa saja seputar jenis sampah & daur ulang!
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

        {/* Mascot Speech Bubble (Current Answer) */}
        <div className="my-3 shrink-0">
          <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border-2 border-emerald-300 rounded-2xl p-3 sm:p-4 shadow-sm relative text-left">
            <div className="flex items-start gap-2.5">
              <span className="text-2xl sm:text-3xl shrink-0 mt-0.5">
                {customReply ? customReply.emoji : selectedFaq ? selectedFaq.icon : '🤖'}
              </span>
              <div className="flex-1 min-w-0">
                <h4 className="text-xs sm:text-sm font-black text-emerald-950 mb-1">
                  {selectedFaq ? selectedFaq.question : customReply ? 'Jawaban Si Recycle:' : 'Halo Sobat Bumi! 🌿'}
                </h4>
                <p className="text-[11px] sm:text-xs text-slate-700 font-bold leading-relaxed">
                  {customReply
                    ? customReply.answer
                    : selectedFaq
                    ? selectedFaq.answer
                    : 'Pilih pertanyaan di bawah atau ketik topik sampah yang ingin kamu tanyakan (misal: plastik, baterai, minyak jelantah, styrofoam, kompos)!'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Search Input Bar */}
        <form onSubmit={handleAskQuestion} className="flex gap-1.5 mb-2.5 shrink-0">
          <div className="relative flex-1">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ketik topik (contoh: botol plastik, baterai, daun)..."
              className="w-full bg-slate-50 border-2 border-slate-200 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 placeholder-slate-400 focus:outline-none pr-8"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
              >
                ×
              </button>
            )}
          </div>
          <button
            type="submit"
            className="btn-cartoon-green px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1 cursor-pointer shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Tanya</span>
          </button>
        </form>

        {/* Quick FAQ Questions List */}
        <div className="text-[11px] font-black text-slate-600 mb-1 flex items-center justify-between shrink-0">
          <span className="flex items-center gap-1">
            <HelpCircle className="w-3.5 h-3.5 text-emerald-600" />
            Pertanyaan Populer:
          </span>
          <span className="text-[10px] text-slate-400 font-bold">Klik untuk membaca jawaban</span>
        </div>

        <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 min-h-[140px]">
          {RECYCLE_FAQS.map((faq) => {
            const isSelected = selectedFaq?.id === faq.id;
            return (
              <button
                key={faq.id}
                onClick={() => handleSelectFaq(faq)}
                className={`w-full text-left p-2.5 rounded-xl border-2 transition-all flex items-center gap-2 text-xs cursor-pointer ${
                  isSelected
                    ? 'bg-emerald-500 text-white border-emerald-600 shadow-md font-black'
                    : 'bg-slate-50 hover:bg-emerald-50/70 border-slate-200 text-slate-800 font-bold'
                }`}
              >
                <span className="text-base shrink-0">{faq.icon}</span>
                <span className="flex-1 leading-snug">{faq.question}</span>
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="pt-2.5 border-t-2 border-emerald-100 flex items-center justify-between shrink-0 mt-2">
          <span className="text-[10px] text-slate-500 font-bold flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-500" />
            Belajar pilah sampah jadi mudah!
          </span>
          <button
            onClick={() => { sound.playClick(); onClose(); }}
            className="btn-cartoon-green py-2 px-5 rounded-xl text-xs font-black uppercase cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}

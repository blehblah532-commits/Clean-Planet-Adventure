import { useState, useRef } from 'react';
import { Award, Share2, Download, RotateCcw, X, Sparkles, CheckCircle2 } from 'lucide-react';
import { sound } from '../utils/audio';
import { CARTOON_ASSETS } from '../data/gameData';

interface CertificateModalProps {
  totalScore: number;
  onClose: () => void;
}

export default function CertificateModal({ totalScore, onClose }: CertificateModalProps) {
  const [heroName, setHeroName] = useState('Pahlawan Cilik');
  const [isEditing, setIsEditing] = useState(false);
  const [copied, setCopied] = useState(false);
  const certRef = useRef<HTMLDivElement>(null);

  const currentDate = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  const handleShare = () => {
    sound.playClick();
    if (navigator.share) {
      navigator.share({
        title: 'Sertifikat Pahlawan Lingkungan - Clean Planet Adventure',
        text: `Saya (${heroName}) telah menyelesaikan petualangan kartun Clean Planet Adventure dengan total skor ${totalScore} poin! 🌍🏆`,
        url: window.location.href
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(`Saya (${heroName}) telah lulus sebagai Pahlawan Lingkungan di Clean Planet Adventure dengan skor ${totalScore} ⭐!`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handlePrint = () => {
    sound.playClick();
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-emerald-950/85 backdrop-blur-sm anim-pop overflow-y-auto">
      <div className="cartoon-card p-4 sm:p-6 w-full max-w-md flex flex-col shadow-2xl relative my-auto">
        {/* Close Button */}
        <button
          onClick={() => { sound.playClick(); onClose(); }}
          className="absolute top-3 right-3 w-9 h-9 rounded-2xl btn-cartoon-white flex items-center justify-center cursor-pointer z-20"
        >
          <X className="w-4 h-4 text-slate-700 font-black" />
        </button>

        {/* Certificate Card Content */}
        <div
          ref={certRef}
          className="bg-gradient-to-b from-amber-50/90 via-white to-emerald-50/90 rounded-2xl p-4 sm:p-5 border-3 border-dashed border-emerald-400 text-center relative overflow-hidden shadow-inner"
        >
          {/* Mascot Watermark Header */}
          <div className="flex justify-center mb-2">
            <div className="relative">
              <img
                src={CARTOON_ASSETS.mascot}
                alt="Eco Hero"
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-full border-3 border-amber-400 shadow-md object-cover bg-emerald-100 anim-float"
              />
              <div className="absolute -bottom-1 -right-1 bg-amber-400 text-emerald-950 text-[9px] font-black px-1.5 py-0.2 rounded-full border border-white">
                OFFICIAL
              </div>
            </div>
          </div>

          <div className="inline-flex items-center gap-1 text-amber-950 bg-amber-300 px-3 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider mb-1.5 border border-amber-400 shadow-xs">
            <Award className="w-3.5 h-3.5" /> Sertifikat Resmi
          </div>

          <h2 className="text-lg sm:text-xl font-black text-emerald-950 tracking-tight mb-0.5">
            PAHLAWAN LINGKUNGAN BUMI
          </h2>
          <p className="text-[10px] text-slate-600 mb-2.5 font-bold italic">
            Diberikan atas dedikasi menjaga kebersihan dan kelestarian alam
          </p>

          <div className="my-2 py-2 border-y-2 border-emerald-200 bg-white/90 rounded-2xl px-3 shadow-xs">
            <p className="text-[9px] text-slate-500 uppercase font-black tracking-wider">Diberikan Kepada:</p>
            {isEditing ? (
              <div className="flex items-center gap-2 justify-center mt-1">
                <input
                  type="text"
                  value={heroName}
                  onChange={(e) => setHeroName(e.target.value)}
                  maxLength={24}
                  className="border-2 border-emerald-400 rounded-xl px-2 py-0.5 text-center font-black text-slate-800 text-base focus:outline-none bg-emerald-50"
                  autoFocus
                />
                <button
                  onClick={() => setIsEditing(false)}
                  className="btn-cartoon-green text-white text-xs px-2.5 py-1 rounded-xl font-black"
                >
                  OK
                </button>
              </div>
            ) : (
              <div
                onClick={() => setIsEditing(true)}
                className="text-base sm:text-lg font-black text-emerald-900 tracking-wide mt-0.5 cursor-pointer hover:underline flex items-center justify-center gap-1.5"
                title="Ketuk untuk ubah nama"
              >
                <span>{heroName}</span>
                <span className="text-[10px] text-emerald-600 font-bold underline">(ubah)</span>
              </div>
            )}
          </div>

          <p className="text-[10px] sm:text-[11px] text-slate-700 font-medium leading-relaxed mb-2.5 px-1">
            Telah menyelesaikan seluruh misi <strong>Tangkap Sampah Terbang</strong>, <strong>Pilah Sampah 3 Kategori</strong> (Organik, Anorganik & B3), dan <strong>Ketuk Sampah & Lindungi Alam</strong> dengan skor kehormatan:
          </p>

          <div className="inline-flex items-center gap-1.5 bg-amber-400 text-emerald-950 font-black px-4 py-1 rounded-full text-xs sm:text-sm border-2 border-amber-300 shadow-sm mb-3">
            <Sparkles className="w-4 h-4 fill-emerald-950" /> {totalScore} Poin Bintang
          </div>

          <div className="flex items-center justify-between text-[9px] text-slate-600 pt-2 border-t-2 border-emerald-200 font-bold">
            <div>
              <p className="text-slate-800 font-black">Tanggal Terbit:</p>
              <p>{currentDate}</p>
            </div>
            <div className="text-right">
              <p className="font-black text-emerald-900">Clean Planet Team 🌿</p>
              <p className="text-[8px] text-emerald-700">Verified Eco Champion</p>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="mt-3 flex flex-col gap-2">
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleShare}
              className="btn-cartoon-green py-2.5 px-3 rounded-2xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-100" /> : <Share2 className="w-4 h-4" />}
              <span>{copied ? 'Tersalin!' : 'Bagikan'}</span>
            </button>
            <button
              onClick={handlePrint}
              className="btn-cartoon-blue py-2.5 px-3 rounded-2xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4" /> Simpan / Cetak
            </button>
          </div>
          <button
            onClick={() => { sound.playClick(); onClose(); }}
            className="btn-cartoon-white py-2 px-4 rounded-2xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Kembali
          </button>
        </div>
      </div>
    </div>
  );
}

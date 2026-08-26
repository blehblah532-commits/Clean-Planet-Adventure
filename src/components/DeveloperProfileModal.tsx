import React, { useState, useRef, useEffect } from 'react';
import { Users, X, ChevronLeft, ChevronRight, Camera, Trash2, KeyRound, Sparkles, Check } from 'lucide-react';
import { sound } from '../utils/audio';
import member1Photo from '../assets/images/kelompok3_member1_raffi_1787665948591.jpg';
import sittiRahmaPhoto from '../assets/images/sitti_rahma_real_1787666682063.jpg';
import hidayatOriginalPhoto from '../assets/images/kelompok3_member3_maroon_1787665983441.jpg';

interface DeveloperProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCompleteAllCheat?: () => void;
}

interface DeveloperMember {
  id: string;
  name: string;
  defaultAvatarEmoji: string;
  gradientBg: string;
  defaultPhoto?: string;
}

const DEVELOPER_TEAM: DeveloperMember[] = [
  {
    id: 'sitti-rahma',
    name: 'Sitti Rahma',
    defaultAvatarEmoji: '🌱',
    gradientBg: 'from-emerald-500 to-teal-600',
    defaultPhoto: sittiRahmaPhoto
  },
  {
    id: 'hidayat',
    name: 'Muh. Nurhidayat',
    defaultAvatarEmoji: '🎮',
    gradientBg: 'from-blue-500 to-cyan-600',
    defaultPhoto: hidayatOriginalPhoto
  },
  {
    id: 'rafif',
    name: 'MUHAMMAD NUR RAFIF AMDIN',
    defaultAvatarEmoji: '⚡',
    gradientBg: 'from-indigo-600 to-purple-700',
    defaultPhoto: member1Photo
  },
  {
    id: 'amnia',
    name: 'AMNIA',
    defaultAvatarEmoji: '🎨',
    gradientBg: 'from-pink-500 to-rose-600'
  },
  {
    id: 'fadillah',
    name: 'Nur Fadillah',
    defaultAvatarEmoji: '🎵',
    gradientBg: 'from-amber-400 to-orange-500'
  },
  {
    id: 'novita',
    name: 'Novita Wulandari',
    defaultAvatarEmoji: '🌸',
    gradientBg: 'from-fuchsia-500 to-rose-500'
  }
];

const STORAGE_KEY = 'clean_planet_dev_photos_v1';

export const DeveloperProfileModal: React.FC<DeveloperProfileModalProps> = ({ isOpen, onClose, onCompleteAllCheat }) => {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [photos, setPhotos] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [isCodeModalOpen, setIsCodeModalOpen] = useState(false);
  const [secretInput, setSecretInput] = useState('');
  const [codeError, setCodeError] = useState(false);
  const [codeSuccess, setCodeSuccess] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const touchStartXRef = useRef<number | null>(null);
  const touchEndXRef = useRef<number | null>(null);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentIndex]);

  if (!isOpen) return null;

  const currentMember = DEVELOPER_TEAM[currentIndex];

  const handleNext = () => {
    sound.playClick();
    setCurrentIndex((prev) => (prev + 1) % DEVELOPER_TEAM.length);
  };

  const handlePrev = () => {
    sound.playClick();
    setCurrentIndex((prev) => (prev - 1 + DEVELOPER_TEAM.length) % DEVELOPER_TEAM.length);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndXRef.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!touchStartXRef.current || !touchEndXRef.current) return;
    const distance = touchStartXRef.current - touchEndXRef.current;
    const minSwipeDistance = 45;

    if (distance > minSwipeDistance) {
      // Swiped Left -> Next
      handleNext();
    } else if (distance < -minSwipeDistance) {
      // Swiped Right -> Prev
      handlePrev();
    }

    touchStartXRef.current = null;
    touchEndXRef.current = null;
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check size limit (max 3MB for localStorage safety)
    if (file.size > 3 * 1024 * 1024) {
      alert('Ukuran foto terlalu besar. Maksimal 3MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      if (base64) {
        sound.playSortSuccess();
        const updated = { ...photos, [currentMember.id]: base64 };
        setPhotos(updated);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        } catch (err) {
          console.warn('Storage full', err);
        }
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleRemovePhoto = () => {
    sound.playClick();
    const updated = { ...photos };
    delete updated[currentMember.id];
    setPhotos(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (err) {
      console.warn(err);
    }
  };

  const handleCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = secretInput.trim();

    // Check if code matches "Sampah" (case insensitive check for friendliness, matching "Sampah" or "sampah")
    if (trimmed.toLowerCase() === 'sampah') {
      sound.playFanfare();
      sound.playLevelComplete();
      setCodeSuccess(true);
      setCodeError(false);

      setTimeout(() => {
        setIsCodeModalOpen(false);
        setSecretInput('');
        setCodeSuccess(false);
        onClose();
        if (onCompleteAllCheat) {
          onCompleteAllCheat();
        }
      }, 1000);
    } else {
      sound.playWrong();
      setCodeError(true);
      setTimeout(() => setCodeError(false), 2000);
    }
  };

  const currentPhoto = photos[currentMember.id] || currentMember.defaultPhoto;
  const hasCustomPhoto = Boolean(photos[currentMember.id]);
  const isRafif = currentMember.id === 'rafif';

  return (
    <div
      id="developer-profile-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/85 backdrop-blur-md select-none"
      onClick={onClose}
    >
      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handlePhotoUpload}
      />

      <div
        className="relative bg-slate-900 border-3 border-emerald-400/90 rounded-3xl p-5 sm:p-7 w-full max-w-md text-white shadow-2xl anim-pop flex flex-col items-center overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Modal Top Header */}
        <div className="w-full flex items-center justify-between pb-3 border-b-2 border-emerald-800/80 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 border-2 border-white flex items-center justify-center text-lg shadow-md shrink-0 anim-jelly">
              👥
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-white tracking-wide leading-tight flex items-center gap-1.5">
                Profil Pengembang
              </h2>
              <p className="text-[11px] text-emerald-300 font-extrabold">
                Geser (swipe) layar atau tekan panah untuk melihat
              </p>
            </div>
          </div>

          <button
            id="btn-close-dev-profile"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white flex items-center justify-center border border-slate-600 transition-colors cursor-pointer shadow-sm shrink-0"
            title="Tutup Profil"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Carousel Content Container */}
        <div className="w-full flex flex-col items-center justify-center py-2 relative">
          {/* Previous Button */}
          <button
            id="btn-dev-prev"
            onClick={handlePrev}
            className="absolute -left-2 sm:-left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-slate-800/90 hover:bg-emerald-600 text-white flex items-center justify-center border-2 border-emerald-400/80 shadow-lg cursor-pointer transition-all active:scale-90"
            title="Pengembang Sebelumnya"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Next Button */}
          <button
            id="btn-dev-next"
            onClick={handleNext}
            className="absolute -right-2 sm:-right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-slate-800/90 hover:bg-emerald-600 text-white flex items-center justify-center border-2 border-emerald-400/80 shadow-lg cursor-pointer transition-all active:scale-90"
            title="Pengembang Berikutnya"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Profile Card */}
          <div className="w-full max-w-[280px] sm:max-w-[300px] flex flex-col items-center text-center anim-pop relative">
            {/* Secret Code Button for each developer profile at top right corner */}
            <button
              id={`btn-dev-secret-code-${currentMember.id}`}
              onClick={() => {
                sound.playClick();
                setIsCodeModalOpen(true);
              }}
              className="absolute -top-1 -right-1 z-30 px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-[11px] sm:text-xs border-2 border-white shadow-lg flex items-center gap-1.5 cursor-pointer transition-all hover:scale-105 active:scale-95 anim-glow"
              title={`Masukkan Kode Rahasia (${currentMember.name})`}
            >
              <KeyRound className="w-3.5 h-3.5 text-slate-950 stroke-[2.5]" />
              <span>KODE</span>
            </button>

            {/* PHOTO FRAME / TEMPAT FOTO */}
            <div className="relative group mb-4">
              <div
                onClick={() => fileInputRef.current?.click()}
                className={`w-32 h-32 sm:w-36 sm:h-36 rounded-full p-1.5 bg-gradient-to-tr ${currentMember.gradientBg} shadow-2xl border-3 border-white flex items-center justify-center overflow-hidden transition-transform duration-300 group-hover:scale-105 cursor-pointer`}
                title="Klik untuk memilih / mengganti foto"
              >
                {currentPhoto ? (
                  <img
                    src={currentPhoto}
                    alt={currentMember.name}
                    className="w-full h-full object-cover rounded-full"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-full h-full rounded-full bg-slate-800/90 flex flex-col items-center justify-center text-white border border-white/30">
                    <span className="text-4xl sm:text-5xl filter drop-shadow-md mb-1 anim-float">
                      {currentMember.defaultAvatarEmoji}
                    </span>
                  </div>
                )}
              </div>

              {/* Upload Photo Button Badge */}
              <button
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 right-1 w-9 h-9 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white border-2 border-white shadow-lg flex items-center justify-center cursor-pointer transition-transform active:scale-90 hover:scale-110"
                title="Pilih Foto Pengembang"
              >
                <Camera className="w-4 h-4" />
              </button>

              {/* Remove Photo Button if custom photo uploaded */}
              {hasCustomPhoto && (
                <button
                  onClick={handleRemovePhoto}
                  className="absolute top-0 right-1 w-7 h-7 rounded-full bg-rose-600 hover:bg-rose-500 text-white border-2 border-white shadow-md flex items-center justify-center cursor-pointer transition-transform active:scale-90"
                  title="Kembalikan Foto Bawaan"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* DEVELOPER NAME (Besar, Rapi, & Jelas) */}
            <h3 className="text-lg sm:text-xl font-black text-white tracking-wide leading-snug drop-shadow-sm px-2">
              {currentMember.name}
            </h3>
          </div>
        </div>

        {/* Carousel Indicators / Dots */}
        <div className="flex items-center justify-center gap-2 mt-4 mb-2">
          {DEVELOPER_TEAM.map((m, idx) => (
            <button
              key={m.id}
              onClick={() => {
                sound.playClick();
                setCurrentIndex(idx);
              }}
              className={`transition-all duration-300 rounded-full cursor-pointer ${
                idx === currentIndex
                  ? 'w-7 h-2.5 bg-emerald-400 shadow-md'
                  : 'w-2.5 h-2.5 bg-slate-700 hover:bg-slate-500'
              }`}
              title={m.name}
            />
          ))}
        </div>

        {/* Counter Number */}
        <div className="text-[11px] font-black text-slate-400 mt-1 mb-2">
          {currentIndex + 1} dari {DEVELOPER_TEAM.length} Pengembang
        </div>

        {/* Swipe Hint Footer */}
        <div className="w-full pt-3 border-t border-slate-800 flex items-center justify-between text-slate-400 text-[11px] font-bold">
          <span className="flex items-center gap-1">
            <span>👉 Geser kiri / kanan</span>
          </span>
          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-black text-xs cursor-pointer transition-colors border border-slate-700"
          >
            Tutup
          </button>
        </div>
      </div>

      {/* Secret Developer Code Modal Overlay */}
      {isCodeModalOpen && (
        <div
          id="modal-secret-code-overlay"
          className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md"
          onClick={() => setIsCodeModalOpen(false)}
        >
          <div
            className="relative bg-slate-900 border-3 border-amber-400 rounded-3xl p-6 w-full max-w-sm text-white shadow-2xl anim-pop flex flex-col items-center text-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Icon Header */}
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-400 border-2 border-white flex items-center justify-center text-2xl shadow-lg mb-3 anim-jelly">
              🔑
            </div>

            <h3 className="text-lg font-black text-white tracking-wide mb-1 flex items-center gap-1.5">
              <span>Kode Pengembang</span>
              <Sparkles className="w-4 h-4 text-amber-400 fill-amber-400" />
            </h3>

            <p className="text-xs text-slate-300 font-bold mb-4 leading-relaxed">
              Masukkan kode rahasia pengembang <span className="text-amber-400 font-black">MUHAMMAD NUR RAFIF AMDIN</span>:
            </p>

            <form onSubmit={handleCodeSubmit} className="w-full flex flex-col items-center gap-3">
              <div className="w-full relative">
                <input
                  type="text"
                  autoFocus
                  placeholder="Ketik kode di sini..."
                  value={secretInput}
                  onChange={(e) => {
                    setSecretInput(e.target.value);
                    setCodeError(false);
                  }}
                  className={`w-full px-4 py-3 bg-slate-950/90 border-2 rounded-2xl text-white font-black text-center text-base tracking-wider outline-none transition-all placeholder:text-slate-500 ${
                    codeError
                      ? 'border-rose-500 ring-2 ring-rose-500/40 anim-shake'
                      : codeSuccess
                      ? 'border-emerald-400 ring-2 ring-emerald-400/40 bg-emerald-950/40 text-emerald-300'
                      : 'border-amber-400/80 focus:border-amber-300 focus:ring-2 focus:ring-amber-400/40'
                  }`}
                />
              </div>

              {/* Status Message */}
              {codeError && (
                <p className="text-xs font-black text-rose-400 anim-pop">
                  ❌ Kode salah! Coba ketik "Sampah"
                </p>
              )}

              {codeSuccess && (
                <div className="flex items-center gap-1.5 text-xs font-black text-emerald-400 anim-pop">
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>Kode Berhasil! Membuka semua game & achievement...</span>
                </div>
              )}

              {/* Buttons */}
              <div className="flex items-center justify-center gap-2.5 w-full mt-2">
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setIsCodeModalOpen(false);
                    setSecretInput('');
                    setCodeError(false);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-black text-xs transition-colors cursor-pointer border border-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={!secretInput.trim() || codeSuccess}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-xs transition-transform active:scale-95 cursor-pointer shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Gunakan Kode
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DeveloperProfileModal;

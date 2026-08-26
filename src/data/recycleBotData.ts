export interface RecycleFAQ {
  id: string;
  question: string;
  answer: string;
  category: 'organik' | 'anorganik' | 'b3' | 'tips';
  icon: string;
}

export const RECYCLE_FAQS: RecycleFAQ[] = [
  {
    id: 'faq_plastic_decompose',
    question: 'Berapa lama botol dan kantong plastik terurai di alam?',
    answer: 'Botol plastik butuh waktu 450 hingga 500 tahun untuk hancur menjadi mikroplastik! Kantong kresek butuh sekitar 50-100 tahun. Makanya, selalu bawa tas belanja kain dan botol minum sendiri ya!',
    category: 'anorganik',
    icon: '🥤'
  },
  {
    id: 'faq_diff_organic_inorganic',
    question: 'Apa perbedaan sampah Organik dan Anorganik?',
    answer: 'Sampah Organik berasal dari sisa makhluk hidup (kulit buah, daun, sayuran) dan mudah membusuk jadi pupuk kompos. Sampah Anorganik adalah buatan pabrik (plastik, kaleng, kaca, karet) yang tidak bisa membusuk dengan cepat dan harus didaur ulang.',
    category: 'organik',
    icon: '🍃'
  },
  {
    id: 'faq_what_is_b3',
    question: 'Apa itu sampah B3 dan mengapa sangat berbahaya?',
    answer: 'B3 singkatan dari Bahan Berbahaya dan Beracun (contoh: baterai bekas, obat kedaluwarsa, botol racun serangga, jarum suntik, lampu neon). B3 tidak boleh dibakar atau dibuang ke sungai karena bisa meracuni air tanah dan makhluk hidup!',
    category: 'b3',
    icon: '☠️'
  },
  {
    id: 'faq_3r_principles',
    question: 'Apa arti prinsip 3R (Reduce, Reuse, Recycle)?',
    answer: '1. Reduce: Kurangi pemakaian barang sekali pakai. 2. Reuse: Gunakan kembali wadah/barang yang masih bagus. 3. Recycle: Olah sampah jadi barang baru yang bermanfaat seperti kerajinan atau serat pakaian.',
    category: 'tips',
    icon: '♻️'
  },
  {
    id: 'faq_composting',
    question: 'Bagaimana cara mudah membuat kompos di rumah?',
    answer: 'Campurkan sampah organik hijau (sisa sayur/buah) dan cokelat (daun kering/kardus robek) ke dalam wadah komposter yang lembap dan berongga udara. Aduk seminggu sekali, dalam 1-2 bulan kompos siap untuk menyuburkan tanamanmu!',
    category: 'organik',
    icon: '🌱'
  },
  {
    id: 'faq_metal_glass',
    question: 'Apakah kaleng dan kaca bisa didaur ulang selamanya?',
    answer: 'Ya, benar sekali! Logam aluminium (kaleng) dan kaca bisa dilebur dan didaur ulang berkali-kali tanpa menurunkan kualitasnya sama sekali. Ini menghemat 95% energi dibanding membuat dari tambang baru!',
    category: 'anorganik',
    icon: '🥫'
  },
  {
    id: 'faq_styrofoam',
    question: 'Mengapa Styrofoam dilarang dan sulit didaur ulang?',
    answer: 'Styrofoam dibuat dari polistirena dan 95% udara. Ringan dan rapuh, styrofoam hampir mustahil terurai secara alami (abadi), serta melepaskan zat karsinogen bila terkena panas. Hindari penggunaan styrofoam untuk makanan panas!',
    category: 'anorganik',
    icon: '🥡'
  },
  {
    id: 'faq_used_cooking_oil',
    question: 'Bagaimana cara membuang minyak jelantah (minyak goreng bekas)?',
    answer: 'Jangan buang ke wastafel karena bisa membeku dan menyumbat got! Kumpulkan minyak jelantah di botol tertutup, lalu setorkan ke bank sampah atau tempat pengolahan biodiesel ramah lingkungan.',
    category: 'b3',
    icon: '🛢️'
  },
  {
    id: 'faq_ewaste_battery',
    question: 'Kemana harus membuang baterai dan charger rusak?',
    answer: 'Baterai dan sampah elektronik (E-Waste) harus dibuang ke dropbox khusus E-Waste di halte, stasiun, mall, atau bank sampah kota terdekat untuk didaur ulang secara aman oleh dinas lingkungan.',
    category: 'b3',
    icon: '🔋'
  }
];

export const ANSWER_KEYWORDS: { keywords: string[]; answer: string; emoji: string }[] = [
  {
    keywords: ['plastik', 'kresek', 'sedotan', 'botol', 'gelas'],
    emoji: '🥤',
    answer: 'Plastik terbuat dari minyak bumi dan butuh ratusan tahun untuk terurai. Cara terbaik adalah mengurangi pemakaian (Reduce), memakai ulang botol (Reuse), dan mendaur ulangnya (Recycle) menjadi barang baru!'
  },
  {
    keywords: ['baterai', 'aki', 'e-waste', 'elektronik', 'hp', 'charger'],
    emoji: '🔋',
    answer: 'Sampah elektronik dan baterai tergolong B3 (Berbahaya & Beracun). Mengandung logam berat timbal dan merkuri. Kumpulkan dan buang ke Dropbox E-Waste terdekat!'
  },
  {
    keywords: ['daun', 'makanan', 'buah', 'pisang', 'sayur', 'organik', 'kompos'],
    emoji: '🍃',
    answer: 'Sampah organik seperti sisa sayur, kulit buah, dan daun kering sangat baik diolah menjadi pupuk kompos organik yang menyuburkan tanah dan tanaman!'
  },
  {
    keywords: ['kertas', 'koran', 'kardus', 'karton', 'buku'],
    emoji: '📦',
    answer: 'Kertas dan kardus berasal dari serat kayu pohon. Daur ulang 1 ton kertas dapat menyelamatkan 17 pohon dewasa dari penebangan hutan!'
  },
  {
    keywords: ['kaca', 'botol kaca', 'beling'],
    emoji: '🫙',
    answer: 'Kaca 100% dapat didaur ulang tanpa henti! Pisahkan pecahan kaca dan bungkus dengan aman agar tidak melukai petugas kebersihan.'
  },
  {
    keywords: ['kaleng', 'besi', 'logam', 'aluminium'],
    emoji: '🥫',
    answer: 'Kaleng minuman dan aluminium adalah logam bernilai tinggi. Melebur kaleng bekas menghemat energi listrik hingga 95% dibanding menambang bijih bauksit baru.'
  },
  {
    keywords: ['minyak', 'jelantah'],
    emoji: '🛢️',
    answer: 'Minyak jelantah yang dibuang ke saluran air akan membeku dan menyumbat pipa serta mencemari sungai. Kumpulkan ke bank sampah untuk diubah jadi bahan bakar biodiesel!'
  },
  {
    keywords: ['obat', 'kimia', 'racun', 'pestisida', 'cat', 'b3'],
    emoji: '☠️',
    answer: 'Obat kedaluwarsa dan sisa kimia tergolong limbah B3. Jangan buang ke kloset atau tanah karena dapat meresap ke sumber air minum warga.'
  },
  {
    keywords: ['sungai', 'laut', 'ikan', 'penyu', 'air'],
    emoji: '🌊',
    answer: 'Lebih dari 8 juta ton plastik masuk ke laut setiap tahun dan termakan satwa laut. Ayo stop buang sampah sembarangan dan rutin lakukan bersih-bersih pantai!'
  },
  {
    keywords: ['emas', 'sampah emas', 'golden'],
    emoji: '👑',
    answer: 'Sampah Emas di game ini memiliki peluang spawn sangat langka (0.5% - 1%)! Jika kamu menemukannya, segera ketuk untuk mendapatkan +50 Poin dan bonus +0.5 Nyawa Pertahanan!'
  }
];

export function findRecycleAnswer(query: string): { answer: string; emoji: string } {
  const clean = query.toLowerCase().trim();
  if (!clean) {
    return {
      emoji: '♻️',
      answer: 'Halo sahabat bumi! Tanyakan apa saja tentang jenis sampah, cara daur ulang, waktu urai, atau tips menjaga kebersihan lingkungan!'
    };
  }

  for (const item of ANSWER_KEYWORDS) {
    if (item.keywords.some(k => clean.includes(k))) {
      return {
        emoji: item.emoji,
        answer: item.answer
      };
    }
  }

  // Fallback friendly reply
  return {
    emoji: '♻️',
    answer: `Pertanyaan yang bagus mengenai "${query}"! Ingatlah rumus dasar kelestarian: Pisahkan Organik (hijau), Anorganik (biru), dan B3 (merah) agar lingkungan kita tetap sehat dan lestari!`
  };
}

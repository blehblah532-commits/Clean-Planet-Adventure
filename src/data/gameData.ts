import { LevelConfig, StoryConfig, WasteItem, NatureItem, Achievement, EcoQuizQuestion } from '../types';

export const CARTOON_ASSETS = {
  menuBg: '/src/assets/images/menu_cartoon_bg_1787229162013.jpg',
  level1Bg: '/src/assets/images/level1_park_cartoon_1787229174738.jpg',
  level2Bg: '/src/assets/images/level2_recycle_cartoon_1787229188080.jpg',
  level3Bg: '/src/assets/images/level3_space_cartoon_1787229198144.jpg',
  level4Bg: '/src/assets/images/level4_beach_ocean_1787639360801.jpg',
  level5Bg: '/src/assets/images/level2_recycle_cartoon_1787229188080.jpg',
  level6Bg: '/src/assets/images/level6_city_canal_1787639381278.jpg',
  level7Bg: '/src/assets/images/level7_utopia_eden_1787639401012.jpg',
  mascot: '/src/assets/images/eco_mascot_hero_1787229212409.jpg',
  member1Raffi: '/src/assets/images/kelompok3_member1_raffi_1787665948591.jpg',
  member2Hijab: '/src/assets/images/sitti_rahma_real_1787666682063.jpg',
  member3Maroon: '/src/assets/images/kelompok3_member3_maroon_1787665983441.jpg'
};

export const LEVEL_DATA: LevelConfig[] = [
  {
    id: 1,
    name: 'Tangkap Sampah Terbang',
    sub: 'Refleks Cepat Bersihkan Taman Hijau',
    type: 'catch',
    system: 'timer',
    timeLimit: 25,
    targetCount: 8,
    icon: '🏞️',
    bgUrl: CARTOON_ASSETS.level1Bg,
    bgDescription: 'Taman kota kartun hijau ceria penuh pepohonan dan bunga',
    themeColor: 'from-emerald-400 to-teal-500'
  },
  {
    id: 2,
    name: 'Pilah Sampah 3 Kategori',
    sub: 'Klasifikasi Organik, Anorganik & B3',
    type: 'sorting',
    system: 'lives',
    targetCount: 9,
    icon: '♻️',
    bgUrl: CARTOON_ASSETS.level2Bg,
    bgDescription: 'Pabrik daur ulang kartun yang cerah dan berwarna-warni',
    themeColor: 'from-cyan-400 to-blue-500'
  },
  {
    id: 3,
    name: 'Ketuk Sampah & Lindungi Alam',
    sub: 'Musnahkan Polutan, Jaga Satwa & Tumbuhan',
    type: 'quicktap',
    system: 'lives',
    targetCount: 12,
    icon: '🌍',
    bgUrl: CARTOON_ASSETS.level3Bg,
    bgDescription: 'Bumi kartun imut bersinar di luar angkasa penuh bintang',
    themeColor: 'from-blue-500 to-indigo-600'
  },
  {
    id: 4,
    name: 'Lempar Jaring Laut & Angkut ke Kapal',
    sub: 'Tebarkan Jaring ke Samudra, Angkut Sampah ke Palka Kapal',
    type: 'riverclean',
    system: 'lives',
    targetCount: 12,
    icon: '🚢',
    bgUrl: CARTOON_ASSETS.level4Bg,
    bgDescription: 'Pantai tropis dan samudra biru jernih dengan kapal pembersih',
    themeColor: 'from-sky-400 to-blue-600'
  },
  {
    id: 5,
    name: 'Ban Berjalan Pabrik Daur Ulang',
    sub: 'Salurkan Sampah Cepat ke Mesin Pelebur & Komposter',
    type: 'conveyor',
    system: 'lives',
    targetCount: 10,
    icon: '🏭',
    bgUrl: CARTOON_ASSETS.level5Bg,
    bgDescription: 'Lini produksi mesin daur ulang otomatis berteknologi tinggi',
    themeColor: 'from-amber-400 to-orange-500'
  },
  {
    id: 6,
    name: 'Pertahanan Drainase Kota & Filter Polusi',
    sub: 'Kuras Saluran Air Tersumbat Plastik Sebelum Banjir',
    type: 'citydefense',
    system: 'lives',
    targetCount: 14,
    icon: '🏙️',
    bgUrl: CARTOON_ASSETS.level6Bg,
    bgDescription: 'Kota metropolitan bersih dengan sistem kanal drainase modern',
    themeColor: 'from-purple-500 to-emerald-600'
  }
];

export const LEVEL_STORIES: StoryConfig[] = [
  {
    icon: '🏞️',
    title: 'Level 1: Tangkap Sampah Terbang di Taman!',
    text: 'Angin kencang menerbangkan sampah di taman kota. Jangan biarkan sampah ini jatuh dan mencemari rumput serta kolam ikan!',
    goal: '🎯 Target: Tangkap 8 sampah sebelum waktu habis (25 detik)!',
    howto: 'Klik/ketuk sampah melayang di udara. Menang menambah +0.5 Nyawa!'
  },
  {
    icon: '♻️',
    title: 'Level 2: Pilah Sampah 3 Kategori!',
    text: 'Sampah tercampur menimbulkan bau dan bakteri. Masukkan sampah ke tong yang tepat: Organik (hijau), Anorganik (biru), atau B3 (merah).',
    goal: '🎯 Target: Pilah 9 jenis sampah dengan tepat tanpa salah!',
    howto: 'Pilih tempat sampah: Organik 🍃 (sisa makanan/daun), Anorganik ♻️ (plastik/kertas/kaleng), atau B3 ☠️ (baterai/obat).'
  },
  {
    icon: '🌍',
    title: 'Level 3: Ketuk Sampah & Lindungi Alam!',
    text: 'Polutan menyerang atmosfer bumi! Bersihkan sampah dengan cepat, tapi awas jangan melukai satwa dan tanaman sahabat bumi!',
    goal: '🎯 Target: Ketuk 12 sampah. Jangan sampai menyentuh satwa/bunga!',
    howto: 'Ketuk hanya sampah (plastik, botol, baterai). Jangan sentuh bunga atau hewan!'
  },
  {
    icon: '🚢',
    title: 'Level 4: Lempar Jaring Laut & Angkut ke Kapal!',
    text: 'Sampah plastik terapung di laut lepas dan mengancam biota samudra! Lempar jaring pembersih dari atas kapal ke arah sampah terapung, lalu angkut semuanya ke dalam palka kapal!',
    goal: '🎯 Target: Jaring 12 sampah laut dan bawa ke atas kapal. Lindungi penyu & ikan!',
    howto: 'Klik/ketuk sampah di laut untuk menebarkan jaring kapal. Hati-hati jangan sampai menjaring satwa laut!'
  },
  {
    icon: '🏭',
    title: 'Level 5: Ban Berjalan Pabrik Daur Ulang!',
    text: 'Mesin daur ulang berjalan cepat! Arahkan sampah yang meluncur di ban berjalan menuju mesin daur ulang yang cocok sebelum terbuang sia-sia ke TPA!',
    goal: '🎯 Target: Arahkan 10 sampah ke mesin daur ulang yang tepat!',
    howto: 'Pilih jalur daur ulang yang sesuai saat sampah meluncur di ban berjalan!'
  },
  {
    icon: '🏙️',
    title: 'Level 6: Pertahanan Drainase Kota & Filter Polusi!',
    text: 'Sampah plastik menyumbat got kota dan bisa menyebabkan banjir besar saat hujan! Sedot sampah plastik dan aktifkan filter penjernih air kota!',
    goal: '🎯 Target: Bersihkan 14 sumbatan sampah drainase kota!',
    howto: 'Ketuk sumbatan sampah di pipa got secepat mungkin sebelum air meluap!'
  }
];

export const ACHIEVEMENTS_LIST: Achievement[] = [
  {
    id: 'ach_first_win',
    title: 'Langkah Pertama Pahlawan',
    desc: 'Selesaikan Level 1 dalam petualangan pertamamu.',
    icon: '🌱',
    badgeColor: 'from-emerald-400 to-teal-500'
  },
  {
    id: 'ach_protect_nature',
    title: 'Pelindung Ekosistem',
    desc: 'Selesaikan Level 3 tanpa melukai satwa atau tanaman.',
    icon: '🦋',
    badgeColor: 'from-blue-400 to-cyan-500'
  },
  {
    id: 'ach_clean_river',
    title: 'Penjaga Samudra Biru',
    desc: 'Bersihkan sampah sungai & laut di Level 4.',
    icon: '🌊',
    badgeColor: 'from-sky-500 to-blue-600'
  },
  {
    id: 'ach_conveyor_master',
    title: 'Insinyur Daur Ulang',
    desc: 'Kuasai ban berjalan pabrik daur ulang di Level 5.',
    icon: '🏭',
    badgeColor: 'from-amber-400 to-orange-500'
  },
  {
    id: 'ach_city_savior',
    title: 'Penyelamat Kota Bebas Banjir',
    desc: 'Kuras sumbatan sampah saluran air kota di Level 6.',
    icon: '🏙️',
    badgeColor: 'from-purple-400 to-indigo-600'
  },
  {
    id: 'ach_all_victory',
    title: 'Pahlawan Bumi Paripurna',
    desc: 'Berhasil bertahan hidup menuntaskan seluruh 6 level!',
    icon: '🏆',
    badgeColor: 'from-yellow-400 to-amber-500'
  },
  {
    id: 'ach_first_loss',
    title: 'Bangkit & Pantang Menyerah',
    desc: 'Pernah mengalami Bad Ending sekali tapi tetap bangkit berjuang.',
    icon: '💪',
    badgeColor: 'from-rose-400 to-red-500'
  },
  {
    id: 'ach_veteran',
    title: 'Pejuang Lingkungan Tangguh',
    desc: 'Memiliki catatan minimal 3 kali riwayat petualangan di History.',
    icon: '📜',
    badgeColor: 'from-teal-400 to-emerald-600'
  },
  {
    id: 'ach_full_lives',
    title: 'Semangat Penuh (5 Nyawa)',
    desc: 'Capai 5.0 nyawa penuh kembali saat menyelesaikan suatu misi.',
    icon: '💖',
    badgeColor: 'from-pink-400 to-rose-500'
  },
  {
    id: 'ach_golden_trash',
    title: 'Penemu Sampah Emas Legendaris',
    desc: 'Menemukan dan memencet Sampah Emas Langka (1% Spawn)!',
    icon: '👑',
    badgeColor: 'from-yellow-300 via-amber-400 to-yellow-500'
  },
  {
    id: 'ach_quiz_complete',
    title: 'Juara Kuis Edukasi',
    desc: 'Selesaikan 15 soal Mode Kuis Edukasi Sampah & Lingkungan.',
    icon: '🧠',
    badgeColor: 'from-teal-400 to-cyan-500'
  },
  {
    id: 'ach_quiz_perfect',
    title: 'Pakar Konservasi 100% Paripurna',
    desc: 'Jawab seluruh 15 soal kuis dengan benar (skor akurasi 100% sempurna)!',
    icon: '🌟',
    badgeColor: 'from-amber-400 to-yellow-500'
  }
];

export const GOLDEN_TRASH_ITEMS = [
  { emoji: '🏆', name: 'Botol Emas Murni' },
  { emoji: '👑', name: 'Kaleng Emas Abadi' },
  { emoji: '✨', name: 'Kardus Emas Legendaris' },
  { emoji: '🌟', name: 'Botol Kaca Emas Antik' }
];

export const SORTING_ITEMS: WasteItem[] = [
  { id: 'w1', emoji: '🍌', name: 'Kulit Pisang', category: 'organik', decomposeTime: '2-5 minggu', tips: 'Bahan terbaik untuk kompos tanaman!' },
  { id: 'w2', emoji: '🍂', name: 'Daun Kering', category: 'organik', decomposeTime: '1-3 bulan', tips: 'Dapat dijadikan pupuk mulsa tanah.' },
  { id: 'w3', emoji: '🥕', name: 'Sisa Sayuran', category: 'organik', decomposeTime: '1-2 bulan', tips: 'Sangat kaya nutrisi untuk pakan cacing kompos.' },
  { id: 'w4', emoji: '🍎', name: 'Apel Busuk', category: 'organik', decomposeTime: '2 bulan', tips: 'Cepat membusuk dan terurai secara alami.' },
  { id: 'w5', emoji: '🥤', name: 'Gelas Plastik', category: 'anorganik', decomposeTime: '450 tahun', tips: 'Bisa didaur ulang jadi serat poliester atau ember!' },
  { id: 'w6', emoji: '📰', name: 'Koran Bekas', category: 'anorganik', decomposeTime: '6 minggu', tips: 'Kertas bekas bisa didaur ulang menjadi kertas baru.' },
  { id: 'w7', emoji: '🛍️', name: 'Kantong Kresek', category: 'anorganik', decomposeTime: '100 tahun', tips: 'Gantilah dengan tas belanja kain ramah lingkungan (totebag).' },
  { id: 'w8', emoji: '🧴', name: 'Botol Sampo', category: 'anorganik', decomposeTime: '500 tahun', tips: 'Plastik keras (HDPE) bernilai daur ulang tinggi!' },
  { id: 'w9', emoji: '🥫', name: 'Kaleng Minuman', category: 'anorganik', decomposeTime: '200 tahun', tips: 'Aluminium bisa didaur ulang 100% tanpa henti!' },
  { id: 'w10', emoji: '🔋', name: 'Baterai Bekas', category: 'b3', decomposeTime: 'Tak terurai / Beracun', tips: 'Mengandung asam dan kadmium, wajib ke dropbox e-waste!' },
  { id: 'w11', emoji: '💊', name: 'Obat Kedaluwarsa', category: 'b3', decomposeTime: 'Pencemar Kimia', tips: 'Bisa meracuni biota air bila dibuang ke saluran.' },
  { id: 'w12', emoji: '🧪', name: 'Limbah Kimia / Cat', category: 'b3', decomposeTime: 'Berbahaya Permanen', tips: 'Wajib ditangani fasilitas limbah B3 khusus.' }
];

export const FALLING_TRASH_ITEMS = [
  { emoji: '🥤', name: 'Gelas Plastik' },
  { emoji: '📰', name: 'Koran Bekas' },
  { emoji: '🛍️', name: 'Kantong Plastik' },
  { emoji: '🧴', name: 'Botol Plastik' },
  { emoji: '🥫', name: 'Kaleng Minuman' },
  { emoji: '🍌', name: 'Kulit Pisang' },
  { emoji: '🍂', name: 'Daun Kering' },
  { emoji: '🧃', name: 'Kotak Minuman' },
  { emoji: '🔋', name: 'Baterai' },
  { emoji: '💊', name: 'Botol Obat' },
  { emoji: '📦', name: 'Kardus Bekas' },
  { emoji: '🍟', name: 'Kemasan Makanan' }
];

export const NATURE_PROTECT_ITEMS: NatureItem[] = [
  { id: 'n1', emoji: '🌸', name: 'Bunga Sakura', role: 'Penyerbuk alam' },
  { id: 'n2', emoji: '🦋', name: 'Kupu-kupu', role: 'Sahabat tanaman' },
  { id: 'n3', emoji: '🐝', name: 'Lebah Madu', role: 'Penjaga ekosistem bumi' },
  { id: 'n4', emoji: '🌺', name: 'Bunga Sepatu', role: 'Tanaman hias alami' },
  { id: 'n5', emoji: '🐢', name: 'Penyu Laut', role: 'Satwa langka dilindungi' },
  { id: 'n6', emoji: '🌿', name: 'Tunas Daun', role: 'Penyerap karbon dioksida' },
  { id: 'n7', emoji: '🐟', name: 'Ikan Sungai', role: 'Indikator air bersih' },
  { id: 'n8', emoji: '💧', name: 'Tetes Air Bersih', role: 'Sumber kehidupan bumi' }
];

export const RIVER_TRASH_ITEMS = [
  { emoji: '🧴', name: 'Botol Plastik Mengapung' },
  { emoji: '🛍️', name: 'Kresek Hanyut' },
  { emoji: '🥫', name: 'Kaleng Karat' },
  { emoji: '🛢️', name: 'Jeriken Bekas' },
  { emoji: '🧃', name: 'Kotak Susu Hanyut' },
  { emoji: '📦', name: 'Kardus Basah' }
];

export const RIVER_NATURE_ITEMS = [
  { emoji: '🐟', name: 'Ikan Mas' },
  { emoji: '🐢', name: 'Penyu Air' },
  { emoji: '🦆', name: 'Bebek Danau' },
  { emoji: '🪷', name: 'Bunga Teratai' }
];

export const MOTIVATIONAL_ECO_QUOTES = [
  '🌿 Satu sampah yang kamu pungut adalah satu langkah besar menyelamatkan jutaan kehidupan.',
  '✨ Peduli sampah hari ini, panen bumi bersih, sehat, dan asri esok hari!',
  '🌱 Jangan biarkan sampah merusak keindahan masa depan bumi kita tercinta.',
  '♻️ Memilah sampah bukan sekadar pilihan, tapi bukti nyata cinta kita pada alam.',
  '🌊 Sungai dan laut bukan tempat sampah! Jaga kebersihan mulai dari lingkunganmu.',
  '🍃 Sampah kecil yang kita buang sembarangan bisa menjadi bencana besar bagi bumi.',
  '💚 Bersih pangkal sehat, peduli sampah pangkal selamat!',
  '🌸 Jadilah bagian dari solusi pelestarian lingkungan, bukan sumber polusi!',
  '🦋 Setiap aksi kecil memilah sampah berdampak luar biasa bagi satwa dan ekosistem.',
  '🌍 Bumi ini rumah kita bersama. Ayo rawat dengan bijak mengelola sampah!'
];

export const getRandomMotivationalQuote = (): string => {
  return MOTIVATIONAL_ECO_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_ECO_QUOTES.length)];
};

export const ECO_QUIZ_QUESTIONS: EcoQuizQuestion[] = [
  {
    id: 'quiz_1',
    question: 'Berapa perkiraan waktu yang dibutuhkan oleh sebuah botol plastik untuk dapat terurai secara alami di alam?',
    category: 'anorganik',
    options: ['5 sampai 10 tahun', '50 tahun', '450 sampai 500 tahun', '1000 tahun lebih'],
    correctIndex: 2,
    explanation: 'Plastik sintetis (PET/HDPE) sangat sulit diurai mikroba tanah dan membutuhkan waktu hingga 450-500 tahun! Daur ulang adalah solusi terbaik.',
    factTag: '💡 Fakta Plastik: Daur ulang 1 ton plastik menghemat 5.774 kWh energi listrik!'
  },
  {
    id: 'quiz_2',
    question: 'Manakah di bawah ini yang termasuk jenis sampah Bahan Berbahaya dan Beracun (B3)?',
    category: 'b3',
    options: ['Kertas koran bekas', 'Baterai bekas & sisa racun serangga', 'Kulit buah naga', 'Kaleng minuman biskuit'],
    correctIndex: 1,
    explanation: 'Baterai bekas mengandung logam berat seperti merkuri, kadmium, dan asam sulfat yang dapat meracuni air tanah jika dibuang ke TPA biasa.',
    factTag: '☠️ Fakta B3: 1 baterai kancing merkuri dapat mencemari 500 liter air tanah!'
  },
  {
    id: 'quiz_3',
    question: 'Mengapa kantong kresek plastik di lautan sangat berbahaya bagi penyu laut?',
    category: 'ocean',
    options: ['Penyu mengiranya ubur-ubur dan memakannya', 'Membuat penyu tidak bisa berenang', 'Menutup cangkang penyu', 'Mengubah rasa air laut'],
    correctIndex: 0,
    explanation: 'Penyu adalah pemangsa ubur-ubur. Kantong plastik yang melayang di air laut terlihat persis seperti ubur-ubur, sehingga sering tertelan dan menyumbat pencernaan penyu.',
    factTag: '🐢 Fakta Samudra: Lebih dari 50% penyu laut di dunia pernah menelan sampah plastik.'
  },
  {
    id: 'quiz_4',
    question: 'Metode pengolahan terbaik untuk sampah organik seperti sisa sayuran dan daun kering adalah...',
    category: 'organik',
    options: ['Dibakar di pekarangan rumah', 'Dibuang ke sungai terdekat', 'Dibuat menjadi pupuk kompos alami', 'Dikubur bersama plastik'],
    correctIndex: 2,
    explanation: 'Sampah organik kaya nutrisi nitrogen dan karbon. Dengan pengomposan (aerobik), sampah berubah menjadi pupuk penyubur tanah tanpa mencemari udara.',
    factTag: '🌱 Fakta Kompos: 60% sampah rumah tangga di Indonesia adalah sampah organik!'
  },
  {
    id: 'quiz_5',
    question: 'Apa arti dari prinsip 3R dalam pengelolaan sampah modern?',
    category: '3r',
    options: ['Repair, Repeat, Return', 'Reduce, Reuse, Recycle', 'Remove, Replace, Refill', 'Resell, Refund, Renew'],
    correctIndex: 1,
    explanation: '3R adalah Reduce (Mengurangi timbulan sampah), Reuse (Menggunakan kembali barang layak pakai), dan Recycle (Mendaur ulang bahan menjadi produk baru).',
    factTag: '♻️ Fakta 3R: Tindakan paling efektif adalah REDUCE (mencegah timbulan sampah sejak awal).'
  },
  {
    id: 'quiz_6',
    question: 'Apa keunggulan utama kaleng aluminium dibandingkan bahan kemasan lainnya saat didaur ulang?',
    category: 'anorganik',
    options: ['Bisa didaur ulang 100% tanpa henti tanpa kehilangan kualitas', 'Lebih mudah hancur kena air', 'Bisa terurai dalam 1 minggu', 'Lebih murah dari daun pisang'],
    correctIndex: 0,
    explanation: 'Aluminium adalah material sirkular sejati! Kaleng aluminium dapat didaur ulang berkali-kali tanpa batas dengan menghemat hingga 95% energi produksi.',
    factTag: '🥫 Fakta Logam: Kaleng aluminium daur ulang bisa kembali ke rak toko hanya dalam 60 hari!'
  },
  {
    id: 'quiz_7',
    question: 'Apa langkah awal yang tepat sebelum membuang botol plastik atau kotak susu ke tempat sampah daur ulang?',
    category: 'anorganik',
    options: ['Diisi air penuh agar berat', 'Dibersihkan dari sisa cairan lalu dipipihkan', 'Dicampur dengan sisa kuah makanan', 'Diberi pewarna'],
    correctIndex: 1,
    explanation: 'Membilas botol mencegah timbulnya bakteri/belatung di fasilitas daur ulang, dan memipihkan botol menghemat volume tempat sampah serta ongkos transportasi logistik.',
    factTag: '🧴 Fakta Praktis: Botol yang bersih dan kering memiliki nilai ekonomi daur ulang 3x lipat lebih tinggi!'
  },
  {
    id: 'quiz_8',
    question: 'Sampah apa yang dapat menghasilkan gas metana (gas rumah kaca berbahaya) jika menumpuk di TPA tanpa oksigen?',
    category: 'organik',
    options: ['Kaca jendela', 'Sampah organik sisa makanan', 'Karet ban bekas', 'Batu bata'],
    correctIndex: 1,
    explanation: 'Sisa makanan yang tertimbun rapat di TPA mengalami fermentasi anaerobik yang melepas gas metana (CH4), gas pemicu pemanasan global 25x lebih kuat dari CO2.',
    factTag: '🔥 Fakta Iklim: Memilah sisa makanan dari TPA langsung memangkas emisi gas metana kota!'
  },
  {
    id: 'quiz_9',
    question: 'Kertas tisu yang sudah kotor bekas mengelap minyak goreng dan makanan sebaiknya dibuang ke mana?',
    category: 'organik',
    options: ['Tong daur ulang kertas putih', 'Tong sampah residu/organik', 'Dibuang ke toilet WC', 'Disimpan di lemari'],
    correctIndex: 1,
    explanation: 'Tisu bekas pakai sudah terkontaminasi lemak/minyak dan seratnya terlalu pendek sehingga tidak bisa didaur ulang menjadi kertas baru. Masuk ke residu atau pengomposan!',
    factTag: '🧻 Fakta Kertas: Tisu tidak bisa didaur ulang pabrik kertas karena seratnya hancur saat kena air.'
  },
  {
    id: 'quiz_10',
    question: 'Apa yang dimaksud dengan Mikroplastik di lingkungan perairan?',
    category: 'ocean',
    options: ['Plastik raksasa berukuran pulau', 'Partikel plastik mikroskopis berukuran kurang dari 5 milimeter', 'Plastik yang bisa larut dalam air hangat', 'Tanaman laut berbentuk plastik'],
    correctIndex: 1,
    explanation: 'Mikroplastik adalah remahan partikel plastik super kecil (<5mm) hasil pelapukan sampah plastik yang sering tertelan ikan dan masuk ke rantai makanan manusia.',
    factTag: '🔬 Fakta Sains: Manusia diperkirakan menelan sekitar 5 gram mikroplastik per minggu (setara 1 kartu ATM)!'
  },
  {
    id: 'quiz_11',
    question: 'Wadah styrofoam (polistirena) bekas makanan sangat sulit terurai. Berapa lama perkiraan waktu urainya di alam?',
    category: 'anorganik',
    options: ['1 tahun', '10 tahun', '50 tahun', 'Lebih dari 500 tahun hingga tidak pernah terurai sempurna'],
    correctIndex: 3,
    explanation: 'Styrofoam tidak dapat terurai secara biologis (non-biodegradable) dan hanya akan terfragmentasi menjadi butiran kecil berbahaya selamanya.',
    factTag: '📦 Fakta Styrofoam: Hindari wadah styrofoam, gunakan kotak makan pakai ulang (tumbler & lunchbox)!'
  },
  {
    id: 'quiz_12',
    question: 'Manakah dari barang berikut yang termasuk sampah elektronik (E-Waste)?',
    category: 'b3',
    options: ['Kabel charger putus & HP rusak', 'Botol sirup kaca', 'Kotak karton sepatu', 'Kulit durian'],
    correctIndex: 0,
    explanation: 'E-Waste (sampah elektronik) mengandung zat beracun timbal, timah, dan merkuri yang harus disalurkan ke drop-point e-waste resmi.',
    factTag: '📱 Fakta E-Waste: Dari 1 ton smartphone rusak, terdapat 300 gram emas murni yang bisa diekstrak!'
  },
  {
    id: 'quiz_13',
    question: 'Mengapa membakar sampah plastik di halaman rumah sangat dilarang dan berbahaya?',
    category: 'global',
    options: ['Membuat plastik menjadi wangi', 'Melepaskan gas racun Dioksin & Furan pemicu kanker dan ISPA', 'Membuat abu plastik menjadi emas', 'Mendinginkan udara sekitar'],
    correctIndex: 1,
    explanation: 'Pembakaran plastik melepaskan gas dioksin yang sangat beracun bagi paru-paru, merusak lapisan ozon, dan mencemari udara yang dihirup anak-anak.',
    factTag: '💨 Fakta Udara: 1 kali membakar tumpukan sampah menghasilkan racun setara ribuan asap rokok!'
  },
  {
    id: 'quiz_14',
    question: 'Apa manfaat dari pembuatan Eco-Enzyme dari sisa kulit buah (jeruk, nanas, apel)?',
    category: 'organik',
    options: ['Bisa dijadikan pembersih alami serbaguna & pupuk cair', 'Menjadi batu bara sintetis', 'Membuat plastik meleleh', 'Sebagai pengganti semen bangunan'],
    correctIndex: 0,
    explanation: 'Eco-Enzyme dihasilkan dari fermentasi kulit buah, gula merah, dan air selama 3 bulan. Cairannya ampuh mengepel lantai, mencuci piring, dan menyuburkan tanaman.',
    factTag: '🍊 Fakta Eco-Enzyme: Fermentasi kulit buah melepas gas ozon (O3) yang membantu membersihkan udara!'
  },
  {
    id: 'quiz_15',
    question: 'Benda apa yang paling efektif dibawa dari rumah untuk mempraktikkan gaya hidup bebas sampah (Zero Waste)?',
    category: '3r',
    options: ['Kantong kresek sekali pakai', 'Tas belanja kain (totebag) & botol minum (tumbler)', 'Sendok plastik sekali buang', 'Sedotan plastik sekali sedot'],
    correctIndex: 1,
    explanation: 'Membawa tumbler dan tas kain sendiri mencegah ratusan kantong plastik dan botol sekali pakai masuk ke tempat pembuangan akhir setiap tahunnya.',
    factTag: '🛍️ Fakta Aksi: 1 tas belanja kain bisa menggantikan lebih dari 700 kantong plastik selama masa pakainya!'
  },
  {
    id: 'quiz_16',
    question: 'Apa fungsi utama lapisan lilin/plastik tipis pada gelas kertas kopi (paper cup)?',
    category: 'anorganik',
    options: ['Membuat gelas cepat membusuk', 'Menahan cairan agar kertas tidak bocor, namun membuatnya sulit didaur ulang', 'Memberi rasa manis', 'Sebagai hiasan'],
    correctIndex: 1,
    explanation: 'Gelas kopi kertas dilapisi polietilen tipis agar tahan air panas. Karena gabungan kertas dan plastik, gelas ini membutuhkan mesin khusus untuk didaur ulang.',
    factTag: '☕ Fakta Kopi: Bawalah reusable tumbler saat membeli kopi untuk mengurangi jutaan paper cup harian!'
  },
  {
    id: 'quiz_17',
    question: 'Lampu neon (LHE/TL) yang pecah termasuk sampah B3 karena mengandung uap...',
    category: 'b3',
    options: ['Uap air kelapa', 'Merkuri (raksa) yang berbahaya bagi saraf', 'Oksigen murni', 'Minyak kelapa sawit'],
    correctIndex: 1,
    explanation: 'Lampu neon mengandung uap merkuri beracun. Jika pecah, jangan dihirup uapnya dan bungkus rapat pecahan sebelum dikirim ke pengelolaan limbah B3.',
    factTag: '💡 Fakta Lampu: Beralihlah ke lampu LED yang lebih awet, hemat energi, dan bebas merkuri!'
  },
  {
    id: 'quiz_18',
    question: 'Apa yang terjadi jika sampah anorganik seperti bungkus mi instan menyumbat gorong-gorong kota?',
    category: 'global',
    options: ['Air mengalir lebih jernih', 'Menyebabkan air meluap dan banjir genangan air kotor di pemukiman', 'Muncul ikan air tawar banyak', 'Jalanan menjadi lebih halus'],
    correctIndex: 1,
    explanation: 'Sampah plastik yang menyangkut di saluran air menghambat debit air hujan, memicu banjir bandang, serta menjadi sarang jentik nyamuk demam berdarah.',
    factTag: '🏙️ Fakta Kota: 70% penyebab banjir lokal di kota besar adalah sumbatan sampah plastik di selokan!'
  },
  {
    id: 'quiz_19',
    question: 'Berapa persen energi yang dapat dihemat saat memproduksi kaca baru dari pecahan kaca daur ulang (cullet)?',
    category: 'anorganik',
    options: ['Sekitar 5%', 'Sekitar 30% sampai 40%', '0% (sama saja)', '100% tanpa panas sama sekali'],
    correctIndex: 1,
    explanation: 'Peleburan kaca daur ulang membutuhkan suhu panas yang lebih rendah dibanding melebur pasir silika mentah, sehingga menghemat energi hingga 40% dan menekan emisi CO2.',
    factTag: '🥛 Fakta Kaca: Kaca dapat didaur ulang 100% secara abadi tanpa pernah menurun kualitasnya!'
  },
  {
    id: 'quiz_20',
    question: 'Apa sebutan untuk tempat di mana warga bisa menukarkan sampah terpilah dengan uang atau tabungan?',
    category: '3r',
    options: ['Bank Sampah', 'Toko Bahan Kue', 'Apotek Sampah', 'Pos Ronda'],
    correctIndex: 0,
    explanation: 'Bank Sampah adalah sistem pengelolaan sampah berbasis masyarakat di mana sampah terpilah (kertas, plastik, logam) dihargai secara ekonomi menjadi tabungan nyata.',
    factTag: '🏦 Fakta Ekonomi Hijau: Di Indonesia ada lebih dari 11.000 Bank Sampah yang memberdayakan ekonomi warga!'
  },
  {
    id: 'quiz_21',
    question: 'Berapa lama waktu yang dibutuhkan oleh kaleng minuman berbahan aluminium untuk terurai di tanah jika tidak didaur ulang?',
    category: 'anorganik',
    options: ['1 tahun', '10 sampai 20 tahun', '80 sampai 200 tahun', '5000 tahun'],
    correctIndex: 2,
    explanation: 'Aluminium tahan terhadap korosi air dan membutuhkan waktu 80 hingga 200 tahun untuk hancur. Mendaur ulangnya adalah tindakan terbaik!',
    factTag: '🥫 Fakta Kaleng: Daur ulang 1 kaleng aluminium menghemat energi setara menyalakan TV selama 3 jam!'
  },
  {
    id: 'quiz_22',
    question: 'Mengapa memilah sampah organik dan anorganik dari rumah sangat membantu para petugas kebersihan?',
    category: 'global',
    options: ['Agar sampah tidak berbau busuk basah dan mudah diproses di pabrik daur ulang', 'Agar tempat sampah terlihat berat', 'Hanya untuk hiasan', 'Supaya tidak perlu diangkut truk'],
    correctIndex: 0,
    explanation: 'Sampah tercampur membuat barang anorganik kotor terkena belatung dan cairan sampah (lindi), sehingga sulit dan berbahaya saat dipilah manual oleh petugas.',
    factTag: '🧤 Fakta Sosial: Memilah sampah dari rumah adalah wujud penghargaan nyata bagi pahlawan kebersihan kita!'
  },
  {
    id: 'quiz_23',
    question: 'Manakah bahan alternatif ramah lingkungan pengganti kantong plastik sekali pakai?',
    category: '3r',
    options: ['Kantong kresek hitam', 'Kantung berbahan singkong (cassava bag) & besek bambu', 'Styrofoam tebal', 'Kertas berlapis plastik tebal'],
    correctIndex: 1,
    explanation: 'Kantung pati singkong dan anyaman bambu dapat terurai secara biologis dalam hitungan minggu tanpa meninggalkan racun mikroplastik di tanah.',
    factTag: '🎍 Fakta Tradisi: Nenek moyang kita sejak dulu memakai daun pisang dan besek bambu yang 100% organik!'
  },
  {
    id: 'quiz_24',
    question: 'Minyak jelantah (minyak goreng bekas) yang dibuang ke wastafel saluran air akan mengakibatkan...',
    category: 'b3',
    options: ['Saluran pipa menjadi harum', 'Minyak membeku dan membentuk kerak lemak (fatberg) penyumbat pipa parah', 'Pipa air bertambah besar', 'Air menjadi bersih'],
    correctIndex: 1,
    explanation: 'Minyak jelantah yang mendingin akan mengeras di dinding pipa, menyumbat saluran kota, dan merusak ekosistem sungai. Kumpulkan jelantah untuk diolah jadi biodiesel!',
    factTag: '🛢️ Fakta Jelantah: 1 liter minyak jelantah dapat mencemari 1.000.000 liter air minum!'
  },
  {
    id: 'quiz_25',
    question: 'Apa arti dari simbol segitiga panah berputar dengan angka 1 (PET/PETE) pada bagian bawah botol plastik?',
    category: 'anorganik',
    options: ['Boleh dipakai ulang 100 kali', 'Plastik Polietilena Tereftalat untuk botol air mineral sekali pakai yang mudah didaur ulang', 'Hanya boleh dipakai saat panas', 'Plastik mengandung racun mematikan'],
    correctIndex: 1,
    explanation: 'Plastik kode 1 (PET) umum digunakan untuk botol air mineral dan minuman ringan, didesain untuk satu kali pakai dan merupakan plastik paling dicari industri daur ulang.',
    factTag: '♻️ Fakta Kode Plastik: Kenali 7 kode segitiga daur ulang pada kemasan plastikmu!'
  },
  {
    id: 'quiz_26',
    question: 'Mengapa puntung rokok yang dibuang sembarangan termasuk sampah yang sangat berbahaya bagi tanah dan air?',
    category: 'b3',
    options: ['Filternya terbuat dari plastik selulosa asetat dan mengandung racun nikotin serta logam berat', 'Dapat mengundang semut madu', 'Cepat menjadi pupuk tanaman', 'Aromanya membuat bunga layu'],
    correctIndex: 0,
    explanation: 'Filter rokok bukan kapas biasa, melainkan serat plastik yang butuh 10-15 tahun untuk hancur, sambil melepaskan racun nikotin, arsenik, dan timbal ke air.',
    factTag: '🚬 Fakta Puntung: Puntung rokok adalah sampah nomor 1 paling banyak ditemukan di pesisir pantai dunia!'
  },
  {
    id: 'quiz_27',
    question: 'Apa sebutan untuk gas hasil pembusukan sampah organik di ruang hampa yang dapat dimanfaatkan sebagai bahan bakar kompor?',
    category: 'organik',
    options: ['Biogas', 'Gas Nitrogen', 'Gas Helium', 'Gas Freon'],
    correctIndex: 0,
    explanation: 'Biogas dihasilkan dari proses fermentasi kotoran atau sisa organik oleh bakteri metanogenik, yang dapat disalurkan langsung menjadi energi memasak pengganti gas LPG.',
    factTag: '⚡ Fakta Energi Bersih: Biogas menghasilkan energi bersih tanpa menghasilkan jelaga asap beracun!'
  },
  {
    id: 'quiz_28',
    question: 'Apa dampak tumpukan sampah plastik di perairan dan terumbu karang bagi ikan laut?',
    category: 'ocean',
    options: ['Karang menjadi lebih berwarna', 'Karang kekurangan cahaya & oksigen, ikan terlilit dan menelan racun plastik', 'Ikan berenang lebih cepat', 'Air laut menjadi tawar'],
    correctIndex: 1,
    explanation: 'Sampah plastik menutupi permukaan karang sehingga karang mengalami pemutihan (bleaching) dan mati, menghancurkan habitat perkembangbiakan jutaan ikan laut.',
    factTag: '🐠 Fakta Terumbu Karang: Terumbu karang yang tertutup plastik memiliki risiko sakit 20x lebih tinggi!'
  },
  {
    id: 'quiz_29',
    question: 'Manakah tindakan paling tepat dalam prinsip REUSE (Penggunaan Kembali)?',
    category: '3r',
    options: ['Membeli botol plastik baru setiap haus', 'Mengubah kaleng biskuit bekas menjadi pot tanaman hias atau wadah pensil', 'Membakar kardus di kebun', 'Membuang pakaian layak pakai'],
    correctIndex: 1,
    explanation: 'Reuse berarti memanfaatkan kembali barang yang masih bagus untuk fungsi yang sama atau berbeda tanpa harus diproses peleburan pabrik terlebih dahulu.',
    factTag: '🪴 Fakta Kreatif: Upcycling barang bekas menjadi kreasi berguna mengasah kreativitas dan menghemat pengeluaran!'
  },
  {
    id: 'quiz_30',
    question: 'Berapa banyak sampah plastik yang diperkirakan masuk ke lautan dunia setiap menitnya?',
    category: 'global',
    options: ['Setara 1 sendok teh', 'Setara 1 truk sampah penuh setiap menit', '1 gram per hari', 'Hanya 10 butir plastik setahun'],
    correctIndex: 1,
    explanation: 'Data PBB memperkirakan setiap 1 menit setara 1 truk penuh sampah plastik ditumpahkan ke lautan. Menghentikan sampah dari darat adalah kunci utama!',
    factTag: '🌊 Fakta Krisis Laut: Jika tidak ada perubahan, pada tahun 2050 jumlah plastik di laut akan lebih banyak daripada ikan!'
  }
];



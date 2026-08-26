import { InfiniteRunRecord } from '../types';

const STORAGE_KEY = 'clean_planet_infinite_history_v1';
const USER_BEST_SCORE_KEY = 'clean_planet_infinite_best_score';

export function getTierFromScore(score: number): string {
  if (score >= 100000) return '👑 Legenda Bumi Abadi';
  if (score >= 50000) return '🌟 Master Pelindung Planet';
  if (score >= 25000) return '⚡ Penjaga Lingkungan Tangguh';
  if (score >= 10000) return '🌿 Pendekar Daur Ulang';
  if (score >= 5000) return '🌱 Relawan Hijau Aktif';
  return '🍃 Pemula Bersih';
}

export function getInfiniteHistory(): InfiniteRunRecord[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];

    // Filter out invalid items and deduplicate rapid accidental entries
    const seenIds = new Set<string>();
    const cleaned: InfiniteRunRecord[] = [];

    for (let i = 0; i < parsed.length; i++) {
      const item = parsed[i];
      if (!item || typeof item.score !== 'number') continue;
      
      const id = item.id || `inf_${Date.now()}_${i}`;
      if (seenIds.has(id)) continue;
      seenIds.add(id);

      // Check if previous item in list is an identical accidental duplicate (same score, trash, combo, and date)
      if (cleaned.length > 0) {
        const prev = cleaned[cleaned.length - 1];
        if (
          prev.score === item.score &&
          prev.trashCollected === item.trashCollected &&
          prev.maxCombo === item.maxCombo &&
          prev.date === item.date
        ) {
          continue; // skip duplicate entry
        }
      }

      cleaned.push({ ...item, id });
    }

    return cleaned;
  } catch {
    return [];
  }
}

export function getUserBestInfiniteScore(): number {
  try {
    const saved = localStorage.getItem(USER_BEST_SCORE_KEY);
    if (saved) return parseInt(saved, 10);
    const history = getInfiniteHistory();
    if (history.length > 0) {
      return Math.max(...history.map(h => h.score));
    }
    return 0;
  } catch {
    return 0;
  }
}

export function saveInfiniteRun(data: {
  score: number;
  trashCollected: number;
  maxCombo: number;
  durationSeconds: number;
  goldenTrashCount: number;
}): { newRecord: InfiniteRunRecord; isHighScore: boolean } {
  const now = new Date();
  const formattedDate = `${now.getDate()} ${['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][now.getMonth()]} ${now.getFullYear()}, ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  const tier = getTierFromScore(data.score);
  const newRecord: InfiniteRunRecord = {
    id: `inf_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    date: formattedDate,
    score: data.score,
    trashCollected: data.trashCollected,
    maxCombo: data.maxCombo,
    durationSeconds: data.durationSeconds,
    goldenTrashCount: data.goldenTrashCount,
    tier
  };

  const currentBest = getUserBestInfiniteScore();
  const isHighScore = data.score > currentBest;

  if (isHighScore || currentBest === 0) {
    try {
      localStorage.setItem(USER_BEST_SCORE_KEY, data.score.toString());
    } catch {
      // ignore
    }
  }

  try {
    const existing = getInfiniteHistory();

    // Guard: Prevent saving exact duplicate if user already saved within the last 3 seconds
    if (existing.length > 0) {
      const top = existing[0];
      if (
        top.score === data.score &&
        top.trashCollected === data.trashCollected &&
        top.maxCombo === data.maxCombo &&
        top.date === formattedDate
      ) {
        return { newRecord: top, isHighScore: false };
      }
    }

    const updated = [newRecord, ...existing];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated.slice(0, 100))); // keep up to 100 runs
  } catch {
    // ignore
  }

  return { newRecord, isHighScore };
}

export function clearInfiniteHistory(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(USER_BEST_SCORE_KEY);
  } catch {
    // ignore
  }
}

export function getInfiniteSummaryStats() {
  const history = getInfiniteHistory();
  const totalRuns = history.length;
  const highScore = history.reduce((max, h) => Math.max(max, h.score), 0);
  const totalTrash = history.reduce((sum, h) => sum + h.trashCollected, 0);
  const highestCombo = history.reduce((max, h) => Math.max(max, h.maxCombo), 0);
  const totalGolden = history.reduce((sum, h) => sum + h.goldenTrashCount, 0);
  const avgScore = totalRuns > 0 ? Math.round(history.reduce((sum, h) => sum + h.score, 0) / totalRuns) : 0;

  return {
    totalRuns,
    highScore,
    totalTrash,
    highestCombo,
    totalGolden,
    avgScore
  };
}

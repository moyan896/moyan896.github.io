// 本地斗地主练习战绩与教学通关进度存储

export interface MatchRecord {
  timestamp: number;
  won: boolean;
  role: 'landlord' | 'farmer';
  multiplier: number;
  scoreDelta: number;
  spring?: boolean;
  difficulty: 'practice' | 'standard';
}

export interface PlayerStats {
  stardust: number;
  totalGames: number;
  wins: number;
  streak: number;
  bestStreak: number;
  bestMultiplier: number;
  completedLessons: string[];
  history: MatchRecord[];
}

const STATS_KEY = 'violet-dd-stats-v1';

const DEFAULT_STATS: PlayerStats = {
  stardust: 1000,
  totalGames: 0,
  wins: 0,
  streak: 0,
  bestStreak: 0,
  bestMultiplier: 1,
  completedLessons: [],
  history: [],
};

export function loadPlayerStats(): PlayerStats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return { ...DEFAULT_STATS, completedLessons: [], history: [] };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_STATS,
      ...parsed,
      completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
      history: Array.isArray(parsed.history) ? parsed.history.slice(0, 12) : [],
    };
  } catch {
    return { ...DEFAULT_STATS, completedLessons: [], history: [] };
  }
}

export function savePlayerStats(stats: PlayerStats) {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    // ignore quota error
  }
}

export function recordMatchResult(record: Omit<MatchRecord, 'timestamp'>): PlayerStats {
  const stats = loadPlayerStats();
  stats.totalGames += 1;
  stats.stardust = Math.max(0, stats.stardust + record.scoreDelta);
  if (record.won) {
    stats.wins += 1;
    stats.streak += 1;
    stats.bestStreak = Math.max(stats.bestStreak, stats.streak);
  } else {
    stats.streak = 0;
  }
  stats.bestMultiplier = Math.max(stats.bestMultiplier, record.multiplier);
  stats.history = [{ ...record, timestamp: Date.now() }, ...stats.history].slice(0, 10);
  savePlayerStats(stats);
  return stats;
}

export function markLessonCompleted(lessonId: string): { stats: PlayerStats; isFirstClear: boolean } {
  const stats = loadPlayerStats();
  const isFirstClear = !stats.completedLessons.includes(lessonId);
  if (isFirstClear) {
    stats.completedLessons.push(lessonId);
    stats.stardust += 120; // 首次通关奖励星尘积分
    savePlayerStats(stats);
  }
  return { stats, isFirstClear };
}

export function getRankTitle(stardust: number): { name: string; badge: string } {
  if (stardust >= 3500) return { name: '紫罗兰雀神', badge: 'SSS' };
  if (stardust >= 2400) return { name: '星轨牌圣', badge: 'SS' };
  if (stardust >= 1700) return { name: '薄荷控场师', badge: 'S' };
  if (stardust >= 1200) return { name: '进阶牌手', badge: 'A' };
  return { name: '星尘见习牌手', badge: 'B' };
}

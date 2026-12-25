// 沉浸式小说阅读器核心类型与本机持久化工具

export type ReaderTheme = 'mist' | 'sepia' | 'mint' | 'dusk' | 'night';
export type ReaderFont = 'serif' | 'kai' | 'sans' | 'display';
export type ReaderWidth = 'narrow' | 'medium' | 'wide';
export type ReaderMode = 'scroll' | 'paged';

export interface BookChapter {
  id: string;
  index: number;
  title: string;
  wordCount: number;
  readMinutes: number;
  paragraphs: string[];
}

export interface BookPayload {
  slug: string;
  title: string;
  author: string;
  category: 'original' | 'novels';
  epigraph?: string;
  edition?: string;
  synopsis: string[];
  cover?: string;
  totalWords: number;
  chapterCount: number;
  downloadUrl?: string;
  downloadFileName?: string;
  fileSizeBytes?: number;
  isLocal?: boolean;
  chapters: BookChapter[];
}

export interface ReaderPrefs {
  theme: ReaderTheme;
  font: ReaderFont;
  fontSize: number;
  lineHeight: number;
  width: ReaderWidth;
  indent: boolean;
  mode: ReaderMode;
}

export interface ReadingProgress {
  slug: string;
  chapterIndex: number; // 0-based index into book.chapters
  chapterTitle: string;
  scrollRatio: number; // 0..1 within chapter
  pageIndex: number;
  overallPercent: number; // 0..100
  readChapters: number[];
  updatedAt: number;
}

export interface ReaderBookmark {
  id: string;
  slug: string;
  chapterIndex: number;
  chapterTitle: string;
  paragraphIndex: number;
  quote: string;
  createdAt: number;
}

const PREFS_KEY = 'violet-reader-prefs-v1';
const PROGRESS_PREFIX = 'violet-reader-progress-';
const BOOKMARKS_PREFIX = 'violet-reader-bookmarks-';

export const DEFAULT_READER_PREFS: ReaderPrefs = {
  theme: 'mist',
  font: 'serif',
  fontSize: 18,
  lineHeight: 1.95,
  width: 'medium',
  indent: true,
  mode: 'scroll',
};

export function loadReaderPrefs(): ReaderPrefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) {
      // 首次打开时如果全站是夜间模式，自动默认星夜深海纸感主题
      const siteDark = document.documentElement.classList.contains('dark');
      return { ...DEFAULT_READER_PREFS, theme: siteDark ? 'night' : 'mist' };
    }
    return { ...DEFAULT_READER_PREFS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_READER_PREFS };
  }
}

export function saveReaderPrefs(prefs: ReaderPrefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // ignore
  }
}

export function loadReadingProgress(slug: string): ReadingProgress | null {
  try {
    const raw = localStorage.getItem(`${PROGRESS_PREFIX}${slug}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return {
      slug,
      chapterIndex: Number(parsed.chapterIndex) || 0,
      chapterTitle: String(parsed.chapterTitle || ''),
      scrollRatio: Number(parsed.scrollRatio) || 0,
      pageIndex: Number(parsed.pageIndex) || 0,
      overallPercent: Number(parsed.overallPercent) || 0,
      readChapters: Array.isArray(parsed.readChapters) ? parsed.readChapters : [],
      updatedAt: Number(parsed.updatedAt) || Date.now(),
    };
  } catch {
    return null;
  }
}

export function saveReadingProgress(progress: ReadingProgress) {
  try {
    localStorage.setItem(`${PROGRESS_PREFIX}${progress.slug}`, JSON.stringify(progress));
  } catch {
    // ignore
  }
}

export function loadBookBookmarks(slug: string): ReaderBookmark[] {
  try {
    const raw = localStorage.getItem(`${BOOKMARKS_PREFIX}${slug}`);
    if (!raw) return [];
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function saveBookBookmarks(slug: string, list: ReaderBookmark[]) {
  try {
    localStorage.setItem(`${BOOKMARKS_PREFIX}${slug}`, JSON.stringify(list.slice(0, 80)));
  } catch {
    // ignore
  }
}

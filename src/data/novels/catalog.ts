export type NovelCategory = 'original' | 'novels';

export interface NovelChapterMeta {
  id: string;
  index: number;
  title: string;
  wordCount: number;
  readMinutes: number;
}

export interface NovelCatalogItem {
  slug: string;
  title: string;
  subtitle: string;
  author: string;
  category: NovelCategory;
  status: '已完结' | '连载中' | '珍藏本';
  edition: string;
  epigraph: string;
  synopsis: string[];
  tags: string[];
  cover: string;
  coverPosition?: string;
  totalWords: number;
  chapterCount: number;
  readHours: string;
  updatedAt: string;
  dataUrl: string;
  downloadUrl: string;
  downloadFileName: string;
  fileSizeBytes: number;
  chapters: NovelChapterMeta[];
}

export const NOVELS_CATALOG: NovelCatalogItem[] = [
  {
    slug: 'chaosheng-summer',
    title: '潮声错开的夏日',
    subtitle: '骏河湾户田町 · 夏雾与海潮物语',
    author: '墨言侠尘',
    category: 'original',
    status: '已完结',
    edition: '精修校订版',
    epigraph: '潮水有着自己的时间，他们的相遇同样。',
    synopsis: [
      '暑假，横滨高二生星野凑随父亲外派暂居静冈县骏河湾畔的户田町。',
      '他背着速写本走过防波堤与老街，在骤雨初歇的县道旁，遇见名叫沧汐凪的少女。',
      '两人一起度过数个橘色黄昏，听过错拍的潮声，也在白砂滩远远望见过海面蒸腾的富士山虚影。',
      '潮水有自己的时间，相遇也是。夏末的海雾散去后，一切归于平静。一枚乳白海贝，一本留白了五官的速写本，将那个转瞬落幕的夏天封存其中。',
    ],
    tags: ['日系青春', '海滨夏雾', '细腻治愈', '骏河湾', '原创长篇'],
    cover: '/images/cover-chaosheng-summer.webp',
    coverPosition: '50% 45%',
    totalWords: 107053,
    chapterCount: 12,
    readHours: '约 4.2 小时',
    updatedAt: '2026-12-24',
    dataUrl: '/novels/chaosheng-summer/book.json',
    downloadUrl: '/downloads/novels/%E6%BD%AE%E5%A3%B0%E9%94%99%E5%BC%80%E7%9A%84%E5%A4%8F%E6%97%A5.epub',
    downloadFileName: '潮声错开的夏日.epub',
    fileSizeBytes: 173833,
    chapters: [
      { id: 'ch01', index: 1, title: '序章 海雾回声', wordCount: 4485, readMinutes: 11 },
      { id: 'ch02', index: 2, title: '第一章 逆光的陌生人', wordCount: 9170, readMinutes: 22 },
      { id: 'ch03', index: 3, title: '幕间 · 匠庵的夜晚', wordCount: 2049, readMinutes: 5 },
      { id: 'ch04', index: 4, title: '第二章 蝉鸣留白', wordCount: 10113, readMinutes: 24 },
      { id: 'ch05', index: 5, title: '第三章 无人凉亭的晚风', wordCount: 11041, readMinutes: 26 },
      { id: 'ch06', index: 6, title: '第四章 富士山虚影', wordCount: 13673, readMinutes: 33 },
      { id: 'ch07', index: 7, title: '第五章 潮汐时差', wordCount: 11416, readMinutes: 27 },
      { id: 'ch08', index: 8, title: '第六章 晚夏空潮', wordCount: 13622, readMinutes: 32 },
      { id: 'ch09', index: 9, title: '第七章 未命名的温柔', wordCount: 9530, readMinutes: 23 },
      { id: 'ch10', index: 10, title: '第八章 夏雾终章', wordCount: 13256, readMinutes: 32 },
      { id: 'ch11', index: 11, title: '第九章 潮汐骗局', wordCount: 6775, readMinutes: 16 },
      { id: 'ch12', index: 12, title: '尾声', wordCount: 1923, readMinutes: 5 },
    ],
  },
];

export function getNovelsByCategory(cat: NovelCategory): NovelCatalogItem[] {
  return NOVELS_CATALOG.filter((n) => n.category === cat);
}

export function getNovelBySlug(slug: string): NovelCatalogItem | undefined {
  return NOVELS_CATALOG.find((n) => n.slug === slug);
}

export function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function formatWordCountCN(words: number): string {
  if (words >= 10000) return `${(words / 10000).toFixed(1)} 万字`;
  return `${words.toLocaleString('zh-CN')} 字`;
}

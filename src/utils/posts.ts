import { getCollection, type CollectionEntry } from 'astro:content';

export type PostEntry = CollectionEntry<'posts'>;

/** 获取所有已发布文章（置顶优先，按发布日期降序） */
export async function getPublishedPosts(): Promise<PostEntry[]> {
  const posts = await getCollection('posts', ({ data }) => !data.draft);
  return posts.sort((a, b) => {
    if (a.data.pinned !== b.data.pinned) {
      return a.data.pinned ? -1 : 1;
    }
    return b.data.pubDate.valueOf() - a.data.pubDate.valueOf();
  });
}

/** 估算中英文混合字数与阅读时间（分钟） */
export function getReadingStats(markdownBody: string | undefined) {
  const raw = (markdownBody ?? '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_~\-|]/g, ' ');

  const cjkCount = (raw.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g) ?? []).length;
  const latinWords = (raw.match(/[A-Za-z0-9_]+/g) ?? []).length;
  const wordCount = cjkCount + latinWords;
  const minutes = Math.max(1, Math.ceil(wordCount / 360));

  return { wordCount, minutes };
}

/** 格式化日期为 YYYY-MM-DD */
export function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** 格式化日期为中文样式：2026 年 12 月 15 日 */
export function formatDateCN(date: Date): string {
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  return `${y} 年 ${m} 月 ${d} 日`;
}

/** 提取分类与数量统计 */
export function getCategoryCounts(posts: PostEntry[]) {
  const map = new Map<string, number>();
  for (const post of posts) {
    const cat = post.data.category || '随笔';
    map.set(cat, (map.get(cat) ?? 0) + 1);
  }
  return Array.from(map.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh-CN'));
}

/** 提取标签与数量统计 */
export function getTagCounts(posts: PostEntry[]) {
  const map = new Map<string, number>();
  for (const post of posts) {
    for (const tag of post.data.tags) {
      map.set(tag, (map.get(tag) ?? 0) + 1);
    }
  }
  return Array.from(map.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh-CN'));
}

/** 按年份分组文章（用于时间线归档） */
export function groupPostsByYear(posts: PostEntry[]) {
  const groups = new Map<number, PostEntry[]>();
  const sorted = [...posts].sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
  for (const post of sorted) {
    const year = post.data.pubDate.getFullYear();
    const list = groups.get(year) ?? [];
    list.push(post);
    groups.set(year, list);
  }
  return Array.from(groups.entries()).sort((a, b) => b[0] - a[0]);
}

/** 去除 Markdown 标记提取纯文本用于搜索摘要 */
export function stripMarkdown(body: string | undefined): string {
  return (body ?? '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_~\-|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** 按同专栏与共同标签匹配相关推荐文章 */
export function getRelatedPosts(
  current: PostEntry,
  allPosts: PostEntry[],
  limit = 2
): PostEntry[] {
  const currentTags = new Set(current.data.tags);
  return allPosts
    .filter((p) => p.id !== current.id)
    .map((post) => {
      let score = 0;
      if (post.data.category === current.data.category) score += 3;
      for (const tag of post.data.tags) {
        if (currentTags.has(tag)) score += 2;
      }
      return { post, score };
    })
    .sort(
      (a, b) =>
        b.score - a.score || b.post.data.pubDate.valueOf() - a.post.data.pubDate.valueOf()
    )
    .slice(0, limit)
    .map((item) => item.post);
}

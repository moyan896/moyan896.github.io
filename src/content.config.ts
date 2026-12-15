import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/posts' }),
  schema: z.object({
    /** 文章标题 */
    title: z.string(),
    /** 文章摘要 */
    description: z.string(),
    /** 发布日期 */
    pubDate: z.coerce.date(),
    /** 更新日期（可选） */
    updatedDate: z.coerce.date().optional(),
    /** 文章分类 */
    category: z.string().default('随笔'),
    /** 文章标签列表 */
    tags: z.array(z.string()).default([]),
    /** 自定义封面图路径（如 '/images/art-summer-bubble.webp'） */
    cover: z.string().optional(),
    /** 封面焦点位置（CSS object-position，防止裁切人物面部，如 '50% 22%'） */
    coverPosition: z.string().default('50% 22%'),
    /** 封面光韵配色主题（无图片时使用） */
    accent: z.enum(['mint-violet', 'soda-lavender', 'cream-amethyst']).optional(),
    /** 是否置顶（置顶首篇将在首页展示为横幅大画报卡） */
    pinned: z.boolean().default(false),
    /** 是否草稿 */
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts };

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
    /**
     * 自定义封面图路径（可选，如 '/images/cover-1.jpg'）
     * 不填时自动渲染薄荷×紫罗兰动线几何视觉封面
     */
    cover: z.string().optional(),
    /** 封面光韵配色主题（可选，仅在无自定义图片时生效） */
    accent: z.enum(['mint-violet', 'soda-lavender', 'cream-amethyst']).optional(),
    /** 是否置顶 */
    pinned: z.boolean().default(false),
    /** 是否草稿（true 时不会展示在正式站点中） */
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts };

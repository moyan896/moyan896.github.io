import type { APIRoute } from 'astro';
import { siteConfig } from '../site.config';
import { getPublishedPosts } from '../utils/posts';

export const GET: APIRoute = async () => {
  const posts = await getPublishedPosts();
  const base = siteConfig.siteUrl.replace(/\/$/, '');

  const staticPaths = [
    { path: '/', priority: '1.0' },
    { path: '/gallery/', priority: '0.9' },
    { path: '/articles/', priority: '0.9' },
    { path: '/articles/original/', priority: '0.9' },
    { path: '/articles/novels/', priority: '0.8' },
    { path: '/articles/read/chaosheng-summer/', priority: '0.95' },
    { path: '/categories/', priority: '0.8' },
    { path: '/archive/', priority: '0.8' },
    { path: '/games/', priority: '0.9' },
    { path: '/games/doudizhu/', priority: '0.9' },
    { path: '/about/', priority: '0.7' },
  ];

  const today = new Date().toISOString().split('T')[0];

  const urls = [
    ...staticPaths.map(
      (item) => `  <url>
    <loc>${base}${item.path}</loc>
    <lastmod>${today}</lastmod>
    <priority>${item.priority}</priority>
  </url>`
    ),
    ...posts.map((post) => {
      const lastmod = (post.data.updatedDate ?? post.data.pubDate).toISOString().split('T')[0];
      return `  <url>
    <loc>${base}/posts/${post.id}/</loc>
    <lastmod>${lastmod}</lastmod>
    <priority>0.85</priority>
  </url>`;
    }),
  ].join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};

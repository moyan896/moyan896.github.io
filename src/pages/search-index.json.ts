import type { APIRoute } from 'astro';
import { formatDate, getPublishedPosts, stripMarkdown } from '../utils/posts';

export const GET: APIRoute = async () => {
  const posts = await getPublishedPosts();
  const payload = posts.map((post) => ({
    url: `/posts/${post.id}/`,
    title: post.data.title,
    description: post.data.description,
    category: post.data.category,
    tags: post.data.tags,
    date: formatDate(post.data.pubDate),
    content: stripMarkdown(post.body).slice(0, 4000),
  }));

  return new Response(JSON.stringify(payload), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};

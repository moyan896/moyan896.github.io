import type { APIRoute } from 'astro';
import { artworks } from '../data/artworks';

/** 轻量静态插画池 JSON：首页点击「漫游换图」时按需拉取，避免膨胀首页首屏 HTML */
export const GET: APIRoute = async () => {
  const pool = artworks.map((a) => ({
    id: a.id,
    src: a.src,
    md: a.md,
    thumb: a.thumb,
    title: a.title,
    jp: a.jp,
    caption: a.caption,
    moodTag: a.moodTag,
    position: a.position,
    wpPosition: a.wpPosition,
  }));

  return new Response(JSON.stringify(pool), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};

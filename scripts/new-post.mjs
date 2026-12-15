import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { exec } from 'node:child_process';

const postsDir = path.resolve(process.cwd(), 'src', 'content', 'posts');

function parseArgs(argv) {
  const result = {};
  for (let i = 0; i < argv.length; i++) {
    const key = argv[i];
    if (key.startsWith('--')) {
      const name = key.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        result[name] = true;
      } else {
        result[name] = next;
        i++;
      }
    }
  }
  return result;
}

function getTodayStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function sanitizeSlug(raw) {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\.mdx?$/i, '')
    .replace(/[^a-z0-9\u4e00-\u9fa5_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  let title = args.title || '';
  let slug = args.slug || '';
  let category = args.category || '';
  let tagsRaw = args.tags || '';
  let description = args.description || '';

  if (!title) {
    const rl = readline.createInterface({ input, output });
    try {
      console.log('\n✦ 墨言侠尘的紫罗兰小站 · 新建文章向导\n');
      title = (await rl.question('1. 文章标题（必填）: ')).trim();
      if (!title) {
        console.error('已取消：文章标题不能为空。');
        process.exit(1);
      }
      const defaultSlug = `post-${getTodayStr()}-${String(Date.now()).slice(-4)}`;
      slug = (await rl.question(`2. 英文/拼音文件名（回车默认 ${defaultSlug}）: `)).trim() || defaultSlug;
      category = (await rl.question('3. 专栏分类（回车默认 随笔）: ')).trim() || '随笔';
      tagsRaw = (await rl.question('4. 标签（用逗号分隔，例如 读书,思考，可回车跳过）: ')).trim();
      description =
        (await rl.question('5. 一句话摘要（可回车稍后补充）: ')).trim() ||
        `记录于 ${getTodayStr()} 的一篇新文章。`;
    } finally {
      rl.close();
    }
  } else {
    slug = slug || `post-${getTodayStr()}-${String(Date.now()).slice(-4)}`;
    category = category || '随笔';
    description = description || `记录于 ${getTodayStr()} 的一篇新文章。`;
  }

  const safeSlug = sanitizeSlug(slug) || `post-${Date.now()}`;
  const tags = tagsRaw
    .split(/[,，\s]+/)
    .map((t) => t.trim())
    .filter(Boolean);

  fs.mkdirSync(postsDir, { recursive: true });
  const filePath = path.join(postsDir, `${safeSlug}.md`);
  if (fs.existsSync(filePath)) {
    console.error(`创建失败：文件已存在 -> ${filePath}`);
    process.exit(1);
  }

  const today = getTodayStr();
  const escapedTitle = title.replace(/"/g, '\\"');
  const escapedDesc = description.replace(/"/g, '\\"');
  const tagsYaml = tags.length > 0 ? `[${tags.map((t) => `"${t}"`).join(', ')}]` : '[]';

  const template = `---
title: "${escapedTitle}"
description: "${escapedDesc}"
pubDate: ${today}
category: "${category}"
tags: ${tagsYaml}
pinned: false
draft: false
---

在这里写下正文内容吧 ✦

## 小节标题

可以配合加粗、引用块、列表与代码块来丰富排版体验。
`;

  fs.writeFileSync(filePath, template, 'utf8');
  console.log(`\n✦ 已成功创建新文章：${filePath}`);

  if (!args['no-open'] && process.platform === 'win32') {
    exec(`start "" "${filePath}"`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

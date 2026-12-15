---
title: "小站个性化指南：换头像、加封面与微调配置"
description: "只需修改单个配置文件或往图片文件夹拖入喜欢的二次元插画，就能把紫罗兰小站打造成更具个人印记的专属空间。"
pubDate: 2026-12-13
category: "折腾笔记"
tags: ["自定义", "设计", "视觉素材"]
cover: "/images/hero-violet-cat.webp"
coverPosition: "52% 18%"
accent: "cream-amethyst"
---

为了让后续维护足够轻松，我们把全站最常修改的信息全部收拢到了两个位置：`src/site.config.ts` 和 `public/images/`。

## 1. 一处修改全站名称、简介与网址

打开 `src/site.config.ts`，你可以直接修改以下内容：

```ts
export const siteConfig = {
  title: '墨言侠尘的紫罗兰小站',
  author: '墨言侠尘',
  tagline: '在薄荷微风与紫罗兰光轨之间，记录思考、学习与人间日常',
  siteUrl: 'https://your-username.github.io', // 上线时替换为你的 GitHub 用户名
  foundedDate: '2026-12-15',
  avatar: '', // 换头像时改为 '/images/avatar.png'
};
```

保存后，首页、导航栏、页脚、RSS 订阅和关于页面都会自动同步更新。

## 2. 换上你喜欢的二次元头像与文章封面

所有本地图片统一放在 `public/images/` 文件夹中，随代码一起托管在 GitHub 上，永不担心外链图床失效：

### 更换个人头像
1. 准备一张正方形头像图（推荐 PNG / JPG / WebP，尺寸 `400×400` 以上），命名为 `avatar.png` 放进 `public/images/`。
2. 将 `src/site.config.ts` 中的 `avatar` 改为 `'/images/avatar.png'`。

### 为文章配置封面图
1. 将 16:9 横向封面图放进 `public/images/`，例如 `summer-soda.jpg`。
2. 在对应文章的开头 Frontmatter 中加入：

```yaml
cover: "/images/summer-soda.jpg"
```

如果不设置 `cover`，小站会自动为文章生成薄荷青与紫罗兰流光线组成的清新几何艺术封面，保证版面始终整洁高级。

## 3. 调整背景配色或动效强度

如果你想微调紫罗兰动线的色相、深浅模式底色或磨砂玻璃透明度，打开 `src/styles/global.css`，最顶部的 `:root`（日间）和 `html.dark`（夜间）区域集中定义了所有颜色变量，改几个色值即可全站联动生效。

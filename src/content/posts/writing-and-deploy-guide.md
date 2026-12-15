---
title: "双轨写作指南：网页端与本地如何优雅更新文章"
description: "无论是电脑本地双击脚本写作，还是出门在外打开 GitHub 网页随手记录，1 分钟就能自动构建上线到你的永久博客。"
pubDate: 2026-12-14
category: "指南"
tags: ["写作工作流", "Markdown", "GitHub Pages"]
cover: "/images/art-autumn-maple.webp"
coverPosition: "48% 24%"
accent: "soda-lavender"
---

这座博客采用 **标准 Markdown + GitHub Actions 自动构建** 架构，也就是说——你完全不用被某一台电脑绑住，**本地**和**浏览器网页端**两条路随时都能更新文章。

## 一篇文章的标准结构

所有文章都存放在 `src/content/posts/` 目录下，文件名建议使用英文或拼音（如 `my-first-note.md`）。每篇文章开头是一段被称为 **Frontmatter** 的元信息：

```markdown
---
title: "文章标题"
description: "一句话摘要，会显示在首页卡片和搜索结果里"
pubDate: 2026-12-15
category: "随笔"
tags: ["读书", "思考"]
pinned: false
draft: false
---

从这里开始写你的正文内容，支持标准 Markdown 语法。
```

### 字段说明一览

- `title`：文章标题（必填）。
- `description`：摘要简介（必填），建议控制在 30～80 字。
- `pubDate`：发布日期，格式为 `YYYY-MM-DD`。
- `category`：专栏分类，例如 `随笔`、`学习笔记`、`指南`。
- `tags`：标签数组，便于在「分类与标签」页快速筛选。
- `cover`：可选字段，填写 `/images/你的封面图.jpg` 即可为卡片和正文换上自定义封面。
- `pinned`：设为 `true` 时，文章将置顶在首页最前方并显示紫罗兰置顶徽章。
- `draft`：设为 `true` 时为草稿，不会出现在正式公开发布的页面里。

## 方式一：电脑本地写作（沉浸高效）

在项目目录 `D:\boke` 下，已经为你准备好了 4 个开箱即用的快捷脚本：

1. **新建文章**：双击 `2-新建文章.bat`，按提示输入标题、分类和标签，脚本会自动生成填好日期与格式的 `.md` 文件。
2. **实时预览**：双击 `1-本地预览.bat`，浏览器打开后每保存一次文章，页面都会毫秒级热更新。
3. **检查生产版**：双击 `3-构建生产版.bat`，完整生成静态网页和中文搜索索引并预览最终线上效果。
4. **一键上线**：配置好 GitHub 仓库后，双击 `4-一键推送上线.bat`，自动同步到 GitHub 并触发云端部署。

## 方式二：GitHub 网页端写作（随时随地免环境）

当你不在自己电脑旁，或者用平板/手机突然有了灵感：

1. 登录 GitHub，进入你的 `<username>.github.io` 仓库。
2. 点进 `src/content/posts/` 文件夹，点击右上角 **Add file → Create new file**。
3. 输入文件名（以 `.md` 结尾）与正文内容，点击右上角 **Commit changes** 提交。
4. 接下来 **GitHub Actions** 会自动在云端完成构建与中文搜索索引更新，大约 1 分钟后刷新你的网站就能看到新文章！

> 小提示：文章正文写完后不需要手动更新目录、归档或搜索索引，它们都会在构建时全自动生成。

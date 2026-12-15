=== 墨言侠尘的紫罗兰小站 · 图片资源替换指南 ===

你可以随时把喜欢的二次元图片放入当前目录（public/images/），完全本地托管、永久有效：

1. 更换博客头像：
   - 将你的头像图片（推荐正方形 PNG/JPG/WebP）放到这里，例如命名为 avatar.png
   - 打开 src/site.config.ts，把 avatar: '' 改为 avatar: '/images/avatar.png'

2. 为文章添加封面图：
   - 将封面图（推荐 16:9 横图）放到这里，例如 cover-summer.jpg
   - 在文章开头的 Frontmatter 里加上一行：
     cover: '/images/cover-summer.jpg'

3. 在文章正文插图：
   - 把图片放到这里，例如 photo-1.png
   - 在 Markdown 正文里写：
     ![图片说明](/images/photo-1.png)

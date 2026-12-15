# 墨言侠尘的紫罗兰小站 · 永久免费上线指南（GitHub Pages）

这份手册带你零基础完成免费注册与上线。配置好之后，**你的博客将永久免费运行在 `https://<你的用户名>.github.io`**，无需任何服务器费用。

---

## 第一步：注册 GitHub 账号并创建博客仓库

1. 打开 [https://github.com/](https://github.com/) 注册一个免费账号。
   - **重要提示**：你的 GitHub 用户名（例如 `moyanxiachen`）将直接成为博客网址，建议起一个简短好记的英文/拼音名！
2. 登录成功后，点击右上角 **`+` → `New repository`**（新建仓库）：
   - **Repository name**（仓库名）：必须严格填写 `<你的用户名>.github.io`（例如 `moyanxiachen.github.io`）。
   - **Public / Private**：选择 **`Public`**（公开，免费版 GitHub Pages 需要公开仓库）。
   - 其他保持默认，点击绿色按钮 **`Create repository`**。

---

## 第二步：更新站点网址配置

打开本地文件 `D:\boke\src\site.config.ts`，将下面这一行中的 `your-username` 改为你刚注册的 GitHub 用户名：

```ts
siteUrl: 'https://你的用户名.github.io',
```

顺手也可以把 `socials` 里的 GitHub 主页链接改成 `https://github.com/你的用户名`。

---

## 第三步：开启 GitHub Pages 自动部署

1. 进入你刚创建的 `<你的用户名>.github.io` 仓库页面。
2. 点击顶部标签栏的 **`Settings`**（设置）。
3. 在左侧菜单点击 **`Pages`**。
4. 在 **Build and deployment → Source** 下拉框中，选择 **`GitHub Actions`**（这一步非常关键！）。

---

## 第四步：把 `D:\boke` 的代码传到 GitHub（任选其一）

### 方式 A：本地安装 Git（最推荐，以后写完双击 `4-一键推送上线.bat` 即可）

1. 打开 Windows 终端（PowerShell），运行一条命令自动安装 Git：
   ```powershell
   winget install --id Git.Git -e
   ```
2. 重开一次终端，执行首次绑定并推送（把 `你的用户名` 和邮箱换成你注册 GitHub 时用的）：
   ```powershell
   cd D:\boke
   git init -b main
   git config user.name "墨言侠尘"
   git config user.email "你的邮箱@example.com"
   git add .
   git commit -m "初始化墨言侠尘的紫罗兰小站"
   git remote add origin https://github.com/你的用户名/你的用户名.github.io.git
   git push -u origin main
   ```
   > 首次 `git push` 会弹出 GitHub 浏览器登录授权窗口，点一次确认即可，之后永久免输密码。
3. 以后每次在本地写完新文章，只需**双击 `4-一键推送上线.bat`** 即可！

### 方式 B：也可以直接来找我帮你完成第四步！

当你注册好 GitHub 账号并建好 `<你的用户名>.github.io` 仓库后，直接告诉我你的用户名，我可以继续帮你安装 Git、配置仓库并推送首次上线。

---

## 第五步：查看你的永久博客！

1. 代码推送到 `main` 分支后，打开仓库顶部的 **`Actions`** 标签页，可以看到 **Deploy Blog to GitHub Pages** 正在自动运行。
2. 等待约 1 分钟显示绿色对勾 ✅ 后，访问：
   `https://<你的用户名>.github.io`
3. 以后无论你是在电脑本地双击 `4-一键推送上线.bat`，还是在任何设备的浏览器里打开 GitHub 进入 `src/content/posts/` 新建/编辑 `.md` 文件并点 **Commit changes**，网站都会自动重新构建并更新中文搜索索引！

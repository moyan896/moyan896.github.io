@echo off
chcp 65001 >nul
cd /d "%~dp0"

if exist "C:\Program Files\Git\cmd\git.exe" set "PATH=C:\Program Files\Git\cmd;%PATH%"

where git >nul 2>nul
if errorlevel 1 (
  echo [提示] 检测到本机尚未安装 Git。
  echo.
  echo 你可以选择以下任意一种方式上线：
  echo   方式 A：打开 DEPLOY_GUIDE.md，直接在 GitHub 网页上传文件（免装 Git）
  echo   方式 B：在 PowerShell 运行 winget install Git.Git 安装后，再运行本脚本
  echo.
  pause
  exit /b 1
)

if not exist ".git" (
  echo [提示] 当前文件夹尚未绑定 GitHub 仓库。
  echo 请先按照 DEPLOY_GUIDE.md 完成首次仓库初始化与关联。
  pause
  exit /b 1
)

set /p MSG="请输入本次更新说明（直接回车默认为「更新小站文章」）: "
if "%MSG%"=="" set "MSG=更新小站文章"

echo.
echo 正在同步最新文章与配置到 GitHub...
git add .
git commit -m "%MSG%"
git push -u origin main
if errorlevel 1 (
  echo.
  echo [推送未完成] 请检查网络连接或 GitHub 登录凭证。
  pause
  exit /b 1
)

echo.
echo ================================================
echo   ✦ 推送成功！GitHub Actions 正在自动构建部署
echo   大约 1 分钟后即可在你的永久网址看到最新内容
echo ================================================
pause

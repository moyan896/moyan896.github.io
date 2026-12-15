@echo off
setlocal EnableDelayedExpansion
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

REM 自动同步 Windows 系统代理设置（若系统开启了代理则让 Git 跟随使用）
for /f "tokens=3" %%A in ('reg query "HKCU\Software\Microsoft\Windows\CurrentVersion\Internet Settings" /v ProxyEnable 2^>nul ^| find "ProxyEnable"') do set "WIN_PROXY_EN=%%A"
if /i "%WIN_PROXY_EN%"=="0x1" (
  for /f "tokens=3" %%B in ('reg query "HKCU\Software\Microsoft\Windows\CurrentVersion\Internet Settings" /v ProxyServer 2^>nul ^| find "ProxyServer"') do set "WIN_PROXY_SRV=%%B"
)
if defined WIN_PROXY_SRV (
  set "HTTP_PROXY=http://%WIN_PROXY_SRV%"
  set "HTTPS_PROXY=http://%WIN_PROXY_SRV%"
  echo [网络] 已自动跟随系统代理：%WIN_PROXY_SRV%
)

set "HAS_CHANGES="
for /f "delims=" %%C in ('git status --porcelain') do set "HAS_CHANGES=1"

if defined HAS_CHANGES (
  set /p MSG="请输入本次更新说明（直接回车默认为「更新小站文章」）: "
  if "!MSG!"=="" set "MSG=更新小站文章"
  echo.
  echo 正在提交本地更改...
  git add .
  git commit -m "!MSG!"
) else (
  echo.
  echo 检测到本地已提交完成，直接推送到 GitHub...
)

echo.
echo 正在推送到 GitHub（首次推送会弹出浏览器登录授权窗口，点确认即可）...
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

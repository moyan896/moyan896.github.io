@echo off
chcp 65001 >nul
cd /d "%~dp0"

set "WB_NODE=C:\Users\moyan\.workbuddy\binaries\node\versions\22.22.2-6"
if exist "%WB_NODE%\node.exe" set "PATH=%WB_NODE%;%PATH%"

where node >nul 2>nul
if errorlevel 1 (
  echo [错误] 未检测到 Node.js，请确认已安装 Node.js 22+。
  pause
  exit /b 1
)

echo 正在构建完整生产版（含 Pagefind 中文全文搜索索引）...
call npm run build
if errorlevel 1 (
  echo [构建失败] 请查看上方报错信息。
  pause
  exit /b 1
)

echo.
echo ================================================
echo   构建完成！正在启动生产版预览：http://localhost:4321
echo   按 Ctrl+C 可停止服务
echo ================================================
start "" "http://localhost:4321"
call npm run preview
pause

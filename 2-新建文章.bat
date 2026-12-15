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

call npm run new
echo.
pause

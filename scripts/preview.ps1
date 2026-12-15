[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8
Set-Location (Split-Path -Parent $PSScriptRoot)

$wbNode = 'C:\Users\moyan\.workbuddy\binaries\node\versions\22.22.2-6'
if (Test-Path "$wbNode\node.exe") { $env:PATH = "$wbNode;$env:PATH" }

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "[错误] 未检测到 Node.js。" -ForegroundColor Red
    Read-Host "按回车键关闭窗口"
    exit 1
}

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  墨言侠尘的紫罗兰小站 · 本地实时预览" -ForegroundColor Cyan
Write-Host "  访问地址：http://localhost:4321" -ForegroundColor Cyan
Write-Host "  按 Ctrl+C 可停止服务" -ForegroundColor Gray
Write-Host "================================================" -ForegroundColor Cyan
Start-Process "http://localhost:4321"
npm run dev
Read-Host "按回车键关闭窗口"
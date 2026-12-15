[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8
Set-Location (Split-Path -Parent $PSScriptRoot)

$wbNode = 'C:\Users\moyan\.workbuddy\binaries\node\versions\22.22.2-6'
if (Test-Path "$wbNode\node.exe") { $env:PATH = "$wbNode;$env:PATH" }

Write-Host "正在构建完整生产版（含 Pagefind 中文全文搜索索引）..." -ForegroundColor Cyan
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "[构建失败] 请查看上方报错信息。" -ForegroundColor Red
    Read-Host "按回车键关闭窗口"
    exit 1
}

Write-Host ""
Write-Host "================================================" -ForegroundColor Green
Write-Host "  构建完成！启动生产版预览：http://localhost:4321" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Green
Start-Process "http://localhost:4321"
npm run preview
Read-Host "按回车键关闭窗口"
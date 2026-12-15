[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8
Set-Location (Split-Path -Parent $PSScriptRoot)

if (Test-Path 'C:\Program Files\Git\cmd\git.exe') {
    $env:PATH = "C:\Program Files\Git\cmd;$env:PATH"
}

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  墨言侠尘的紫罗兰小站 · 一键推送上线" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Host "[错误] 未检测到 Git，请先安装 Git 后重试。" -ForegroundColor Red
    Read-Host "按回车键关闭窗口"
    exit 1
}

if (-not (Test-Path '.git')) {
    Write-Host "[提示] 当前目录尚未初始化 Git 仓库。" -ForegroundColor Yellow
    Read-Host "按回车键关闭窗口"
    exit 1
}

# 自动同步 Windows 系统代理
$proxyArg = @()
try {
    $reg = Get-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings' -ErrorAction SilentlyContinue
    if ($reg -and $reg.ProxyEnable -eq 1 -and $reg.ProxyServer) {
        $srv = $reg.ProxyServer.Trim()
        if ($srv -notmatch '^https?://') { $srv = "http://$srv" }
        $env:HTTP_PROXY = $srv
        $env:HTTPS_PROXY = $srv
        $proxyArg = @('-c', "http.proxy=$srv", '-c', "https.proxy=$srv")
        Write-Host "[网络] 已自动跟随系统代理：$srv" -ForegroundColor Green
    } else {
        Write-Host "[网络] 当前未开启系统代理，使用直连模式" -ForegroundColor Gray
    }
} catch {}

# 检查本地改动
$changes = git status --porcelain
if ($changes) {
    Write-Host ""
    $msg = Read-Host "请输入本次更新说明（直接回车默认为「更新小站文章」）"
    if ([string]::IsNullOrWhiteSpace($msg)) { $msg = "更新小站文章" }
    Write-Host ""
    Write-Host "[1/2] 正在提交本地更改..." -ForegroundColor Cyan
    git add .
    git commit -m $msg
} else {
    Write-Host ""
    Write-Host "[1/2] 本地代码已全部提交，准备推送到 GitHub..." -ForegroundColor Cyan
}

Write-Host "[2/2] 正在推送到 GitHub（首次推送会弹出浏览器登录授权窗口，请点击确认）..." -ForegroundColor Cyan
Write-Host ""
$env:GCM_INTERACTIVE = "always"
& git @proxyArg push -u origin main
$code = $LASTEXITCODE

Write-Host ""
if ($code -eq 0) {
    Write-Host "================================================" -ForegroundColor Green
    Write-Host "  ✦ 推送成功！GitHub Actions 正在自动构建部署" -ForegroundColor Green
    Write-Host "  约 1 分钟后访问：https://moyan896.github.io" -ForegroundColor Green
    Write-Host "================================================" -ForegroundColor Green
} else {
    Write-Host "[推送未完成] 退出码：$code，请将上方提示反馈给助手排查。" -ForegroundColor Red
}

Write-Host ""
Read-Host "按回车键关闭窗口"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = New-Object System.Text.UTF8Encoding($false)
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

# 1. 自动同步 Windows 系统代理
$srv = $null
$proxyArg = @('-c', 'http.sslBackend=openssl', '-c', 'http.version=HTTP/1.1')
try {
    $reg = Get-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings' -ErrorAction SilentlyContinue
    if ($reg -and $reg.ProxyEnable -eq 1 -and $reg.ProxyServer) {
        $srv = $reg.ProxyServer.Trim()
        if ($srv -notmatch '^https?://') { $srv = "http://$srv" }
        $env:HTTP_PROXY = $srv
        $env:HTTPS_PROXY = $srv
        $proxyArg += @('-c', "http.proxy=$srv", '-c', "https.proxy=$srv")
        Write-Host "[网络] 已自动跟随系统代理：$srv" -ForegroundColor Green
    } else {
        Write-Host "[网络] 当前未开启系统代理，使用直连模式" -ForegroundColor Gray
    }
} catch {}

# 2. 检查本地是否已有有效的 GitHub 令牌（避免弹出打不开的网页授权框）
$env:GCM_INTERACTIVE = "never"
$env:GIT_TERMINAL_PROMPT = "0"
$hasValidToken = $false

$credOut = (("protocol=https", "host=github.com", "") | & git credential fill 2>$null) -join "`n"
if ($credOut -match 'password=([^\r\n]+)') {
    $storedToken = $Matches[1].Trim()
    try {
        $headers = @{ 'User-Agent' = 'moyan-blog-push'; 'Authorization' = "Bearer $storedToken" }
        if ($srv) {
            $me = Invoke-RestMethod -Uri 'https://api.github.com/user' -Headers $headers -Proxy $srv -TimeoutSec 10
        } else {
            $me = Invoke-RestMethod -Uri 'https://api.github.com/user' -Headers $headers -TimeoutSec 10
        }
        if ($me -and $me.login) {
            $hasValidToken = $true
            Write-Host "[账号] 已登录 GitHub：@$($me.login)" -ForegroundColor Green
        }
    } catch {
        Write-Host "[账号] 检测到旧令牌已失效，正在清理..." -ForegroundColor Yellow
        ("protocol=https", "host=github.com", "") | & git credential reject 2>$null
    }
}

if (-not $hasValidToken) {
    Write-Host ""
    Write-Host "------------------------------------------------" -ForegroundColor Yellow
    Write-Host "需要绑定一次 GitHub 令牌（绕开打不开的网页弹窗，仅需 1 次）：" -ForegroundColor Yellow
    Write-Host "1. 在你平时用的浏览器打开下方链接：" -ForegroundColor White
    Write-Host "   https://github.com/settings/tokens/new?description=moyan-blog&scopes=repo,workflow" -ForegroundColor Cyan
    Write-Host "2. 有效期建议选 No expiration，拉到底点绿色 Generate token" -ForegroundColor White
    Write-Host "3. 复制生成的 ghp_... 令牌，右键粘贴到下方并按回车" -ForegroundColor White
    Write-Host "------------------------------------------------" -ForegroundColor Yellow
    Write-Host ""

    $rawToken = (Read-Host "请粘贴 GitHub 令牌 (ghp_...)")
    if ([string]::IsNullOrWhiteSpace($rawToken)) {
        Write-Host "[已取消] 未输入令牌。" -ForegroundColor Red
        Read-Host "按回车键关闭窗口"
        exit 1
    }
    $cleanToken = $rawToken.Trim()

    # 校验并安全加密存入 Windows 凭证管理器
    try {
        $headers = @{ 'User-Agent' = 'moyan-blog-push'; 'Authorization' = "Bearer $cleanToken" }
        if ($srv) {
            $me = Invoke-RestMethod -Uri 'https://api.github.com/user' -Headers $headers -Proxy $srv -TimeoutSec 12
        } else {
            $me = Invoke-RestMethod -Uri 'https://api.github.com/user' -Headers $headers -TimeoutSec 12
        }
        $loginName = if ($me.login) { $me.login } else { 'moyan896' }
        ("protocol=https", "host=github.com", "username=$loginName", "password=$cleanToken", "") | & git credential approve
        Write-Host "[账号] 令牌校验通过并已安全记住：@$loginName" -ForegroundColor Green
    } catch {
        Write-Host "[校验失败] 该令牌无效或网络不通，请确认复制完整（包含 ghp_ 开头）后重试。" -ForegroundColor Red
        Write-Host "详情：$($_.Exception.Message)" -ForegroundColor DarkGray
        Read-Host "按回车键关闭窗口"
        exit 1
    }
}

# 3. 检查本地改动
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

# 4. 推送上线
Write-Host "[2/2] 正在推送到 GitHub..." -ForegroundColor Cyan
Write-Host ""
& git @proxyArg push -u origin main
$code = $LASTEXITCODE

Write-Host ""
if ($code -eq 0) {
    Write-Host "================================================" -ForegroundColor Green
    Write-Host "  ✦ 推送成功！GitHub Actions 正在自动构建部署" -ForegroundColor Green
    Write-Host "  约 1 分钟后刷新：https://moyan896.github.io" -ForegroundColor Green
    Write-Host "================================================" -ForegroundColor Green
} else {
    Write-Host "[推送未完成] 退出码：$code，请将上方报错提示发给助手排查。" -ForegroundColor Red
}

Write-Host ""
Read-Host "按回车键关闭窗口"
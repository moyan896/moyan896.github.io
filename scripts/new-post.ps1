[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8
Set-Location (Split-Path -Parent $PSScriptRoot)

$wbNode = 'C:\Users\moyan\.workbuddy\binaries\node\versions\22.22.2-6'
if (Test-Path "$wbNode\node.exe") { $env:PATH = "$wbNode;$env:PATH" }

npm run new
Write-Host ""
Read-Host "按回车键关闭窗口"
param([switch]$Launch)
$ErrorActionPreference = 'Stop'
$node = (Get-Command node.exe -CommandType Application | Select-Object -First 1).Source
if ([version](& $node -p 'process.versions.node') -lt [version]'22.4.0') {
    throw 'Node.js 22.4 or later is required.'
}
if ($Launch) {
    $exe = Join-Path $env:LOCALAPPDATA 'Programs\antigravity\Antigravity.exe'
    if (!(Get-Process -Name Antigravity -ErrorAction SilentlyContinue)) {
        if (!(Test-Path -LiteralPath $exe -PathType Leaf)) { throw "Antigravity not found: $exe" }
        Start-Process -FilePath $exe -ArgumentList '--remote-debugging-address=127.0.0.1','--remote-debugging-port=0'
    } else {
        Write-Host 'Antigravity is running. Attaching without restarting it.'
    }
}
Write-Host 'Mini Games | Ctrl+C to stop, or run Stop.ps1 in another terminal.'
& $node (Join-Path $PSScriptRoot 'host.mjs') start
if ($LASTEXITCODE -ne 0) { throw 'Mini Games failed to start.' }

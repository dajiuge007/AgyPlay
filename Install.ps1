# Check the package and update only the files in the installation list.
param([switch]$Shortcut, [switch]$Quick, [switch]$CheckOnly)
$ErrorActionPreference = 'Stop'
$plugin = 'agy-powertools-mods-mini-games'
$target = Join-Path $HOME ".gemini\config\plugins\$plugin"
$files = @('plugin.json','cdp.mjs','host.mjs','runtime.mjs','mount.mjs','panel.mjs',
           'speed.mjs','themes.mjs','shortcuts.mjs','i18n.mjs','manager.mjs','registry.mjs',
           'arcade.mjs','art.mjs','cascade.mjs','merge.mjs','mines.mjs',
           'play.mjs','snake.mjs','Start.ps1','Stop.ps1','Shortcut.ps1','Uninstall.ps1','README.md')

function ConvertTo-AgyPlayVersion([string]$Value) {
    if ($Value -cnotmatch '^([0-9]+\.[0-9]+\.[0-9]+)(?:-beta\.([0-9]+))?$') {
        throw "Invalid AgyPlay version: $Value"
    }
    # Compare beta numbers numerically and rank the stable release above its betas.
    $revision = if ($Matches[2]) { [int]$Matches[2] } else { [int]::MaxValue }
    return [version]"$($Matches[1]).$revision"
}

foreach ($file in $files) {
    if (!(Test-Path -LiteralPath (Join-Path $PSScriptRoot $file) -PathType Leaf)) { throw "Missing $file" }
}
$installed = Test-Path -LiteralPath $target
if ($Quick) {
    $exe = Join-Path $env:LOCALAPPDATA 'Programs\antigravity\Antigravity.exe'
    if (!(Test-Path -LiteralPath $exe -PathType Leaf)) {
        throw "Install Antigravity Desktop for Windows first. Expected: $exe"
    }
    $node = Get-Command node.exe -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
    if (!$node -or [version](& $node.Source -p 'process.versions.node') -lt [version]'22.4.0') {
        throw 'Install Node.js 22.4 or newer from https://nodejs.org/ and run Install.cmd again.'
    }
    $Shortcut = $true
    $desktop = [Environment]::GetFolderPath('DesktopDirectory')
    $original = Join-Path $desktop 'Antigravity.lnk'
    if ($installed -and (Test-Path -LiteralPath $original -PathType Leaf)) {
        $link = (New-Object -ComObject WScript.Shell).CreateShortcut($original)
        if ($link.TargetPath -eq "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe" -and
            $link.Arguments.EndsWith('"' + (Join-Path $target 'Start.ps1') + '" -Launch -Background')) {
            $Shortcut = $false
        }
    }
}
if ($installed) {
    if (!$Quick) { throw "Already installed: $target. Use Install.cmd to update." }
    if ((Get-Item -LiteralPath $target -Force).Attributes -band [IO.FileAttributes]::ReparsePoint) {
        throw "Unexpected link: $target"
    }
    foreach ($file in $files) {
        $path = Join-Path $target $file
        if (Test-Path -LiteralPath $path) {
            $item = Get-Item -LiteralPath $path -Force
            if ($item.PSIsContainer -or ($item.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
                throw "Unexpected plugin file: $path"
            }
        }
    }
    $current = Get-Content -Raw -LiteralPath (Join-Path $target 'plugin.json') | ConvertFrom-Json
    $package = Get-Content -Raw -LiteralPath (Join-Path $PSScriptRoot 'plugin.json') | ConvertFrom-Json
    if ($current.name -ne $plugin -or (ConvertTo-AgyPlayVersion $current.version) -gt (ConvertTo-AgyPlayVersion $package.version)) {
        throw 'Installation mismatch or newer version already installed. No files were changed.'
    }
}
if ($CheckOnly) { Write-Host 'AgyPlay preflight passed. No files changed.'; return }
if ($Quick -and (Get-Process -Name Antigravity -ErrorAction SilentlyContinue)) {
    throw 'Finish any active tasks, fully exit Antigravity (Ctrl+Q, Quit), then run Install.cmd again.'
}
if ($installed) {
    & (Join-Path $PSScriptRoot 'Stop.ps1')
} else {
    New-Item -ItemType Directory -Path $target | Out-Null
}
foreach ($file in $files) {
    Copy-Item -LiteralPath (Join-Path $PSScriptRoot $file) -Destination $target -ErrorAction Stop
}
Write-Host "Installed in $target"
if ($Shortcut) { & (Join-Path $target 'Shortcut.ps1') }
if ($Quick) {
    $name = if ($Shortcut) { 'Antigravity + AgyPlay' } else { 'Antigravity' }
    Write-Host "Open '$name' on your desktop and look for the gamepad beside the model picker."
} else {
    Write-Host "Start with: & '$target\Start.ps1' -Launch"
}

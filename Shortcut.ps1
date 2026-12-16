# Manage the separate launcher or restore the original Antigravity shortcut.
param([switch]$Remove, [switch]$Original)
$ErrorActionPreference = 'Stop'
$target = Join-Path $HOME '.gemini\config\plugins\agy-powertools-mods-mini-games'
$launcher = Join-Path $target 'Start.ps1'
$exe = Join-Path $env:LOCALAPPDATA 'Programs\antigravity\Antigravity.exe'
$desktop = [Environment]::GetFolderPath('DesktopDirectory')
$powershell = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
$options = '-NoProfile -NonInteractive -WindowStyle Hidden'
$command = ' -File "' + $launcher + '" -Launch -Background'
$legacy = $options + $command
$arguments = $options + ' -ExecutionPolicy RemoteSigned' + $command
if (!$Remove) {
    foreach ($file in @($launcher, $exe, $powershell)) {
        if (!(Test-Path -LiteralPath $file -PathType Leaf)) { throw "Missing $file" }
    }
}
$shell = New-Object -ComObject WScript.Shell
$locations = [ordered]@{ Desktop = $desktop }
$name = 'Antigravity + AgyPlay.lnk'
if ($Original) {
    $name = 'Antigravity.lnk'
    $locations['Programs'] = [Environment]::GetFolderPath('Programs')
    $locations['TaskBar'] = Join-Path $env:APPDATA 'Microsoft\Internet Explorer\Quick Launch\User Pinned\TaskBar'
    $data = Join-Path $HOME '.gemini\antigravity\plugin_data\agy-powertools-mods-mini-games'
    if (Test-Path -LiteralPath $data) {
        if ((Get-Item -LiteralPath $data -Force).Attributes -band [IO.FileAttributes]::ReparsePoint) { throw "Unexpected link: $data" }
    } elseif (!$Remove) {
        [void][IO.Directory]::CreateDirectory($data)
    }
}
foreach ($key in $locations.Keys) {
    $path = Join-Path $locations[$key] $name
    $exists = Test-Path -LiteralPath $path -PathType Leaf
    if (!$exists -and ($Original -or $Remove)) { continue }
    if ($exists -and ((Get-Item -LiteralPath $path -Force).Attributes -band [IO.FileAttributes]::ReparsePoint)) {
        throw "Unexpected link: $path"
    }
    $link = $shell.CreateShortcut($path)
    $ours = $link.TargetPath -eq $powershell -and $link.Arguments -in @($arguments, $legacy)
    if ($Original) {
        $backup = Join-Path $data "Antigravity.$key.original.lnk"
        if ($Remove -and !$ours) { continue }
        if ((Test-Path -LiteralPath $backup) -and ((Get-Item -LiteralPath $backup -Force).Attributes -band [IO.FileAttributes]::ReparsePoint)) {
            throw "Unexpected link: $backup"
        }
        if ($Remove) {
            $saved = $shell.CreateShortcut($backup)
            if ($saved.TargetPath -ne $exe -or $saved.Arguments) { throw "Missing or invalid backup: $backup" }
            Copy-Item -LiteralPath $backup -Destination $path -Force
            Write-Host "Restored: $path"
            continue
        }
        if ($ours) { continue }
        if ($link.TargetPath -ne $exe -or $link.Arguments) {
            Write-Warning "Keeping customized shortcut: $path"
            continue
        }
        if (!(Test-Path -LiteralPath $backup)) { [IO.File]::Copy($path, $backup) }
        if ((Get-FileHash -LiteralPath $path).Hash -ne (Get-FileHash -LiteralPath $backup).Hash) {
            throw "Shortcut differs from previous backup: $backup"
        }
    } elseif ($exists -and !$ours) {
        if ($Remove) { continue }
        throw "Keeping unrelated shortcut: $path. Rename it before retrying."
    } elseif ($Remove) {
        Remove-Item -LiteralPath $path
        continue
    }
    $link.TargetPath = $powershell
    $link.Arguments = $arguments
    $link.WorkingDirectory = $target
    $link.IconLocation = "$exe,0"
    $link.Description = 'Launch Antigravity with AgyPlay Mini Games'
    $link.Save()
    Write-Host "Configured: $path"
}

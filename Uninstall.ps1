# Remove known plugin files and leave saves and unrelated files in place.
$ErrorActionPreference = 'Stop'
$plugin = 'agy-powertools-mods-mini-games'
$target = Join-Path $HOME ".gemini\config\plugins\$plugin"
if (!(Test-Path -LiteralPath $target)) { Write-Host 'Not installed.'; return }
$directory = Get-Item -LiteralPath $target -Force
if ($directory.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'Refusing to remove a link.' }
if ($directory.FullName -ne [IO.Path]::GetFullPath($target)) { throw 'Unexpected plugin directory.' }
$manifest = Get-Content -Raw -LiteralPath (Join-Path $target 'plugin.json') | ConvertFrom-Json
if ($manifest.name -ne $plugin) { throw 'Plugin id mismatch.' }
& (Join-Path $PSScriptRoot 'Shortcut.ps1') -Original -Remove
& (Join-Path $PSScriptRoot 'Stop.ps1')
& (Join-Path $PSScriptRoot 'Shortcut.ps1') -Remove
foreach ($name in @('plugin.json','cdp.mjs','host.mjs','runtime.mjs','mount.mjs','panel.mjs',
                    'speed.mjs','themes.mjs','shortcuts.mjs','i18n.mjs','manager.mjs','registry.mjs',
                    'arcade.mjs','art.mjs','cascade.mjs','merge.mjs','mines.mjs',
                    'play.mjs','snake.mjs','Start.ps1','Stop.ps1','Shortcut.ps1','Uninstall.ps1','README.md')) {
    $path = Join-Path $target $name
    if (Test-Path -LiteralPath $path -PathType Leaf) { Remove-Item -LiteralPath $path }
}
if (!(Get-ChildItem -LiteralPath $target -Force)) { [IO.Directory]::Delete($target) }
Write-Host 'Uninstalled. Game data and any extra files were preserved.'

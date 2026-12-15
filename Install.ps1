$ErrorActionPreference = 'Stop'
$plugin = 'agy-powertools-mods-mini-games'
$target = Join-Path $HOME ".gemini\config\plugins\$plugin"
$files = @('plugin.json','cdp.mjs','host.mjs','runtime.mjs','mount.mjs','panel.mjs',
           'speed.mjs','themes.mjs','shortcuts.mjs','i18n.mjs','manager.mjs','registry.mjs',
           'arcade.mjs','art.mjs','cascade.mjs','merge.mjs','mines.mjs',
           'play.mjs','snake.mjs','Start.ps1','Stop.ps1','Uninstall.ps1','README.md')
foreach ($file in $files) {
    if (!(Test-Path -LiteralPath (Join-Path $PSScriptRoot $file) -PathType Leaf)) { throw "Missing $file" }
}
if (Test-Path -LiteralPath $target) {
    throw "Already exists: $target. Run its Uninstall.ps1 before reinstalling. Scores are preserved."
}
New-Item -ItemType Directory -Path $target | Out-Null
foreach ($file in $files) {
    Copy-Item -LiteralPath (Join-Path $PSScriptRoot $file) -Destination $target -ErrorAction Stop
}
Write-Host "Installed in $target"
Write-Host "Start with: & '$target\Start.ps1' -Launch"

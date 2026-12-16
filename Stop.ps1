# Ask the running host to detach the plugin and confirm shutdown.
$ErrorActionPreference = 'Stop'
& node.exe (Join-Path $PSScriptRoot 'host.mjs') stop
if ($LASTEXITCODE -ne 0) { throw 'Unable to confirm shutdown.' }

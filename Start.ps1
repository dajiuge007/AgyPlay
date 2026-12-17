# Start the host and optionally launch Antigravity with a local debugging port.
param([switch]$Launch, [switch]$Background)
$ErrorActionPreference = 'Stop'
try {
    $hostFile = Join-Path $PSScriptRoot 'host.mjs'
    if ($Launch) {
        $exe = Join-Path $env:LOCALAPPDATA 'Programs\antigravity\Antigravity.exe'
        if (!(Test-Path -LiteralPath $exe -PathType Leaf)) { throw "Antigravity not found: $exe" }
        # Sidecar helpers can outlive the desktop. Always pass the flags on shortcut
        # activation and let Electron forward a second launch to an existing window.
        $window = Get-Process -Name Antigravity -ErrorAction SilentlyContinue |
            Where-Object { $_.MainWindowHandle -ne [IntPtr]::Zero }
        if ($Background -or !$window) {
            $flags = '--remote-debugging-address=127.0.0.1 --remote-debugging-port=0'
            $previousConsole = $env:ELECTRON_NO_ATTACH_CONSOLE
            # A PowerShell launcher breaks the shell's native shortcut-to-process association.
            # Supply the installed shortcut's AppUserModelID before Electron creates any windows.
            try {
                # Closing the launcher's console must not terminate the desktop.
                $env:ELECTRON_NO_ATTACH_CONSOLE = '1'
                $appId = 'electron.app.Antigravity'
                $shell = New-Object -ComObject Shell.Application
                foreach ($folder in @("$env:APPDATA\Microsoft\Internet Explorer\Quick Launch\User Pinned\TaskBar", [Environment]::GetFolderPath('Programs'))) {
                    $dir = $shell.NameSpace($folder)
                    if (!$dir) { continue }
                    $item = $dir.ParseName('Antigravity.lnk')
                    if (!$item) { continue }
                    $id = $item.ExtendedProperty('System.AppUserModel.ID')
                    if ($id) { $appId = $id; break }
                }
                if (!('AgyPlay.DesktopLauncher' -as [type])) {
                    Add-Type -TypeDefinition @'
using System;
using System.ComponentModel;
using System.Runtime.InteropServices;
using System.Text;

namespace AgyPlay {
    public static class DesktopLauncher {
        [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
        struct StartupInfo {
            public int size;
            public string reserved, desktop, title;
            public int x, y, width, height, columns, rows, attributes, flags;
            public short show, reservedSize;
            public IntPtr reservedPtr, input, output, error;
        }
        [StructLayout(LayoutKind.Sequential)]
        struct ProcessInfo {
            public IntPtr process, thread;
            public int processId, threadId;
        }
        [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
        static extern bool CreateProcess(string exe, StringBuilder command, IntPtr processAttributes,
            IntPtr threadAttributes, bool inherit, int flags, IntPtr environment, string directory,
            ref StartupInfo startup, out ProcessInfo process);
        [DllImport("kernel32.dll")]
        static extern bool CloseHandle(IntPtr handle);

        public static void Start(string exe, string args, string appId) {
            const int STARTF_TITLEISAPPID = 0x1000;
            var startup = new StartupInfo { size = Marshal.SizeOf(typeof(StartupInfo)),
                title = appId, flags = STARTF_TITLEISAPPID };
            var command = new StringBuilder("\"" + exe + "\" " + args);
            ProcessInfo info;
            if (!CreateProcess(exe, command, IntPtr.Zero, IntPtr.Zero, false, 0, IntPtr.Zero,
                    System.IO.Path.GetDirectoryName(exe), ref startup, out info))
                throw new Win32Exception(Marshal.GetLastWin32Error());
            CloseHandle(info.thread);
            CloseHandle(info.process);
        }
    }
}
'@
                }
                [AgyPlay.DesktopLauncher]::Start($exe, $flags, $appId)
            } catch {
                Write-Warning "Taskbar grouping unavailable: $($_.Exception.Message)"
                Start-Process -FilePath $exe -WindowStyle Normal -ArgumentList $flags
            } finally {
                $env:ELECTRON_NO_ATTACH_CONSOLE = $previousConsole
            }
        }
    }
    $node = (Get-Command node.exe -CommandType Application | Select-Object -First 1).Source
    if ([version](& $node -p 'process.versions.node') -lt [version]'22.4.0') {
        throw 'Node.js 22.4 or later is required.'
    }
    if ($Launch) {
        & $node $hostFile check
        if ($LASTEXITCODE -ne 0) {
            throw 'AgyPlay could not connect. When your tasks are finished, fully quit Antigravity (Ctrl+Q, Quit), then use the AgyPlay launcher again.'
        }
    }
    if ($Background) {
        $process = Start-Process -FilePath $node -WorkingDirectory $PSScriptRoot -ArgumentList 'host.mjs','start' -WindowStyle Hidden -PassThru
        if ($process.WaitForExit(800) -and $process.ExitCode -ne 0) { throw 'Mini Games failed to start.' }
    } else {
        Write-Host 'Mini Games | Ctrl+C to stop, or run Stop.ps1 in another terminal.'
        & $node $hostFile start
        if ($LASTEXITCODE -ne 0) { throw 'Mini Games failed to start.' }
    }
} catch {
    if ($Background) {
        $shell = New-Object -ComObject WScript.Shell
        [void]$shell.Popup($_.Exception.Message, 30, 'AgyPlay', 48)
    }
    throw
}

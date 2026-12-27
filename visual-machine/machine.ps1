# Visual machine runner for Windows. Needs only Chrome or Edge: no Node, Python or ffmpeg.
#   machine.ps1 plan     -Project <dir> -File brief.json        ranked routes: safe, bold, wild
#   machine.ps1 lint     -Project <dir> -File storyboard.json   reading time, rhythm, operations
#   machine.ps1 sheet    -Project <dir> -File storyboard.json   contact sheet PNG, plus layout checks
#   machine.ps1 audience -Project <dir> -File panel.json        weighted score and gates
#   machine.ps1 film     -Project <dir> -File storyboard.json -Quality draft|hd|4k -Out film.mp4
#   machine.ps1 atlas    -Project <dir> [-Style swiss] [-Format tall] [-Ids closure,scale]
param(
  [Parameter(Mandatory, Position = 0)][ValidateSet('plan', 'lint', 'sheet', 'audience', 'film', 'atlas')][string]$Mode,
  [Parameter(Mandatory)][string]$Project,
  [string]$File, [string]$Out, [ValidateSet('draft', 'hd', '4k')][string]$Quality = '4k',
  [string]$Style, [string]$Format, [string]$Ids, [string]$At, [int]$Per = 3, [switch]$Force, [int]$TimeoutMinutes = 45
)
$ErrorActionPreference = 'Stop'
$kit = Split-Path -Parent $PSScriptRoot
$proj = (Resolve-Path $Project).Path
$outDir = Join-Path $proj 'out'; New-Item -ItemType Directory -Force $outDir | Out-Null
$browser = @("$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe", "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $browser) { throw 'Chrome or Edge is required.' }

$listener = $null
foreach ($try in 1..20) { $port = Get-Random -Minimum 20000 -Maximum 60000; $listener = New-Object Net.HttpListener; $listener.Prefixes.Add("http://127.0.0.1:$port/"); try { $listener.Start(); break } catch { $listener = $null } }
if (-not $listener) { throw 'No free local port.' }
$token = [guid]::NewGuid().ToString('N')   # only the page we open knows this path
$prof = Join-Path ([IO.Path]::GetTempPath()) "vm-$token"
$enc = { param($s) [uri]::EscapeDataString($s) }
$qs = "mode=$Mode&quality=$Quality&per=$Per"
foreach ($p in @(@('file', $File), @('out', $Out), @('style', $Style), @('format', $Format), @('ids', $Ids), @('at', $At))) { if ($p[1]) { $qs += "&$($p[0])=" + (& $enc $p[1]) } }
if ($Force) { $qs += '&force=1' }
$url = "http://127.0.0.1:$port/$token/k/visual-machine/render.html?$qs"
$mime = @{ '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'; '.json' = 'application/json'; '.png' = 'image/png'; '.jpg' = 'image/jpeg'; '.jpeg' = 'image/jpeg'; '.webp' = 'image/webp'; '.svg' = 'image/svg+xml'; '.mp3' = 'audio/mpeg'; '.wav' = 'audio/wav'; '.m4a' = 'audio/mp4' }
$result = $null; $proc = $null
try {
  $proc = Start-Process $browser -PassThru -WindowStyle Hidden -ArgumentList '--headless=new', "--user-data-dir=`"$prof`"", '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--ignore-gpu-blocklist', '--js-flags=--max-old-space-size=6144', "`"$url`""
  $limit = (Get-Date).AddMinutes($TimeoutMinutes)
  $task = $listener.GetContextAsync()
  while ($null -eq $result) {
    if (-not $task.Wait(1000)) { if ((Get-Date) -gt $limit) { throw 'Timed out.' }; if ($proc.HasExited) { throw 'The browser closed before finishing.' }; continue }
    $c = $task.Result; $task = $listener.GetContextAsync(); $rq = $c.Request; $rs = $c.Response
    try {
      $path = [uri]::UnescapeDataString($rq.Url.AbsolutePath); $rs.StatusCode = 404
      if ($path.StartsWith("/$token/")) {
        $rel = $path.Substring($token.Length + 2)
        if ($rq.HttpMethod -eq 'POST') {
          $rs.StatusCode = 200
          if ($rel -like 'save/*') {
            $name = [IO.Path]::GetFileName($rel.Substring(5)); if ($name -notmatch '\.(png|mp4|json)$') { $rs.StatusCode = 400 } else { $fs = [IO.File]::Create((Join-Path $outDir $name)); try { $rq.InputStream.CopyTo($fs, 1MB) } finally { $fs.Close() } }
          } else {
            $body = (New-Object IO.StreamReader($rq.InputStream, [Text.Encoding]::UTF8)).ReadToEnd()
            if ($rel -eq 'done') { $result = $body } elseif ($rel -eq 'log') { [Console]::Error.WriteLine($body) }
          }
        } else {
          $root = if ($rel.StartsWith('k/')) { $kit } elseif ($rel.StartsWith('p/')) { $proj } else { $null }
          if ($root) {
            $full = [IO.Path]::GetFullPath((Join-Path $root $rel.Substring(2)))
            $ext = [IO.Path]::GetExtension($full).ToLower()
            if ($full.StartsWith($root + '\') -and $mime.ContainsKey($ext) -and (Test-Path -LiteralPath $full -PathType Leaf)) {
              $b = [IO.File]::ReadAllBytes($full); $rs.StatusCode = 200; $rs.ContentType = $mime[$ext]; $rs.Headers.Add('Cache-Control', 'no-store'); $rs.ContentLength64 = $b.Length; $rs.OutputStream.Write($b, 0, $b.Length)
            }
          }
        }
      }
    } catch { [Console]::Error.WriteLine("request failed: $($_.Exception.Message)") } finally { try { $rs.Close() } catch {} }
  }
} finally {
  if ($proc -and -not $proc.HasExited) { try { $ErrorActionPreference = 'SilentlyContinue'; & taskkill.exe /PID $proc.Id /T /F 2>$null | Out-Null } catch {} }
  $listener.Stop(); Start-Sleep -Milliseconds 400
  try { Remove-Item -LiteralPath $prof -Recurse -Force -ErrorAction Stop } catch {}
}
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$result

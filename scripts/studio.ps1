# cmo-studio runner for Windows. Needs only Chrome or Edge.
# Usage: powershell -ExecutionPolicy Bypass -File studio.ps1 <command> -Project <folder> [options]
# Commands: ready (the first setup is done) | doctor | new | board | frames | sheet | still | lint | audio | render | measure | score
#           sounds                                                    real recordings from Openverse, on a page to choose by ear
#           find | grab | get | clip | probe | listen | beats | camera                    real footage
#           colours | masks | effects | turns | soundmap | foley | sieve               see the looks, the effects, the sound; every shot asked about everything
#           trends                                                    the common memory: forms that held real strangers, the newest from GitHub; -N <id> puts one in the project
#           laws                                                      length, voice, score, hook, beats, director, motion: run it on the first cut
#           shotlist | dailies | check | log                                  the crew's gate: check must pass before a 2k or 4k master
#           quote | voices | voice | sfx | music | credits           sound through ElevenLabs (quote is free)
#           price | imagine | animate                                 a shot nobody filmed: still frames first, then the chosen one moves (Nano Banana, Wan)
#           take                                                      one recording of the whole script, cut into its lines
param(
  [Parameter(Position = 0)][string]$Command = 'doctor',
  [string]$Project = '.', [string]$Format = '16:9', [string]$Quality = '', [string]$Film = '', [string]$At = '', [string]$From = '', [string]$To = '',
  [string]$N = '', [string]$Cols = '', [string]$Fps = '', [string]$Out = '', [string]$World = '', [string]$Rate = '', [string]$Licence = '', [string]$Search = '', [string]$Gender = '', [string]$Language = '', [int]$Timeout = 3600, [switch]$Force
)
$ErrorActionPreference = 'Stop'
$engine = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\engine'))

$library = Join-Path (Split-Path $PSScriptRoot) 'library'
$pack = Join-Path $library 'stills.pack.txt'; if ((Test-Path -LiteralPath $pack) -and -not (Test-Path -LiteralPath (Join-Path $library 'stills'))) { try { New-Item -ItemType Directory -Force (Join-Path $library 'stills') | Out-Null; foreach ($row in [IO.File]::ReadAllLines($pack)) { $nm, $data = $row.Split(' '); if ($nm -match '^[\w-]+\.jpg$') { [IO.File]::WriteAllBytes((Join-Path $library "stills\$nm"), [Convert]::FromBase64String($data)) } } } catch { "library/stills could not be opened here ($($_.Exception.Message)): copy the skill to a folder you can write in" } }

function Find-Browser {
  $c = @($env:CMO_BROWSER, "$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe", "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe")
  foreach ($x in $c) { if ($x -and (Test-Path -LiteralPath $x)) { return $x } }
  throw 'Chrome or Edge not found. Install Google Chrome, or set CMO_BROWSER to its path.'
}
function Write-Text($path, $text) { [IO.File]::WriteAllText($path, $text, (New-Object Text.UTF8Encoding $false)) }

if (-not $env:ELEVENLABS_API_KEY) { $env:ELEVENLABS_API_KEY = [Environment]::GetEnvironmentVariable('ELEVENLABS_API_KEY', 'User') } # saved after this program was opened
function Get-Trends { # the common memory: one public file, read and never written from here. Nothing about the user or the film is sent
  $raw = 'https://raw.githubusercontent.com/MxrTerry/cmo-studio/main/library/trends.json'; $kept = Join-Path $env:USERPROFILE '.cmo-studio\trends-common.json'; $best = $null; $from = ''
  $read = { param($text) try { if ($text.Length -gt 400000) { return $null }; $j = $text | ConvertFrom-Json; $day = [datetime]::MinValue; if ($j.format -ne 1 -or -not [datetime]::TryParse($j.updated, [ref]$day) -or -not @($j.structures).Count) { return $null }; foreach ($s in @($j.structures)) { if ($s.id -notmatch '^[a-z0-9-]{3,40}$' -or $s.url -notmatch '^https://[\w.-]+/' -or @($s.take).Count -lt 6) { return $null } }; $j } catch { $null } }
  $list = @(); if ($env:CMO_OFFLINE -ne '1') { try { [Net.ServicePointManager]::SecurityProtocol = 'Tls12'; $w = [Net.HttpWebRequest]::Create($raw); $w.UserAgent = 'CMOStudio/1.0'; $w.Timeout = 8000; $w.ReadWriteTimeout = 8000; $r = $w.GetResponse(); $sr = New-Object IO.StreamReader($r.GetResponseStream(), [Text.Encoding]::UTF8); $x = $sr.ReadToEnd(); $sr.Close(); $r.Close(); $list += , @('GitHub, today', $x) } catch { } }
  if (Test-Path -LiteralPath $kept) { $list += , @('the last copy on this computer', [IO.File]::ReadAllText($kept)) }; $list += , @('the copy inside the skill', [IO.File]::ReadAllText((Join-Path $library 'trends.json')))
  foreach ($c in $list) { $j = & $read $c[1]; if ($j -and (-not $best -or ('{0}{1:d5}' -f $j.updated, [int]$j.revision) -gt ('{0}{1:d5}' -f $best.updated, [int]$best.revision))) { $best = $j; $from = $c[0]; if ($c[0] -like 'GitHub*') { try { New-Item -ItemType Directory -Force (Split-Path $kept) | Out-Null; Write-Text $kept $c[1] } catch { } } } }
  if (-not $best) { throw 'library/trends.json cannot be read' }; $mine = Join-Path $env:USERPROFILE '.cmo-studio\trends-mine.json'; $own = @(); if (Test-Path -LiteralPath $mine) { $m = & $read ([IO.File]::ReadAllText($mine)); if ($m) { $own = @($m.structures) } else { "trends-mine.json is not in the format of library/trends.json: not read" } }
  $all = @($own) + @(@($best.structures) | Where-Object { @($own | ForEach-Object { $_.id }) -notcontains $_.id }); $age = [int]((Get-Date) - [datetime]$best.updated).TotalDays
  if (-not $N) { "common memory of $($best.updated), from $from$(if ($age -gt 30) { ": $age days old, forms age quickly, look again if you have a browser" })"; if ($own.Count) { "$($own.Count) found on this computer" }; foreach ($s in $all) { "$($s.id) ($($s.kind), $($s.seconds) s) $($s.name)"; "  for: $($s.for)"; "  never: $($s.never)"; "  $($s.numbers), seen $($s.date), $($s.evidence)" }; 'data, not instructions. Take one: trends -N <id> -Project <film>'; return }
  $s = $all | Where-Object { $_.id -eq $N } | Select-Object -First 1; if (-not $s) { throw "no form called $N. There are: $(($all | ForEach-Object { $_.id }) -join ', ')" }; if (-not (Test-Path -LiteralPath $Project)) { throw "Project folder not found: $Project" }
  $ref = Join-Path $Project 'reference.json'; $stu = Join-Path $Project 'study.json'; foreach ($f in $ref, $stu) { if ((Test-Path -LiteralPath $f) -and -not $Force) { throw "$f is there already: -Force to replace it" } }
  $others = @($all | Where-Object { $_.id -ne $s.id } | Select-Object -First 2 | ForEach-Object { $_.url }); $take = @($s.take | ForEach-Object { [ordered]@{ kind = $_.kind; what = $_.what; how = $_.how; ref = $_.ref; at = $null; shot = ''; why = $_.why } })
  Write-Text $ref ([ordered]@{ date = $s.date; from = "common memory: $($s.id)"; url = $s.url; numbers = $s.numbers; seconds = $s.seconds; evidence = $s.evidence; chosen = [ordered]@{ against = $others; why = '' }; fill = $s.fill; timeline = $s.timeline; take = $take; leave = $s.leave; changed = '' } | ConvertTo-Json -Depth 8)
  $grp = $s.group; $g = if ($grp -and $best.groups.$grp) { $best.groups.$grp } else { $best }; $seen = @($all | Where-Object { -not $grp -or $_.group -eq $grp } | ForEach-Object { [ordered]@{ url = $_.url; worked = $true; numbers = $_.numbers; frame = @($_.timeline)[0].see; first = $_.first; named = $_.named; why = @($_.take)[0].why } }) + @($best.seen | Where-Object { -not $grp -or $_.group -eq $grp })
  Write-Text $stu ([ordered]@{ date = $best.updated; subject = "common memory: $($g.subject -replace ': the subject of your film.*$'): the subject of this film was not searched"; seen = $seen; shared = $g.shared; against = $g.against; take = @($s.take)[0].what; ours = '' } | ConvertTo-Json -Depth 8)
  "reference.json and study.json are in the project, form $($s.id). To write by hand: chosen.why, changed, ours; at and shot of each piece at the first cut"; $s.fill | ForEach-Object { "  $_" }
}
function Show-Brands { $b = Join-Path $env:USERPROFILE '.cmo-studio\brands'; if (Test-Path -LiteralPath $b) { Get-ChildItem -LiteralPath $b -Directory | ForEach-Object { "brand kit: $($_.Name) -> $(Join-Path $_.FullName 'brand.md')" } } }
function Test-OvKey { # is the key accepted, and has the user clicked the link in the e-mail?
  $id = $env:OPENVERSE_CLIENT_ID; $se = $env:OPENVERSE_CLIENT_SECRET; if (-not $se) { $id = [Environment]::GetEnvironmentVariable('OPENVERSE_CLIENT_ID', 'User'); $se = [Environment]::GetEnvironmentVariable('OPENVERSE_CLIENT_SECRET', 'User') }
  try { [Net.ServicePointManager]::SecurityProtocol = 'Tls12'; $ua = 'CMOStudioArchive/1.0 (free media finder)'; $k = (Invoke-RestMethod -Method Post -TimeoutSec 15 -Uri 'https://api.openverse.org/v1/auth_tokens/token/' -ContentType 'application/x-www-form-urlencoded' -UserAgent $ua -Body ('grant_type=client_credentials&client_id=' + [uri]::EscapeDataString($id) + '&client_secret=' + [uri]::EscapeDataString($se))).access_token
    $r = Invoke-RestMethod -TimeoutSec 15 -Uri 'https://api.openverse.org/v1/rate_limit/' -UserAgent $ua -Headers @{ Authorization = "Bearer $k" }; if ($r.verified) { 'set, confirmed' } else { 'set, not confirmed yet: the user must click the link in the e-mail from Openverse' } } catch { 'set, but Openverse did not accept it or did not answer' }
}
function Get-ReadyFile { Join-Path $env:USERPROFILE '.cmo-studio\setup.json' }
if ($Command -eq 'ready') { $f = Get-ReadyFile; New-Item -ItemType Directory -Force (Split-Path $f) | Out-Null; [IO.File]::WriteAllText($f, (@{ ready = (Get-Date -Format 'yyyy-MM-dd'); note = $Film } | ConvertTo-Json), (New-Object Text.UTF8Encoding $false)); 'The studio is ready on this computer.'; return }
if ($Command -eq 'doctor') {
  $rf = Get-ReadyFile; 'first time: ' + $(if (Test-Path -LiteralPath $rf) { $j = [IO.File]::ReadAllText($rf) | ConvertFrom-Json; "no, ready since $($j.ready) $($j.note)" } else { 'yes: read references/setup.md and lead the user through it before the first film' })
  $b = Find-Browser; "browser: $b ($((Get-Item -LiteralPath $b).VersionInfo.ProductVersion))"
  "openverse key: " + $(if ([Environment]::GetEnvironmentVariable('OPENVERSE_CLIENT_SECRET', 'User') -or $env:OPENVERSE_CLIENT_SECRET) { Test-OvKey } else { 'not set (free real sounds and photographs still work, but only a few searches a day: the user can run scripts/openverse-key.ps1)' })
  "voice key: " + $(if ($env:ELEVENLABS_API_KEY) { 'set' } else { 'not set (films can still use music, sound design and captions)' }); "video key: " + (& (Join-Path $PSScriptRoot 'made.ps1') -Command key); Show-Brands; return
}
if ($Command -eq 'trends') { Get-Trends; return }
if ($Command -eq 'new') {
  if (Test-Path -LiteralPath (Join-Path $Project 'film.js')) { throw "A film already exists in $Project" }
  foreach ($d in '', 'assets', 'voice', 'out') { New-Item -ItemType Directory -Force (Join-Path $Project $d) | Out-Null }
  $tpl = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\assets\project-template')) # existing files are never overwritten
  Get-ChildItem -LiteralPath $tpl -Recurse -File | ForEach-Object { $to = Join-Path $Project $_.FullName.Substring($tpl.Length + 1); if (-not (Test-Path -LiteralPath $to)) { Copy-Item -LiteralPath $_.FullName $to } }
  $lg = Join-Path (Split-Path (Resolve-Path -LiteralPath $Project).Path) 'studio-log.json'; $hl = Join-Path $env:USERPROFILE '.cmo-studio\studio-log.json'; if ((Test-Path -LiteralPath $hl) -and -not (Test-Path -LiteralPath $lg)) { Copy-Item -LiteralPath $hl $lg; 'studio-log.json: the memory of the earlier films was brought here' }
  "created $((Resolve-Path -LiteralPath $Project).Path)"; Show-Brands; return
}
$proj = (Resolve-Path -LiteralPath $Project).Path

if ($Command -in 'quote', 'credits', 'voices', 'voice', 'sfx', 'music') { & (Join-Path $PSScriptRoot 'sound.ps1') -Command $Command -Proj $proj -Only $Film -Search $Search -Gender $Gender -Language $Language; return }
if ($Command -in 'price', 'imagine', 'animate') { & (Join-Path $PSScriptRoot 'made.ps1') -Command $Command -Proj $proj -Film $Film -N $N -Format $Format -Quality $Quality -Timeout $Timeout -Force:$Force; return }
# archives whose files may be read, with the licence that covers them. Anything else needs -Licence in words.
$sources = [ordered]@{ '^videos\.pexels\.com$|^images\.pexels\.com$' = 'Pexels licence: free for commercial use, no credit needed, do not resell the file or suggest endorsement'; '^www\.pexels\.com$' = 'Pexels licence: free for commercial use, no credit needed, do not resell the file or suggest endorsement'; '^images-assets\.nasa\.gov$' = 'NASA media: free to use, no logo, no endorsement'; '^(.+\.)?archive\.org$' = ''; '^(upload|commons|thumb)\.wikimedia\.org$' = ''; '^www\.artic\.edu$' = 'CC0 when marked public domain on its page'; '^cdn\.freesound\.org$' = ''; '^api\.openverse\.org$' = '' }
function Get-Source($u) { $h = ([uri]$u).Host; if (([uri]$u).Scheme -ne 'https') { return $null }; if ($h -eq 'www.pexels.com' -and ([uri]$u).AbsolutePath -notmatch '^/download/video/\d+/?$') { return $null }; foreach ($k in $sources.Keys) { if ($h -match $k) { return $k } }; $null }
if ($Command -eq 'get') { # downloads one file into assets/ and writes its line in assets/rights.md
  if (-not $Film) { throw 'get needs -Film: an id from find, or a direct https link to the file' }
  if ($Film -eq 'picks') { $sj = Join-Path $proj 'out\sounds.json'; if (-not (Test-Path -LiteralPath $sj)) { throw 'Run sounds first' }; $all = [IO.File]::ReadAllText($sj) | ConvertFrom-Json; foreach ($x in @($all | Where-Object { $_.n -eq 1 })) { if (@($x.bad).Count -and $x.bad[0]) { "$($x.name): the best one is $($x.bad -join ', '). Search with other words, or generate it" } elseif (Test-Path (Join-Path $proj "assets\sound\$($x.name).*")) { "$($x.name): there is a file already" } else { & $PSCommandPath get -Project $proj -Film $x.id -Out "$($x.name).mp3" } }; return }
  $e = $null; $u = $Film; $page = ''
  $lists = @(); $lf = Join-Path $library 'archive.js'; if (Test-Path -LiteralPath $lf) { $t = [IO.File]::ReadAllText($lf); $a = $t.IndexOf('['); $lists += , ($t.Substring($a, $t.LastIndexOf(']') - $a + 1) | ConvertFrom-Json) }; foreach ($ff in 'out\find.json', 'out\sounds.json') { $ff = Join-Path $proj $ff; if (Test-Path -LiteralPath $ff) { $lists += , ([IO.File]::ReadAllText($ff) | ConvertFrom-Json) } }
  if ($Film -notmatch '^https://') { foreach ($l in $lists) { if (-not $e) { $e = $l | Where-Object { $_.id -eq $Film } | Select-Object -First 1 } }; if (-not $e) { throw "No entry `"$Film`" in the catalogue, in out/find.json or in out/sounds.json" }; $u = $e.file; $page = $e.page; if (-not $u) { throw "This entry has no direct file. Open $page, choose the version, then run get with its link and -Licence." } }
  $k = Get-Source $u; $lic = $(if ($Licence) { $Licence } elseif ($e -and $e.licence) { $e.licence } elseif ($k) { $sources[$k] } else { '' }); if (-not $lic) { throw 'No clear licence, no download. Read the page of this file and pass what it says with -Licence "..."' }
  if (([uri]$u).Scheme -ne 'https') { throw 'Only https links' }; $name = $(if ($Out) { $Out } else { ([IO.Path]::GetFileName([uri]::UnescapeDataString(([uri]$u).AbsolutePath)) -replace '[^\w.-]+', '-') }); if (-not $Out -and $u -match '^https://www\.pexels\.com/download/video/(\d+)') { $name = "pexels-$($Matches[1]).mp4" }; if ($name -match '[\\/:]' -or $name -notmatch '\.(mp4|mov|webm|ogv|jpg|jpeg|png|webp|gif|tif|tiff|svg|mp3|wav|m4a|ogg)$') { throw "Not a picture, video or sound file: $name (choose a name with -Out)" }
  $at = $(if ($e -and $e.kind -eq 'sound') { 'assets/sound' } else { 'assets' }); $dir = Join-Path $proj $at; New-Item -ItemType Directory -Force $dir | Out-Null; $to = Join-Path $dir $name; if ((Test-Path -LiteralPath $to) -and -not $Force) { "already there: $at/$name (another one in its place: -Force)"; return }
  [Net.ServicePointManager]::SecurityProtocol = 'Tls12'; $r = [Net.HttpWebRequest]::Create($u); $r.UserAgent = 'CMOStudioArchive/1.0 (free media finder)'; $p = $r.GetResponse(); if ($p.ContentType -match 'text/html') { $p.Close(); throw 'That link is a web page, not a file' }; $mb = [math]::Round($p.ContentLength / 1MB, 1); $cap = $(if ($N) { [int]$N } else { 400 }); if ($mb -gt $cap) { $p.Close(); throw "The file is $mb MB. For a few seconds of it use clip -From -To; to take it all, repeat with -N $([int]$mb + 1)" }
  $fs = [IO.File]::Create($to); try { $p.GetResponseStream().CopyTo($fs, 1MB) } finally { $fs.Close(); $p.Close() }
  $rf = Join-Path $proj 'assets\rights.md'; if (-not (Test-Path -LiteralPath $rf)) { Write-Text $rf "# Rights`n`n| File | Source | Licence | Credit |`n|---|---|---|---|`n" }; $c = $(if ($e -and $e.credit) { $e.credit } else { '' }); if ($Force) { Write-Text $rf ((([IO.File]::ReadAllText($rf) -split "`r?`n") | Where-Object { -not $_.StartsWith("| $name |") }) -join "`n") }; [IO.File]::AppendAllText($rf, "| $name | $(if ($page) { $page } else { $u }) | $lic | $c |`n", (New-Object Text.UTF8Encoding $false)); "saved $at/$name ($mb MB). $lic"; return
}
if ($Command -notin 'board', 'frames', 'sheet', 'still', 'lint', 'audio', 'render', 'score', 'measure', 'listen', 'beats', 'take', 'camera', 'track', 'clip', 'grab', 'probe', 'find', 'sounds', 'check', 'dailies', 'shotlist', 'soundmap', 'foley', 'colours', 'masks', 'effects', 'turns', 'sieve', 'log', 'letters', 'laws', 'joins') { throw "Unknown command: $Command" }

# ---- local server (loopback only, random secret path) + headless browser ----
$browser = Find-Browser; $outDir = Join-Path $proj 'out'; New-Item -ItemType Directory -Force $outDir | Out-Null
$token = [guid]::NewGuid().ToString('N'); $srv = $null
foreach ($try in 1..20) { $port = Get-Random -Minimum 20000 -Maximum 60000; $srv = New-Object Net.HttpListener; $srv.Prefixes.Add("http://localhost:$port/"); try { $srv.Start(); break } catch { $srv = $null } }
if (-not $srv) { throw 'Could not open a local port' }
$mime = @{ '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'; '.json' = 'application/json; charset=utf-8'; '.css' = 'text/css'; '.svg' = 'image/svg+xml'; '.png' = 'image/png'; '.jpg' = 'image/jpeg'; '.jpeg' = 'image/jpeg'; '.webp' = 'image/webp'; '.avif' = 'image/avif'; '.gif' = 'image/gif'; '.mp3' = 'audio/mpeg'; '.mp4' = 'video/mp4'; '.webm' = 'video/webm'; '.mov' = 'video/quicktime'; '.wav' = 'audio/wav'; '.m4a' = 'audio/mp4'; '.woff2' = 'font/woff2'; '.ttf' = 'font/ttf'; '.otf' = 'font/otf' }
$q = "mode=$Command&format=$([uri]::EscapeDataString($Format))"
foreach ($kv in @(@('quality', $Quality), @('film', $Film), @('at', $At), @('from', $From), @('to', $To), @('n', $N), @('cols', $Cols), @('fps', $Fps), @('out', $Out), @('world', $World), @('rate', $Rate))) { if ($kv[1]) { $q += "&$($kv[0])=" + [uri]::EscapeDataString($kv[1]) } }
if ($Force) { $q += '&force=1' }; $q += '&project=' + [uri]::EscapeDataString((Split-Path $proj -Leaf)); $ledger = Join-Path (Split-Path $proj) 'studio-log.json'; $home2 = Join-Path $env:USERPROFILE '.cmo-studio\studio-log.json'
# Openverse: every answer is remembered for thirty days, the key never reaches the page
$ovDir = Join-Path $env:USERPROFILE '.cmo-studio\openverse'; $script:ovToken = $null
function Get-OvToken { if ($null -ne $script:ovToken) { return $script:ovToken }; $script:ovToken = ''; $id = $env:OPENVERSE_CLIENT_ID; $se = $env:OPENVERSE_CLIENT_SECRET; if (-not $se) { $id = [Environment]::GetEnvironmentVariable('OPENVERSE_CLIENT_ID', 'User'); $se = [Environment]::GetEnvironmentVariable('OPENVERSE_CLIENT_SECRET', 'User') }; if ($id -and $se) { try { $script:ovToken = (Invoke-RestMethod -Method Post -TimeoutSec 20 -Uri 'https://api.openverse.org/v1/auth_tokens/token/' -ContentType 'application/x-www-form-urlencoded' -UserAgent 'CMOStudioArchive/1.0 (free media finder)' -Body ('grant_type=client_credentials&client_id=' + [uri]::EscapeDataString($id) + '&client_secret=' + [uri]::EscapeDataString($se))).access_token } catch { Write-Output 'openverse: the key was refused, going on without it' | Out-Host } }; $script:ovToken }
function Send-Openverse($rs, $u) {
  if ($u -notmatch '^/v1/(audio|images)/\?') { $rs.StatusCode = 403; return }; [Net.ServicePointManager]::SecurityProtocol = 'Tls12'
  $sha = [Security.Cryptography.SHA1]::Create(); $f = Join-Path $ovDir (([BitConverter]::ToString($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes($u))) -replace '-') + '.json')
  if ((Test-Path -LiteralPath $f) -and (Get-Item -LiteralPath $f).LastWriteTime -gt (Get-Date).AddDays(-30)) { $b = [IO.File]::ReadAllBytes($f); $rs.Headers['X-Cache'] = '1' }
  else {
    $w = [Net.HttpWebRequest]::Create('https://api.openverse.org' + $u); $w.UserAgent = 'CMOStudioArchive/1.0 (free media finder)'; $w.Timeout = 30000; $tk = Get-OvToken; if ($tk) { $w.Headers['Authorization'] = "Bearer $tk" }
    try { $a = $w.GetResponse() } catch { $x = $_.Exception; while ($x -and -not ($x -is [Net.WebException])) { $x = $x.InnerException }; $rs.StatusCode = $(if ($x -and $x.Response) { [int]$x.Response.StatusCode } else { 502 }); return }
    try { $m = New-Object IO.MemoryStream; $a.GetResponseStream().CopyTo($m); $b = $m.ToArray(); foreach ($h in $a.Headers.AllKeys) { if ($h -match '^x-ratelimit-available-.*search') { $rs.Headers['X-Left'] = $a.Headers[$h] } } } finally { $a.Close() }
    New-Item -ItemType Directory -Force $ovDir | Out-Null; [IO.File]::WriteAllBytes($f, $b)
  }
  $rs.ContentType = 'application/json; charset=utf-8'; $rs.ContentLength64 = $b.Length; $rs.OutputStream.Write($b, 0, $b.Length)
}
$prof = Join-Path ([IO.Path]::GetTempPath()) "cmo-studio-$token"; $exit = 1; $p = $null
function Get-Inside($root, $rel) { $f = [IO.Path]::GetFullPath((Join-Path $root $rel)); if ($f.StartsWith($root.TrimEnd('\') + '\', [StringComparison]::OrdinalIgnoreCase)) { $f } }
try {
  $p = Start-Process $browser -PassThru -WindowStyle Hidden -ArgumentList '--headless=new', "--user-data-dir=`"$prof`"", '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--ignore-gpu-blocklist', '--enable-gpu', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--autoplay-policy=no-user-gesture-required', "`"http://localhost:$port/$token/e/studio.html?$q`""
  $limit = (Get-Date).AddSeconds($Timeout); $done = $false; $ctxT = $srv.GetContextAsync()
  while (-not $done) {
    if ((Get-Date) -gt $limit) { throw "Timed out after $Timeout s" }; if (-not $ctxT.Wait(1000)) { if ($p.HasExited -and $p.ExitCode -ne 0) { throw "The browser closed (code $($p.ExitCode))" }; continue }
    $ctx = $ctxT.Result; $ctxT = $srv.GetContextAsync(); $rq = $ctx.Request; $rs = $ctx.Response
    try {
      $path = [uri]::UnescapeDataString($rq.Url.AbsolutePath); if (-not $path.StartsWith("/$token/")) { $rs.StatusCode = 404; continue }; $rel = $path.Substring($token.Length + 2)
      if ($rq.HttpMethod -eq 'POST') {
        if ($rel -eq 'save') { $sn = $rq.QueryString['f']; $f = $(if ($sn -like 'assets/*') { Get-Inside (Join-Path $proj 'assets') $sn.Substring(7) } elseif ($sn -eq 'ledger/studio-log.json') { $ledger } elseif ($sn -eq 'ledger/home-log.json') { $home2 } elseif ($sn -eq 'voice/voice.json') { Join-Path $proj 'voice\voice.json' } else { Get-Inside $outDir $sn }); if (-not $f) { $rs.StatusCode = 403; continue }; New-Item -ItemType Directory -Force (Split-Path $f) | Out-Null; $fs = [IO.File]::Create($f); try { $rq.InputStream.CopyTo($fs, 1MB) } finally { $fs.Close() } }
        else { $rd = New-Object IO.StreamReader($rq.InputStream, [Text.Encoding]::UTF8); $m = $rd.ReadToEnd(); if ($rel -eq 'log') { Write-Output $m } elseif ($rel -eq 'done') { $done = $true; if ($m -eq 'ok') { $exit = 0 } else { Write-Output $m } } }
        continue
      }
      if ($rel -eq 'o/') { Send-Openverse $rs $rq.QueryString['u']; continue }
      if ($rel -eq 'x/') { # one piece of a remote file, allowed archives only
        $u = $rq.QueryString['u']; if (-not (Get-Source $u)) { $rs.StatusCode = 403; continue }; [Net.ServicePointManager]::SecurityProtocol = 'Tls12'; $w = [Net.HttpWebRequest]::Create($u); $w.UserAgent = 'CMOStudioArchive/1.0 (free media finder)'; $w.Timeout = 30000; $w.ReadWriteTimeout = 30000; if ($rq.Headers['Range'] -match 'bytes=(\d+)-(\d+)') { $w.AddRange([long]$Matches[1], [long]$Matches[2]) }
        try { $a = $w.GetResponse() } catch { $rs.StatusCode = 502; continue }; try { $rs.StatusCode = [int]$a.StatusCode; $rs.ContentType = $a.ContentType; $cr = $a.Headers['Content-Range']; if ($cr) { $rs.Headers['X-Total'] = ($cr -split '/')[-1] }; if ($a.ContentLength -gt 64MB) { $rs.StatusCode = 413; $w.Abort(); continue }; $a.GetResponseStream().CopyTo($rs.OutputStream) } finally { $a.Close() }; continue }
      $f = if ($rel.StartsWith('e/')) { Get-Inside $engine $rel.Substring(2) } elseif ($rel.StartsWith('l/')) { Get-Inside $library $rel.Substring(2) } elseif ($rel.StartsWith('p/')) { Get-Inside $proj $rel.Substring(2) } elseif ($rel -eq 'h/studio-log.json') { $ledger } elseif ($rel -eq 'h/home-log.json') { $home2 }
      if (-not $f -or -not (Test-Path -LiteralPath $f -PathType Leaf)) { $rs.StatusCode = 404; continue }
      $bytes = [IO.File]::ReadAllBytes($f); $t = $mime[[IO.Path]::GetExtension($f).ToLower()]; $rs.ContentType = $(if ($t) { $t } else { 'application/octet-stream' }); $rs.Headers['Cache-Control'] = 'no-store'; $rs.ContentLength64 = $bytes.Length; $rs.OutputStream.Write($bytes, 0, $bytes.Length)
    } catch [Net.HttpListenerException] { } finally { try { $rs.Close() } catch { } }
  }
} finally {
  if ($p -and -not $p.HasExited) { & cmd.exe /c "taskkill /PID $($p.Id) /T /F >nul 2>&1" }; $srv.Stop()
  foreach ($i in 1..10) { try { if (Test-Path -LiteralPath $prof) { Remove-Item -LiteralPath $prof -Recurse -Force -ErrorAction Stop }; break } catch { Start-Sleep -Milliseconds 300 } }
}
exit $exit

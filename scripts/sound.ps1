# Voices, effects and music through ElevenLabs, from one file: voice/score.json (or the older voice/lines.json).
# Called by studio.ps1: quote (free, no key) | credits | voices | voice | sfx | music
param([string]$Command, [string]$Proj, [string]$Only = '', [string]$Search = '', [string]$Gender = '', [string]$Language = '')
$ErrorActionPreference = 'Stop'; [Net.ServicePointManager]::SecurityProtocol = 'Tls12'; $inv = [Globalization.CultureInfo]::InvariantCulture
$base = 'https://api.elevenlabs.io'; if ($env:CMO_SOUND_TEST -match '^http://localhost:\d+$') { $base = $env:CMO_SOUND_TEST } # tests only, never another host
function Get-Key { if (-not $env:ELEVENLABS_API_KEY) { throw 'ELEVENLABS_API_KEY is not set. The user sets it in their own terminal or system settings; never in chat, never in a file.' }; @{ 'xi-api-key' = $env:ELEVENLABS_API_KEY } }
function Write-Text($path, $text) { [IO.File]::WriteAllText($path, $text, (New-Object Text.UTF8Encoding $false)) }
function Send-Json($path, $body, $file) {
  $a = @{ Method = 'Post'; Uri = "$base$path"; Headers = (Get-Key); ContentType = 'application/json; charset=utf-8'; Body = [Text.Encoding]::UTF8.GetBytes(($body | ConvertTo-Json -Depth 9)) }; $ProgressPreference = 'SilentlyContinue'
  try { if ($file) { Invoke-WebRequest @a -UseBasicParsing -OutFile $file } else { Invoke-RestMethod @a } } catch { $m = $_.Exception.Message; if ($_.ErrorDetails) { $m += ' ' + $_.ErrorDetails.Message } elseif ($_.Exception.Response) { try { $m += ' ' + (New-Object IO.StreamReader($_.Exception.Response.GetResponseStream())).ReadToEnd() } catch { } }; throw "ElevenLabs refused: $($m.Substring(0, [Math]::Min(500, $m.Length)))" }
}
if ($Command -eq 'credits') { $s = Invoke-RestMethod -Uri "$base/v1/user/subscription" -Headers (Get-Key); "plan $($s.tier): $($s.character_count) used of $($s.character_limit)"; return }
if ($Command -eq 'voices') {
  $q = '/v2/voices?page_size=100'; foreach ($p in @(@('search', $Search), @('gender', $Gender), @('language', $Language))) { if ($p[1]) { $q += "&$($p[0])=" + [uri]::EscapeDataString($p[1]) } }
  $r = Invoke-RestMethod -Uri "$base$q" -Headers (Get-Key); $r.voices | ForEach-Object { $l = $_.labels; '{0} | {1} | {2} | {3}' -f $_.voice_id, $_.name, $(if ($l) { ($l.PSObject.Properties | ForEach-Object { $_.Value }) -join ', ' }), $_.preview_url }; if ($r.has_more) { 'There are more: narrow the search.' }; return
}
$dir = Join-Path $Proj 'voice'; $f = Join-Path $dir 'score.json'; if (-not (Test-Path -LiteralPath $f)) { $f = Join-Path $dir 'lines.json' }; if (-not (Test-Path -LiteralPath $f)) { throw 'voice/score.json not found: the sound author writes it (crafts/sound-author.md)' }
$c = [IO.File]::ReadAllText($f, [Text.Encoding]::UTF8) | ConvertFrom-Json; $lines = @($c.lines | Where-Object { $_ }); $sfx = @($c.sfx | Where-Object { $_ }); $model = $(if ($c.model_id) { $c.model_id } else { 'eleven_v4' })
$seen = @{}; foreach ($x in $lines + $sfx) { if ($x.id -notmatch '^[\w-]+$') { throw "Bad id: $($x.id)" }; if ($seen[$x.id]) { throw "Id used twice: $($x.id)" }; $seen[$x.id] = 1 }
function Get-Spoken($l) { if ($l.perform) { [string]$l.perform } else { [string]$l.text } }
function Get-Plain($t) { ((($t -replace '\[[^\]]*\]', ' ') -replace "[^\p{L}\p{N}]+", ' ').Trim()).ToLower() }
function Get-Voice($l) { $w = $(if ($l.who) { $l.who } else { 'narrator' }); $v = $(if ($l.voice_id) { $l.voice_id } elseif ($c.cast -and $c.cast.$w) { $c.cast.$w.voice_id } else { $c.voice_id }); $v }

function Get-Verdict { # the film direction board must have approved exactly these words (agents/direction-board.md)
  if (-not $lines.Count) { return '' }; $dj = Join-Path $Proj 'direction.json'; if (-not (Test-Path -LiteralPath $dj)) { return 'the film direction board has not judged this script (agents/direction-board.md, direction.json)' }
  $d = [IO.File]::ReadAllText($dj, [Text.Encoding]::UTF8) | ConvertFrom-Json; if ($d.verdict -ne 'APPROVED') { return "the film direction board said $($d.verdict): no voice for this script" }; if (@($d.vetoes | Where-Object { $_ }).Count) { return 'the film direction board has an open veto' }
  if ((Get-Plain ([string]$d.words)) -ne (Get-Plain (($lines | ForEach-Object { $_.text }) -join ' '))) { return 'the words changed after the film direction board approved them: ask the board again' }; ''
}

if ($Command -eq 'quote') { # what it costs and what is wrong, before anyone spends anything
  $chars = 0; $bad = @(); $rate = $(if ($model -match 'flash|turbo|conversational') { .04 } else { .08 }); foreach ($l in $lines) {
    $s = Get-Spoken $l; $chars += $s.Length; $n = @((Get-Plain $l.text).Split(' ') | Where-Object { $_ }).Count; $sec = $n / 2.5; $gap = 0; foreach ($g in @($l.gaps)) { if ($g) { $gap += [double]@($g)[1] } }
    if ((Get-Plain $s) -ne (Get-Plain $l.text)) { $bad += "$($l.id): the performed words differ from the caption words" }; if (-not $l.emotion -or -not $l.intent) { $bad += "$($l.id): no emotion or no intent, the voice will read instead of speaking" }
    if ($l.max -and ($sec + $gap) -gt [double]$l.max * 1.08) { $bad += "$($l.id): about $(($sec + $gap).ToString('0.0', $inv))s with pauses, the shot has $($l.max)s: cut words, do not speed up" }; if (([regex]::Matches($s, '\[')).Count -gt 3) { $bad += "$($l.id): more than three directions in one line, they fight each other" }; if ($s -match '<break') { $bad += "$($l.id): this model ignores break tags; use gaps" }; if (-not (Get-Voice $l)) { $bad += "$($l.id): no voice chosen yet" }
    '{0} | {1} words | {2}s | {3}' -f $l.id, $n, ($sec + $gap).ToString('0.0', $inv), $l.emotion }
  if ($c.cast) { foreach ($p in $c.cast.PSObject.Properties) { if (-not $p.Value.why) { $bad += "cast $($p.Name): no reason written for this voice" } } } elseif ($lines.Count) { $bad += 'no casting card' }
  $v = Get-Verdict; if ($v) { $bad += $v }
  $es = 0.0; foreach ($x in $sfx) { if (-not $x.prompt) { $bad += "$($x.id): no prompt" }; $d = $(if ($x.seconds) { [double]$x.seconds } else { 3 }); if ($d -lt .5 -or $d -gt 30) { $bad += "$($x.id): effects last 0.5 to 30 s" }; $es += $d }; $ms = 0.0; if ($c.music) { if ($c.music.plan) { foreach ($k in $c.music.plan) { $ms += [double]$k.seconds; if ([double]$k.seconds -lt 3) { $bad += 'music: every section lasts at least 3 s' } } } else { $ms = [double]$c.music.seconds } }
  $cost = $chars / 1000 * $rate + $es / 60 * .12 + $ms / 60 * .15; "voice $chars characters, effects $($es.ToString('0.0', $inv))s, music $($ms.ToString('0', $inv))s: about `$$($cost.ToString('0.00', $inv)) per take at the public API prices read in December 2026 (plans count credits instead)"
  if ($bad.Count) { "$($bad.Count) to fix:"; $bad | ForEach-Object { "- $_" } } else { 'Ready: ask the user before generating.' }; return
}
function Add-Right($name, $what) { $rf = Join-Path $Proj 'assets\rights.md'; if (-not (Test-Path -LiteralPath $rf)) { Write-Text $rf "# Rights`n`n| File | Source | Licence | Credit |`n|---|---|---|---|`n" }; if (-not (Select-String -LiteralPath $rf -SimpleMatch "$name" -Quiet)) { [IO.File]::AppendAllText($rf, "| $name | ElevenLabs, generated for this film ($what) | terms of the user's own plan: WRITE THE LICENCE: name the plan | |`n", (New-Object Text.UTF8Encoding $false)) } }
if ($Command -eq 'voice') {
  $v = Get-Verdict; if ($v) { throw $v }
  $res = @(); $old = @{}; $vj = Join-Path $dir 'voice.json'; if (Test-Path -LiteralPath $vj) { foreach ($o in ([IO.File]::ReadAllText($vj) | ConvertFrom-Json)) { $old[$o.id] = $o } }
  for ($i = 0; $i -lt $lines.Count; $i++) { $l = $lines[$i]; $s = Get-Spoken $l; $voice = Get-Voice $l; if ($voice -notmatch '^[A-Za-z0-9]+$') { throw "No valid voice for line $($l.id): fill cast in score.json" }; $mp3 = Join-Path $dir "$($l.id).mp3"; $o = $old[$l.id]
    if ((Test-Path -LiteralPath $mp3) -and $o -and $o.perform -eq $s -and $o.voice_id -eq $voice -and $Only -ne $l.id) { $res += $o; "voice $($l.id): unchanged, not generated again"; continue }; if ($Only -and $Only -ne $l.id -and $o) { $res += $o; continue }
    if (Test-Path -LiteralPath $mp3) { $n = 1; while (Test-Path -LiteralPath (Join-Path $dir "$($l.id).take$n.mp3")) { $n++ }; Move-Item -LiteralPath $mp3 (Join-Path $dir "$($l.id).take$n.mp3") }
    $st = [ordered]@{ stability = $(if ($null -ne $l.stability) { $l.stability } elseif ($c.voice_settings.stability) { $c.voice_settings.stability } else { .45 }); similarity_boost = $(if ($c.voice_settings.similarity_boost) { $c.voice_settings.similarity_boost } else { .75 }) }; $body = [ordered]@{ text = $s; model_id = $model; voice_settings = $st }; if ($c.language -and $model -ne 'eleven_multilingual_v2') { $body.language_code = $c.language }; if ($null -ne $l.seed) { $body.seed = [int]$l.seed }
    if ($i -gt 0) { $body.previous_text = [string]$lines[$i - 1].text }; if ($i + 1 -lt $lines.Count) { $body.next_text = [string]$lines[$i + 1].text }
    $r = Send-Json "/v1/text-to-speech/$voice/with-timestamps?output_format=mp3_44100_128" $body $null; [IO.File]::WriteAllBytes($mp3, [Convert]::FromBase64String($r.audio_base64)); Add-Right "voice/$($l.id).mp3" 'voice'
    $a = $r.alignment; $words = @(); $w = ''; $t0 = 0.0; $t1 = 0.0; $in = $false; if ($a) { for ($k = 0; $k -lt $a.characters.Count; $k++) { $ch = [string]$a.characters[$k]; if ($ch -eq '[') { $in = $true }; if ($in -or $ch -match '\s') { if ($w) { $words += [ordered]@{ w = $w; s = $t0; e = $t1 }; $w = '' }; if ($ch -eq ']') { $in = $false }; continue }; if (-not $w) { $t0 = [double]$a.character_start_times_seconds[$k] }; $w += $ch; $t1 = [double]$a.character_end_times_seconds[$k] }; if ($w) { $words += [ordered]@{ w = $w; s = $t0; e = $t1 } }; $words = @($words | Where-Object { $_.w -match '[\p{L}\p{N}]' }) }
    $clean = @([string]$l.text -split '\s+' | Where-Object { $_ -match '[\p{L}\p{N}]' }); if ($clean.Count -eq $words.Count) { for ($k = 0; $k -lt $words.Count; $k++) { $words[$k].w = $clean[$k] } } # captions keep the written form, not the shouted one
    $e = $(if ($words.Count) { $words[-1].e } else { 0 }); $pace = $(if ($e) { $words.Count / ($e - $words[0].s) } else { 0 }); $res += [ordered]@{ id = $l.id; file = "$($l.id).mp3"; text = $l.text; perform = $s; voice_id = $voice; dur = $e; words = $words; gaps = @($l.gaps | Where-Object { $_ }) }; "voice $($l.id): $($e.ToString('0.00', $inv))s, $($pace.ToString('0.0', $inv)) words a second" + $(if (-not $words.Count) { ' (no word times came back: captions need a transcript)' }) + $(if ($l.max -and $e -gt [double]$l.max) { "  LONGER than its $($l.max)s" })
    Write-Text $vj (ConvertTo-Json @($res + @($lines[($i + 1)..($lines.Count)] | Where-Object { $_ -and $old[$_.id] } | ForEach-Object { $old[$_.id] })) -Depth 6) }
  return
}
$cd = Join-Path $Proj 'assets\sound'; New-Item -ItemType Directory -Force $cd | Out-Null
if ($Command -eq 'sfx') { foreach ($x in $sfx) { $n = "$($x.id).mp3"; $to = Join-Path $cd $n; if ((Test-Path -LiteralPath $to) -and $Only -ne $x.id) { "effect $($x.id): already there"; continue }; if ($Only -and $Only -ne $x.id) { continue }; $b = [ordered]@{ text = [string]$x.prompt; model_id = 'eleven_text_to_sound_v3'; loop = [bool]$x.loop; prompt_influence = $(if ($null -ne $x.influence) { $x.influence } else { .5 }) }; if ($x.seconds) { $b.duration_seconds = $x.seconds }; Send-Json '/v1/sound-generation?output_format=mp3_44100_128' $b $to; Add-Right "sound/$n" 'effect'; "effect $($x.id): saved assets/sound/$n" }; return }
if ($Command -eq 'music') { $m = $c.music; if (-not $m) { throw 'No music in score.json' }; $n = $(if ($m.id) { "$($m.id).mp3" } else { 'music.mp3' }); $to = Join-Path $cd $n; if ((Test-Path -LiteralPath $to) -and -not $Only) { "music: already there (assets/sound/$n)"; return }; $b = [ordered]@{ model_id = 'music_v2_5' }
  if ($m.plan) { $b.composition_plan = @{ chunks = @($m.plan | ForEach-Object { [ordered]@{ text = [string]$_.text; duration_ms = [int]([double]$_.seconds * 1000); positive_styles = @($_.like); negative_styles = @($_.not) } }) } } else { $b.prompt = [string]$m.prompt; $b.music_length_ms = [int]([double]$m.seconds * 1000); $b.force_instrumental = $(if ($null -ne $m.instrumental) { [bool]$m.instrumental } else { $true }) }
  Send-Json '/v1/music?output_format=auto' $b $to; Add-Right "sound/$n" 'music'; "music: saved assets/sound/$n"; return }
throw "Unknown sound command: $Command"

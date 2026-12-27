# Generated shots, straight from the source: cheap still frames first (Nano Banana, Google), then only the chosen one moves (Wan, Alibaba). BytePlus can do both instead.
# price    what the plan in camera.json would cost: free, sends nothing
# imagine  -Film <shot> -N 3      small still frames -> out/made/<shot>-1.jpg ...
# animate  -Film <shot>           the frame in made.picked becomes a clip -> assets/made-<shot>.mp4
# Nothing is sent without the user's yes and a ceiling in camera.json (made.agreed, made.ceiling, in USD). Every cost goes to made.json.
param([string]$Command, [string]$Proj, [string]$Film = '', [string]$N = '', [string]$Format = '16:9', [string]$Quality = '', [int]$Timeout = 3600, [switch]$Force)
$ErrorActionPreference = 'Stop'; $ProgressPreference = 'SilentlyContinue'; $inv = [Globalization.CultureInfo]::InvariantCulture
$test = $env:CMO_MADE_TEST -match '^http://(localhost|127\.0\.0\.1):\d+$' # a pretend service on this computer, for tests
$names = @{ google = 'GEMINI_API_KEY'; wan = 'WAN_API_KEY'; ark = 'ARK_API_KEY' }
function Get-Setting($n) { $v = [Environment]::GetEnvironmentVariable($n); if (-not $v) { $v = [Environment]::GetEnvironmentVariable($n, 'User') }; $v }
function Get-Key($by) { Get-Setting $names[$by] }
function Test-Plan { "$(Get-Key 'wan')".StartsWith('sk-sp-') } # Token Plan: a monthly subscription, its key works only on its own address
function Get-Base($by) {
  if ($test) { return "$($env:CMO_MADE_TEST)/$by" }
  if ($by -eq 'google') { return 'https://generativelanguage.googleapis.com/v1beta' }; if ($by -eq 'ark') { return 'https://ark.ap-southeast.bytepluses.com/api/v3' }
  if (Test-Plan) { return 'https://token-plan.ap-southeast-1.maas.aliyuncs.com/api/v1' }
  $h = "$(Get-Setting 'WAN_HOST')"; if ($h -notmatch '^[\w-]+\.(ap-southeast-1|eu-central-1|us-east-1|ap-northeast-1|cn-hongkong)\.maas\.aliyuncs\.com$') { throw 'This Wan key is pay as you go and needs WAN_HOST, the address of the workspace. The user runs scripts/video-key.ps1 again' }; "https://$h/api/v1"
}
function Send-Api($by, $method, $path, $body) {
  $k = Get-Key $by; if (-not $k) { throw "$($names[$by]) is not set. The user runs scripts/video-key.ps1 in their own terminal; the key never goes in chat or in a file." }
  $h = $(if ($by -eq 'google') { @{ 'x-goog-api-key' = $k; 'Api-Revision' = '2026-05-20' } } else { @{ Authorization = "Bearer $k" } }); if ($path -like '*/video-synthesis') { $h['X-DashScope-Async'] = 'enable' }
  $a = @{ Method = $method; Uri = (Get-Base $by) + $path; Headers = $h; TimeoutSec = 300; UserAgent = 'CMOStudio/1.0' }; if ($body) { $a.Body = [Text.Encoding]::UTF8.GetBytes($body); $a.ContentType = 'application/json' }
  try { Invoke-RestMethod @a } catch {
    $x = $_; $code = $(if ($x.Exception.Response) { [int]$x.Exception.Response.StatusCode } else { 0 }); $m = $(if ($x.ErrorDetails) { $x.ErrorDetails.Message } elseif ($code) { try { (New-Object IO.StreamReader($x.Exception.Response.GetResponseStream())).ReadToEnd() } catch { '' } } else { $x.Exception.Message })
    try { $j = $m | ConvertFrom-Json; if ($j.error) { $m = "$($j.error.code): $($j.error.message)" } elseif ($j.code) { $m = "$($j.code): $($j.message)" } } catch { }
    throw "$($by.ToUpper()) $code $($m.Substring(0, [math]::Min(400, $m.Length)))"
  }
}
[Net.ServicePointManager]::SecurityProtocol = 'Tls12'
if ($Command -eq 'key') { # for doctor: free questions only
  $ask = @{ google = '/models?pageSize=1'; wan = '/tasks/00000000-0000-0000-0000-000000000000'; ark = '/contents/generations/tasks?page_num=1&page_size=1' }; $say = @{ google = 'frames (Nano Banana)'; wan = 'movement (Wan)'; ark = 'BytePlus' }; $out = @()
  foreach ($by in 'google', 'wan', 'ark') {
    if (-not (Get-Key $by)) { if ($by -ne 'ark') { $out += "$($say[$by]) not set" }; continue }; $s = 'set, accepted'
    try { $null = Send-Api $by 'GET' $ask[$by] $null } catch { $e = "$_"; if ($e -match 'WAN_HOST') { $s = 'set, but WAN_HOST is missing' } elseif ($e -match ' 40[13] |API_KEY_INVALID|API key not valid|InvalidApiKey') { $s = 'set, but refused' } elseif ($by -eq 'wan' -and $e -match '^WAN 4') { $s = 'set, not refused' } else { $s = 'set, could not be checked now' } }
    if ($by -eq 'wan' -and (Test-Plan)) { $s += ' (monthly plan)' }; $out += "$($say[$by]) $s"
  }
  return ($out -join '; ') + $(if ((Get-Key 'wan') -and -not (Get-Key 'google')) { '. The frames come from Qwen Image, with the same Alibaba key' } elseif (-not (Get-Key 'ark') -and -not (Get-Key 'wan')) { '. Without them films use real footage and graphics; to let the directors generate a missing shot the user can run scripts/video-key.ps1' })
}
$models = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'made-models.json')) | ConvertFrom-Json
$cj = Join-Path $Proj 'camera.json'; if (-not (Test-Path -LiteralPath $cj)) { throw 'camera.json is missing: the directors plan the film first' }
$plan = [IO.File]::ReadAllText($cj) | ConvertFrom-Json; $rows = @($plan.shots | Where-Object { $_.made })
$lf = Join-Path $Proj 'made.json'; $items = New-Object Collections.ArrayList; if (Test-Path -LiteralPath $lf) { foreach ($i in ([IO.File]::ReadAllText($lf) | ConvertFrom-Json).items) { [void]$items.Add($i) } }
function Save-Ledger { [IO.File]::WriteAllText($lf, (ConvertTo-Json -Depth 5 -InputObject @{ unit = 'USD'; items = @($items) }), (New-Object Text.UTF8Encoding $false)) }
function Get-Spent { $s = 0.0; foreach ($i in $items) { if ($i.state -ne 'failed') { $s += [double]$i.usd } }; [math]::Round($s, 3) } # what is still running counts too
function Show-Usd($v) { '$' + ([double]$v).ToString('0.00#', $inv) }
function Show-Clip($p) { if ($p.plan) { 'from the monthly plan, no extra charge' } else { Show-Usd $p.usd } }
function Get-Model($kind, $name) {
  $l = @($models.$kind.PSObject.Properties); if (-not $name) { $m = @($l | Where-Object { Get-Key $_.Value.by })[0]; if (-not $m) { $m = $l[0] }; return $m }
  $m = @($l | Where-Object { $_.Name -eq $name })[0]; if (-not $m) { throw "No price for the model $name. Add it to scripts/made-models.json, from the pages named there" }; $m
}
$area = @{ '480p' = 854 * 480; '720p' = 1280 * 720; '1080p' = 1920 * 1080 }; $q = $(if ($Quality) { $Quality } else { '1080p' })
function Get-Rate($v, $q) { if ($v.by -eq 'ark') { $r = $v.tokens.$q; if ($r) { $area[$q] * 24 / 1024 * $r / 1e6 } } elseif ("$(Get-Setting 'WAN_HOST')" -like '*.ap-southeast-1.*') { $v.singapore.$q } else { $v.second.$q } } # USD a second
function Get-ClipPrice($m) {
  $v = Get-Model 'video' $m.model; $sec = $(if ($m.seconds) { [int]$m.seconds } else { 5 }); if ($sec -lt $v.Value.min -or $sec -gt $v.Value.max) { throw "made.seconds goes from $($v.Value.min) to $($v.Value.max) with $($v.Name), not $sec" }
  $r = Get-Rate $v.Value $q; if (-not $r) { throw "$($v.Name) does not make $q" }; $free = ($v.Value.by -eq 'wan') -and (Test-Plan); @{ model = $v.Name; by = $v.Value.by; sec = $sec; plan = $free; usd = $(if ($free) { 0 } else { [math]::Round($r * $sec, 3) }) }
}
function Get-StillPrice($m) {
  $v = Get-Model 'image' $m.still; $free = ($v.Value.by -eq 'wan') -and (Test-Plan); $one = @($v.Value.usd, $v.Value.ref); if ($v.Value.singapore -and "$(Get-Setting 'WAN_HOST')" -like '*.ap-southeast-1.*') { $one = $v.Value.singapore }
  @{ model = $v.Name; by = $v.Value.by; plan = $free; usd = $(if ($free) { 0 } else { $one[0] + @($m.refs | Where-Object { $_ }).Count * $one[1] }) }
}

if ($Command -eq 'price') {
  if (-not $rows.Count) { 'No shot is planned as generated (a "made" part in camera.json).'; return }; $k = $(if ($N) { [int]$N } else { 3 }); $sum = 0.0; $months = 0; $shots = 0
  foreach ($r in $rows) { $c = Get-ClipPrice $r.made; $s = Get-StillPrice $r.made; $st = $(if ($r.made.start) { 0 } else { $k * $s.usd }); $sum += $st + $c.usd; if ($c.plan) { $months += $c.sec }; if ($s.plan -and -not $r.made.start) { $shots += $k }; "$($r.shot): $(if (-not $r.made.start) { "$k frames $(if ($s.plan) { 'from the monthly plan' } else { Show-Usd $st }), $($s.model) + " })$($c.sec) s in $q $(Show-Clip $c), $($c.model). Why: $($r.made.why)" }
  "Total $(Show-Usd $sum)$(if ($shots) { " and $shots frames" })$(if ($months) { " and $months seconds of the monthly plan" }). With one second attempt for each: $(Show-Usd ($sum * 2))$(if ($months) { " and $($months * 2) seconds" }). Spent so far: $(Show-Usd (Get-Spent)). List prices of $($models.checked), taxes not included."; return
}

if ($Film -notmatch '^[\w-]+$') { throw "$Command needs -Film: the name of the shot in camera.json" }
$row = $plan.shots | Where-Object { $_.shot -eq $Film } | Select-Object -First 1; $m = $(if ($row) { $row.made }); if (-not $m) { throw "The shot $Film has no `"made`" part in camera.json" }
if ($m.why -notin 'missing', 'angle', 'move', 'idea', 'bridge') { throw "$($Film): made.why must be missing, angle, move, idea or bridge" }
if (@($m.tried | Where-Object { "$_".Length -gt 8 }).Count -lt 2) { throw "$($Film): the libraries come first. Write at least two real searches in made.tried" }
$deal = $plan.made; if (-not $deal.agreed -or -not ([double]$deal.ceiling -gt 0)) { throw 'No yes from the user yet. Run price, show the total, and write made.agreed and made.ceiling (USD) in camera.json' }
if ($deal.unit -and $deal.unit -ne 'USD') { throw "The ceiling is in $($deal.unit): here it must be in USD" }
function Test-Ceiling($usd) { $t = (Get-Spent) + $usd; if ($t -gt [double]$deal.ceiling + 0.0005) { throw "Stopped before sending: this costs $(Show-Usd $usd), already spent $(Show-Usd (Get-Spent)), ceiling $(Show-Usd $deal.ceiling). Ask the user, or use another source" } }
function Read-Picture($rel) { $f = [IO.Path]::GetFullPath((Join-Path $Proj $rel)); if (-not $f.StartsWith($Proj.TrimEnd('\') + '\', [StringComparison]::OrdinalIgnoreCase) -or -not (Test-Path -LiteralPath $f)) { throw "Picture not found in the project: $rel" }; $t = @{ '.jpg' = 'jpeg'; '.jpeg' = 'jpeg'; '.png' = 'png'; '.webp' = 'webp' }[[IO.Path]::GetExtension($f).ToLower()]; if (-not $t) { throw "Not a jpg, png or webp: $rel" }; "data:image/$t;base64," + [Convert]::ToBase64String([IO.File]::ReadAllBytes($f)) }
$dir = Join-Path $Proj 'out\made'; New-Item -ItemType Directory -Force $dir | Out-Null

if ($Command -eq 'imagine') {
  if ("$($m.frame)".Length -lt 30) { throw "$($Film): describe the still frame in made.frame (place, subject, distance, angle, lens, light)" }
  $size = @{ '16:9' = '1280x720'; '9:16' = '720x1280'; '1:1' = '960x960'; '4:5' = '864x1080'; '4:3' = '1112x834'; '21:9' = '1470x630' }[$Format]; if (-not $size) { throw "No frame size for $Format" }
  if ($Quality -eq '1080p') { $size = @{ '16:9' = '1920x1080'; '9:16' = '1080x1920'; '1:1' = '1440x1440'; '4:5' = '1296x1620'; '4:3' = '1664x1248'; '21:9' = '2016x864' }[$Format] } # a chosen frame that stays a still
  $k = $(if ($N) { [int]$N } else { 3 }); $have = @($items | Where-Object { $_.shot -eq $Film -and $_.kind -eq 'frame' -and $_.state -eq 'done' }).Count; if ($k -lt 1 -or $have + $k -gt 9) { throw "$($Film): $have frames already, nine at most. Rewrite the idea instead of rolling the dice" }
  $p = Get-StillPrice $m; if (-not (Get-Key $p.by)) { throw "$($names[$p.by]) is not set. The user runs scripts/video-key.ps1 in their own terminal; the key never goes in chat or in a file." }; Test-Ceiling ($p.usd * $k); $refs = @($m.refs | Where-Object { $_ } | ForEach-Object { Read-Picture $_ })
  foreach ($i in ($have + 1)..($have + $k)) {
    if ($p.by -eq 'google') {
      $in = @(@{ type = 'text'; text = "$($m.frame)" }); foreach ($r in $refs) { $c = $r.IndexOf(','); $in += @{ type = 'image'; mime_type = $r.Substring(5, $r.IndexOf(';') - 5); data = $r.Substring($c + 1) } }
      $path = '/interactions'; $b = [ordered]@{ model = $p.model; input = $in; response_format = @{ type = 'image'; mime_type = 'image/jpeg'; aspect_ratio = $Format; image_size = '1K' }; store = $false }
    } elseif ($p.by -eq 'wan') { # one answer, no waiting line
      $path = '/services/aigc/multimodal-generation/generation'; $b = [ordered]@{ model = $p.model; input = @{ messages = @(@{ role = 'user'; content = @(@($refs | ForEach-Object { @{ image = $_ } }) + @{ text = "$($m.frame)" }) }) }; parameters = [ordered]@{ size = $size.Replace('x', '*'); n = 1; prompt_extend = $false; watermark = $false } }
    } else { $path = '/images/generations'; $b = [ordered]@{ model = $p.model; prompt = "$($m.frame)"; size = $size; response_format = 'b64_json'; watermark = $false }; if ($refs.Count) { $b.image = $refs } }
    $e = [pscustomobject]@{ at = (Get-Date -Format 's'); shot = $Film; kind = 'frame'; n = $i; model = $p.model; usd = $p.usd; plan = $p.plan; state = 'sent' }; [void]$items.Add($e); Save-Ledger
    try { $r = Send-Api $p.by 'POST' $path ($b | ConvertTo-Json -Depth 8 -Compress) } catch { if ("$_" -match '^(GOOGLE|WAN|ARK) [1-9]') { $e.state = 'failed'; Save-Ledger }; if ("$_" -match 'insufficient_quota') { throw "$($Film): the monthly plan is used up. Nothing was charged. Wait for the new month, or use another source" }; throw }
    if ($p.by -eq 'google') { $d = @($r.steps | Where-Object { $_.type -eq 'model_output' } | ForEach-Object { $_.content } | Where-Object { $_.type -eq 'image' })[-1].data; $e.usd = [math]::Round((Get-Model 'image' $p.model).Value.usd + [double]$r.usage.total_thought_tokens * 7.5e-6 + [double]$r.usage.total_input_tokens * 1.5e-6, 4) } elseif ($p.by -eq 'wan') {
      $d = $null; $u = @($r.output.choices | ForEach-Object { $_.message.content } | Where-Object { $_.image })[0].image
      if ($u) { $u = [uri]$u; if ($u.Scheme -ne 'https' -and -not ($test -and $u.IsLoopback)) { throw 'The link to the picture is not valid' }; $tmp = Join-Path $dir 'frame.part'; Invoke-WebRequest -UseBasicParsing -Uri $u -OutFile $tmp -TimeoutSec 300; $d = [Convert]::ToBase64String([IO.File]::ReadAllBytes($tmp)); Remove-Item -LiteralPath $tmp }
    } else { $d = @($r.data)[0].b64_json }
    if (-not $d) { $e.state = 'failed'; Save-Ledger; throw "No picture came back for $Film $i. The service may have refused the description: change made.frame" }
    $bytes = [Convert]::FromBase64String($d); $name = "$Film-$i.$(if ($bytes[0] -eq 0xFF) { 'jpg' } else { 'png' })"; [IO.File]::WriteAllBytes((Join-Path $dir $name), $bytes); $e.state = 'done'; Save-Ledger; "out/made/$name  $Format  $(Show-Clip $e)"
  }
  "Look at every frame, then write made.picked in camera.json: { `"n`": 2, `"why`": `"...`" }. Spent $(Show-Usd (Get-Spent)) of $(Show-Usd $deal.ceiling)."; return
}

if ($Command -eq 'animate') {
  $mine = @($items | Where-Object { $_.shot -eq $Film -and $_.kind -eq 'clip' }); $open = @($mine | Where-Object { $_.state -eq 'running' })[0]; $lost = @($mine | Where-Object { $_.state -eq 'sent' })[0]; $made = @($mine | Where-Object { $_.state -eq 'done' }).Count
  if (-not $open) {
    if ($lost -and -not $Force) { throw "$($Film): an earlier request got no answer. It may have been paid: look in the console of the service, then repeat with -Force" }
    if ($made -ge 2) { throw "$($Film): two attempts were made. Go back to the libraries, or ask the user for a phone clip" }; if ($made -and -not $Force) { throw "assets/made-$Film.mp4 is there already. A second and last attempt: -Force" }
    if ("$($m.prompt)".Length -lt 20) { throw "$($Film): describe the one movement in made.prompt" }
    if ($m.start) { $first = Read-Picture $m.start } else {
      if (-not $m.picked -or "$($m.picked.why)".Length -lt 8) { throw "$($Film): first imagine, look at the frames, then write made.picked: { n, why }" }
      $pn = "$Film-$([int]$m.picked.n)"; $pf = @('jpg', 'png' | Where-Object { Test-Path -LiteralPath (Join-Path $dir "$pn.$_") })[0]; if (-not $pf) { throw "The chosen frame is missing: out/made/$pn.jpg" }; if (@($items | Where-Object { $_.shot -eq $Film -and $_.kind -eq 'frame' -and $_.state -eq 'done' }).Count -lt 2) { throw "$($Film): one frame is not a choice. Imagine at least two" }
      $first = Read-Picture "out/made/$pn.$pf" }
    $p = Get-ClipPrice $m; if (-not (Get-Key $p.by)) { throw "$($names[$p.by]) is not set. The user runs scripts/video-key.ps1 in their own terminal; the key never goes in chat or in a file." }; Test-Ceiling $p.usd; $last = $(if ($m.end) { Read-Picture $m.end })
    if ($p.by -eq 'wan') {
      $c = @(@{ type = 'first_frame'; url = $first }); if ($last) { $c += @{ type = 'last_frame'; url = $last } }
      $path = '/services/aigc/video-generation/video-synthesis'; $b = [ordered]@{ model = $p.model; input = @{ prompt = "$($m.prompt)"; media = $c }; parameters = [ordered]@{ reference_task_type = 'auto'; resolution = $q.ToUpper(); ratio = 'adaptive'; duration = $p.sec; audio = $false; watermark = $false } }
    } else {
      $c = @(@{ type = 'text'; text = "$($m.prompt)" }, @{ type = 'image_url'; image_url = @{ url = $first }; role = 'first_frame' }); if ($last) { $c += @{ type = 'image_url'; image_url = @{ url = $last }; role = 'last_frame' } }
      $path = '/contents/generations/tasks'; $b = [ordered]@{ model = $p.model; content = $c; resolution = $q; ratio = 'adaptive'; duration = $p.sec; generate_audio = $false; watermark = $false }
    }
    $open = [pscustomobject]@{ at = (Get-Date -Format 's'); shot = $Film; kind = 'clip'; n = $made + 1; model = $p.model; usd = $p.usd; plan = $p.plan; seconds = $p.sec; quality = $q; id = ''; state = 'sent' }; if ($lost) { $lost.state = 'lost' }; [void]$items.Add($open); Save-Ledger
    try { $r = Send-Api $p.by 'POST' $path ($b | ConvertTo-Json -Depth 6 -Compress) } catch { if ("$_" -match '^(WAN|ARK) [1-9]') { $open.state = 'failed'; Save-Ledger }; if ("$_" -match 'insufficient_quota') { throw "$($Film): the monthly plan is used up. Nothing was charged. Wait for the new month, or use another source" }; throw }
    $open.id = "$(if ($p.by -eq 'wan') { $r.output.task_id } else { $r.id })"; $open.state = 'running'; Save-Ledger; "$($Film): $($p.sec) s in $q asked to $($p.model), $(Show-Clip $p)"
  } else { "$($Film): going on with the clip already asked for, nothing is paid twice" }
  if ($open.id -notmatch '^[\w-]+$') { throw 'The service gave no valid number for the clip' }
  $v = (Get-Model 'video' $open.model).Value; $wan = $v.by -eq 'wan'; $limit = (Get-Date).AddSeconds($Timeout); while ($true) {
    try { $r = Send-Api $v.by 'GET' "$(if ($wan) { '/tasks/' } else { '/contents/generations/tasks/' })$($open.id)" $null } catch { if ("$_" -match '^(WAN|ARK) 4(?!29)') { throw }; $r = $null }
    $st = "$(if ($wan) { $r.output.task_status } else { $r.status })".ToLower(); if ($st -in 'succeeded', 'failed', 'expired', 'cancelled', 'canceled', 'unknown') { break }; if ((Get-Date) -gt $limit) { "Still working. Run the same command again later (within a day): nothing is paid twice"; return }; Start-Sleep -Seconds $(if ($test) { 1 } else { 15 })
  }
  if ($st -eq 'unknown') { $open.state = 'lost'; Save-Ledger; throw "$($Film): the service no longer knows this clip (they are kept for one day). It may have been paid" }
  if ($st -ne 'succeeded') { $open.state = 'failed'; Save-Ledger; $x = $(if ($wan) { $r.output } else { $r.error }); throw "$($Film): the clip was not made ($st $($x.code) $($x.message)). Not charged" }
  $u = [uri]"$(if ($wan) { $r.output.video_url } else { $r.content.video_url })"; if ($u.Scheme -ne 'https' -and -not ($test -and $u.IsLoopback)) { throw 'The link to the clip is not valid' }
  $name = "made-$Film$(if ([int]$open.n -gt 1) { "-$($open.n)" }).mp4"; $to = Join-Path $Proj "assets\$name"; New-Item -ItemType Directory -Force (Split-Path $to) | Out-Null; Invoke-WebRequest -UseBasicParsing -Uri $u -OutFile "$to.part" -TimeoutSec 600; Move-Item -LiteralPath "$to.part" $to -Force
  if ($wan) { if (-not $open.plan -and $r.usage.output_video_duration) { $open.usd = [math]::Round([double]$r.usage.output_video_duration * (Get-Rate $v $open.quality), 3) } } elseif ($r.usage.completion_tokens -and $v.tokens.($open.quality)) { $open.usd = [math]::Round([double]$r.usage.completion_tokens * $v.tokens.($open.quality) / 1e6, 3) }; $open.state = 'done'; Save-Ledger
  $rf = Join-Path $Proj 'assets\rights.md'; if (-not (Test-Path -LiteralPath $rf)) { [IO.File]::WriteAllText($rf, "# Rights`n`n| File | Source | Licence | Credit |`n|---|---|---|---|`n", (New-Object Text.UTF8Encoding $false)) }
  $old = [IO.File]::ReadAllText($rf); if (-not $old.Contains("| $name |")) { [IO.File]::AppendAllText($rf, "$(if ($old -and -not $old.EndsWith("`n")) { "`n" })| $name | $(if ($wan) { 'Alibaba Model Studio' } else { 'BytePlus ModelArk' }), $($open.id) | Generated with $($open.model), $(Get-Date -Format 'yyyy-MM-dd') | |`n", (New-Object Text.UTF8Encoding $false)) }
  "saved assets/$name. $(if ($open.plan) { "$($open.seconds) seconds of the monthly plan" } else { "It cost $(Show-Usd $open.usd)" }). Spent $(Show-Usd (Get-Spent)) of $(Show-Usd $deal.ceiling). Look at it with grab before using it"
}

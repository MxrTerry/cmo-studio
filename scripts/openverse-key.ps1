# A free Openverse key, for more searches a day. The USER runs this in their own terminal, never the assistant:
# it creates a registration in the user's name. The key goes into the user's environment and is never shown.
$ErrorActionPreference = 'Stop'
if ([Environment]::GetEnvironmentVariable('OPENVERSE_CLIENT_SECRET', 'User')) { 'An Openverse key is already saved on this computer.'; return }
'Openverse, free. Terms of service: https://docs.openverse.org/terms_of_service.html'
$mail = (Read-Host 'Your e-mail (Openverse sends a link to confirm it; leave empty to stop)').Trim()
if ($mail -notmatch '^[^@\s]+@[^@\s]+\.[^@\s]+$') { 'Stopped: nothing was sent.'; return }
[Net.ServicePointManager]::SecurityProtocol = 'Tls12'
$body = @{ name = 'Video studio ' + [guid]::NewGuid().ToString('N').Substring(0, 10); description = 'Finds openly licensed sounds and photographs for short films'; email = $mail } | ConvertTo-Json
$r = Invoke-RestMethod -Method Post -Uri 'https://api.openverse.org/v1/auth_tokens/register/' -ContentType 'application/json' -Body ([Text.Encoding]::UTF8.GetBytes($body)) -UserAgent 'CMOStudioArchive/1.0 (free media finder)'
if (-not $r.client_id -or -not $r.client_secret) { throw 'Openverse did not return a key.' }
[Environment]::SetEnvironmentVariable('OPENVERSE_CLIENT_ID', $r.client_id, 'User'); [Environment]::SetEnvironmentVariable('OPENVERSE_CLIENT_SECRET', $r.client_secret, 'User')
'Saved. Now open the e-mail from Openverse and click its link: until then the limit stays the low one.'

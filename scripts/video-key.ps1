# Saves the user's own keys for generated shots: Google (Nano Banana, still frames) and Alibaba (Wan, movement). The USER runs this in their own terminal, never the assistant.
# The keys go into the user's environment: they are not shown, not written in the project, not sent anywhere but to their own service. -Service byteplus for BytePlus instead.
param([ValidateSet('both', 'google', 'wan', 'byteplus')][string]$Service = 'both')
$ErrorActionPreference = 'Stop'; [Net.ServicePointManager]::SecurityProtocol = 'Tls12'
function Read-Key($title, $page) { ''; "$title. The page of the keys: $page" | Out-Host; $s = Read-Host 'Paste the key and press Enter (it stays hidden; leave empty to skip)' -AsSecureString; (New-Object Net.NetworkCredential('', $s)).Password.Trim() }
function Save-Key($name, $key, $url, $headers) {
  $code = 200; $m = ''; try { $null = Invoke-RestMethod -TimeoutSec 20 -Uri $url -Headers $headers } catch { $code = $(if ($_.Exception.Response) { [int]$_.Exception.Response.StatusCode } else { 0 }); $m = "$($_.ErrorDetails.Message)" }
  if ($code -in 401, 403 -or $m -match 'API_KEY_INVALID|InvalidApiKey' -or ($name -eq 'GEMINI_API_KEY' -and $code -eq 400)) { 'This key was not accepted: nothing was saved. Copy it again from the page above.'; return }
  [Environment]::SetEnvironmentVariable($name, $key, 'User'); $(if ($code) { 'Saved.' } else { 'Saved. The service could not be asked now: doctor will check it later.' })
}
if ($Service -in 'both', 'google') {
  $k = @(Read-Key 'GOOGLE, for the still frames' 'https://aistudio.google.com/apikey')[-1]; if ($k) { Save-Key 'GEMINI_API_KEY' $k 'https://generativelanguage.googleapis.com/v1beta/models?pageSize=1' @{ 'x-goog-api-key' = $k } } else { 'Skipped.' }
}
if ($Service -in 'both', 'wan') {
  $k = @(Read-Key 'WAN, for the movement' 'https://modelstudio.console.alibabacloud.com/ap-southeast-1/subscription/token-plan/personal')[-1]
  if (-not $k) { 'Skipped.' } else {
    $h = 'token-plan.ap-southeast-1.maas.aliyuncs.com'
    if (-not $k.StartsWith('sk-sp-')) { 'This is a pay as you go key: it also needs the address of your workspace, like ws-abc123.eu-central-1.maas.aliyuncs.com'; $h = (Read-Host 'Address').Trim() -replace '^https://', '' -replace '/.*$', '' }
    if ($h -notmatch '^[\w-]+\.(ap-southeast-1|eu-central-1|us-east-1|ap-northeast-1|cn-hongkong)\.maas\.aliyuncs\.com$') { 'That is not the address of a workspace: nothing was saved.' } else {
      Save-Key 'WAN_API_KEY' $k "https://$h/api/v1/tasks/00000000-0000-0000-0000-000000000000" @{ Authorization = "Bearer $k" }
      if (-not $k.StartsWith('sk-sp-')) { [Environment]::SetEnvironmentVariable('WAN_HOST', $h, 'User') }
    }
  }
}
if ($Service -eq 'byteplus') {
  $k = @(Read-Key 'BYTEPLUS' 'https://ai.byteplus.com/ark/region:ap-southeast-1/apiKey')[-1]; if ($k) { Save-Key 'ARK_API_KEY' $k 'https://ark.ap-southeast.bytepluses.com/api/v3/contents/generations/tasks?page_num=1&page_size=1' @{ Authorization = "Bearer $k" } } else { 'Skipped.' }
}
''; 'Done. Go back to the chat and write: done'

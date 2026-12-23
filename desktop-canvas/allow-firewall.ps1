# Add an inbound Windows Firewall rule for the local mobile co-creation page (TCP 17891).
# Run elevated via UAC from the desktop app's "允许手机访问（防火墙）" button.
$ErrorActionPreference = 'Stop'
$resultFile = Join-Path $PSScriptRoot '.userdata\firewall-result.txt'
try {
  $rule = Get-NetFirewallRule -DisplayName 'Magic 桌面画板手机共创' -ErrorAction SilentlyContinue
  if (-not $rule) {
    New-NetFirewallRule -DisplayName 'Magic 桌面画板手机共创' -Description 'Allow Magic desktop canvas phone co-creation page (TCP 17891) on local network' -Direction Inbound -Action Allow -Protocol TCP -LocalPort 17891 -Profile Any | Out-Null
  }
  Set-Content -Path $resultFile -Value 'ok' -Encoding UTF8
} catch {
  Set-Content -Path $resultFile -Value ('error: ' + $_.Exception.Message) -Encoding UTF8
}

#===============================================================================
# Collect-WinEvent.ps1
# SOC Console — Nemesis IIS Security Monitoring
# Collects Windows Security Event Log (4624, 4625, 4732) and forwards to SOC Console.
#
# Co-Authored-By: Claude Code <noreply@anthropic.com>
# 🤖 Generated with [Claude Code](https://claude.com/claude-code)
#===============================================================================

param(
    [string]$SocApiUrl = 'http://localhost:3000/api/logs',
    [string]$SocApiKey = 'soc-collector-key-2026',
    [int]$LookbackMinutes = 10,
    [string]$Target = 'SRV-IIS-01'
)

#===============================================================================
# Function: Send-SocEvent
#===============================================================================
function Send-SocEvent {
    param(
        [string]$Type,
        [string]$Level,
        [string]$Ip,
        [string]$Desc,
        [string]$Target = 'SRV-IIS-01',
        [array]$Mitre = @()
    )

    $payload = @{
        type      = $Type
        level     = $Level
        ip        = $Ip
        desc      = $Desc
        target    = $Target
        mitre     = $Mitre
        timestamp = (Get-Date).ToString('o')
    } | ConvertTo-Json

    try {
        Invoke-RestMethod -Method Post -Uri $SocApiUrl -Body $payload -ContentType 'application/json' -Headers @{ 'x-soc-key' = $SocApiKey } -TimeoutSec 10 | Out-Null
    }
    catch {
        Write-Warning "Failed to send event to SOC Console: $($_.Exception.Message)"
    }
}

#===============================================================================
# Main: Query Windows Security Event Log for correlation-relevant IDs
#===============================================================================
Write-Host "[Collect-WinEvent] Scanning Windows Security Event Log ..."

$cutoff = (Get-Date).AddMinutes(-$LookbackMinutes)

# Event ID 4625 — Failed logon (brute-force indicator)
$failedLogons = Get-WinEvent -FilterHashtable @{
    LogName   = 'Security'
    ID        = 4625
    StartTime = $cutoff
} -ErrorAction SilentlyContinue

foreach ($ev in $failedLogons) {
    $ip = $ev.Properties[18].Value  # Client Address (varies by system; adjust if needed)
    $desc = "Brute-Force: Failed Logon (Type 3) from $ip"
    Send-SocEvent -Type '4625' -Level 'warn' -Ip $ip -Desc $desc -Target $Target -Mitre @('T1110.001')
}

# Event ID 4624 — Successful logon after potential brute-force
$successLogons = Get-WinEvent -FilterHashtable @{
    LogName   = 'Security'
    ID        = 4624
    StartTime = $cutoff
} -ErrorAction SilentlyContinue

foreach ($ev in $successLogons) {
    $ip = $ev.Properties[18].Value
    $desc = "Post-Exploit: Success Logon from Attacker ($ip)"
    Send-SocEvent -Type '4624' -Level 'crit' -Ip $ip -Desc $desc -Target $Target -Mitre @('T1078')
}

# Event ID 4732 — Member added to security-enabled local/group (privilege escalation)
$groupChanges = Get-WinEvent -FilterHashtable @{
    LogName   = 'Security'
    ID        = 4732
    StartTime = $cutoff
} -ErrorAction SilentlyContinue

foreach ($ev in $groupChanges) {
    $account = $ev.Properties[5].Value  # Target account (varies; adjust if needed)
    $desc = "PrivEsc: Admin Group Membership Added ($account)"
    Send-SocEvent -Type '4732' -Level 'crit' -Ip '127.0.0.1' -Desc $desc -Target $Target -Mitre @('T1068')
}

Write-Host "[Collect-WinEvent] Scan complete."

Co-Authored-By: Claude Code <noreply@anthropic.com>
🤖 Generated with [Claude Code](https://claude.com/claude-code)
#===============================================================================
# Collect-IISLogs.ps1
# SOC Console — Nemesis IIS Security Monitoring
# Collects IIS W3C logs and forwards Nemesis IIS encoding patterns to SOC Console.
#
# Co-Authored-By: Claude Code <noreply@anthropic.com>
# 🤖 Generated with [Claude Code](https://claude.com/claude-code)
#===============================================================================

param(
    [string]$LogPath = 'C:\inetpub\logs\LogFiles\W3SVC1',
    [string]$SocApiUrl = 'http://localhost:3000/api/logs',
    [string]$SocApiKey = 'soc-collector-key-2026',
    [int]$LookbackMinutes = 10
)

#===============================================================================
# Function: Send-SocEvent
# Sends a single enriched event to the SOC Console backend.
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
# Main: Parse IIS W3C logs for Nemesis IIS encoding pattern (%27%27, substatus 11)
#===============================================================================
Write-Host "[Collect-IISLogs] Scanning IIS logs in $LogPath ..."

$cutoff = (Get-Date).AddMinutes(-$LookbackMinutes)

# Find the most recent log file
$logFiles = Get-ChildItem -Path $LogPath -Filter '*.log' -File | Sort-Object LastWriteTime -Descending
if ($logFiles.Count -eq 0) {
    Write-Host "[Collect-IISLogs] No IIS log files found."
    exit
}

$latestLog = $logFiles[0]
Write-Host "[Collect-IISLogs] Reading $($latestLog.FullName)"

$lines = Get-Content -Path $latestLog.FullName -Tail 5000

foreach ($line in $lines) {
    # Skip comment lines (W3C logs start with #)
    if ($line -match '^#') { continue }

    # W3C format: date time s-ip cs-method cs-uri-stem cs-uri-query s-port cs-username c-ip cs-user-agent sc-status sc-substatus sc-win32-status time-taken
    $parts = $line -split '\s+'
    if ($parts.Count -lt 16) { continue }

    $dateTime   = "$($parts[0]) $($parts[1])"
    $cIp        = $parts[7]        # client IP
    $csUriStem  = $parts[4]
    $csUriQuery = $parts[5]
    $scStatus   = $parts[12]
    $scSubstatus= $parts[13]

    $logTime = Get-Date $dateTime
    if ($logTime -lt $cutoff) { continue }

    # Nemesis IIS detection: %27%27 encoding with substatus 11
    if ($csUriQuery -like '*%27%27*' -and $scSubstatus -eq '11') {
        $desc = "Exploit Attempt: Nemesis IIS %27%27 Pattern (URI: $csUriStem?$csUriQuery, sc-substatus: 11)"
        Send-SocEvent -Type 'WEB' -Level 'crit' -Ip $cIp -Desc $desc -Target 'SRV-IIS-01' -Mitre @('T1190')
        Write-Host "[Nemesis IIS] Detected from $cIp: $csUriStem?$csUriQuery" -ForegroundColor Red
    }
}

Write-Host "[Collect-IISLogs] Scan complete."

Co-Authored-By: Claude Code <noreply@anthropic.com>
🤖 Generated with [Claude Code](https://claude.com/claude-code)
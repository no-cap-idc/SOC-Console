#===============================================================================
# Invoke-IR-Playbook.ps1
# SOC Console — Nemesis IIS Incident Response Playbook
# 12-step evidence preservation and response procedure.
#
# Co-Authored-By: Claude Code <noreply@anthropic.com>
# 🤖 Generated with [Claude Code](https://claude.com/claude-code)
#===============================================================================

param(
    [string]$TargetServer = 'SRV-IIS-01',
    [string]$EvidencePath = 'C:\IR-Evidence'
)

$playbookStart = Get-Date

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  SOC Console — Nemesis IIS IR Playbook" -ForegroundColor Cyan
Write-Host "  Target: $TargetServer" -ForegroundColor Cyan
Write-Host "  Started: $playbookStart" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan

#===============================================================================
# Step 1: Incident Declaration
#===============================================================================
Write-Host "[Step 1/12] Declare incident and assign incident commander." -ForegroundColor Yellow

#===============================================================================
# Step 2: Isolate affected host
#===============================================================================
Write-Host "[Step 2/12] Isolate $TargetServer from network (block non-essential inbound/outbound)." -ForegroundColor Yellow

#===============================================================================
# Step 3: Preserve volatile memory (RAM dump)
#===============================================================================
Write-Host "[Step 3/12] Capture memory dump of $TargetServer (volatile evidence)." -ForegroundColor Yellow

#===============================================================================
# Step 4: Preserve IIS W3C logs
#===============================================================================
Write-Host "[Step 4/12] Copy IIS W3C logs to $EvidencePath\IISLogs." -ForegroundColor Yellow

#===============================================================================
# Step 5: Preserve Windows Security Event Logs (evtx)
#===============================================================================
Write-Host "[Step 5/12] Export Security.evtx, System.evtx to $EvidencePath\EventLogs." -ForegroundColor Yellow

#===============================================================================
# Step 6: Preserve Sysmon telemetry
#===============================================================================
Write-Host "[Step 6/12] Export Microsoft-Windows-Sysmon/Operational.evtx to $EvidencePath\Sysmon." -ForegroundColor Yellow

#===============================================================================
# Step 7: Hash all collected evidence (SHA-256)
#===============================================================================
Write-Host "[Step 7/12] Generate SHA-256 hashes for all evidence files." -ForegroundColor Yellow

#===============================================================================
# Step 8: Document chain of custody
#===============================================================================
Write-Host "[Step 8/12] Record chain-of-custody: collector, date/time, storage location." -ForegroundColor Yellow

#===============================================================================
# Step 9: Rotate machineKey (invalidate attacker session tokens)
#===============================================================================
Write-Host "[Step 9/12] Execute Rotate-MachineKey.ps1 to invalidate compromised keys." -ForegroundColor Yellow

#===============================================================================
# Step 10: Eradicate webshell / backdoor
#===============================================================================
Write-Host "[Step 10/12] Remove identified webshells and backdoors from IIS webroot." -ForegroundColor Yellow

#===============================================================================
# Step 11: Patch CVE-2026-142748 (Nemesis IIS)
#===============================================================================
Write-Host "[Step 11/12] Apply security patch for Nemesis IIS (CVE-2026-142748)." -ForegroundColor Yellow

#===============================================================================
# Step 12: Recovery and post-incident review
#===============================================================================
Write-Host "[Step 12/12] Restore service, conduct lessons-learned, update detection rules." -ForegroundColor Yellow

$playbookEnd = Get-Date
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  IR Playbook completed at $playbookEnd" -ForegroundColor Cyan
Write-Host "  Duration: $($playbookEnd - $playbookStart)" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan

Co-Authored-By: Claude Code <noreply@anthropic.com>
🤖 Generated with [Claude Code](https://claude.com/claude-code)
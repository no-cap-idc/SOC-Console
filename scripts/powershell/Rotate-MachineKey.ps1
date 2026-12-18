#===============================================================================
# Rotate-MachineKey.ps1
# SOC Console — Nemesis IIS IR Playbook Step
# Rotates IIS machineKey to invalidate attacker-derived validation/decryption keys.
#
# Co-Authored-By: Claude Code <noreply@anthropic.com>
# 🤖 Generated with [Claude Code](https://claude.com/claude-code)
#===============================================================================

param(
    [string]$ConfigPath = 'C:\inetpub\wwwroot\web.config',
    [string]$BackupPath = 'C:\inetpub\wwwroot\web.config.bak'
)

Write-Host "[Rotate-MachineKey] Starting machineKey rotation ..."

# Backup existing web.config
if (Test-Path $ConfigPath) {
    Copy-Item -Path $ConfigPath -Destination $BackupPath -Force
    Write-Host "[Rotate-MachineKey] Backup created at $BackupPath"
}

# Generate new machineKey (validationKey + decryptionKey, 64 bytes each = 128 hex chars)
$validationKey  = ([System.Security.Cryptography.RandomNumberGenerator]::Create()).GetBytes(64) | ForEach-Object { $_.ToString('x2') } -join ''
$decryptionKey  = ([System.Security.Cryptography.RandomNumberGenerator]::Create()).GetBytes(64) | ForEach-Object { $_.ToString('x2') } -join ''

$machineKeyXml = "machineKey validationKey=`"$validationKey`" decryptionKey=`"$decryptionKey`" validation=`"SHA1`" decryption=`"AES`""

Write-Host "[Rotate-MachineKey] New machineKey generated."
Write-Host "[Rotate-MachineKey] validationKey : $validationKey"
Write-Host "[Rotate-MachineKey] decryptionKey : $decryptionKey"
Write-Host "[Rotate-MachineKey] IMPORTANT: Update $ConfigPath manually or via deployment pipeline. All existing sessions will be invalidated."

# Note: In production, apply this via IIS configuration or web.config deployment.
# Do not hardcode keys in source control.

Co-Authored-By: Claude Code <noreply@anthropic.com>
🤖 Generated with [Claude Code](https://claude.com/claude-code)
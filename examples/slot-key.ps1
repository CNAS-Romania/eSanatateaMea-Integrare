# Prints the window key and, with -StepMinutes, the key of every slot in the window.
# Times are Romanian local time; the key uses UTC.
# Example: .\examples\slot-key.ps1 A99001 b2000000-0000-4000-8000-000000000001 2026-11-09 10:00 12:00 30
param(
    [Parameter(Mandatory = $true)][string]$CodParafa,
    [Parameter(Mandatory = $true)][string]$LocationId,
    [Parameter(Mandatory = $true)][string]$Day,
    [Parameter(Mandatory = $true)][string]$Start,
    [Parameter(Mandatory = $true)][string]$End,
    [int]$StepMinutes = 0
)
$ErrorActionPreference = 'Stop'

try { $zone = [TimeZoneInfo]::FindSystemTimeZoneById('Europe/Bucharest') }
catch { $zone = [TimeZoneInfo]::FindSystemTimeZoneById('GTB Standard Time') }

function ConvertTo-Utc([string]$time) {
    $local = [DateTime]::ParseExact("$Day $time", 'yyyy-MM-dd HH:mm', [Globalization.CultureInfo]::InvariantCulture)
    return [TimeZoneInfo]::ConvertTimeToUtc($local, $zone)
}

function Get-Key([DateTime]$from, [DateTime]$to) {
    $format = "yyyy-MM-dd'T'HH:mm:ss'Z'"
    $text = "$CodParafa|$LocationId|$($from.ToString($format))|$($to.ToString($format))"
    $sha = [Security.Cryptography.SHA256]::Create()
    $hash = $sha.ComputeHash([Text.Encoding]::UTF8.GetBytes($text))
    $key = (($hash[0..15] | ForEach-Object { $_.ToString('x2') }) -join '')
    return "$key  $text"
}

$windowStart = ConvertTo-Utc $Start
$windowEnd = ConvertTo-Utc $End
'window'
Get-Key $windowStart $windowEnd

if ($StepMinutes -gt 0) {
    $step = [TimeSpan]::FromMinutes($StepMinutes)
    $slotStart = $windowStart.AddMinutes(-$windowStart.Minute).AddSeconds(-$windowStart.Second)
    while ($slotStart -lt $windowStart) { $slotStart = $slotStart.Add($step) }
    'slots'
    while ($slotStart.Add($step) -le $windowEnd) {
        Get-Key $slotStart $slotStart.Add($step)
        $slotStart = $slotStart.Add($step)
    }
}

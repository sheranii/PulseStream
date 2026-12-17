$ErrorActionPreference = 'Stop'
function New-PulseSecret {
    $bytes = New-Object byte[] 32
    $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
    try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }
    [Convert]::ToBase64String($bytes)
}
if (!(Test-Path .env)) {
    $settings = @("DB_PASSWORD=$(New-PulseSecret)","JWT_SECRET=$(New-PulseSecret)","GRAFANA_PASSWORD=$(New-PulseSecret)")
    New-Item -Path .env -ItemType File -Value ($settings -join [Environment]::NewLine) -ErrorAction Stop | Out-Null
}
docker compose up --build -d
if ($LASTEXITCODE) { throw "Compose startup failed" }
for ($i=0;$i -lt 120;$i++) {
    try {
        $status = Invoke-RestMethod http://localhost:8080/actuator/health -TimeoutSec 3
        if ($status.status -eq 'UP') { Write-Output "Ready. Run ./scripts/demo.ps1"; return }
    } catch { }
    Start-Sleep -Seconds 2
}
throw "Readiness timed out. Run docker compose logs app"

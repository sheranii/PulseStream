param([string]$Base = "http://localhost:8080")
$ErrorActionPreference = 'Stop'
$credentials = @{
    email = "demo-$([guid]::NewGuid())@example.org"
    password = [guid]::NewGuid().ToString()
} | ConvertTo-Json
$request = @{Method='Post'; ContentType='application/json'; Body=$credentials}
Invoke-RestMethod "$Base/api/auth/register" @request | Out-Null
$login = Invoke-RestMethod "$Base/api/auth/login" @request
$headers = @{Authorization="Bearer $($login.token)"}
$view = @{id=[guid]::NewGuid().ToString(); kind='page.view'; payload=@{path='/home'}}
$click = @{id=[guid]::NewGuid().ToString(); kind='button.click'; payload=@{label='Start'}}
$body = @{events=@($view,$view,$click)} | ConvertTo-Json -Depth 6
Invoke-RestMethod "$Base/api/events/batch" -Method Post -ContentType application/json -Headers $headers -Body $body
for ($i=0;$i -lt 60;$i++) {
    Start-Sleep -Seconds 1
    $counts = Invoke-RestMethod "$Base/api/analytics" -Headers $headers
    if ($counts.'page.view' -eq 1 -and $counts.'button.click' -eq 1) {
        $counts
        $rows = Invoke-RestMethod "$Base/api/events?kind=page.view" -Headers $headers
        if (@($rows).Count -ne 1 -or $rows[0].id -ne $view.id) {
            throw "Filtered history did not return the expected event."
        }
        $rows
        return
    }
}
throw "Counts did not converge. Inspect app logs and events.v1.DLT."

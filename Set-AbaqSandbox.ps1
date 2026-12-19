# Run once with PowerShell 7. Credentials are stored in the current Windows user's
# .NET User Secrets directory, outside the repository. They are not encrypted.
$ErrorActionPreference = 'Stop'
$project = Join-Path $PSScriptRoot 'src/Presentation/Nop.Web/Nop.Web.csproj'
$client = $null
$secret = $null
$payload = $null
try {
    $client = Read-Host 'PayPal Sandbox Client ID (saved locally once)' -AsSecureString
    $secret = Read-Host 'PayPal Sandbox Secret (saved locally once)' -AsSecureString
    $idValue = [Net.NetworkCredential]::new('', $client).Password.Trim()
    $secretValue = [Net.NetworkCredential]::new('', $secret).Password.Trim()
    if (!$idValue -or !$secretValue) { throw 'Both Sandbox credentials are required.' }
    $auth = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($idValue + ':' + $secretValue))
    try {
        $null = Invoke-RestMethod -Method Post -Uri 'https://api-m.sandbox.paypal.com/v1/oauth2/token' -Headers @{Authorization="Basic $auth"} -Body @{grant_type='client_credentials'} -MaximumRedirection 0
    } catch {
        throw 'Sandbox verification failed. Check the credentials and your connection. Nothing was saved.'
    }
    $payload = @{NAFAS_SANDBOX_CLIENT_ID=$idValue;NAFAS_SANDBOX_SECRET=$secretValue} | ConvertTo-Json -Compress
    $result = $payload | dotnet user-secrets set --project $project 2>&1
    if ($LASTEXITCODE -ne 0) { throw 'Could not save local User Secrets.' }
    Write-Host 'Saved. Start Nop.Web in Visual Studio with F5. Sandbox will load automatically.' -ForegroundColor Green
} finally {
    if ($client) { $client.Dispose() }
    if ($secret) { $secret.Dispose() }
    $idValue = $secretValue = $payload = $auth = $result = $null
}

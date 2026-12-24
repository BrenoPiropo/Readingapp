param([Parameter(Mandatory=$true)][string]$RunId)
$ErrorActionPreference='Stop'
foreach($k in 'QA_EMAIL','QA_PASSWORD','QA_EMAIL_B','QA_PASSWORD_B'){
 if(-not [Environment]::GetEnvironmentVariable($k)){throw "Configure $k para duas contas descartáveis."}
}
if($RunId -notmatch '^[a-zA-Z0-9-]+$'){throw 'RUN_ID inválido'}
if(-not (Get-Command maestro -ErrorAction SilentlyContinue)){throw 'Maestro CLI não instalado.'}
$devices=@(adb devices | Select-String '\sdevice$')
if($devices.Count -ne 1){throw 'Conecte exatamente um dispositivo de homologação.'}
Push-Location (Join-Path $PSScriptRoot '..')
try {
 foreach($flow in 'auth-profile.yaml','reading-core.yaml','account-isolation.yaml'){
  & maestro test -e "EMAIL=$env:QA_EMAIL" -e "PASSWORD=$env:QA_PASSWORD" -e "EMAIL_B=$env:QA_EMAIL_B" -e "PASSWORD_B=$env:QA_PASSWORD_B" -e "RUN_ID=$RunId" ".maestro/$flow"
  if($LASTEXITCODE -ne 0){throw "Roteiro falhou: $flow"}
 }
} finally {Pop-Location}

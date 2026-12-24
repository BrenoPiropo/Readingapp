param(
    [string]$Package = 'com.brenopiropo.readingapp',
    [string]$Serial = '',
    [switch]$Reset
)

$ErrorActionPreference = 'Stop'
$adb = Get-Command adb -ErrorAction SilentlyContinue
if ($adb) { $adbPath = $adb.Source }
else {
    $sdk = if ($env:ANDROID_HOME) { $env:ANDROID_HOME } else { Join-Path $env:LOCALAPPDATA 'Android\Sdk' }
    $adbPath = Join-Path $sdk 'platform-tools\adb.exe'
    if (-not (Test-Path -LiteralPath $adbPath)) { throw 'ADB nao encontrado. Configure o Android SDK.' }
}
if ($Package -notmatch '^[a-zA-Z][a-zA-Z0-9_.]+$') { throw 'Pacote Android invalido.' }
$devices = @(& $adbPath devices | ForEach-Object { if ($_ -match '^([^\s]+)\s+device\s*$') { $Matches[1] } })
if ($LASTEXITCODE -ne 0) { throw 'Falha ao consultar ADB.' }
if (-not $Serial) {
    if ($devices.Count -ne 1) { throw 'Conecte um dispositivo/emulador ou informe -Serial.' }
    $Serial = $devices[0]
}
if ($devices -notcontains $Serial) { throw 'Dispositivo nao conectado ou nao autorizado.' }
$installed = @(& $adbPath -s $Serial shell pm path $Package)
if ($LASTEXITCODE -ne 0 -or -not ($installed -match '^package:')) { throw 'Instale o build Android de teste antes da coleta.' }
if ($Reset) { & $adbPath -s $Serial shell dumpsys gfxinfo $Package reset }
else { & $adbPath -s $Serial shell dumpsys gfxinfo $Package framestats }
if ($LASTEXITCODE -ne 0) { throw 'Falha ao consultar metricas de frames.' }

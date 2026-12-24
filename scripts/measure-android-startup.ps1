param(
 [Parameter(Mandatory=$true)][string]$Serial,
 [ValidateRange(5,50)][int]$Runs=20,
 [Parameter(Mandatory=$true)][switch]$QaDevice
)
$ErrorActionPreference='Stop'
if(-not $QaDevice){throw 'Use somente dispositivo de homologação e conta descartável.'}
$package='com.brenopiropo.readingapp'
$state=& adb -s $Serial get-state
if($LASTEXITCODE -ne 0 -or $state -ne 'device'){throw 'Dispositivo indisponível.'}
$activity=(& adb -s $Serial shell cmd package resolve-activity --brief $package | Select-Object -Last 1).Trim()
if($LASTEXITCODE -ne 0 -or $activity -notlike "$package/*"){throw 'Instale o APK de preview antes de medir.'}
$times=@()
for($i=0;$i -lt $Runs;$i++){
 & adb -s $Serial shell am force-stop $package | Out-Null
 $result=& adb -s $Serial shell am start -W -n $activity
 if($LASTEXITCODE -ne 0){throw 'Falha na abertura.'}
 $line=$result | Select-String '^TotalTime:\s+(\d+)'
 if(-not $line){throw 'Abertura sem TotalTime.'}
 $times += [int]$line.Matches[0].Groups[1].Value
 Start-Sleep -Seconds 1
}
$sorted=@($times | Sort-Object)
$p95=$sorted[[Math]::Ceiling($Runs*0.95)-1]
$mem= & adb -s $Serial shell dumpsys meminfo $package | Select-String 'TOTAL PSS:|TOTAL\s+\d+' | Select-Object -First 1
$model=(& adb -s $Serial shell getprop ro.product.model).Trim()
$version=(& adb -s $Serial shell getprop ro.build.version.release).Trim()
[pscustomobject]@{model=$model;android=$version;runs=$Runs;timesMs=$times;p95Ms=$p95;targetMs=3000;passed=($p95 -le 3000);memorySummary=[string]$mem} | ConvertTo-Json
if($p95 -gt 3000){exit 1}

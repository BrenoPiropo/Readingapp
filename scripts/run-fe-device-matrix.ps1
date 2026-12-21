param([Parameter(Mandatory=$true)][string]$RunId)
# Run only on a disposable Android emulator containing an installed QA app.
$ErrorActionPreference='Stop'
if($RunId -notmatch '^[a-zA-Z0-9-]+$'){throw 'Invalid RunId'}
$devices=@(adb devices | Select-String '^emulator-\d+\s+device$')
$all=@(adb devices | Select-String '\sdevice$')
if($devices.Count -ne 1 -or $all.Count -ne 1){throw 'Connect exactly one disposable Android emulator.'}
$serial=($devices[0].Line -split '\s+')[0]
if(-not (Get-Command maestro -ErrorAction SilentlyContinue)){throw 'Maestro CLI is required.'}
$oldFont=(& adb -s $serial shell settings get system font_scale).Trim()
if($LASTEXITCODE -ne 0){throw 'Unable to read font scale.'}
try {
 foreach($scale in '1.0','1.3','2.0'){
  & adb -s $serial shell settings put system font_scale $scale
  if($LASTEXITCODE -ne 0){throw "Could not set font scale $scale"}
  $suffix=$scale.Replace('.','-')
  & (Join-Path $PSScriptRoot 'run-maestro-qa.ps1') -RunId "$RunId-$suffix"
 }
} finally {
 if($oldFont -eq 'null' -or -not $oldFont){& adb -s $serial shell settings delete system font_scale}
 else{& adb -s $serial shell settings put system font_scale $oldFont}
}

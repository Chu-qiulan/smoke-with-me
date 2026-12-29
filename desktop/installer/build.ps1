param([string]$Wix = 'sdk\wix\tools\tools\bin')
$ErrorActionPreference = 'Stop'
Push-Location (Split-Path $PSScriptRoot)
try {
    New-Item -ItemType Directory -Path sdk\obj -Force | Out-Null
    & "$Wix\candle.exe" -nologo -arch x64 -out sdk\obj\Setup.wixobj installer\Setup.wxs
    if ($LASTEXITCODE) { throw 'Compilation failed' }
    foreach ($lang in 'zh-CN','en-US') {
        $locale = $lang.Substring(0,2)
        & "$Wix\light.exe" -nologo -ext WixUIExtension -cultures:$lang -loc "installer\$locale.wxl" -spdb -out "SmokeWithMe-0.3.1-$lang.msi" sdk\obj\Setup.wixobj
        if ($LASTEXITCODE) { throw "Link failed for $lang" }
    }
} finally { Pop-Location }

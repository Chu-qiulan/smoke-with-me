$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot
$package = 'sdk/webview'
if (!(Test-Path -LiteralPath "$package/lib/net462/Microsoft.Web.WebView2.Core.dll")) {
    New-Item -ItemType Directory -Force -Path 'sdk' | Out-Null
    Invoke-WebRequest -Uri 'https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/1.0.2903.40/microsoft.web.webview2.1.0.2903.40.nupkg' -OutFile 'sdk/webview.zip'
    Expand-Archive -LiteralPath sdk/webview.zip -DestinationPath $package -Force
}
$lib = "$package/lib/net462"
Copy-Item -LiteralPath "$lib/Microsoft.Web.WebView2.Core.dll","$lib/Microsoft.Web.WebView2.WinForms.dll","$package/runtimes/win-x64/native/WebView2Loader.dll","src/bridge.js" -Destination app
Copy-Item -LiteralPath "$package/LICENSE.txt" -Destination 'app/WebView2-LICENSE.txt'
Copy-Item -LiteralPath "$package/NOTICE.txt" -Destination 'app/WebView2-NOTICE.txt'
$compiler = "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
& $compiler /utf8output /nologo /codepage:65001 /target:winexe /platform:x64 /optimize+ /win32icon:src\balcony.ico /out:app\SmokeWithMe.exe /reference:System.Windows.Forms.dll,System.Drawing.dll,System.Core.dll,Microsoft.CSharp.dll,Accessibility.dll,app\Microsoft.Web.WebView2.Core.dll,app\Microsoft.Web.WebView2.WinForms.dll src\Shell.cs src\StartupLink.cs src\Main.cs
if ($LASTEXITCODE -ne 0) { throw 'Build failed' }
Get-Item 'app\SmokeWithMe.exe' | Select-Object Name,Length

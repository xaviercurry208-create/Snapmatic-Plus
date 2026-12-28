# Build both Snapmatic+ plugins for a common x64 instruction set.
[CmdletBinding()]
param([string]$Zig="zig",[string]$OutputDirectory="$PSScriptRoot\dist\plugins")
$ErrorActionPreference="Stop"
$build=Join-Path ([IO.Path]::GetTempPath()) ("Snapmatic-"+[guid]::NewGuid().ToString('N'))
[void][IO.Directory]::CreateDirectory($build)
[void][IO.Directory]::CreateDirectory($OutputDirectory)
Push-Location -LiteralPath $build
try {
    foreach($kind in 'gallery','homesales'){
        $source=if($kind -eq 'gallery'){"$PSScriptRoot\src\gallery.c"}else{"$PSScriptRoot\src\HomeSales\sales.c"}
        $file="snapplus-$kind.asi"
        & $Zig cc -target x86_64-windows-gnu -mcpu=baseline -std=c11 -O2 -shared -s $source -o "$build\$file"
        if($LASTEXITCODE -ne 0){throw "Compilation failed for $kind"}
    }
    foreach($file in 'snapplus-gallery.asi','snapplus-homesales.asi'){
        Copy-Item -LiteralPath "$build\$file" -Destination "$OutputDirectory\$file" -Force
        Get-FileHash -LiteralPath "$OutputDirectory\$file"
    }
}finally{
    Pop-Location
    foreach($file in 'snapplus-gallery.asi','snapplus-homesales.asi','gallery.lib','sales.lib'){
        $path=Join-Path $build $file
        if(Test-Path -LiteralPath $path -PathType Leaf){Remove-Item -LiteralPath $path -Force}
    }
    if([IO.Directory]::GetFileSystemEntries($build).Length -eq 0){[IO.Directory]::Delete($build,$false)}
}

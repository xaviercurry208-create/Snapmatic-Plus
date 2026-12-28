# Snapmatic+ 1.1.1 for Windows PowerShell 5.1 or later.
[CmdletBinding()]
param(
 [Parameter(Mandatory=$true)][ValidateSet('Install','Uninstall')][string]$Mode,
 [string]$Runner=(Join-Path $env:USERPROFILE 'Downloads\vodka-win64')
)
Set-StrictMode -Version 2
$ErrorActionPreference='Stop'
$version='Snapmatic-Plus-1.1.1'
$listHash='022625FEC99ED223BA6FC606FBE8FC9E8D96F924FD1D1AA3759521F6F9C0EAD0'
function Read-Hash([string]$Path) {
 if([IO.File]::Exists($Path)){return (Get-FileHash -LiteralPath $Path -Algorithm SHA256).Hash}
 if([IO.Directory]::Exists($Path)){throw "Expected a file at $Path"}
 return ''
}
function Find-Target([string]$Relative) {
 $p=[IO.Path]::GetFullPath([IO.Path]::Combine($root,$Relative))
 if(!$p.StartsWith($prefix,[StringComparison]::OrdinalIgnoreCase)){throw 'Invalid installation path.'}
 $d=$p
 while($d.Length -gt $root.Length){
  try{$attrs=[IO.File]::GetAttributes($d)}
  catch [IO.FileNotFoundException]{$attrs=0}
  catch [IO.DirectoryNotFoundException]{$attrs=0}
  if($attrs -band [IO.FileAttributes]::ReparsePoint){throw "Linked path. Check $d"}
  $d=[IO.Path]::GetDirectoryName($d)
 }
 return $p
}
function Copy-Checked([string]$From,[string]$To,[string]$Wanted,[string]$Before) {
 [void][IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($To))
 $tmp=$To+'.'+[guid]::NewGuid().ToString('N')+'.tmp'
 try{
  [IO.File]::Copy($From,$tmp,$false)
  if((Read-Hash $tmp) -ne $Wanted){throw "Copy did not verify. Check $From"}
  if((Read-Hash $To) -ne $Before){throw "File changed during setup. Check $To"}
  if($Before){[IO.File]::Replace($tmp,$To,[NullString]::Value)}
  else{[IO.File]::Move($tmp,$To)}
 }finally{if([IO.File]::Exists($tmp)){[IO.File]::Delete($tmp)}}
}
function Get-Backup([string]$Hash) {
 if($Hash -notmatch '^[A-Fa-f0-9]{64}$'){throw 'Invalid backup reference.'}
 return Find-Target ("Snapmatic-Plus\backup-1.1.1\"+$Hash+'.bak')
}
function Write-Receipt($Items) {
 $json=ConvertTo-Json -InputObject ([ordered]@{release=$version;files=@($Items)}) -Depth 5
 [void][IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($receipt))
 $temp=$receipt+'.'+[guid]::NewGuid().ToString('N')+'.tmp'
 try{
  [IO.File]::WriteAllText($temp,$json,[Text.UTF8Encoding]::new($false))
  [IO.File]::Move($temp,$receipt)
 }finally{if([IO.File]::Exists($temp)){[IO.File]::Delete($temp)}}
}
function Undo-Changes($Items,[bool]$KeepShared) {
 $changed=0
 $kept=0
 $folders=@{}
 $old=@{}
 foreach($entry in $Items){
  $name=$entry.file
  $before=$entry.before
  $dest=Find-Target $name
  $hash=Read-Hash $dest
  if($before){$old[$before]=Get-Backup $before}
  if($hash -eq $before){continue}
  if($hash -and $hash -ne $manifest[$name]){
    Write-Warning "Keeping edited file $name"
    if($before){$kept++}
    continue
  }
  if($before){
   Copy-Checked (Get-Backup $before) $dest $before $hash
  }elseif($KeepShared -and (Test-Shared $name)){
   continue
  }else{
   if((Read-Hash $dest) -ne $manifest[$name]){throw "File changed. Check $dest"}
   [IO.File]::Delete($dest)
  }
  $changed++
  $dir=[IO.Path]::GetDirectoryName($dest)
  while($dir.Length -gt $root.Length -and $dir -ne "$root\scripts" -and $dir -ne "$root\plugins"){
   $folders[$dir]=$true
   $dir=[IO.Path]::GetDirectoryName($dir)
  }
 }
 if($kept){
  Write-Warning 'An earlier version was backed up. Its files remain in Snapmatic-Plus\backup-1.1.1.'
 }else{
  foreach($hash in $old.Keys){if((Read-Hash $old[$hash]) -eq $hash){[IO.File]::Delete($old[$hash])}}
 }
 if([IO.File]::Exists($receipt)){[IO.File]::Delete($receipt)}
 foreach($f in 'Snapmatic-Plus','Snapmatic-Plus\backup-1.1.1'){$folders[(Find-Target $f)]=$true}
 foreach($dir in ($folders.Keys | Sort-Object Length -Descending)){
  if([IO.Directory]::Exists($dir) -and [IO.Directory]::GetFileSystemEntries($dir).Length -eq 0){
   try{[IO.Directory]::Delete($dir,$false)}catch{Write-Warning "Left directory $dir"}
  }
 }
 Write-Host "Removed or restored $changed program files. Kept your profiles, photos and saves."
}
function Test-Shared([string]$Name) {
 return ($Name -eq 'scripts\phone_kit_runtime.luau' -or $Name -like 'scripts\phone_kit\sdk\*' -or
  $Name -like 'scripts\phone_kit\License\*' -or $Name -eq 'plugins\phone-kit.asi' -or $Name -like 'plugins\PhoneKit\*')
}
function Start-Setup {
 $list=Join-Path $PSScriptRoot 'Files.json'
 if((Read-Hash $list) -ne $listHash){throw 'Missing or changed Files.json. Extract the complete release ZIP.'}
 $manifest=[ordered]@{}
 $rows=Get-Content -Raw -LiteralPath $list | ConvertFrom-Json
 foreach($row in $rows){
  if($manifest.Contains($row.file) -or $row.hash -notmatch '^[0-9a-f]{64}$'){throw 'Invalid file list.'}
  $manifest[$row.file]=$row.hash
 }
 if(!(Test-Path -LiteralPath $Runner -PathType Container)){throw 'Drag the folder containing vise_core.dll onto the install or uninstall command.'}
 $root=(Get-Item -LiteralPath $Runner).FullName.TrimEnd('\')
 $prefix=$root+'\'
 if($root -eq $PSScriptRoot.TrimEnd('\') -or $PSScriptRoot.StartsWith($prefix,[StringComparison]::OrdinalIgnoreCase)){throw 'Extract the ZIP to a separate folder outside the game first.'}
 $receipt=Find-Target 'Snapmatic-Plus\installed-1.1.1.json'
 Write-Host "Snapmatic+ 1.1.1  /  $Mode"
 Write-Host $root
 foreach($proc in @(Get-Process -Name 'vodka','Snapmatic Importer' -ErrorAction SilentlyContinue)){
  if(!$proc.Path -or [IO.Path]::GetDirectoryName($proc.Path) -eq $root -or $proc.Path -eq "$root\Snapmatic-Plus\Snapmatic Importer.exe"){
   throw 'Save and close VODKA and the screenshot importer before setup.'
  }
 }
 if($Mode -eq 'Uninstall'){
  if(![IO.File]::Exists($receipt)){Write-Host 'No Snapmatic+ 1.1.1 installation record in this folder. Nothing was removed.';return}
  $record=Get-Content -LiteralPath $receipt -Raw | ConvertFrom-Json
  if($record.release -ne $version){throw 'Different release. Use its uninstaller.'}
  $seen=@{}
  foreach($entry in $record.files){
   $name=$entry.file
   if(!$manifest.Contains($name) -or $seen.ContainsKey($name)){throw 'Invalid installation record.'}
   $seen[$name]=$true
   $hash=Read-Hash (Find-Target $name)
   if($entry.before -and $hash -ne $entry.before -and (Read-Hash (Get-Backup $entry.before)) -ne $entry.before){
    throw "Missing or changed backup for $name. No files removed."
   }
  }
  $others=$false
  $apps=Find-Target 'scripts\phone_kit\apps'
  if([IO.Directory]::Exists($apps)){
   foreach($d in [IO.Directory]::GetDirectories($apps)){
    if([IO.Path]::GetFileName($d) -ne 'snapplus' -and [IO.File]::Exists((Join-Path $d 'app.json'))){$others=$true}
   }
  }
  if($others){Write-Host 'Other phone apps detected. Keeping their shared Phone Kit files and restoring any earlier versions.'}
  Undo-Changes $record.files $others
  return
 }
 # An existing installation may have a newer Phone Kit shared with other apps.
 if(![IO.File]::Exists($receipt)){
  foreach($marker in 'Snapmatic-Plus\installed-1.0.json','Snapmatic-Plus\installed-1.1.json','Snapmatic-Plus\installed-1.1-mobile.json','scripts\phone_kit\apps\snapplus\app.json'){
   if([IO.File]::Exists((Find-Target $marker))){throw 'Snapmatic+ is already installed. Keep it installed and use Snapmatic-Plus-1.1.1-Startup-Fix.zip to repair launch errors.'}
  }
 }
 foreach($dep in 'vodka.exe','vise_core.dll','plugins\vise-luau.asi','scripts\lib\ui_kit_draw.luau','scripts\lib\vise_helpers.luau'){
  if(![IO.File]::Exists((Join-Path $root $dep))){throw "Install VISE with Luau and its libraries first. Missing $dep"}
 }
 $plan=@()
 foreach($name in $manifest.Keys){
  $from=Join-Path $PSScriptRoot $name
  if((Read-Hash $from) -ne $manifest[$name]){throw "Missing or changed $name. Extract the full Snapmatic-Plus-1.1.1.zip from Releases."}
  $existing=Read-Hash (Find-Target $name)
  if($existing -eq $manifest[$name]){continue}
  if($existing -and $name -like '*\Followers.txt'){Write-Host 'Keeping existing follower settings.';continue}
  $plan+=[pscustomobject]@{file=$name;before=$existing}
 }
 if(!$plan.Count){Write-Host 'All program files match. No changes needed.';return}
 if([IO.File]::Exists($receipt)){throw 'An installation exists with changed files. Use Uninstall.cmd before reinstalling.'}
 foreach($item in $plan){
  if(!$item.before){continue}
  $backup=Get-Backup $item.before
  if([IO.File]::Exists($backup)){
   if((Read-Hash $backup) -ne $item.before){throw "Check existing backup $backup"}
  }else{Copy-Checked (Find-Target $item.file) $backup $item.before ''}
 }
 # Write the complete plan first so uninstall can recover an interrupted setup.
 Write-Receipt $plan
 try{
  foreach($item in $plan){
   $name=$item.file
   Copy-Checked (Join-Path $PSScriptRoot $name) (Find-Target $name) $manifest[$name] $item.before
  }
 }catch{
  $failure=$_
  Write-Warning 'Setup could not finish. Restoring the previous files.'
  Undo-Changes $plan $false
  throw $failure
 }
 Write-Host "Installed and verified $($plan.Count) files. Launch story mode and open Snapmatic+ on the phone."
}
try{Start-Setup;exit 0}catch{Write-Host ("Setup stopped. "+$_.Exception.Message) -ForegroundColor Red;exit 1}

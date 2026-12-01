<#
.SYNOPSIS
  Installs the skills in .\skills (and Claude Code subagents in .\agents, if present) on Windows.

.EXAMPLE
  .\install.ps1                      # auto-detect hosts (user scope)
  .\install.ps1 -Agent all           # Claude Code, Codex and the shared .agents path
  .\install.ps1 -Project C:\code\app # install into a project
  .\install.ps1 -Uninstall           # remove only what this package installed
  .\install.ps1 -DryRun              # show what would happen
#>
[CmdletBinding()]
param(
  [ValidateSet('auto', 'claude', 'codex', 'agents', 'all')]
  [string]$Agent = 'auto',
  [string]$Project = '',
  [switch]$Uninstall,
  [switch]$DryRun
)

$ErrorActionPreference = 'Stop'
$RepoDir = $PSScriptRoot
$PackageName = Split-Path $RepoDir -Leaf
$Marker = '.installed-by'

if (-not (Test-Path (Join-Path $RepoDir 'skills'))) { throw "No skills\ folder next to install.ps1" }

if ($Project) {
  if (-not (Test-Path $Project -PathType Container)) { throw "Project directory not found: $Project" }
  $Base = (Resolve-Path $Project).Path
} else {
  $Base = $HOME
}
$ClaudeRoot = Join-Path $Base '.claude'
$CodexRoot = Join-Path $Base '.codex'
$AgentsRoot = Join-Path $Base '.agents'

$targets = @()
function Add-Claude { $script:targets += @{ Label = 'Claude Code'; Skills = (Join-Path $ClaudeRoot 'skills'); Agents = (Join-Path $ClaudeRoot 'agents') } }
function Add-Codex { $script:targets += @{ Label = 'OpenAI Codex'; Skills = (Join-Path $CodexRoot 'skills'); Agents = $null } }
function Add-AgentsDir { $script:targets += @{ Label = 'Agent Skills (.agents)'; Skills = (Join-Path $AgentsRoot 'skills'); Agents = $null } }

switch ($Agent) {
  'claude' { Add-Claude }
  'codex' { Add-Codex }
  'agents' { Add-AgentsDir }
  'all' { Add-Claude; Add-Codex; Add-AgentsDir }
  'auto' {
    if (Test-Path $ClaudeRoot) { Add-Claude }
    if (Test-Path $CodexRoot) { Add-Codex }
    if (Test-Path $AgentsRoot) { Add-AgentsDir }
    if ($targets.Count -eq 0) { Add-Claude }
  }
}

function Invoke-Step([string]$Description, [scriptblock]$Action) {
  if ($DryRun) { Write-Host "  [dry-run] $Description" } else { & $Action }
}

function Test-OwnedByUs([string]$Path) {
  $markerPath = Join-Path $Path $Marker
  if (Test-Path $markerPath -PathType Leaf) { return ((Get-Content $markerPath -Raw).Trim() -eq $PackageName) }
  if (Test-Path $Path -PathType Leaf) { return [bool](Select-String -Path $Path -Pattern "installed-by: $PackageName" -SimpleMatch -Quiet) }
  return $false
}

function Get-BackupPath([string]$Dest) {
  # Backups go to a sibling folder (e.g. ~/.claude/skill-backups), never inside skills/ or agents/,
  # so the host does not load an old copy as a duplicate.
  $parent = Split-Path $Dest -Parent
  $kind = (Split-Path $parent -Leaf).TrimEnd('s')
  $root = Join-Path (Split-Path $parent -Parent) "$kind-backups"
  return (Join-Path $root ("{0}.{1}" -f (Split-Path $Dest -Leaf), (Get-Date -Format yyyyMMddHHmmss)))
}

function Move-ToBackup([string]$Path, [string]$Reason) {
  $backup = Get-BackupPath $Path
  Write-Host "  $Path $Reason, moving it to $backup"
  Invoke-Step "move $Path -> $backup" {
    New-Item -ItemType Directory -Force -Path (Split-Path $backup -Parent) | Out-Null
    Move-Item $Path $backup
  }
}

function Get-TreeHash([string]$Path) {
  if (Test-Path $Path -PathType Leaf) { return (Get-FileHash $Path).Hash }
  $files = Get-ChildItem $Path -Recurse -File | Where-Object { $_.Name -ne $Marker } | Sort-Object FullName
  ($files | ForEach-Object { $_.FullName.Substring($Path.Length) + ':' + (Get-FileHash $_.FullName).Hash }) -join '|'
}

function Test-Unmodified([string]$Source, [string]$Dest) {
  return ((Get-TreeHash $Source) -eq (Get-TreeHash $Dest))
}

function Install-Entry([string]$Source, [string]$DestDir) {
  $dest = Join-Path $DestDir (Split-Path $Source -Leaf)
  Invoke-Step "create $DestDir" { New-Item -ItemType Directory -Force -Path $DestDir | Out-Null }
  if (Test-Path $dest) {
    if ((Test-OwnedByUs $dest) -and -not (Test-Unmodified $Source $dest)) {
      Move-ToBackup $dest 'has local edits'
    } elseif (Test-OwnedByUs $dest) {
      Invoke-Step "remove old $dest" { Remove-Item $dest -Recurse -Force }
    } else {
      Move-ToBackup $dest "was not installed by $PackageName"
    }
  }
  Invoke-Step "copy $Source -> $dest" {
    Copy-Item $Source $dest -Recurse
    if (Test-Path $dest -PathType Container) { Set-Content -Path (Join-Path $dest $Marker) -Value $PackageName }
  }
  Write-Host "  + $dest"
}

function Uninstall-Entry([string]$Path, [string]$Source) {
  if ((Test-Path $Path) -and (Test-OwnedByUs $Path) -and (Test-Path $Source) -and -not (Test-Unmodified $Source $Path)) {
    Move-ToBackup $Path 'has local edits'
  } elseif ((Test-Path $Path) -and (Test-OwnedByUs $Path)) {
    Invoke-Step "remove $Path" { Remove-Item $Path -Recurse -Force }
    Write-Host "  - $Path"
  }
}

$skills = Get-ChildItem (Join-Path $RepoDir 'skills') -Directory | Where-Object { Test-Path (Join-Path $_.FullName 'SKILL.md') }
if (-not $skills) { throw "No skills found in $RepoDir\skills" }
foreach ($s in $skills) {
  if ($s.Name -notmatch '^[a-z0-9][a-z0-9-]{0,63}$') { throw "Invalid skill folder name: $($s.Name)" }
}
$agentFiles = @()
$agentsSource = Join-Path $RepoDir 'agents'
if (Test-Path $agentsSource) { $agentFiles = Get-ChildItem $agentsSource -Filter *.md -File }

foreach ($t in $targets) {
  Write-Host $t.Label
  foreach ($s in $skills) {
    if ($Uninstall) { Uninstall-Entry (Join-Path $t.Skills $s.Name) $s.FullName } else { Install-Entry $s.FullName $t.Skills }
  }
  if ($t.Agents) {
    foreach ($a in $agentFiles) {
      if ($Uninstall) { Uninstall-Entry (Join-Path $t.Agents $a.Name) $a.FullName } else { Install-Entry $a.FullName $t.Agents }
    }
  }
}

if ($Uninstall) { Write-Host "`nRemoved. Anything not installed by $PackageName was left alone." }
else { Write-Host "`nDone. Start a new session in your agent so it picks up the skills." }

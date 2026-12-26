param(
    [Parameter(Mandatory=$true)]
    [string]$CargoHome
)

$engineDir = Split-Path -Parent $CargoHome | Join-Path -ChildPath 'noob21-wegame/trueidle-engine'
$logsPath = Join-Path -Path $engineDir -ChildPath 'src/logs.rs'
$modelPath = Join-Path -Path $engineDir -ChildPath 'src/model.rs'
$libPath = Join-Path -Path $engineDir -ChildPath 'src/lib.rs'

# 1) Replace the logs.rs block comment + content with a thin re-export module.
$logsNew = @'
// logs.rs — re-export point for the true log/data types.
// The canonical definitions live in model.rs.
// This file is kept only so crate paths do not break during cleanup.
pub use crate::model::{ LogEntry, LootItem, OfflineLoot, CraftCelebration, Achievement };
'@

[System.IO.File]::WriteAllText($logsPath, $logsNew, [System.Text.UTF8Encoding]::new($true))

# 2) Ensure model.rs re-exports are present only if they are not already there.
$modelText = [System.IO.File]::ReadAllText($modelPath)

$needed = @(
    'pub use crate::model::{ LogEntry, LootItem, OfflineLoot, CraftCelebration, Achievement };'
)

foreach ($line in $needed) {
    if ($modelText -notlike "*$line*") {
        # Insert near the top after the first comment block, before the first real item.
        $insertAt = $modelText.IndexOf("#[derive")
        if ($insertAt -lt 0) {
            $insertAt = $modelText.IndexOf("pub struct")
        }
        if ($insertAt -lt 0) {
            $insertAt = $modelText.Length
        }
        $before = $modelText.Substring(0, $insertAt)
        $after = $modelText.Substring($insertAt)
        $modelText = "$before`n$line`n$after"
    }
}

[System.IO.File]::WriteAllText($modelPath, $modelText, [System.Text.UTF8Encoding]::new($true))

# 3) Remove the old logs module root line from lib.rs if present.
$libText = [System.IO.File]::ReadAllText($libPath)
if ($libText -like "*pub mod logs;*") {
    $libText = $libText -replace 'pub mod logs;', ''
}
[System.IO.File]::WriteAllText($libPath, $libText, [System.Text.UTF8Encoding]::new($true))

Write-Output "logs.rs replaced with re-exports; model.rs updated; lib.rs logs line removed."

$files = @(
    "trueidle-engine/src/core/balance.rs",
    "trueidle-engine/src/core/combat_math.rs",
    "trueidle-engine/src/core/combat_speed.rs",
    "trueidle-engine/src/core/content_catalog.rs",
    "trueidle-engine/src/core/daily_login.rs",
    "trueidle-engine/src/core/derived_stats.rs",
    "trueidle-engine/src/core/equipment.rs",
    "trueidle-engine/src/core/forging_catalog.rs",
    "trueidle-engine/src/core/formatting.rs",
    "trueidle-engine/src/core/item_catalog.rs",
    "trueidle-engine/src/core/loot_tables.rs",
    "trueidle-engine/src/core/math.rs",
    "trueidle-engine/src/core/potions.rs",
    "trueidle-engine/src/core/saturating_math.rs",
    "trueidle-engine/src/core/slayer_math.rs",
    "trueidle-engine/src/core/stage_hierarchy.rs",
    "trueidle-engine/src/core/stage_rules.rs",
    "trueidle-engine/src/core/state_sanitizer.rs",
    "trueidle-engine/src/core/talent_math.rs",
    "trueidle-engine/src/core/tier_config.rs",
    "trueidle-engine/src/core/training_caps.rs",
    "trueidle-engine/src/core/xp_curves.rs",
    "trueidle-engine/src/core.rs",
    "trueidle-engine/src/engine/achievements.rs",
    "trueidle-engine/src/engine/alchemy.rs",
    "trueidle-engine/src/engine/combat_res.rs",
    "trueidle-engine/src/engine/combat_resolution.rs",
    "trueidle-engine/src/engine/dev_tools.rs",
    "trueidle-engine/src/engine/economy_system.rs",
    "trueidle-engine/src/engine/forge.rs",
    "trueidle-engine/src/engine/frame.rs",
    "trueidle-engine/src/engine/game_engine.rs",
    "trueidle-engine/src/engine/harvest_system.rs",
    "trueidle-engine/src/engine/loot_system.rs",
    "trueidle-engine/src/engine/mod.rs",
    "trueidle-engine/src/engine/offline_engine.rs",
    "trueidle-engine/src/engine/potion_system.rs",
    "trueidle-engine/src/engine/progression_system.rs",
    "trueidle-engine/src/engine/slayer_automation.rs",
    "trueidle-engine/src/engine/slayer_system.rs",
    "trueidle-engine/src/engine/talent_system.rs",
    "trueidle-engine/src/lib.rs",
    "trueidle-engine/src/logs.rs",
    "trueidle-engine/src/migrations.rs",
    "trueidle-engine/src/model.rs",
    "trueidle-engine/src/save_contract.rs",
    "trueidle-engine/src/settings.rs",
    "trueidle-engine/src/tests/dev_tools_test.rs",
    "trueidle-engine/src/tests/mod.rs"
)

$pat = '^(pub (struct|enum|type|const|fn|static))\s+'

$lines = [System.Collections.Generic.List[object]]::new()

foreach ($f in $files) {
    $full = [System.IO.Path]::GetFullPath($f)
    if (-not (Test-Path $full)) {
        continue
    }
    foreach ($line in [System.IO.File]::ReadLines($full)) {
        if ($line -match $pat) {
            $kind = $Matches[1]
            $rest = $line -replace $pat, ''
            $name = ($rest -split '\s+')[0]
            if ($name -match '^\w+$') {
                $lines.Add([PSCustomObject]@{File=$full; Kind=$kind; Name=$name; Line=$line.TrimEnd()})
            }
        }
    }
}

$counts = $lines | Group-Object Name, Kind | Where-Object { $_.Count -gt 1 }

if ($counts.Count -eq 0) {
    Write-Output "NO_DUPLICATES"
    exit
}

Write-Output "DUPLICATES_BY_NAME_KIND"
Write-Output "---"

foreach ($g in $counts) {
    Write-Output "NAME_KIND: $($g.Name) | $($g.Group[0].Kind)"
    foreach ($item in $g.Group) {
        Write-Output "  $($item.File) :: $($item.Kind) $($item.Name)"
        Write-Output "    $($item.Line)"
    }
    Write-Output "---"
}

#!/usr/bin/env bash
# repeat_audit.sh — one-shot helper for future cross-checks.
# Run from the working folder, e.g. bash scripts/repeat_audit.sh
set -e

WORK_DIR="$(pwd)"
TS_SRC="trueidle-ts"
RS_SRC="trueidle-engine"

if [ -d "$TS_SRC" ]; then
  echo "=== TS format importers ==="
  grep -RInE 'from ["\x27].*format"' "$WORK_DIR/$TS_SRC/src" --include '*.ts' 2>/dev/null | grep -v node_modules || true
  echo "=== TS dev/sandbox surface ==="
  grep -RInE 'export (function|const|enum|class|interface)' "$WORK_DIR/$TS_SRC/src/engine/DevTools.ts" "$WORK_DIR/$TS_SRC/src/engine/Engine.ts" "$WORK_DIR/$TS_SRC/src/core/StateSanitizer.ts" "$WORK_DIR/$TS_SRC/src/core/format.ts" "$WORK_DIR/$TS_SRC/src/format.ts" "$WORK_DIR/$TS_SRC/src/ui/util_format.ts" 2>/dev/null || true
  echo "=== TS dev/sandbox constants ==="
  grep -nE 'DEV_MIN_SPEED|DEV_MAX_SPEED|DEV_MAX_CURRENCY|DEV_MAX_CLASS_LEVEL|DEV_MAX_SLAYER_POINTS|DEV_DEFAULT_TALENT_POINTS|MAX_LEVEL|MAX_STAGE|BEAST_CAP|MINION_SOAK|MAX_FLOOR' "$WORK_DIR/$TS_SRC/src/core/StateSanitizer.ts" "$WORK_DIR/$TS_SRC/src/core/Balance.ts" "$WORK_DIR/$TS_SRC/src/engine/DevTools.ts" "$WORK_DIR/$TS_SRC/src/core/BigNumberFormatter.ts" 2>/dev/null || true
  echo "=== TS format surface ==="
  echo "=== TS format surface ==="
  grep -nE 'export (function|const)' "$WORK_DIR/$TS_SRC/src/format.ts" "$WORK_DIR/$TS_SRC/src/core/format.ts" "$WORK_DIR/$TS_SRC/src/ui/util_format.ts" "$WORK_DIR/$TS_SRC/src/core/BigNumberFormatter.ts" 2>/dev/null || true
  echo "=== TS format file diff ==="
  if [ -f "$WORK_DIR/$TS_SRC/src/format.ts" ] && [ -f "$WORK_DIR/$TS_SRC/src/core/format.ts" ]; then
    echo "Differences between src/format.ts and src/core/format.ts:"
    diff "$WORK_DIR/$TS_SRC/src/format.ts" "$WORK_DIR/$TS_SRC/src/core/format.ts" || true
  fi
  echo "=== RS save file diff vs TS ==="
  echo "Note: Rust save_contract.rs is not a bit-for-bit copy of TS save/adapter.ts; it is a parallel contract."
  echo "=== TS save surface ==="
  grep -RInE 'export (function|const|enum|class|interface)' "$WORK_DIR/$TS_SRC/src/save/adapter.ts" "$WORK_DIR/$TS_SRC/src/save/migrations.ts" 2>/dev/null || true
fi

if [ -d "$RS_SRC" ]; then
  echo "=== RS dev/sandbox constants ==="
  grep -nE 'DEV_MIN_SPEED|DEV_MAX_SPEED|DEV_MAX_CURRENCY|DEV_MAX_CLASS_LEVEL|DEV_MAX_SLAYER_POINTS|DEV_DEFAULT_TALENT_POINTS|MAX_LEVEL|MAX_STAGE|BEAST_CAP|MINION_SOAK|MAX_FLOOR' "$WORK_DIR/$RS_SRC/src/core/state_sanitizer.rs" "$WORK_DIR/$RS_SRC/src/core/balance.rs" "$WORK_DIR/$RS_SRC/src/engine/dev_tools.rs" 2>/dev/null || true
  echo "=== RS save surface ==="
  grep -RInE 'pub (fn|const|struct|enum|use)' "$WORK_DIR/$RS_SRC/src/save_contract.rs" "$WORK_DIR/$RS_SRC/src/core/formatting.rs" "$WORK_DIR/$RS_SRC/src/engine/dev_tools.rs" 2>/dev/null || true
  echo "=== RS test surface ==="
  ls "$WORK_DIR/$RS_SRC/tests/*.rs" 2>/dev/null | sed "s|$WORK_DIR/||; s|^.*/||" || true
fi

if [ -d "$RS_SRC" ]; then
  echo "=== RS dev/sandbox constants ==="
  grep -nE 'DEV_MIN_SPEED|DEV_MAX_SPEED|DEV_MAX_CURRENCY|DEV_MAX_CLASS_LEVEL|DEV_MAX_SLAYER_POINTS|DEV_DEFAULT_TALENT_POINTS|MAX_LEVEL|MAX_STAGE|BEAST_CAP|MINION_SOAK|MAX_FLOOR' "$WORK_DIR/$RS_SRC"/core/state_sanitizer.rs "$WORK_DIR/$RS_SRC"/core/balance.rs "$WORK_DIR/$RS_SRC"/core/Format.rs "$WORK_DIR/$RS_SRC"/engine/dev_tools.rs 2>/dev/null || true
  echo "=== RS save surface ==="
  grep -RInE 'pub (fn|const|struct|enum|use)' "$WORK_DIR/$RS_SRC"/save_contract.rs "$WORK_DIR/$RS_SRC"/core/formatting.rs "$WORK_DIR/$RS_SRC"/engine/dev_tools.rs 2>/dev/null || true
  echo "=== RS test surface ==="
  ls "$WORK_DIR/$RS_SRC"/tests/*.rs 2>/dev/null | sed "s|$WORK_DIR/||" || true
fi

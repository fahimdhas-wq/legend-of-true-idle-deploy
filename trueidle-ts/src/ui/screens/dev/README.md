# Dev panel (TS port, wired)

Port of the Kotlin developer panel under `kotlin-reference/ui/components/DevPanel*.kt`.
The panel is now wired through `GameUI.bindDevPanel()` / `handleDevAction()`.
These modules were originally added as an additive change; the equipment catalogue was not touched.

## Public API

```ts
import {
  devPanelHTML,
  DEV_PANEL_TABS,
  type DevPanelProps,
  type DevPanelTab,
} from "./ui/screens/dev/DevPanel";
```

`devPanelHTML(props)` is a pure function returning an HTML string. It never calls the
engine and never mutates `state`.

```ts
interface DevPanelProps {
  state: GameState;
  open?: boolean;               // default false
  selectedTab?: DevPanelTab;    // default "OVERVIEW" (label STATE)
  devQty?: number;              // default 1; applies to beast/minion/gear spawns
  commandLine?: string;         // default ""
  confirmReset?: boolean;       // default false (two-step hard reset)
}
```

`DEV_PANEL_TABS` mirrors the Kotlin `DevTab` order/labels:
`STATE, BEASTS, GEAR, LEVELS, SLAYER, QUESTS, CURRENCY, CHEATS, CONSOLE`.
The ids are `OVERVIEW, BEASTS, GEAR, PROGRESSION, SLAYER, QUESTS, RESOURCES, CHEATS, CONSOLE`.

Supporting exports:
- `DevPanelChrome.ts`: `devActionAttrs`, `devActionButtonHTML`, `devCurrencyRowHTML`, etc.
- `DevPanelOverviewTabs.ts`: `devOverviewTabHTML`, `devResourcesTabHTML`.
- `DevPanelGearQuestsTabs.ts`: `devGearTabHTML`, `devQuestsTabHTML`.
- `DevPanelRosterTabs.ts`: `devBeastsTabHTML`, `devProgressionTabHTML`, `devSlayerTabHTML`.
- `src/core/SlayerAutomationPolicy.ts`: pure read-only port of `SlayerAutomationPolicy`
  used by the SLAYER board readout (target per slot and controller status). The live
  controller still lives in `Engine.ts`; this helper does not drive it.

## Event contract

### DOM / delegation

Every clickable control has `data-dev-action="<action-id>"`. Parameter values are extra
`data-dev-*` attributes. Every control also has `data-dev-tag` (mirrors Kotlin `testTag`).

- Bind **one** delegated click listener to the panel root, then dispatch on
  `(event.target as HTMLElement).closest<HTMLElement>("[data-dev-action]")?.dataset.devAction`.
- Read parameters through `button.dataset.devKind`, `dataset.devAmount`, etc.
- The CONSOLE text input is the one exception to the action pattern: it carries
  `data-dev-input="command-line"` and `data-dev-tag="dev_command_input"`. On the RUN action,
  the host reads `input.value` and calls `engine.devRunCommand(value)`.
- After every action, re-render the panel with updated props (`open`, `selectedTab`, `devQty`,
  `commandLine`, `confirmReset`). Engine mutators return void and update
  `engine.getState()`; `commandLine` remains a host-owned UI value.
- Boolean parameters are emitted as strings (`"true"` / `"false"`), never dropped when false.

### Panel-owned UI state

| Action | Data attributes | Host responsibility |
| --- | --- | --- |
| `panel-toggle` | `data-dev-open` | Flip `open`; when closing also set `confirmReset=false` |
| `panel-close` | — | Set `open=false`, `confirmReset=false` |
| `select-tab` | `data-dev-tab` (tab id) | Set `selectedTab` |
| `set-qty` | `data-dev-qty` (1/10/100) | Set `devQty` |
| `hard-reset` | `data-dev-confirm` (`true`/`false`) | First click sets `confirmReset=true`; second calls `engine.devHardReset()` and closes |
| `clear-command` | — | Set `commandLine=""` |
| `copy-save-json` | — | Serialize save + write to clipboard |
| `save-sandbox-now` | — | Host save now |
| `exit-sandbox` | — | Host sandbox exit |

### STATE board

| Action | Parameters | Suggested Engine / host call |
| --- | --- | --- |
| `full-heal` | — | `engine.devFullHeal()` |
| `reset-cooldowns` | — | `engine.devResetCooldowns()` |
| `instant-kill` | — | `engine.devInstantKill()` |
| `run-scenario` | `data-dev-scenario` (`NEAR_DEATH`, `ZERO_CURRENCIES`, `FLOOD_INVENTORY`, `EMPTY_ROSTERS`, `ENDGAME_PEAK`, `MAX_FLOOR`) | `engine.devRunScenario(scenario)` |
| `spawn-fresh-monster` | — | `engine.devSpawnFreshMonster()` |
| `fight-promotion-boss` | — | `engine.fightPromotionBoss()` |

### CURRENCY board

| Action | Parameters | Suggested Engine / host call |
| --- | --- | --- |
| `add-currency` | `data-dev-kind`, `data-dev-amount` | `engine.devAddCurrency(kind, Number(amount))` |
| `max-currency` | `data-dev-kind` | `engine.devMaxCurrency(kind)` |
| `max-all-currencies` | — | `engine.devMaxAllCurrencies()` |
| `grant-resource-stockpile` | — | `engine.devGrantResourceStockpile()` |
| `grant-potion-stockpile` | — | `engine.devGrantPotionStockpile()` |

### GEAR board

| Action | Parameters | Suggested Engine / host call |
| --- | --- | --- |
| `grant-max-tier-gear` | — | `engine.devGrantMaxTierGear()` |
| `grant-starter-gear-set` | — | `engine.devGrantStarterGearSet()` |
| `grant-random-epic-gear` | — | `engine.devGrantRandomEpicGear()` |
| `sell-all-junk` | — | `engine.devSellAllJunk()` |
| `dismantle-all-unequipped` | — | `engine.dismantleAllUnequipped()` |
| `clear-unequipped-inventory` | — | `engine.devClearUnequippedInventory()` |
| `generate-custom-equipment` | `data-dev-slot`, `data-dev-tier`, `data-dev-stars`, `data-dev-count` | `engine.devGenerateCustomEquipment(slot, tier, stars, count)` |
| `craft-tier-set` | `data-dev-tier` | `engine.craftTierSet(tier)` |
| `craft-highest-possible` | — | `engine.craftHighestPossible()` |

### QUESTS board

| Action | Parameters | Suggested Engine / host call |
| --- | --- | --- |
| `complete-all-quests` | — | `engine.devCompleteAllQuests()` |
| `claim-all-quests` | `data-dev-period` (`DAILY`, `WEEKLY`, `MONTHLY`, `REPEATED`) | `engine.claimAllQuests(period)` |
| `reset-quest-boards` | `data-dev-periods` (`DAILY,WEEKLY,MONTHLY,REPEATED`) | `for (const p of periods) engine.devResetQuestBoard(p)` |

### BEASTS board

| Action | Parameters | Suggested Engine / host call |
| --- | --- | --- |
| `max-all-beasts` | — | `engine.devMaxAllBeasts()` |
| `grant-five-star-beasts` | `data-dev-count` (1..20) | `engine.devGrantFiveStarBeasts(count)` |
| `fuse-all-beasts` | — | `engine.fuseAllDuplicateBeasts()` |
| `clear-beasts` | — | `engine.devClearBeasts()` |
| `spawn-custom-beast` | `data-dev-name`, `data-dev-rank`, `data-dev-stars`, `data-dev-lvl`, `data-dev-trait`, `data-dev-element`, `data-dev-count` | `engine.devSpawnCustomBeast(name, rank, stars, lvl, trait, element, count)` |
| `grant-minions` | `data-dev-per-type` | `engine.devGrantMinions(perType)` |
| `level-minions-to-max` | — | `engine.devLevelMinionsToMax()` |
| `spawn-custom-minion` | `data-dev-type`, `data-dev-count`, `data-dev-lvl` | `engine.devSpawnCustomMinion(type, count, lvl)` |
| `clear-army` | — | `engine.devClearArmy()` |

### LEVELS board

| Action | Parameters | Suggested Engine / host call |
| --- | --- | --- |
| `level-hero` | `data-dev-levels` | `engine.devLevelHero(levels)` |
| `max-all-class-levels` | — | `engine.devMaxAllClassLevels()` |
| `max-smite` | — | `engine.devMaxSmite()` |
| `max-training-nodes` | — | `engine.devMaxTrainingNodes()` |
| `reset-training-nodes` | — | `engine.devResetTrainingNodes()` |
| `reset-talents` | — | `engine.devResetTalents()` |
| `unlock-all` | — | `engine.devUnlockAll()` |
| `complete-all-achievements` | — | `engine.devCompleteAllAchievements()` |
| `claim-all-achievements` | — | `engine.devClaimAllAchievements()` |
| `jump-floor` | `data-dev-floor` | `engine.devJumpToFloor(floor)` |
| `reroll-slayer-task` | — | `engine.rerollSlayerTask()` |
| `complete-slayer-task` | — | `engine.devCompleteSlayerTask()` |
| `fill-all-plots` | — | `engine.devFillAllPlots()` |
| `fill-all-veins` | — | `engine.devFillAllVeins()` |
| `auto-queue-all` | — | `engine.devAutoQueueAll()` |

### SLAYER board

| Action | Parameters | Suggested Engine / host call |
| --- | --- | --- |
| `set-slayer-level` | `data-dev-level` | `engine.devSetSlayerLevel(level)` |
| `complete-all-slayer-tasks` | — | `engine.devCompleteAllSlayerTasks()` |
| `reroll-slayer-task` | — | `engine.rerollSlayerTask()` |
| `set-all-slayer-targets` | `data-dev-rank` | `engine.setAllSlayerSlotTargets(rank)` |
| `complete-slayer-task` | — | `engine.devCompleteSlayerTask()` |
| `toggle-slayer-automation` | `data-dev-active` | `engine.setSlayerAutomationEnabled(!active)` |
| `toggle-slayer-gold` | `data-dev-active` | `engine.updateSlayerAutomation(s => ({ ...s, allowGoldSpending: !s.allowGoldSpending }))` |
| `toggle-slayer-diamonds` | `data-dev-active` | `engine.updateSlayerAutomation(s => ({ ...s, autoCompleteWithDiamonds: !s.autoCompleteWithDiamonds }))` |

### CHEATS board

| Action | Parameters | Suggested Engine / host call |
| --- | --- | --- |
| `set-game-speed` | `data-dev-speed` (1/5/10/50/100) | `engine.setGameSpeed(speed)` |
| `toggle-god-mode` | — | `engine.devToggleGodMode()` |
| `toggle-one-shot` | — | `engine.devToggleOneShot()` |
| `toggle-infinite-mana` | — | `engine.devToggleInfiniteMana()` |
| `toggle-auto-advance` | — | `engine.toggleAutoAdvance()` |
| `toggle-auto-collect` | — | `engine.toggleAutoCollect()` |
| `toggle-auto-equip` | — | `engine.toggleAutoEquipBestGear()` |
| `toggle-auto-merge` | — | `engine.toggleAutoMergeBeasts()` |
| `toggle-aegis` | — | `engine.toggleEssenceAegis()` |
| `fast-forward` | `data-dev-seconds` (60/300) | `engine.devFastForward(seconds)` |
| `simulate-next-day` | — | `engine.simulateNextDay()` |
| `claim-daily` | `data-dev-sprint` (`true`/`false`) | `engine.claimDailyLogin(sprint === "true")` |
| `clear-logs` | — | `engine.clearLogs()` |
| `cycle-notation` | — | `engine.setNotation(nextNotation(state.display.notation))` |
| `set-hp-threshold` | `data-dev-pct` | `engine.setHpAutoThreshold(pct)` |
| `set-mp-threshold` | `data-dev-pct` | `engine.setMpAutoThreshold(pct)` |
| `toggle-sound` | — | host/automation mutation (Kotlin `onToggleSound`) |
| `toggle-reduced-motion` | — | host/automation mutation |
| `toggle-battery-saver` | — | host/automation mutation |
| `apply-power-profile` | `data-dev-profile` (`ECO`, `BALANCED`, `PERFORMANCE`) | `engine.applyPowerProfile(profile.toLowerCase())` or host settings handler |
| `save-sandbox-now` | — | host save |
| `exit-sandbox` | — | host sandbox exit |

### CONSOLE board

| Control | Attributes | Host responsibility |
| --- | --- | --- |
| Quick chips | `data-dev-action="run-command"`, `data-dev-command` | Set `commandLine=command`, then `engine.devRunCommand(command)` |
| Input | `data-dev-input="command-line"` | Keep `commandLine` host state |
| RUN | `data-dev-action="run-command"` (no `data-dev-command`) | Read input value → `engine.devRunCommand` |
| HELP | `data-dev-action="run-command"`, `data-dev-command="help"` | `engine.devRunCommand("help")` |
| CLEAR LINE | `data-dev-action="clear-command"` | Set `commandLine=""` |
| Exact write | `data-dev-action="set-currency-exact"`, `data-dev-kind`, `data-dev-amount` | `engine.devSetCurrency(kind, amount)` |
| Exact write | `data-dev-action="set-hero-level"`, `data-dev-level` | `engine.devSetHeroLevel(level)` |

## Kotlin parity notes

- All nine Kotlin `DevTab` boards and their rendered controls are present. Kotlin callbacks
  that exist on `DevPanel` but are **not** surfaced by the current Kotlin tab bodies were
  not invented: `onSetCraftUsage` and `onRespawnNow` are omitted, matching the Kotlin UI.
- Kotlin Compose visuals (type sizes, exact gold/neon palette, haptics, sounds, animated
  press states) are approximated with plain CSS using the web theme variables. Layout,
  labels, grouping and control behavior mirror the Kotlin structure.
- Kotlin local `rememberSaveable` UI state (`open`, `confirmReset`, `selectedTab`, `devQty`,
  `commandLine`) is now host-owned props; the panel itself is stateless.
- Kotlin's live scene/DOM layout does not use the exact same font stack; no assets were
  added for that. The Kotlin `DevPanelChrome` icons are Unicode glyphs and are preserved.
- The header text remains Kotlin's original `ACTIVE DEBUG AGENT · 6 SUB-SYSTEMS` even
  though nine boards are rendered, for label parity.
- The SLAYER status/target values come from the additive pure policy helper. `Engine.ts`
  still contains its own private policy copies and remains the source of truth for actual
  automation; unifying them was intentionally left out to keep this change additive.
  There is a possible divergence if the engine's policy changes without updating the helper.
- `save-json`, sound, reduced-motion, battery-saver, sandbox exit and sandbox save are
  host concerns; the Kotlin panel takes callbacks for them too, but the TS engine does not
  expose all of those as dev-facade methods.
- All generated HTML is escaped through the shared render utilities / local escaping.
- No game logic was forked into the UI.

## Verification

`cd trueidle-ts && npx tsc --noEmit` passes with no errors (including these modules).

// ─── TrueIdle Web UI — cyberpunk idle game interface ───
import { fmtShort } from "../format";
import * as stageFn from "../core/StageHierarchy";
import { saveSave, saveActiveState, loadOutcome, isSandboxActive, setSandboxActive, saveSandboxSave, loadSandboxOutcome, sandboxSaveExists, deleteSandboxSave } from "../save/adapter";
import { BeastSortKey } from "./screens/BeastSortHelper";
import { gameFrameHTML, bootFrameHTML, bindShell } from "./Shell";
import { bootLoginScreenHTML, bindBootLogin } from "./screens/BootLoginScreen";
import { combatScreenBody, combatMapOverlayHTML } from "./screens/CombatScreen";
import { offlineLootDialogHTML } from "./components/OfflineLootDialog";
import { craftCelebrationDialogHTML } from "./components/CraftCelebrationDialog";
import { filterLogs } from "./components/LogView";
import { settingsScreenHTML } from "./screens/SettingsScreen";
import { arsenalScreenBody } from "./screens/arsenal/ArsenalScreen";
import { genesisScreenHTML } from "./screens/GenesisScreen";
import { classScreenHTML } from "./screens/ClassScreen";
import { forgeScreenHTML } from "./screens/ForgeScreen";
import { bracketOf } from "../core/TierConfig";
import * as ContentCatalog from "../core/ContentCatalog";
import * as dailyLogin from "../core/DailyLogin";
import { harvestScreenHTML } from "./screens/HarvestScreen";
import { slayerScreenHTML, initialSlayerUiState } from "./screens/SlayerScreen";
import { alchemyScreenBody, initialAlchemyUiState } from "./screens/alchemy/AlchemyScreen";
import { talentScreenBody } from "./screens/talent/TalentScreen";
import { statsScreenBody } from "./screens/StatsScreen";
import { trainingScreenBody } from "./screens/TrainingScreen";
import { bindSegmentedTabs } from "./components/SegmentedTabs";
import { DisciplineCategory } from "../core/DisciplineCategory";
import { SettingsSubTab } from "./screens/settings/SettingsSubTab";
import { applyPlaystyleToAutomation, PLAYSTYLE_ARCHETYPES } from "./screens/settings/SettingsPlaystyleHub";
import * as slayerMathMod from "../core/SlayerMath";
import { BUDGET_STEPS, INTERVAL_STEPS, stepIndex } from "./screens/slayer/SlayerAutomationControls";
import { devPanelHTML } from "./screens/dev/DevPanel";
import { GameCaps } from "../core/GameCaps";
import { bindBattleStageCanvas, renderBattleStageCanvas } from "./stage/BattleStageCanvas";
import { playSound } from "./audio/AudioEngine";
const slayerMath = slayerMathMod;
let genesisState = null;
let classState = "OVERVIEW";
let forgeState = { activeSection: "EQUIPMENT", activeCategory: "ALL", selectedBracket: "MORTAL", selectedTierOrdinal: 0 };
let harvestState = "FARMING";
let settingsState = SettingsSubTab.SYSTEM;
let settingsSystemExpanded = {};
let settingsDailyTrack = "SPRINT";
let settingsInspectedDay;
let settingsQuestPeriod = "DAILY";
let settingsQuestFilter = "ALL";
let settingsAchievementCategory = "ALL";
let settingsAchievementFilter = "ALL";
let settingsSandboxDialog;
let alchemyUi = { ...initialAlchemyUiState };
let arsenalVaultTab = "GEAR";
let arsenalGearSubTab = "ALL";
let arsenalFocusedSlot = null;
let combatMapOpen = false;
let combatJumpSection = "stage";
let combatLogFilter = "all";
let combatLogSearch = "";
let combatLogCopyFeedback = "";
let slayerUi = {
    quickHuntDraft: initialSlayerUiState.quickHuntDraft,
    globalTargetDraft: initialSlayerUiState.globalTargetDraft,
    advancedOpen: initialSlayerUiState.advancedOpen,
};
function localFmtShort(v) {
    return fmtShort(v);
}
export class GameUI {
    container;
    engine;
    activeTab = "combat";
    statsSection = "stat";
    celebrationSignature = null;
    celebrationTimer = null;
    devPanelOpen = false;
    devPanelTab = "OVERVIEW";
    devPanelQty = 1;
    devPanelCommandLine = "";
    devPanelConfirmReset = false;
    sandboxSummaryCache = "";
    constructor(engine) {
        this.engine = engine;
        this.refreshSandboxSummaryFromStore();
        this.container = document.createElement("div");
        this.container.className = "game-container";
        const appEl = document.getElementById("app");
        if (appEl)
            appEl.appendChild(this.container);
        this.render(engine.getState());
        document.addEventListener("keydown", (e) => {
            if (e.key === "h" || e.key === "H") {
                // Harvest all ready plots
            }
        });
    }
    render(state) {
        let html = this.shellFrameHTML(state);
        if (state.meta.hasCompletedBootSequence) {
            if (state.pendingOfflineLoot) {
                html += offlineLootDialogHTML({
                    state,
                    loot: state.pendingOfflineLoot,
                    reducedMotion: state.automation.reducedMotion,
                });
            }
            else if (state.pendingCraftCelebration) {
                html += craftCelebrationDialogHTML({
                    celebration: state.pendingCraftCelebration,
                    reducedMotion: state.automation.reducedMotion,
                });
                const signature = JSON.stringify(state.pendingCraftCelebration);
                if (signature !== this.celebrationSignature) {
                    this.celebrationSignature = signature;
                    playSound(shellAudioFromAutomation(state), "CELEBRATION", true, true);
                    if (this.celebrationTimer !== null)
                        window.clearTimeout(this.celebrationTimer);
                    this.celebrationTimer = window.setTimeout(() => {
                        this.engine.dismissCraftCelebration();
                        this.render(this.engine.getState());
                    }, 5000);
                }
            }
        }
        if (!state.pendingCraftCelebration) {
            if (this.celebrationTimer !== null)
                window.clearTimeout(this.celebrationTimer);
            this.celebrationTimer = null;
            this.celebrationSignature = null;
        }
        // Kotlin TrueIdleApp.kt renders DevPanel only while the sandbox save is active.
        if (state.meta.hasCompletedBootSequence && isSandboxActive()) {
            html += devPanelHTML({
                state,
                open: this.devPanelOpen,
                selectedTab: this.devPanelTab,
                devQty: this.devPanelQty,
                commandLine: this.devPanelCommandLine,
                confirmReset: this.devPanelConfirmReset,
            });
        }
        // The render loop replaces the whole DOM every tick; keep the active panel's scroll position.
        const prevActiveTab = this.activeTab;
        const prevScroller = this.container.querySelector(".tab-panel.active");
        const prevScrollTop = prevScroller ? prevScroller.scrollTop : 0;
        const prevScrollLeft = prevScroller ? prevScroller.scrollLeft : 0;
        this.container.innerHTML = html;
        this.bindShellTabs(state);
        this.bindEvents(state);
        // Restore after bindEvents toggles .active; scrollTop is ignored on display:none nodes.
        if ((prevScrollTop > 0 || prevScrollLeft > 0) && prevActiveTab === this.activeTab) {
            const nextScroller = this.container.querySelector(`.tab-panel[data-tab-panel="${prevActiveTab}"]`);
            if (nextScroller) {
                nextScroller.scrollTop = prevScrollTop;
                nextScroller.scrollLeft = prevScrollLeft;
            }
        }
        this.bindDevPanel();
        const stageCanvas = this.container.querySelector("canvas[data-battle-stage]");
        if (stageCanvas) {
            bindBattleStageCanvas(stageCanvas);
            renderBattleStageCanvas(stageCanvas, state);
        }
    }
    shellFrameHTML(state) {
        if (!state.meta.hasCompletedBootSequence) {
            return bootFrameHTML({
                state,
                activeTab: "combat",
                onSelectTab: (tab) => this.setActiveTab(tab),
                children: this.bootScreenHTML(state),
            });
        }
        return gameFrameHTML({
            state,
            activeTab: this.activeTab,
            onSelectTab: (tab) => this.setActiveTab(tab),
            children: this.tabBodyHTML(state),
        });
    }
    bootScreenHTML(s) {
        return bootLoginScreenHTML({
            scanlinesEnabled: s.automation.scanlineEffectsEnabled,
            particlesEnabled: s.automation.particleEffectsEnabled,
            soundEnabled: s.automation.soundEnabled,
            hasCompletedBootSequence: s.meta.hasCompletedBootSequence,
        });
    }
    tabBodyHTML(s) {
        return `
      <div class="tab-content" id="tabContent">
        <div class="tab-panel" data-tab-panel="combat">${this.combatTabHTML(s)}</div>
        <div class="tab-panel" data-tab-panel="training">${this.trainingTabHTML(s)}</div>
        <div class="tab-panel" data-tab-panel="class">${this.classTabHTML(s)}</div>
        <div class="tab-panel" data-tab-panel="stats">${this.statsTabHTML(s)}</div>
        <div class="tab-panel" data-tab-panel="inventory">${this.inventoryTabHTML(s)}</div>
        <div class="tab-panel" data-tab-panel="settings">${this.settingsTabHTML(s)}</div>
      </div>
    `;
    }
    genesisTabHTML(s) {
        return genesisScreenHTML({
            state: s,
            activeSubTab: genesisState?.activeSubTab ?? "BEASTS",
            selectedRankFilter: genesisState?.selectedRankFilter ?? 0,
            beastSort: genesisState?.beastSort ?? { key: BeastSortKey.DPS, ascending: false },
            selectedBeast1: genesisState?.selectedBeast1 ?? null,
            selectedBeast2: genesisState?.selectedBeast2 ?? null,
            salvageMode: genesisState?.salvageMode ?? false,
            salvageIds: genesisState?.salvageIds ?? new Set(),
            onSelectSubTab: (tab) => this.onGenesisSubTab(tab),
            onSelectRankFilter: (rank) => this.onGenesisRankFilter(rank),
            onSetBeastSort: (sort) => this.onGenesisBeastSort(sort),
            onSelectBeast: (id) => this.onGenesisSelectBeast(id),
            onToggleSalvageMode: () => this.onGenesisToggleSalvage(),
            onSelectAllSalvage: () => this.onGenesisSelectAllSalvage(),
            onConfirmSalvage: () => this.onGenesisConfirmSalvage(),
            onMergeBeasts: (id1, id2) => this.onGenesisMerge(id1, id2),
            onAutoFuseBeasts: () => this.onGenesisAutoFuse(),
            onSummonMinion: (type) => this.onGenesisSummon(type),
            onBatchSummonMinion: (type, qty) => this.onGenesisBatchSummon(type, qty),
            onUpgradeDiscipline: (cat, id) => this.onGenesisUpgrade(cat, id),
        });
    }
    onGenesisSubTab(tab) {
        if (!genesisState)
            genesisState = {};
        genesisState.activeSubTab = tab;
        this.render(this.engine.getState());
    }
    onGenesisRankFilter(rank) {
        if (!genesisState)
            genesisState = {};
        genesisState.selectedRankFilter = rank;
        this.render(this.engine.getState());
    }
    onGenesisBeastSort(sort) {
        if (!genesisState)
            genesisState = {};
        genesisState.beastSort = sort;
        this.render(this.engine.getState());
    }
    onGenesisSelectBeast(id) {
        if (!genesisState)
            genesisState = {};
        const s1 = genesisState.selectedBeast1;
        const s2 = genesisState.selectedBeast2;
        if (s1 == null)
            genesisState.selectedBeast1 = id;
        else if (s2 == null && id !== s1)
            genesisState.selectedBeast2 = id;
        else {
            genesisState.selectedBeast1 = null;
            genesisState.selectedBeast2 = null;
        }
        this.render(this.engine.getState());
    }
    onGenesisToggleSalvage() {
        if (!genesisState)
            genesisState = {};
        genesisState.salvageMode = !genesisState.salvageMode;
        genesisState.salvageIds = new Set();
        genesisState.selectedBeast1 = null;
        genesisState.selectedBeast2 = null;
        this.render(this.engine.getState());
    }
    onGenesisSelectAllSalvage() {
        if (!genesisState)
            genesisState = {};
        const s = this.engine.getState();
        const allIds = new Set(s.beasts.beasts.map((b) => b.id));
        if (genesisState.salvageIds.size === allIds.size)
            genesisState.salvageIds = new Set();
        else
            genesisState.salvageIds = allIds;
        this.render(this.engine.getState());
    }
    onGenesisConfirmSalvage() {
        if (!genesisState)
            genesisState = {};
        const s = this.engine.getState();
        const ids = Array.from(genesisState.salvageIds);
        for (const id of ids) {
            const i = s.beasts.beasts.find((b) => b.id === id);
            if (i) {
                s.player.gold = s.player.gold + this.goldFor(i);
                s.necro.boneEssence = s.necro.boneEssence + this.bonesFor(i);
                s.beasts.beasts = s.beasts.beasts.filter((b) => b.id !== id);
            }
        }
        genesisState.salvageIds = new Set();
        this.render(this.engine.getState());
    }
    bonesFor(b) {
        const stars = Math.max(1, b.stars - 0);
        return (5 + 3 * Math.max(1, b.rank)) * Math.pow(2, Math.max(0, Math.min(30, b.stars - 1)));
    }
    goldFor(b) {
        return 50 * Math.max(1, b.stars) * Math.max(1, b.rank);
    }
    onGenesisMerge(id1, id2) {
        if (!genesisState)
            genesisState = {};
        const s = this.engine.getState();
        const b1 = s.beasts.beasts.find((b) => b.id === id1);
        const b2 = s.beasts.beasts.find((b) => b.id === id2);
        if (b1 && b2 && b1.name === b2.name && b1.rank === b2.rank && b1.stars === b2.stars) {
            const evolved = b1.stars >= 5;
            const newStars = Math.min(5, b1.stars + 1);
            const newRank = evolved ? Math.min(7, b1.rank + 1) : b1.rank;
            const merged = {
                ...b1,
                id: b1.id,
                stars: newStars,
                rank: newRank,
                lvl: Math.min(100, b1.lvl + b2.lvl),
                xp: Math.min(1e12, b1.xp + b2.xp),
                dps: b1.dps + b2.dps,
                hp: b1.hp + b2.hp,
                maxHp: b1.maxHp + b2.maxHp,
            };
            s.beasts.beasts = s.beasts.beasts.filter((b) => b.id !== id1 && b.id !== id2);
            s.beasts.beasts.push(merged);
        }
        genesisState.selectedBeast1 = null;
        genesisState.selectedBeast2 = null;
        this.render(this.engine.getState());
    }
    onGenesisAutoFuse() {
        const s = this.engine.getState();
        const beasts = s.beasts.beasts;
        const groups = new Map();
        for (const b of beasts) {
            const key = `${b.name}|${b.rank}|${b.stars}`;
            const list = groups.get(key) ?? [];
            list.push(b);
            groups.set(key, list);
        }
        const toMerge = [];
        for (const [, list] of groups) {
            for (let i = 0; i + 1 < list.length; i += 2) {
                toMerge.push([list[i].id, list[i + 1].id]);
            }
        }
        for (const [id1, id2] of toMerge)
            this.onGenesisMerge(id1, id2);
        this.render(this.engine.getState());
    }
    onGenesisSummon(type) {
        const s = this.engine.getState();
        const cost = 10;
        if (s.necro.boneEssence >= cost && s.necro.army.length < 500) {
            s.necro.boneEssence -= cost;
            s.necro.army.push({ id: `minion_${type}_${Date.now()}`, type, count: 1, lvl: 1, dps: 4, soak: 15 });
        }
        this.render(this.engine.getState());
    }
    onGenesisBatchSummon(type, qty) {
        const s = this.engine.getState();
        const cost = 10 * qty;
        if (s.necro.boneEssence >= cost && s.necro.army.length + qty <= 500) {
            s.necro.boneEssence -= cost;
            s.necro.army.push({ id: `minion_${type}_${Date.now()}`, type, count: qty, lvl: 1, dps: 4, soak: 15 });
        }
        this.render(this.engine.getState());
    }
    onGenesisUpgrade(category, id) {
        const s = this.engine.getState();
        const upg = (category === "BEAST" ? s.beasts : s.necro).upgrades.find((u) => u.id === id);
        if (upg && (category === "BEAST" ? s.player.gold : s.necro.boneEssence) >= upg.baseCost && upg.rank < upg.maxRank) {
            if (category === "BEAST") {
                s.player.gold -= upg.baseCost;
                upg.rank = upg.rank + 1;
            }
            else {
                s.necro.boneEssence -= upg.baseCost;
                upg.rank = upg.rank + 1;
            }
        }
        this.render(this.engine.getState());
    }
    bindShellTabs(state) {
        bindShell(this.container, (tab) => this.setActiveTab(tab), () => this.setActiveTab("settings"), () => {
            const s = this.engine.getState();
            s.automation.soundEnabled = !s.automation.soundEnabled;
            this.render(s);
        }, () => {
            const s = this.engine.getState();
            s.automation.scanlineEffectsEnabled = !s.automation.scanlineEffectsEnabled;
            this.render(s);
        });
        const getState = () => this.engine.getState();
        bindBootLogin(this.container, {
            scanlinesEnabled: state.automation.scanlineEffectsEnabled,
            particlesEnabled: state.automation.particleEffectsEnabled,
            soundEnabled: state.automation.soundEnabled,
            onToggleSound: () => {
                const s = getState();
                s.automation.soundEnabled = !s.automation.soundEnabled;
                this.render(s);
            },
            onBootComplete: (name) => {
                const s = getState();
                s.meta.hasCompletedBootSequence = true;
                s.meta.playerName = name;
                this.render(s);
            },
        });
    }
    settingsDialog = null;
    onForgeUpgradeDiscipline(cat, id) {
        this.onHarvestUpgradeDiscipline(cat, id);
    }
    onHarvestUpgradeDiscipline(cat, id) {
        const s = this.engine.getState();
        const targetTier = DisciplineCategory.ARMORY;
        const effectiveCat = cat === DisciplineCategory.ARMORY ? cat : targetTier;
        if (effectiveCat === DisciplineCategory.ARMORY) {
            const upg = s.armory.upgrades.find((u) => u.id === id);
            if (!upg || upg.rank >= upg.maxRank)
                return;
            const cost = Math.floor(upg.baseCost * Math.pow(upg.costMultiplier, Math.max(0, upg.rank)));
            if (s.player.gold < cost)
                return;
            s.player.gold -= cost;
            upg.rank = upg.rank + 1;
            this.render(s);
            return;
        }
        if (effectiveCat === DisciplineCategory.HARVEST) {
            const upg = s.harvest.upgrades.find((u) => u.id === id);
            if (!upg || upg.rank >= upg.maxRank)
                return;
            const cost = Math.floor(upg.baseCost * Math.pow(upg.costMultiplier, Math.max(0, upg.rank)));
            if (s.player.gold < cost)
                return;
            s.player.gold -= cost;
            upg.rank = upg.rank + 1;
            this.render(s);
            return;
        }
        if (effectiveCat === DisciplineCategory.HERBLORE) {
            const upg = s.armory.upgrades.find((u) => u.id === id);
            if (!upg || upg.rank >= upg.maxRank)
                return;
            const cost = Math.floor(upg.baseCost * Math.pow(upg.costMultiplier, Math.max(0, upg.rank)));
            if (s.player.gold < cost)
                return;
            s.player.gold -= cost;
            upg.rank = upg.rank + 1;
            this.render(s);
        }
    }
    onForgeCraftEquipment(_props, slot, tier, bar, name, qty) {
        const krt = ContentCatalog;
        const groupRecipes = krt.RECIPES_BY_GROUP[slot] ?? [];
        const recipe = groupRecipes.find((r) => r.tier === tier && r.reqBar === bar && r.reqQty === qty);
        if (!recipe)
            return;
        this.engine.craftEquipment(recipe);
        this.render(this.engine.getState());
    }
    bindEvents(_s) {
        const engine = this.engine;
        const getState = () => engine.getState();
        const render = () => this.render(getState());
        this.container.querySelectorAll("#tabContent > [data-tab-panel]").forEach((panel) => {
            panel.classList.toggle("active", panel.dataset.tabPanel === this.activeTab);
        });
        this.container.querySelectorAll("[data-class-section]").forEach((row) => {
            row.addEventListener("click", () => {
                const section = row.dataset.classSection;
                if (!section || section === classState)
                    return;
                classState = section;
                render();
            });
        });
        this.container.querySelectorAll("[data-class-nav]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const section = btn.dataset.classNav;
                if (!section || section === classState)
                    return;
                classState = section;
                render();
            });
        });
        this.container.querySelectorAll("[data-combat-nav]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const delta = parseInt(btn.dataset.combatNav ?? "0", 10);
                if (delta !== 0)
                    this.engine.navStage(delta);
                render();
            });
        });
        this.container.querySelectorAll("[data-action='log-filter']").forEach((btn) => {
            btn.addEventListener("click", () => {
                combatLogFilter = btn.dataset.logFilter ?? "all";
                render();
            });
        });
        const logSearch = this.container.querySelector("[data-log-search]");
        if (logSearch) {
            logSearch.value = combatLogSearch;
            logSearch.addEventListener("input", () => {
                const caret = logSearch.selectionStart ?? logSearch.value.length;
                combatLogSearch = logSearch.value;
                render();
                const next = this.container.querySelector("[data-log-search]");
                if (next) {
                    next.focus();
                    next.setSelectionRange(caret, caret);
                }
            });
        }
        this.container.querySelectorAll("[data-action='log-search-clear']").forEach((btn) => {
            btn.addEventListener("click", () => {
                combatLogSearch = "";
                render();
            });
        });
        this.container.querySelectorAll("[data-action='log-clear']").forEach((btn) => {
            btn.addEventListener("click", () => {
                this.engine.clearLogs();
                render();
            });
        });
        this.container.querySelectorAll("[data-action='log-copy']").forEach((btn) => {
            btn.addEventListener("click", () => {
                const lines = filterLogs(getState().logs, combatLogFilter, combatLogSearch)
                    .map((log) => `#${log.id} [${log.type}] ${log.text}`);
                void navigator.clipboard?.writeText(lines.join("\n"));
                combatLogCopyFeedback = "COPIED";
                render();
                window.setTimeout(() => {
                    if (combatLogCopyFeedback !== "COPIED")
                        return;
                    combatLogCopyFeedback = "";
                    render();
                }, 1600);
            });
        });
        this.container.querySelectorAll("[data-combat-jump]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const key = btn.dataset.combatJump ?? "";
                combatJumpSection = key;
                render();
                document.getElementById("combat-section-" + key)?.scrollIntoView({ behavior: "smooth", block: "start" });
            });
        });
        this.container.querySelectorAll("[data-combat-open-map]").forEach((btn) => {
            btn.addEventListener("click", () => {
                combatMapOpen = true;
                render();
            });
        });
        this.container.querySelectorAll("[data-combat-close-map]").forEach((btn) => {
            btn.addEventListener("click", () => {
                combatMapOpen = false;
                render();
            });
        });
        this.container.querySelectorAll("[data-combat-jump-to]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const stage = parseInt(btn.dataset.combatJumpTo ?? "0", 10);
                if (stage > 0)
                    this.engine.setStage(stage);
                combatMapOpen = false;
                render();
            });
        });
        this.container.querySelectorAll("[data-combat-auto]").forEach((btn) => {
            btn.addEventListener("click", () => {
                this.engine.toggleAutoAdvance();
                render();
            });
        });
        this.container.querySelectorAll("[data-combat-weapon]").forEach((row) => {
            row.addEventListener("click", () => {
                const slot = row.dataset.combatWeapon;
                if (slot)
                    this.engine.selectActiveWeapon(slot);
                render();
            });
        });
        this.container.querySelectorAll("[data-combat-talent]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const id = btn.dataset.combatTalent;
                if (id)
                    this.engine.activateTalent(id);
                render();
            });
        });
        this.container.querySelectorAll("[data-combat-potion-use]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const st = getState();
                const kind = btn.dataset.combatPotionUse === "mp" ? "mp" : "hp";
                const name = kind === "mp" ? st.potionSettings.selectedMpPotion : st.potionSettings.selectedHpPotion;
                this.engine.usePotionByName(name);
                render();
            });
        });
        this.container.querySelectorAll("[data-combat-potion-select]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const kind = btn.dataset.combatPotionSelect === "mp" ? "mp" : "hp";
                const name = btn.dataset.potionName;
                if (!name)
                    return;
                if (kind === "mp")
                    this.engine.selectMpPotion(name);
                else
                    this.engine.selectHpPotion(name);
                render();
            });
        });
        this.container.querySelectorAll("[data-combat-threshold]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const [kind, raw] = (btn.dataset.combatThreshold ?? "").split(":");
                const pct = parseInt(raw ?? "0", 10);
                if (kind === "mp")
                    this.engine.setMpAutoThreshold(pct);
                else
                    this.engine.setHpAutoThreshold(pct);
                render();
            });
        });
        this.container.querySelectorAll("[data-combat-open-slayer]").forEach((btn) => {
            btn.addEventListener("click", () => {
                classState = "SLAYER";
                this.activeTab = "class";
                render();
            });
        });
        this.container.querySelectorAll("button[data-sub-tab]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const tab = btn.dataset.subTab;
                if (tab)
                    this.onGenesisSubTab(tab);
            });
        });
        this.container.querySelectorAll("button[data-rank-filter]").forEach((btn) => {
            btn.addEventListener("click", () => {
                this.onGenesisRankFilter(parseInt(btn.dataset.rankFilter ?? "0", 10));
            });
        });
        this.container.querySelectorAll("button[data-sort-chip]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const value = btn.dataset.sortChip ?? "";
                const current = (genesisState && genesisState.beastSort) || { key: "DPS", ascending: false };
                if (value === "▲")
                    this.onGenesisBeastSort({ ...current, ascending: true });
                else if (value === "▼")
                    this.onGenesisBeastSort({ ...current, ascending: false });
                else
                    this.onGenesisBeastSort({ ...current, key: value });
            });
        });
        this.container.querySelectorAll("[data-beast-id]").forEach((card) => {
            card.addEventListener("click", () => {
                const id = card.dataset.beastId;
                if (!id)
                    return;
                if (genesisState?.salvageMode) {
                    const ids = new Set(genesisState.salvageIds ?? []);
                    if (ids.has(id))
                        ids.delete(id);
                    else
                        ids.add(id);
                    genesisState.salvageIds = ids;
                    render();
                }
                else {
                    this.onGenesisSelectBeast(id);
                }
            });
        });
        this.container.querySelectorAll("button[data-action]").forEach((btn) => {
            const action = btn.dataset.action;
            if (!action || !["auto-fuse", "toggle-salvage", "select-all-salvage", "confirm-salvage", "merge-beasts"].includes(action))
                return;
            btn.addEventListener("click", () => {
                switch (action) {
                    case "auto-fuse":
                        this.onGenesisAutoFuse();
                        break;
                    case "toggle-salvage":
                        this.onGenesisToggleSalvage();
                        break;
                    case "select-all-salvage":
                        this.onGenesisSelectAllSalvage();
                        break;
                    case "confirm-salvage":
                        this.onGenesisConfirmSalvage();
                        break;
                    case "merge-beasts":
                        if (genesisState?.selectedBeast1 && genesisState?.selectedBeast2) {
                            this.onGenesisMerge(genesisState.selectedBeast1, genesisState.selectedBeast2);
                        }
                        break;
                }
            });
        });
        this.container.querySelectorAll("button[data-type][data-qty]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const type = btn.dataset.type ?? "";
                const qty = parseInt(btn.dataset.qty ?? "1", 10);
                if (!type || qty <= 0)
                    return;
                if (qty === 1)
                    this.onGenesisSummon(type);
                else
                    this.onGenesisBatchSummon(type, qty);
            });
        });
        this.container.querySelectorAll("button[data-category][data-upg-id]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const category = btn.dataset.category ?? "";
                const id = btn.dataset.upgId ?? "";
                if (category && id)
                    this.onGenesisUpgrade(category, id);
            });
        });
        // Arsenal vault controls: tab selection, inspection, equip/unequip, sell, merge, potion use.
        this.container.querySelectorAll(".arsenal-tab-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
                const value = btn.dataset.tab ?? "";
                if (!value)
                    return;
                if (btn.closest(".arsenal-gear-sub-tabs"))
                    arsenalGearSubTab = value;
                else {
                    arsenalVaultTab = value;
                    arsenalGearSubTab = "ALL";
                }
                arsenalFocusedSlot = null;
                render();
            });
        });
        this.container.querySelectorAll("[data-arsenal-panel] .tile-btn-inspect").forEach((btn) => {
            btn.addEventListener("click", () => {
                const slot = btn.dataset.slot;
                if (!slot)
                    return;
                arsenalFocusedSlot = slot;
                render();
            });
        });
        this.container.querySelectorAll("[data-arsenal-panel] .tile-btn-unequip").forEach((btn) => {
            btn.addEventListener("click", () => {
                const id = btn.dataset.id;
                if (!id)
                    return;
                this.engine.unequipItem(id);
                render();
            });
        });
        this.container.querySelectorAll("[data-arsenal-panel] .tile-btn-sell").forEach((btn) => {
            btn.addEventListener("click", () => {
                const id = btn.dataset.id;
                if (!id)
                    return;
                this.engine.sellItem(id, 1);
                render();
            });
        });
        this.container.querySelectorAll("[data-arsenal-panel] .tile-btn-merge").forEach((btn) => {
            btn.addEventListener("click", () => {
                const id = btn.dataset.id;
                if (!id)
                    return;
                this.engine.mergeEquipment(id);
                render();
            });
        });
        this.container.querySelectorAll("[data-arsenal-panel] .tile-btn-use").forEach((btn) => {
            btn.addEventListener("click", () => {
                const id = btn.dataset.id;
                if (!id)
                    return;
                this.engine.usePotion(id);
                render();
            });
        });
        this.container.querySelectorAll("[data-arsenal-panel] .tile-btn-test").forEach((btn) => {
            btn.addEventListener("click", () => {
                const slot = btn.dataset.slot;
                if (!slot)
                    return;
                this.engine.selectActiveWeapon(slot);
                render();
            });
        });
        this.container.querySelectorAll("[data-arsenal-inspect-action]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const action = btn.dataset.arsenalInspectAction;
                const slot = arsenalFocusedSlot;
                if (action === "close" || !slot) {
                    arsenalFocusedSlot = null;
                    render();
                    return;
                }
                const itemId = btn.dataset.id;
                const inv = this.engine.getState().inventory;
                const item = (itemId ? inv.find((i) => i.id === itemId) : undefined)
                    ?? inv.find((i) => i.slot === slot && i.isEquipped)
                    ?? inv.find((i) => i.slot === slot);
                if (item) {
                    if (action === "unequip")
                        this.engine.unequipItem(item.id);
                    else if (action === "equip")
                        this.engine.equipItem(item.id);
                    else if (action === "sell")
                        this.engine.sellItem(item.id, 1);
                    else if (action === "use")
                        this.engine.usePotion(item.id);
                }
                arsenalFocusedSlot = null;
                render();
            });
        });
        const navForward = document.getElementById("navForward");
        const navBack = document.getElementById("navBack");
        const toggleAutoBtn = document.getElementById("toggleAuto");
        if (navForward) {
            navForward.onclick = () => {
                this.engine.navStage(1);
                render();
            };
        }
        if (navBack) {
            navBack.onclick = () => {
                this.engine.navStage(-1);
                render();
            };
        }
        if (toggleAutoBtn) {
            toggleAutoBtn.addEventListener("click", () => {
                this.engine.toggleAutoAdvance();
                render();
            });
        }
        document.querySelectorAll("[data-speed]").forEach(btn => {
            btn.addEventListener("click", () => {
                const speed = parseInt(btn.dataset.speed ?? "1", 10);
                this.engine.setCombatSpeed(speed);
                render();
            });
        });
        document.querySelectorAll("[data-talent]").forEach(btn => {
            btn.addEventListener("click", () => {
                const id = btn.dataset.talent ?? "";
                this.engine.activateTalent(id);
                render();
            });
        });
        document.querySelectorAll("[data-node]").forEach(btn => {
            btn.addEventListener("click", () => {
                const s = getState();
                const nodeId = btn.dataset.node ?? "";
                const node = s.training.nodes.find(n => n.id === nodeId);
                if (node && !node.maxed && s.player.gold >= node.costGold) {
                    this.engine.trainNode(nodeId);
                    render();
                }
            });
        });
        document.querySelectorAll("[data-bulk-train]").forEach(btn => {
            btn.addEventListener("click", () => {
                const s = getState();
                const nodeId = btn.dataset.bulkTrain ?? "";
                const count = parseInt(btn.dataset.bulkCount ?? "1", 10);
                this.engine.trainNodeBulk(nodeId, count);
                render();
            });
        });
        document.querySelectorAll("[data-smelt-ore]").forEach(btn => {
            btn.addEventListener("click", () => {
                const ore = btn.dataset.smeltOre ?? "";
                this.engine.selectSmeltingOre(ore);
                render();
            });
        });
        document.querySelectorAll("[data-start-smelt]").forEach(btn => {
            btn.addEventListener("click", () => {
                const count = parseInt(btn.dataset.startSmelt ?? "1", 10);
                const s = getState();
                this.engine.startSmelting(count, s.automation.autoBarUsagePct);
                render();
            });
        });
        document.querySelectorAll("[data-merge-tier]").forEach(btn => {
            btn.addEventListener("click", () => {
                const tier = parseInt(btn.dataset.mergeTier ?? "1", 10);
                const qty = parseInt(btn.dataset.mergeQty ?? "1", 10);
                const s = getState();
                this.engine.mergeBars(tier, qty, s.automation.autoBarUsagePct);
                render();
            });
        });
        document.querySelectorAll("[data-buy-forge-upgrade]").forEach(btn => {
            btn.addEventListener("click", () => {
                const id = btn.dataset.buyForgeUpgrade ?? "";
                this.engine.buyForgeUpgrade(id);
                render();
            });
        });
        document.querySelectorAll("[data-upgrade-discipline]").forEach(btn => {
            btn.addEventListener("click", () => {
                const id = btn.dataset.upgradeDiscipline ?? "";
                this.onForgeUpgradeDiscipline(DisciplineCategory.ARMORY, id);
            });
        });
        document.querySelectorAll("[data-auto-smelt]").forEach(btn => {
            btn.addEventListener("click", () => {
                const s = getState();
                this.engine.setAutoSmelt(!s.forge.autoSmelt);
                render();
            });
        });
        document.querySelectorAll("[data-auto-merge]").forEach(btn => {
            btn.addEventListener("click", () => {
                const s = getState();
                this.engine.setAutoMerge(!s.forge.autoMerge);
                render();
            });
        });
        document.querySelectorAll("[data-auto-craft]").forEach(btn => {
            btn.addEventListener("click", () => {
                const s = getState();
                this.engine.setAutoCraft(!s.forge.autoCraft);
                render();
            });
        });
        document.querySelectorAll("[data-set-auto-craft-tier]").forEach(btn => {
            btn.addEventListener("click", () => {
                const delta = parseInt(btn.dataset.setAutoCraftTier ?? "1", 10);
                const s = getState();
                this.engine.setAutoCraftTier(s.forge.autoCraftTier + delta);
                render();
            });
        });
        document.querySelectorAll("[data-auto_bar_usage]").forEach(btn => {
            btn.addEventListener("click", () => {
                const pct = parseInt(btn.dataset.autoBarUsage ?? "100", 10);
                this.engine.setAutoBarUsage(pct);
                render();
            });
        });
        document.querySelectorAll("[data-merge_bar_usage]").forEach(btn => {
            btn.addEventListener("click", () => {
                const pct = parseInt(btn.dataset.mergeBarUsage ?? "100", 10);
                this.engine.setAutoBarUsage(pct);
                render();
            });
        });
        document.querySelectorAll("[data-forge-section]").forEach(btn => {
            btn.addEventListener("click", () => {
                const section = btn.dataset.forgeSection ?? "SMELTING";
                forgeState.activeSection = section;
                this.render(this.engine.getState());
            });
        });
        document.querySelectorAll("[data-forge-category]").forEach(btn => {
            btn.addEventListener("click", () => {
                const category = btn.dataset.forgeCategory ?? "ALL";
                forgeState.activeCategory = category;
                this.render(this.engine.getState());
            });
        });
        document.querySelectorAll("[data-tier-ordinal]").forEach(btn => {
            btn.addEventListener("click", () => {
                const ordinal = parseInt(btn.dataset.tierOrdinal ?? "1", 10);
                forgeState.selectedTierOrdinal = ordinal;
                if (ordinal > 0) {
                    forgeState.selectedBracket = bracketOf(ordinal - 1)?.name ?? forgeState.selectedBracket;
                }
                this.render(this.engine.getState());
            });
        });
        document.querySelectorAll("[data-bracket]").forEach(btn => {
            btn.addEventListener("click", () => {
                forgeState.selectedBracket = btn.dataset.bracket ?? "";
                forgeState.selectedTierOrdinal = 0;
                this.render(this.engine.getState());
            });
        });
        document.querySelectorAll("[data-craft-equipment]").forEach(btn => {
            btn.addEventListener("click", () => {
                const payload = btn.dataset.craftEquipment ?? "";
                const parts = payload.split("|");
                if (parts.length !== 5)
                    return;
                const slot = parts[0];
                const tier = parseInt(parts[1], 10);
                const bar = parts[2];
                const name = parts[3];
                const qty = parseInt(parts[4], 10);
                this.onForgeCraftEquipment(undefined, slot, tier, bar, name, qty);
            });
        });
        document.querySelectorAll("[data-craft-highest]").forEach(btn => {
            btn.addEventListener("click", () => {
                const ok = this.engine.craftHighestPossible();
                this.render(this.engine.getState());
            });
        });
        document.querySelectorAll("[data-auto-forge-tier]").forEach(btn => {
            btn.addEventListener("click", () => {
                const tier = parseInt(btn.dataset.autoForgeTier ?? "1", 10);
                this.engine.setAutoCraftTier(tier);
                this.render(this.engine.getState());
            });
        });
        document.querySelectorAll("[data-harvest-activity]").forEach(btn => {
            btn.addEventListener("click", () => {
                const activity = (btn.dataset.harvestActivity ?? "FARMING");
                harvestState = activity;
                this.render(this.engine.getState());
            });
        });
        document.querySelectorAll("[data-harvest-auto-collect]").forEach(btn => {
            btn.addEventListener("click", () => {
                this.engine.toggleAutoCollect();
                this.render(this.engine.getState());
            });
        });
        document.querySelectorAll("[data-harvest-plot]").forEach(btn => {
            btn.addEventListener("click", () => {
                const index = parseInt(btn.dataset.harvestPlot ?? "0", 10);
                this.engine.harvestPlot(index);
                this.render(this.engine.getState());
            });
        });
        document.querySelectorAll("[data-harvest-plot-queue]").forEach(btn => {
            btn.addEventListener("click", () => {
                const index = parseInt(btn.dataset.harvestPlotQueue ?? "0", 10);
                this.engine.togglePlotAutoQueue(index);
                this.render(this.engine.getState());
            });
        });
        document.querySelectorAll("[data-mine-vein]").forEach(btn => {
            btn.addEventListener("click", () => {
                const index = parseInt(btn.dataset.mineVein ?? "0", 10);
                this.engine.mineVein(index);
                this.render(this.engine.getState());
            });
        });
        document.querySelectorAll("[data-mine-vein-queue]").forEach(btn => {
            btn.addEventListener("click", () => {
                const index = parseInt(btn.dataset.mineVeinQueue ?? "0", 10);
                this.engine.toggleVeinAutoQueue(index);
                this.render(this.engine.getState());
            });
        });
        document.querySelectorAll("[data-settings-tab]").forEach(btn => {
            btn.addEventListener("click", () => {
                const name = btn.dataset.settingsTab ?? "SYSTEM";
                const tab = name;
                settingsState = tab;
                this.render(this.engine.getState());
            });
        });
        document.querySelectorAll("[data-settings-action]").forEach(el => {
            el.addEventListener("click", () => {
                if (el.disabled)
                    return;
                const action = el.dataset.settingsAction ?? "";
                const value = el.dataset.settingsValue ?? "";
                const s = this.engine.getState();
                let rerender = true;
                switch (action) {
                    case "open-priority-tab": {
                        const nowMs = Date.now();
                        const dailyReady = dailyLogin.canClaimSprint(s.dailyLogin, nowMs) || dailyLogin.canClaimCalendar(s.dailyLogin, nowMs);
                        const achievementsReady = s.achievements.filter((a) => a.isUnlocked && !a.isClaimed).length;
                        const questsReady = [
                            ...s.quests.daily.quests,
                            ...s.quests.weekly.quests,
                            ...s.quests.monthly.quests,
                            ...s.quests.repeated,
                        ].filter((q) => q.isMet && !q.isClaimed).length;
                        settingsState = dailyReady
                            ? SettingsSubTab.DAILY
                            : questsReady > 0
                                ? SettingsSubTab.QUESTS
                                : achievementsReady > 0
                                    ? SettingsSubTab.ACHIEVEMENTS
                                    : SettingsSubTab.SYSTEM;
                        break;
                    }
                    case "toggle-module": {
                        const key = value;
                        const isOpen = settingsSystemExpanded[key] ?? (key === "automation");
                        settingsSystemExpanded = { ...settingsSystemExpanded, [key]: !isOpen };
                        break;
                    }
                    case "select-theme":
                        window.alert("Theme switching is not ported yet; the current palette is locked.");
                        rerender = false;
                        break;
                    case "select-playstyle": {
                        const preset = PLAYSTYLE_ARCHETYPES.find((p) => p.id === value.toLowerCase());
                        if (preset)
                            s.automation = applyPlaystyleToAutomation(s.automation, preset);
                        break;
                    }
                    case "request-background-toggle":
                        s.automation.runInBackground = !s.automation.runInBackground;
                        break;
                    case "toggle-auto-equip":
                        this.engine.toggleAutoEquipBestGear();
                        break;
                    case "toggle-sound":
                        s.automation.soundEnabled = !s.automation.soundEnabled;
                        break;
                    case "set-craft-usage":
                        s.automation.craftMaterialUsagePct = Math.max(0, Math.min(100, Number(value)));
                        break;
                    case "set-master-volume":
                        s.automation.masterVolumePct = Math.max(0, Math.min(100, Number(value)));
                        break;
                    case "set-sfx-volume":
                        s.automation.sfxVolumePct = Math.max(0, Math.min(100, Number(value)));
                        break;
                    case "toggle-celebrations":
                        s.automation.celebrationSoundsEnabled = !s.automation.celebrationSoundsEnabled;
                        break;
                    case "set-animation-speed":
                        s.automation.animationSpeedPct = Math.max(0, Math.min(200, Number(value)));
                        break;
                    case "toggle-shake":
                        s.automation.screenShakeEnabled = !s.automation.screenShakeEnabled;
                        break;
                    case "toggle-particles":
                        s.automation.particleEffectsEnabled = !s.automation.particleEffectsEnabled;
                        break;
                    case "toggle-scanlines":
                        s.automation.scanlineEffectsEnabled = !s.automation.scanlineEffectsEnabled;
                        break;
                    case "toggle-reduced-motion":
                        s.automation.reducedMotion = !s.automation.reducedMotion;
                        break;
                    case "toggle-haptics":
                        s.automation.hapticsEnabled = !s.automation.hapticsEnabled;
                        break;
                    case "toggle-adaptive-quality":
                        s.automation.adaptiveQualityEnabled = !s.automation.adaptiveQualityEnabled;
                        break;
                    case "toggle-battery-saver":
                        s.automation.batterySaverEnabled = !s.automation.batterySaverEnabled;
                        break;
                    case "toggle-battery-auto":
                        s.automation.batterySaverAuto = !s.automation.batterySaverAuto;
                        break;
                    case "set-battery-threshold":
                        s.automation.batterySaverThresholdPct = Math.max(0, Math.min(100, Number(value)));
                        break;
                    case "apply-power-profile":
                        s.automation.batterySaverProfile = value;
                        break;
                    case "set-autosave":
                        s.automation.autosaveIntervalSec = Math.max(1, Number(value));
                        break;
                    case "fight-promotion":
                        if (s.player.currentFloor >= s.promotion.requiredFloor)
                            s.player.currentFloor++;
                        break;
                    case "export-save":
                        this.onSettingsExportSave();
                        rerender = false;
                        break;
                    case "import-save":
                        this.onSettingsImportSave();
                        break;
                    case "reset-save":
                        this.onSettingsResetGame();
                        break;
                    case "copy-telemetry": {
                        const payload = JSON.stringify({
                            copiedAt: new Date().toISOString(),
                            player: s.player,
                            automation: s.automation,
                            promotion: s.promotion,
                            lifetime: s.lifetime,
                        }, null, 2);
                        void navigator.clipboard?.writeText(payload);
                        window.alert("Telemetry snapshot copied to the clipboard.");
                        break;
                    }
                    case "select-daily-track":
                        settingsDailyTrack = value === "CALENDAR" ? "CALENDAR" : "SPRINT";
                        break;
                    case "inspect-daily-day":
                        settingsInspectedDay = Math.max(1, Number(value));
                        break;
                    case "claim-daily":
                        this.engine.claimDailyLogin(value === "SPRINT");
                        break;
                    case "claim-all-daily":
                        this.engine.claimAllDailyLogin();
                        break;
                    case "simulate-next-day":
                        this.engine.simulateNextDay();
                        break;
                    case "select-quest-period":
                        settingsQuestPeriod = value;
                        settingsQuestFilter = "ALL";
                        break;
                    case "set-quest-filter":
                        settingsQuestFilter = value;
                        break;
                    case "claim-quest":
                        this.engine.claimQuest(value);
                        break;
                    case "claim-all-quests":
                        this.engine.claimAllQuests(value);
                        break;
                    case "select-achievement-category":
                        settingsAchievementCategory = value || "ALL";
                        break;
                    case "set-achievement-filter":
                        settingsAchievementFilter = value;
                        break;
                    case "claim-achievement":
                        this.onSettingsClaimAchievement(value);
                        break;
                    case "claim-all-achievements":
                        this.onSettingsClaimAllAchievements();
                        break;
                    case "sandbox-open-dialog":
                        settingsSandboxDialog = (value || "create");
                        break;
                    case "sandbox-dismiss":
                        settingsSandboxDialog = undefined;
                        break;
                    case "sandbox-enter":
                        this.enterSandbox((value || "COPY_SAVE").toUpperCase() === "BOOSTED" ? "BOOSTED" : "COPY_SAVE");
                        rerender = false;
                        break;
                    case "sandbox-save-now":
                        this.saveSandboxNow();
                        rerender = false;
                        break;
                    case "sandbox-exit":
                        this.exitSandbox();
                        rerender = false;
                        break;
                    case "sandbox-copy-normal":
                        this.copyNormalSaveIntoSandbox();
                        rerender = false;
                        break;
                    case "sandbox-delete":
                        this.deleteSandbox();
                        rerender = false;
                        break;
                    default:
                        window.alert(`Unhandled settings action: ${action}`);
                        rerender = false;
                        break;
                }
                if (rerender)
                    this.render(this.engine.getState());
            });
        });
        document.querySelectorAll("[data-fight-promotion]").forEach(btn => {
            btn.addEventListener("click", () => {
                const s = getState();
                if (s.player.currentFloor >= s.promotion.requiredFloor) {
                    s.player.currentFloor++;
                    this.render(s);
                }
            });
        });
        document.querySelectorAll("[data-playstyle]").forEach(btn => {
            btn.addEventListener("click", () => {
                const preset = btn.dataset.playstyle ?? "ARMED";
                const s = getState();
                if (preset === "SILENT")
                    s.automation.runInBackground = !s.automation.runInBackground;
                if (preset === "ARMED")
                    s.automation.autoEquipBestGear = !s.automation.autoEquipBestGear;
                if (preset === "AUDIBLE")
                    s.automation.soundEnabled = !s.automation.soundEnabled;
                if (preset === "REDUCED")
                    s.automation.reducedMotion = !s.automation.reducedMotion;
                this.render(s);
            });
        });
        document.querySelectorAll("[data-set-craft-usage]").forEach(btn => {
            btn.addEventListener("click", () => {
                const pct = parseInt(btn.dataset.setCraftUsage ?? "100", 10);
                const s = getState();
                s.automation.craftMaterialUsagePct = Math.max(0, Math.min(100, pct));
                this.render(s);
            });
        });
        document.querySelectorAll("[data-set-animation-speed]").forEach(btn => {
            btn.addEventListener("click", () => {
                const pct = parseInt(btn.dataset.setAnimationSpeed ?? "100", 10);
                const s = getState();
                s.automation.animationSpeedPct = Math.max(0, Math.min(100, pct));
                this.render(s);
            });
        });
        document.querySelectorAll("[data-set-master-volume]").forEach(btn => {
            btn.addEventListener("click", () => {
                const pct = parseInt(btn.dataset.setMasterVolume ?? "100", 10);
                const s = getState();
                s.automation.masterVolumePct = Math.max(0, Math.min(100, pct));
                this.render(s);
            });
        });
        document.querySelectorAll("[data-set-sfx-volume]").forEach(btn => {
            btn.addEventListener("click", () => {
                const pct = parseInt(btn.dataset.setSfxVolume ?? "100", 10);
                const s = getState();
                s.automation.sfxVolumePct = Math.max(0, Math.min(100, pct));
                this.render(s);
            });
        });
        document.querySelectorAll("[data-set-battery-threshold]").forEach(btn => {
            btn.addEventListener("click", () => {
                const pct = parseInt(btn.dataset.setBatteryThreshold ?? "20", 10);
                const s = getState();
                s.automation.batterySaverThresholdPct = Math.max(0, Math.min(100, pct));
                this.render(s);
            });
        });
        document.querySelectorAll("[data-apply-power-profile]").forEach(btn => {
            btn.addEventListener("click", () => {
                const profile = btn.dataset.applyPowerProfile ?? "BALANCED";
                const s = getState();
                s.automation.batterySaverProfile = profile;
                this.render(s);
            });
        });
        document.querySelectorAll("[data-set-autosave-interval]").forEach(btn => {
            btn.addEventListener("click", () => {
                const seconds = parseInt(btn.dataset.setAutosaveInterval ?? "30", 10);
                const s = getState();
                s.automation.autosaveIntervalSec = Math.max(1, seconds);
                this.render(s);
            });
        });
        document.querySelectorAll("[data-export-save]").forEach(btn => {
            btn.addEventListener("click", () => {
                this.onSettingsExportSave();
            });
        });
        document.querySelectorAll("[data-import-save]").forEach(btn => {
            btn.addEventListener("click", () => {
                this.onSettingsImportSave();
            });
        });
        document.querySelectorAll("[data-reset-game]").forEach(btn => {
            btn.addEventListener("click", () => {
                this.onSettingsResetGame();
            });
        });
        document.querySelectorAll("[data-claim-daily-sprint]").forEach(btn => {
            btn.addEventListener("click", () => {
                this.engine.claimDailyLogin(true);
                this.render(this.engine.getState());
            });
        });
        document.querySelectorAll("[data-claim-daily-calendar]").forEach(btn => {
            btn.addEventListener("click", () => {
                this.engine.claimDailyLogin(false);
                this.render(this.engine.getState());
            });
        });
        document.querySelectorAll("[data-claim-all-daily]").forEach(btn => {
            btn.addEventListener("click", () => {
                this.engine.claimAllDailyLogin();
                this.render(this.engine.getState());
            });
        });
        document.querySelectorAll("[data-simulate-next-day]").forEach(btn => {
            btn.addEventListener("click", () => {
                this.engine.simulateNextDay();
                this.render(this.engine.getState());
            });
        });
        document.querySelectorAll("[data-quest-period]").forEach(btn => {
            btn.addEventListener("click", () => {
                const period = btn.dataset.questPeriod ?? "DAILY";
                this.onSettingsQuestPeriodChange(period);
            });
        });
        document.querySelectorAll("[data-claim-quest]").forEach(btn => {
            btn.addEventListener("click", () => {
                const id = btn.dataset.claimQuest ?? "";
                this.engine.claimQuest(id);
                this.render(this.engine.getState());
            });
        });
        document.querySelectorAll("[data-claim-all-quests]").forEach(btn => {
            btn.addEventListener("click", () => {
                const period = btn.dataset.claimAllQuests ?? "DAILY";
                this.engine.claimAllQuests(period);
                this.render(this.engine.getState());
            });
        });
        document.querySelectorAll("[data-claim-achievement]").forEach(btn => {
            btn.addEventListener("click", () => {
                const id = btn.dataset.claimAchievement ?? "";
                this.onSettingsClaimAchievement(id);
            });
        });
        document.querySelectorAll("[data-claim-all-achievements]").forEach(btn => {
            btn.addEventListener("click", () => {
                this.onSettingsClaimAllAchievements();
            });
        });
        document.querySelectorAll("[data-upgrade-discipline]").forEach(btn => {
            btn.addEventListener("click", () => {
                const id = btn.dataset.upgradeDiscipline ?? "";
                const cat = btn.dataset.upgradeCategory ?? DisciplineCategory.ARMORY;
                this.onHarvestUpgradeDiscipline(cat, id);
            });
        });
        document.querySelectorAll("[data-train-node]").forEach(btn => {
            btn.addEventListener("click", () => {
                const s = getState();
                const nodeId = btn.dataset.node ?? "";
                const node = s.training.nodes.find(n => n.id === nodeId);
                if (node && !node.maxed && s.player.gold >= node.costGold) {
                    s.player.gold -= node.costGold;
                    if (node.id === "luck_bonus") {
                        node.level = Math.min(100, node.level + 1);
                    }
                    else if (node.id === "speed_bonus" || node.id === "crit_bonus" || node.id === "xp_bonus") {
                        node.level = Math.min(node.maxLevel, node.level + 1);
                    }
                    else {
                        const perRank = 1000000;
                        const total = node.rank * perRank + node.level;
                        if (total >= perRank * 10) {
                            node.rank = Math.min(10, node.rank + 1);
                            node.level = 0;
                        }
                        else {
                            node.level++;
                        }
                    }
                    render();
                }
            });
        });
        const pendingCraft = getState().pendingCraftCelebration;
        if (pendingCraft) {
            const dismissCelebrationEls = this.container.querySelectorAll("[data-dismiss-kind='backdrop'], [data-action='dismiss-celebration'], [data-action='craft-dismiss'], [data-action='craft-confirm']");
            dismissCelebrationEls.forEach((el) => {
                el.onclick = () => {
                    this.engine.dismissCraftCelebration();
                    if (this.celebrationTimer !== null)
                        window.clearTimeout(this.celebrationTimer);
                    this.celebrationTimer = null;
                    this.celebrationSignature = null;
                    render();
                };
            });
        }
        const pendingLoot = getState().pendingOfflineLoot;
        if (pendingLoot) {
            const claimLoot = this.container.querySelector("[data-action='claim-loot'], [data-action='offline-claim']");
            const dismissLoot = this.container.querySelector("[data-action='dismiss-loot']");
            if (claimLoot) {
                claimLoot.onclick = () => {
                    const s = getState();
                    if (!s.pendingOfflineLoot)
                        return;
                    try {
                        engine.claimOfflineLoot();
                    }
                    catch (err) {
                        // Never trap the player on the report: log the failure and close it.
                        console.error("Offline loot claim failed:", err);
                        engine.dismissOfflineLoot();
                    }
                    try {
                        saveActiveState(engine.snapshotForSave());
                    }
                    catch (err) {
                        console.error("Save after offline claim failed:", err);
                    }
                    render();
                };
            }
            if (dismissLoot) {
                dismissLoot.onclick = () => {
                    const s = getState();
                    if (!s.pendingOfflineLoot)
                        return;
                    engine.dismissOfflineLoot();
                    try {
                        saveActiveState(engine.snapshotForSave());
                    }
                    catch (err) {
                        console.error("Save after offline dismiss failed:", err);
                    }
                    render();
                };
            }
        }
        const settingsContainer = this.container.querySelector("[data-settings-panel]");
        if (settingsContainer) {
            settingsContainer.innerHTML = settingsScreenHTML({
                state: getState(),
                activeSubTab: settingsState,
                onSelectSubTab: (tab) => { settingsState = tab; this.render(this.engine.getState()); },
                onExportSave: () => this.onSettingsExportSave(),
                onImportSave: () => this.onSettingsImportSave(),
                onResetGame: () => this.onSettingsResetGame(),
                onClaimDailyLogin: (isSprint) => this.engine.claimDailyLogin(isSprint),
                onClaimAllDailyLogin: () => this.engine.claimAllDailyLogin(),
                onSimulateNextDay: () => this.engine.simulateNextDay(),
                onClaimQuest: (id) => this.engine.claimQuest(id),
                onClaimAllQuests: (period) => this.engine.claimAllQuests(period),
                onClaimAchievement: (id) => this.onSettingsClaimAchievement(id),
                onClaimAllAchievements: () => this.onSettingsClaimAllAchievements(),
                onToggleAutoEquip: () => { this.engine.toggleAutoEquipBestGear(); this.render(this.engine.getState()); },
                onToggleRunInBackground: () => { const s = this.engine.getState(); s.automation.runInBackground = !s.automation.runInBackground; this.render(this.engine.getState()); },
                onToggleSound: () => { const s = this.engine.getState(); s.automation.soundEnabled = !s.automation.soundEnabled; this.render(this.engine.getState()); },
                onToggleReducedMotion: () => { const s = this.engine.getState(); s.automation.reducedMotion = !s.automation.reducedMotion; this.render(this.engine.getState()); },
                onToggleHaptics: () => { const s = this.engine.getState(); s.automation.hapticsEnabled = !s.automation.hapticsEnabled; this.render(this.engine.getState()); },
                onToggleAdaptiveQuality: () => { },
                onSetCraftUsage: (pct) => { const s = this.engine.getState(); s.automation.craftMaterialUsagePct = Math.max(0, Math.min(100, pct)); this.render(this.engine.getState()); },
                onSetMasterVolume: (pct) => { const s = this.engine.getState(); s.automation.masterVolumePct = Math.max(0, Math.min(100, pct)); this.render(this.engine.getState()); },
                onSetSfxVolume: (pct) => { const s = this.engine.getState(); s.automation.sfxVolumePct = Math.max(0, Math.min(100, pct)); this.render(this.engine.getState()); },
                onToggleCelebrationSounds: () => { const s = this.engine.getState(); s.automation.celebrationSoundsEnabled = !s.automation.celebrationSoundsEnabled; this.render(this.engine.getState()); },
                onToggleScreenShake: () => { const s = this.engine.getState(); s.automation.screenShakeEnabled = !s.automation.screenShakeEnabled; this.render(this.engine.getState()); },
                onToggleParticleEffects: () => { const s = this.engine.getState(); s.automation.particleEffectsEnabled = !s.automation.particleEffectsEnabled; this.render(this.engine.getState()); },
                onToggleScanlineEffects: () => { const s = this.engine.getState(); s.automation.scanlineEffectsEnabled = !s.automation.scanlineEffectsEnabled; this.render(this.engine.getState()); },
                onSetAnimationSpeed: (pct) => { const s = this.engine.getState(); s.automation.animationSpeedPct = Math.max(0, Math.min(100, pct)); this.render(this.engine.getState()); },
                onToggleBatterySaver: () => { const s = this.engine.getState(); s.automation.batterySaverEnabled = !s.automation.batterySaverEnabled; this.render(this.engine.getState()); },
                onToggleBatterySaverAuto: () => { const s = this.engine.getState(); s.automation.batterySaverAuto = !s.automation.batterySaverAuto; this.render(this.engine.getState()); },
                onSetBatteryThreshold: (pct) => { const s = this.engine.getState(); s.automation.batterySaverThresholdPct = Math.max(0, Math.min(100, pct)); this.render(this.engine.getState()); },
                onApplyPowerProfile: (profile) => { const s = this.engine.getState(); s.automation.batterySaverProfile = profile; this.render(this.engine.getState()); },
                onSetAutosaveInterval: (seconds) => { const s = this.engine.getState(); s.automation.autosaveIntervalSec = Math.max(1, seconds); this.render(this.engine.getState()); },
                systemExpanded: settingsSystemExpanded,
                dailySelectedTrack: settingsDailyTrack,
                dailyInspectedDay: settingsInspectedDay,
                dailyAllowSimulateNextDay: true,
                questSelectedPeriod: settingsQuestPeriod,
                questStatusFilter: settingsQuestFilter,
                achievementCategoryFilter: settingsAchievementCategory,
                achievementStatusFilter: settingsAchievementFilter,
                sandbox: {
                    active: isSandboxActive(),
                    exists: sandboxSaveExists(),
                    summary: this.sandboxSummary(),
                    dialog: settingsSandboxDialog,
                },
            });
        }
        const arsenalContainer = this.container.querySelector("[data-arsenal-panel]");
        if (arsenalContainer) {
            arsenalContainer.innerHTML = arsenalScreenBody({
                state: getState(),
                vaultTab: arsenalVaultTab,
                gearSubTab: arsenalGearSubTab,
                focusedSlot: arsenalFocusedSlot,
                onSelectVaultTab: (tab) => { arsenalVaultTab = tab; render(); },
                onSelectGearSubTab: (sub) => { arsenalGearSubTab = sub; render(); },
                onInspectSlot: (slot) => { arsenalFocusedSlot = slot; render(); },
                onUnequipItem: (id) => { const s = getState(); const i = s.inventory.find((x) => x.id === id); if (i)
                    i.isEquipped = false; render(); },
                onEquipItem: (id) => { const s = getState(); const i = s.inventory.find((x) => x.id === id); if (i)
                    i.isEquipped = true; render(); },
                onSellItem: (id) => { const s = getState(); const i = s.inventory.find((x) => x.id === id); if (i) {
                    s.player.gold = s.player.gold + i.sellValue;
                    s.inventory = s.inventory.filter((x) => x.id !== id);
                } render(); },
                onUseItem: (id) => { const s = getState(); const i = s.inventory.find((x) => x.id === id); if (i) {
                    i.count = Math.max(0, i.count - 1);
                } render(); },
                onMergeItem: (id) => { const s = getState(); const i = s.inventory.find((x) => x.id === id); if (i && i.count >= 3 && !i.isEquipped) {
                    i.count = i.count - 3;
                    render();
                } },
            });
        }
        this.container.querySelectorAll(".train-btn").forEach((btn) => {
            btn.onclick = () => {
                const nodeId = btn.dataset.node;
                if (!nodeId)
                    return;
                engine.trainNode(nodeId);
                render();
            };
        });
        const statsShell = this.container.querySelector(".stats-shell");
        if (statsShell) {
            const showStatSection = (id) => {
                this.statsSection = id;
                statsShell.querySelectorAll("[data-stat-tab]").forEach((el) => {
                    el.style.display = el.dataset.statTab === id ? "" : "none";
                });
                statsShell.querySelectorAll("[data-seg-tab]").forEach((b) => {
                    b.classList.toggle("selected", b.dataset.segTab === id);
                });
            };
            bindSegmentedTabs(statsShell, showStatSection);
            showStatSection(this.statsSection);
        }
        this.bindSlayerEvents();
        this.bindAlchemyEvents();
        this.bindTalentEvents();
    }
    /** Talent panel events — mirrors the callback block ClassScreen passes to TalentScreen. */
    bindTalentEvents() {
        const engine = this.engine;
        this.container.querySelectorAll("[data-talent-activate]").forEach((btn) => {
            btn.onclick = () => {
                const talentId = btn.dataset.talentActivate;
                if (!talentId)
                    return;
                engine.activateTalent(talentId);
                this.render(engine.getState());
            };
        });
        this.container.querySelectorAll("[data-talent-upgrade]").forEach((btn) => {
            btn.onclick = () => {
                const talentId = btn.dataset.talentUpgrade;
                if (!talentId)
                    return;
                engine.upgradeTalent(talentId);
                this.render(engine.getState());
            };
        });
    }
    /** Alchemy panel events — mirrors the callback block ClassScreen passes to AlchemyScreen. */
    bindAlchemyEvents() {
        const engine = this.engine;
        this.container.querySelectorAll("[data-alchemy-qty]").forEach((btn) => {
            btn.onclick = () => {
                alchemyUi.selectedQtyMode = (btn.dataset.alchemyQty ?? "1");
                this.render(engine.getState());
            };
        });
        this.container.querySelectorAll("[data-alchemy-brew]").forEach((btn) => {
            btn.onclick = () => {
                const [potionName, herbName] = (btn.dataset.alchemyBrew ?? "").split("|");
                const qty = Number(btn.dataset.alchemyBrewQty ?? "1");
                if (!potionName || !herbName || !Number.isFinite(qty) || qty <= 0)
                    return;
                const brewed = engine.brewPotion(potionName, herbName, qty);
                if (brewed)
                    alchemyUi.lastBrewedPotion = `${fmtShort(qty)}x ${potionName}`;
                this.render(engine.getState());
            };
        });
        this.container.querySelectorAll("[data-alchemy-upgrade]").forEach((btn) => {
            btn.onclick = () => {
                const upgradeId = btn.dataset.alchemyUpgrade;
                if (!upgradeId)
                    return;
                engine.upgradeDiscipline(DisciplineCategory.ARMORY, upgradeId);
                this.render(engine.getState());
            };
        });
    }
    /** Slayer panel events — mirrors the callback block ClassScreen passes to SlayerScreen. */
    bindSlayerEvents() {
        const engine = this.engine;
        const getState = () => engine.getState();
        const render = () => this.render(getState());
        const unlocked = () => slayerMath.maxTierRankForLevel(getState().slayer.lvl);
        document.querySelectorAll("[data-slayer-strategy]").forEach((btn) => {
            btn.onclick = () => {
                engine.setSlayerAutomationStrategy((btn.dataset.slayerStrategy ?? ""));
                render();
            };
        });
        document.querySelectorAll("[data-slayer-tier-step]").forEach((btn) => {
            btn.onclick = () => {
                const [target, dir] = (btn.dataset.slayerTierStep ?? "").split(":");
                const s = getState();
                const top = unlocked();
                if (target === "slayer_quick_hunt") {
                    const base = slayerUi.quickHuntDraft
                        ?? (s.slayer.automation.quickHuntTargetRank >= 0 ? s.slayer.automation.quickHuntTargetRank : top);
                    slayerUi = {
                        ...slayerUi,
                        quickHuntDraft: Math.max(0, Math.min(top, base + (dir === "up" ? 1 : -1))),
                    };
                }
                else {
                    const base = slayerUi.globalTargetDraft
                        ?? (s.slayer.automation.globalTargetRank >= 0 ? s.slayer.automation.globalTargetRank : top);
                    slayerUi = {
                        ...slayerUi,
                        globalTargetDraft: Math.max(0, Math.min(top, base + (dir === "up" ? 1 : -1))),
                    };
                }
                render();
            };
        });
        document.querySelectorAll("[data-slayer-set-quick]").forEach((btn) => {
            btn.onclick = () => {
                engine.setSlayerQuickHuntTarget(Number(btn.dataset.slayerSetQuick));
                render();
            };
        });
        document.querySelectorAll("[data-slayer-set-global]").forEach((btn) => {
            btn.onclick = () => {
                engine.setSlayerGlobalTarget(Number(btn.dataset.slayerSetGlobal));
                render();
            };
        });
        document.querySelectorAll("[data-slayer-clear-global]").forEach((btn) => {
            btn.onclick = () => {
                engine.setSlayerGlobalTarget(-1);
                render();
            };
        });
        document.querySelectorAll("[data-slayer-apply-all]").forEach((btn) => {
            btn.onclick = () => {
                engine.setAllSlayerSlotTargets(Number(btn.dataset.slayerApplyAll));
                render();
            };
        });
        document.querySelectorAll("[data-slayer-clear-slots]").forEach((btn) => {
            btn.onclick = () => {
                engine.clearSlayerSlotTargets();
                render();
            };
        });
        document.querySelectorAll("[data-slayer-slot]").forEach((btn) => {
            btn.onclick = () => {
                const [indexStr, action] = (btn.dataset.slayerSlot ?? "").split(":");
                const index = Number(indexStr);
                if (!Number.isFinite(index))
                    return;
                if (action === "reset") {
                    engine.setSlayerSlotTarget(index, -1);
                    render();
                    return;
                }
                const auto = getState().slayer.automation;
                const top = unlocked();
                const raw = auto.slotTargetRanks[index] ?? -1;
                const base = raw >= 0 ? raw : (auto.globalTargetRank >= 0 ? auto.globalTargetRank : top);
                engine.setSlayerSlotTarget(index, Math.max(0, Math.min(top, base + (action === "up" ? 1 : -1))));
                render();
            };
        });
        document.querySelectorAll("[data-slayer-toggle]").forEach((btn) => {
            btn.onclick = () => {
                const key = btn.dataset.slayerToggle;
                if (key === "autoReroll") {
                    engine.updateSlayerAutomation(s => ({ ...s, autoReroll: !s.autoReroll }));
                }
                else if (key === "allowGoldSpending") {
                    engine.updateSlayerAutomation(s => ({ ...s, allowGoldSpending: !s.allowGoldSpending }));
                }
                else if (key === "autoCompleteWithDiamonds") {
                    if (!getState().slayer.automation.autoCompleteWithDiamonds) {
                        const ok = window.confirm("ENABLE DIAMOND COMPLETION\n\n" +
                            "Automation will spend diamonds to complete open contracts and pay their " +
                            "bounty. The diamond reserve, per-contract cap and session cap you set are " +
                            "hard limits: no action may cross them. This is off by default.");
                        if (!ok)
                            return;
                    }
                    engine.updateSlayerAutomation(s => ({ ...s, autoCompleteWithDiamonds: !s.autoCompleteWithDiamonds }));
                }
                else {
                    return;
                }
                render();
            };
        });
        document.querySelectorAll("[data-slayer-advanced-toggle]").forEach((btn) => {
            btn.onclick = () => {
                slayerUi = { ...slayerUi, advancedOpen: !slayerUi.advancedOpen };
                render();
            };
        });
        document.querySelectorAll("[data-slayer-budget]").forEach((btn) => {
            btn.onclick = () => {
                const [field, dir] = (btn.dataset.slayerBudget ?? "").split(":");
                const cur = Number(getState().slayer.automation[field] ?? 0);
                const index = stepIndex(BUDGET_STEPS, cur);
                const next = BUDGET_STEPS[Math.max(0, Math.min(BUDGET_STEPS.length - 1, index + (dir === "up" ? 1 : -1)))];
                engine.updateSlayerAutomation(s => ({ ...s, [field]: next }));
                render();
            };
        });
        document.querySelectorAll("[data-slayer-interval]").forEach((btn) => {
            btn.onclick = () => {
                const dir = btn.dataset.slayerInterval;
                const cur = getState().slayer.automation.intervalMs;
                const index = stepIndex(INTERVAL_STEPS, cur);
                const next = INTERVAL_STEPS[Math.max(0, Math.min(INTERVAL_STEPS.length - 1, index + (dir === "up" ? 1 : -1)))];
                engine.updateSlayerAutomation(s => ({ ...s, intervalMs: next }));
                render();
            };
        });
        document.querySelectorAll("[data-slayer-start]").forEach((btn) => {
            btn.onclick = () => { engine.setSlayerAutomationEnabled(true); render(); };
        });
        document.querySelectorAll("[data-slayer-stop]").forEach((btn) => {
            btn.onclick = () => { engine.stopSlayerAutomation(); render(); };
        });
        document.querySelectorAll("[data-slayer-reroll]").forEach((btn) => {
            btn.onclick = () => {
                if (btn.dataset.slayerReroll)
                    engine.rerollSlayerTask(btn.dataset.slayerReroll);
                render();
            };
        });
        document.querySelectorAll("[data-slayer-complete]").forEach((btn) => {
            btn.onclick = () => {
                if (btn.dataset.slayerComplete)
                    engine.completeSlayerTaskByDiamonds(btn.dataset.slayerComplete);
                render();
            };
        });
    }
    setActiveTab(tab) {
        if (this.activeTab !== tab) {
            this.activeTab = tab;
            this.render(this.engine.getState());
        }
    }
    engineReplaceState(loaded) {
        Object.assign(this.engine.getState(), loaded);
        this.render(this.engine.getState());
    }
    combatTabHTML(s) {
        return combatScreenBody(s, {
            jumpSection: combatJumpSection,
            logFilter: combatLogFilter,
            logSearch: combatLogSearch,
            logCopyFeedback: combatLogCopyFeedback,
        }) + (combatMapOpen ? combatMapOverlayHTML(s) : "");
    }
    trainingTabHTML(s) {
        return trainingScreenBody(s);
    }
    classTabHTML(s) {
        const slayerHTML = classState === "SLAYER"
            ? slayerScreenHTML({
                state: s,
                ui: slayerUi,
                status: this.engine.slayerAutomationStatus(),
                nextAction: this.engine.nextSlayerAutomationAction(0),
                plans: this.engine.slotPlans(),
                nextRerollCost: this.engine.rerollCostNow(),
            })
            : undefined;
        return classScreenHTML({
            state: s,
            activeSection: classState,
            onSelectSection: (section) => { classState = section; this.render(this.engine.getState()); },
            slayerHTML,
            harvestHTML: classState === "HARVEST" ? this.harvestTabHTML(s) : undefined,
            forgeHTML: classState === "FORGERY" ? this.forgeTabHTML(s) : undefined,
            genesisHTML: classState === "GENESIS" ? this.genesisTabHTML(s) : undefined,
            alchemyHTML: classState === "ALCHEMY" ? alchemyScreenBody({ state: s, ui: alchemyUi }) : undefined,
            talentHTML: classState === "TALENTS" ? talentScreenBody({ state: s }) : undefined,
        });
    }
    harvestTabHTML(s) {
        return harvestScreenHTML({
            state: s,
            activeActivity: harvestState,
            onSelectActivity: (activity) => { harvestState = activity; this.render(this.engine.getState()); },
            onHarvestPlot: (index) => { this.engine.harvestPlot(index); this.render(this.engine.getState()); },
            onMineVein: (index) => { this.engine.mineVein(index); this.render(this.engine.getState()); },
            onTogglePlotAutoQueue: (index) => { this.engine.togglePlotAutoQueue(index); this.render(this.engine.getState()); },
            onToggleVeinAutoQueue: (index) => { this.engine.toggleVeinAutoQueue(index); this.render(this.engine.getState()); },
            onToggleAutoCollect: () => { this.engine.toggleAutoCollect(); this.render(this.engine.getState()); },
            onUpgradeDiscipline: (cat, id) => this.onHarvestUpgradeDiscipline(cat, id),
        });
    }
    forgeTabHTML(s) {
        return forgeScreenHTML({
            state: s,
            activeSection: forgeState.activeSection,
            activeCategory: forgeState.activeCategory,
            selectedBracket: forgeState.selectedBracket,
            selectedTierOrdinal: forgeState.selectedTierOrdinal,
            autoBarUsagePct: s.automation.autoBarUsagePct,
            onSelectSection: (section) => { forgeState.activeSection = section; this.render(this.engine.getState()); },
            onSelectCategory: (category) => { forgeState.activeCategory = category; this.render(this.engine.getState()); },
            onSelectBracket: (bracket) => { forgeState.selectedBracket = bracket; this.render(this.engine.getState()); },
            onSelectTierOrdinal: (ordinal) => { forgeState.selectedTierOrdinal = ordinal; this.render(this.engine.getState()); },
            onStartSmelting: (count) => { this.engine.startSmelting(count, s.automation.autoBarUsagePct); this.render(this.engine.getState()); },
            onSelectSmeltOre: (ore) => { this.engine.selectSmeltingOre(ore); this.render(this.engine.getState()); },
            onMergeBars: (tier, qty) => { this.engine.mergeBars(tier, qty, s.automation.autoBarUsagePct); this.render(this.engine.getState()); },
            onCraftHighest: () => { this.engine.craftHighestPossible(); this.render(this.engine.getState()); },
            onBuyForgeUpgrade: (id) => { this.engine.buyForgeUpgrade(id); this.render(this.engine.getState()); },
            onUpgradeDiscipline: (cat, id) => this.onForgeUpgradeDiscipline(cat, id),
            onToggleAutoSmelt: () => { this.engine.setAutoSmelt(!s.forge.autoSmelt); this.render(this.engine.getState()); },
            onToggleAutoMerge: () => { this.engine.setAutoMerge(!s.forge.autoMerge); this.render(this.engine.getState()); },
            onToggleAutoCraft: () => { this.engine.setAutoCraft(!s.forge.autoCraft); this.render(this.engine.getState()); },
            onSetAutoCraftTier: (tier) => { this.engine.setAutoCraftTier(tier); this.render(this.engine.getState()); },
            onSetAutoBarUsage: (pct) => { this.engine.setAutoBarUsage(pct); this.render(this.engine.getState()); },
            onCraftEquipment: (slot, tier, bar, name, qty) => this.onForgeCraftEquipment(undefined, slot, tier, bar, name, qty),
        });
    }
    statsTabHTML(s) {
        return statsScreenBody(s);
    }
    inventoryTabHTML(_s) {
        return `<div data-arsenal-panel></div>`;
    }
    settingsTabHTML(s) {
        return settingsScreenHTML({
            state: s,
            activeSubTab: settingsState ?? SettingsSubTab.SYSTEM,
            onSelectSubTab: (tab) => { settingsState = tab; this.render(this.engine.getState()); },
            onExportSave: () => this.onSettingsExportSave(),
            onImportSave: () => this.onSettingsImportSave(),
            onResetGame: () => this.onSettingsResetGame(),
            onClaimDailyLogin: (isSprint) => this.engine.claimDailyLogin(isSprint),
            onClaimAllDailyLogin: () => this.engine.claimAllDailyLogin(),
            onSimulateNextDay: () => this.engine.simulateNextDay(),
            onClaimQuest: (id) => this.engine.claimQuest(id),
            onClaimAllQuests: (period) => this.engine.claimAllQuests(period),
            onClaimAchievement: (id) => this.onSettingsClaimAchievement(id),
            onClaimAllAchievements: () => this.onSettingsClaimAllAchievements(),
            onToggleAutoEquip: () => { this.engine.toggleAutoEquipBestGear(); this.render(this.engine.getState()); },
            onToggleRunInBackground: () => { const s = this.engine.getState(); s.automation.runInBackground = !s.automation.runInBackground; this.render(this.engine.getState()); },
            onToggleSound: () => { const s = this.engine.getState(); s.automation.soundEnabled = !s.automation.soundEnabled; this.render(this.engine.getState()); },
            onToggleReducedMotion: () => { const s = this.engine.getState(); s.automation.reducedMotion = !s.automation.reducedMotion; this.render(this.engine.getState()); },
            onToggleHaptics: () => { const s = this.engine.getState(); s.automation.hapticsEnabled = !s.automation.hapticsEnabled; this.render(this.engine.getState()); },
            onToggleAdaptiveQuality: () => { },
            onSetCraftUsage: (pct) => { const s = this.engine.getState(); s.automation.craftMaterialUsagePct = Math.max(0, Math.min(100, pct)); this.render(this.engine.getState()); },
            onSetMasterVolume: (pct) => { const s = this.engine.getState(); s.automation.masterVolumePct = Math.max(0, Math.min(100, pct)); this.render(this.engine.getState()); },
            onSetSfxVolume: (pct) => { const s = this.engine.getState(); s.automation.sfxVolumePct = Math.max(0, Math.min(100, pct)); this.render(this.engine.getState()); },
            onToggleCelebrationSounds: () => { const s = this.engine.getState(); s.automation.celebrationSoundsEnabled = !s.automation.celebrationSoundsEnabled; this.render(this.engine.getState()); },
            onToggleScreenShake: () => { const s = this.engine.getState(); s.automation.screenShakeEnabled = !s.automation.screenShakeEnabled; this.render(this.engine.getState()); },
            onToggleParticleEffects: () => { const s = this.engine.getState(); s.automation.particleEffectsEnabled = !s.automation.particleEffectsEnabled; this.render(this.engine.getState()); },
            onToggleScanlineEffects: () => { const s = this.engine.getState(); s.automation.scanlineEffectsEnabled = !s.automation.scanlineEffectsEnabled; this.render(this.engine.getState()); },
            onSetAnimationSpeed: (pct) => { const s = this.engine.getState(); s.automation.animationSpeedPct = Math.max(0, Math.min(100, pct)); this.render(this.engine.getState()); },
            onToggleBatterySaver: () => { const s = this.engine.getState(); s.automation.batterySaverEnabled = !s.automation.batterySaverEnabled; this.render(this.engine.getState()); },
            onToggleBatterySaverAuto: () => { const s = this.engine.getState(); s.automation.batterySaverAuto = !s.automation.batterySaverAuto; this.render(this.engine.getState()); },
            onSetBatteryThreshold: (pct) => { const s = this.engine.getState(); s.automation.batterySaverThresholdPct = Math.max(0, Math.min(100, pct)); this.render(this.engine.getState()); },
            onApplyPowerProfile: (profile) => { const s = this.engine.getState(); s.automation.batterySaverProfile = profile; this.render(this.engine.getState()); },
            onSetAutosaveInterval: (seconds) => { const s = this.engine.getState(); s.automation.autosaveIntervalSec = Math.max(1, seconds); this.render(this.engine.getState()); },
            systemExpanded: settingsSystemExpanded,
            dailySelectedTrack: settingsDailyTrack,
            dailyInspectedDay: settingsInspectedDay,
            dailyAllowSimulateNextDay: true,
            questSelectedPeriod: settingsQuestPeriod,
            questStatusFilter: settingsQuestFilter,
            achievementCategoryFilter: settingsAchievementCategory,
            achievementStatusFilter: settingsAchievementFilter,
            sandbox: {
                active: false,
                exists: false,
                summary: "SANDBOX BACKEND NOT PORTED",
                dialog: settingsSandboxDialog,
            },
        });
    }
    onSettingsExportSave() {
        const code = this.engine.exportSaveJson();
        try {
            const blob = new Blob([code], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = `trueidle-save-${Date.now()}.json`;
            link.click();
            URL.revokeObjectURL(url);
        }
        catch {
            // Download is a convenience; the copy dialog below is authoritative.
        }
        try {
            void navigator.clipboard?.writeText(code);
        }
        catch {
            // Clipboard may be unavailable on insecure origins.
        }
        window.prompt("EXPORT SAVE — copy this archive code:", code);
    }
    onSettingsImportSave() {
        const code = window.prompt("IMPORT SAVE — paste an archive code:");
        if (!code)
            return;
        const restored = this.engine.importSaveJson(code);
        if (!restored) {
            window.alert("IMPORT FAILED: the archive code is invalid or corrupt.");
            return;
        }
        this.activeTab = "settings";
        this.render(this.engine.getState());
    }
    onSettingsResetGame() {
        const confirmed = window.confirm("INITIATE PROTOCOL RESET?\n\nWARNING: All sectors, hero ranks, companion beasts, mined resources and equipment will be wiped permanently. This cannot be undone.");
        if (!confirmed)
            return;
        this.engine.resetGame();
        this.render(this.engine.getState());
    }
    onSettingsQuestPeriodChange(period) {
        // placeholder
    }
    onSettingsClaimAchievement(id) {
        this.engine.claimAchievement(id);
        this.render(this.engine.getState());
    }
    onSettingsClaimAllAchievements() {
        this.engine.devClaimAllAchievements();
        this.render(this.engine.getState());
    }
    // ─── Sandbox slot (Kotlin SandboxSwitch.kt / TrueIdleApp sandbox gating) ───
    formatSandboxSummary(state) {
        return `LV ${state.player.lvl} · FLOOR ${state.player.currentFloor} · ${localFmtShort(state.player.gold)} CR`;
    }
    refreshSandboxSummaryFromStore() {
        const outcome = loadSandboxOutcome();
        if (outcome.kind === "ok" || outcome.kind === "recovered") {
            this.sandboxSummaryCache = this.formatSandboxSummary(outcome.state);
        }
        else if (sandboxSaveExists()) {
            this.sandboxSummaryCache = "SAVE UNREADABLE";
        }
        else {
            this.sandboxSummaryCache = "";
        }
    }
    sandboxSummary() {
        if (isSandboxActive())
            return this.formatSandboxSummary(this.engine.getState());
        if (this.sandboxSummaryCache)
            return this.sandboxSummaryCache;
        return sandboxSaveExists() ? "SAVE UNREADABLE" : "";
    }
    saveSandboxNow() {
        if (!isSandboxActive())
            return;
        const state = this.engine.snapshotForSave();
        saveSandboxSave(state);
        this.sandboxSummaryCache = this.formatSandboxSummary(state);
        settingsSandboxDialog = undefined;
        this.render(state);
    }
    enterSandbox(mode) {
        if (isSandboxActive())
            return;
        // Keep the normal run safe before the sandbox takes over the engine.
        saveSave(this.engine.snapshotForSave());
        const existing = loadSandboxOutcome();
        if (existing.kind === "ok" || existing.kind === "recovered") {
            this.engine.restore(existing.state);
        }
        else {
            const base = { ...this.engine.getState(), pendingOfflineLoot: null };
            this.engine.restore(base);
            if (mode === "BOOSTED") {
                // Kotlin SandboxSeed.kt buildBoostedSandbox: same controls the dev panel exposes.
                this.engine.devUnlockAll();
                this.engine.devMaxAllCurrencies();
                this.engine.devSetHeroLevel(GameCaps.MAX_LEVEL);
                this.engine.devMaxAllClassLevels();
                this.engine.devSetSlayerLevel(GameCaps.MAX_LEVEL);
                this.engine.devMaxTrainingNodes();
                this.engine.devGrantMaxTierGear();
                this.engine.devGrantMaxArmyAndBeasts();
                this.engine.devGrantResourceStockpile();
                this.engine.devGrantPotionStockpile();
                this.engine.devEnsureSlayerTasks();
            }
        }
        setSandboxActive(true);
        this.sandboxSummaryCache = this.formatSandboxSummary(this.engine.getState());
        // A brand new sandbox is written immediately; an existing one is saved on entry too.
        saveSandboxSave(this.engine.snapshotForSave());
        this.devPanelOpen = false;
        this.devPanelTab = "OVERVIEW";
        this.devPanelQty = 1;
        this.devPanelCommandLine = "";
        this.devPanelConfirmReset = false;
        settingsSandboxDialog = undefined;
        this.render(this.engine.getState());
    }
    exitSandbox() {
        if (!isSandboxActive())
            return;
        // Save the sandbox before leaving so returning later resumes exactly here.
        const sandboxState = this.engine.snapshotForSave();
        saveSandboxSave(sandboxState);
        this.sandboxSummaryCache = this.formatSandboxSummary(sandboxState);
        const loaded = loadOutcome();
        setSandboxActive(false);
        if (loaded.kind === "ok" || loaded.kind === "recovered") {
            this.engine.restore(loaded.state);
        }
        else {
            this.engine.restore(this.engine.createDefaultState());
        }
        // Re-anchor the normal save's away clock at the moment of return (Kotlin reanchor).
        saveSave(this.engine.snapshotForSave());
        this.devPanelOpen = false;
        this.devPanelConfirmReset = false;
        settingsSandboxDialog = undefined;
        this.render(this.engine.getState());
    }
    copyNormalSaveIntoSandbox() {
        if (isSandboxActive())
            return;
        saveSave(this.engine.snapshotForSave());
        const loaded = loadOutcome();
        if (loaded.kind === "ok" || loaded.kind === "recovered") {
            const copy = { ...loaded.state, pendingOfflineLoot: null };
            if (saveSandboxSave(copy)) {
                this.sandboxSummaryCache = this.formatSandboxSummary(copy);
            }
        }
        settingsSandboxDialog = undefined;
        this.render(this.engine.getState());
    }
    deleteSandbox() {
        if (isSandboxActive())
            return;
        deleteSandboxSave();
        setSandboxActive(false);
        this.sandboxSummaryCache = "";
        settingsSandboxDialog = undefined;
        this.render(this.engine.getState());
    }
    // ─── Developer console (Kotlin DevPanel.kt hosted only in sandbox) ───
    bindDevPanel() {
        const root = this.container.querySelector(".dev-panel-root");
        if (!root)
            return;
        const input = root.querySelector('[data-dev-input="command-line"]');
        if (input) {
            input.addEventListener("input", () => {
                this.devPanelCommandLine = input.value;
            });
        }
        root.querySelectorAll("[data-dev-action]").forEach((el) => {
            el.addEventListener("click", (event) => {
                event.preventDefault();
                this.handleDevAction(el.dataset.devAction ?? "", el);
            });
        });
    }
    handleDevAction(action, btn) {
        const n = (key, fallback = 0) => {
            const raw = btn.dataset[key];
            if (raw === undefined)
                return fallback;
            const parsed = Number(raw);
            return Number.isFinite(parsed) ? parsed : fallback;
        };
        const str = (key) => btn.dataset[key] ?? "";
        const engine = this.engine;
        const state = engine.getState();
        switch (action) {
            case "panel-toggle":
                this.devPanelOpen = btn.dataset.devOpen !== "true";
                this.devPanelConfirmReset = false;
                break;
            case "panel-close":
                this.devPanelOpen = false;
                this.devPanelConfirmReset = false;
                break;
            case "select-tab":
                this.devPanelTab = (btn.dataset.devTab ?? "OVERVIEW");
                this.devPanelConfirmReset = false;
                break;
            case "set-qty":
                this.devPanelQty = Math.max(1, Math.trunc(n("qty", 1)));
                break;
            case "clear-command":
                this.devPanelCommandLine = "";
                break;
            case "run-command": {
                const input = this.container.querySelector('[data-dev-input="command-line"]');
                const command = btn.dataset.devCommand ?? input?.value ?? this.devPanelCommandLine;
                this.devPanelCommandLine = command;
                engine.devRunCommand(command);
                break;
            }
            case "clear-logs":
                engine.clearLogs();
                break;
            case "cycle-notation": {
                const modes = ["ALPHABETIC", "COMPACT", "GROUPED", "SCIENTIFIC"];
                const current = state.display.notation;
                engine.setNotation(modes[(modes.indexOf(current) + 1) % modes.length]);
                break;
            }
            case "copy-save-json":
                void navigator.clipboard?.writeText(engine.exportSaveJson());
                break;
            case "set-game-speed":
                engine.setGameSpeed(n("speed", 1));
                break;
            case "fast-forward":
                engine.devFastForward(n("seconds", 60));
                break;
            case "simulate-next-day":
                engine.simulateNextDay();
                break;
            case "claim-daily":
                engine.claimDailyLogin(btn.dataset.devSprint === "true");
                break;
            case "toggle-god-mode":
                engine.devToggleGodMode();
                break;
            case "toggle-one-shot":
                engine.devToggleOneShot();
                break;
            case "toggle-infinite-mana":
                engine.devToggleInfiniteMana();
                break;
            case "toggle-auto-advance":
                engine.toggleAutoAdvance();
                break;
            case "toggle-auto-collect":
                engine.toggleAutoCollect();
                break;
            case "toggle-auto-equip":
                engine.toggleAutoEquipBestGear();
                break;
            case "toggle-auto-merge":
                engine.toggleAutoMergeBeasts();
                break;
            case "toggle-aegis":
                engine.toggleEssenceAegis();
                break;
            case "full-heal":
                engine.devFullHeal();
                break;
            case "reset-cooldowns":
                engine.devResetCooldowns();
                break;
            case "instant-kill":
                engine.devInstantKill();
                break;
            case "spawn-fresh-monster":
                engine.devSpawnFreshMonster();
                break;
            case "fight-promotion-boss":
                engine.fightPromotionBoss();
                break;
            case "max-currency":
                engine.devMaxCurrency(str("kind"));
                break;
            case "add-currency":
                engine.devAddCurrency(str("kind"), n("amount"));
                break;
            case "set-currency-exact":
                engine.devSetCurrency(str("kind"), n("amount"));
                break;
            case "max-all-currencies":
                engine.devMaxAllCurrencies();
                break;
            case "grant-resource-stockpile":
                engine.devGrantResourceStockpile();
                break;
            case "grant-potion-stockpile":
                engine.devGrantPotionStockpile();
                break;
            case "generate-custom-equipment":
                engine.devGenerateCustomEquipment(str("slot"), n("tier", 1), n("stars", 1), n("count", 1));
                break;
            case "grant-max-tier-gear":
                engine.devGrantMaxTierGear();
                break;
            case "grant-starter-gear-set":
                engine.devGrantStarterGearSet();
                break;
            case "grant-random-epic-gear":
                engine.devGrantRandomEpicGear();
                break;
            case "sell-all-junk":
                engine.devSellAllJunk();
                break;
            case "dismantle-all-unequipped":
                engine.dismantleAllUnequipped();
                break;
            case "clear-unequipped-inventory":
                engine.devClearUnequippedInventory();
                break;
            case "craft-tier-set":
                engine.craftTierSet(n("tier", 1));
                break;
            case "craft-highest-possible":
                engine.craftHighestPossible();
                break;
            case "complete-all-quests":
                engine.devCompleteAllQuests();
                break;
            case "claim-all-quests":
                engine.claimAllQuests(str("period"));
                break;
            case "reset-quest-boards":
                for (const period of str("periods").split(",").filter(Boolean))
                    engine.devResetQuestBoard(period);
                break;
            case "spawn-custom-beast":
                engine.devSpawnCustomBeast(str("name"), n("rank", 1), n("stars", 1), n("lvl", 1), str("trait") || "Alpha Hunter", str("element") || "Arcane", n("count", 1));
                break;
            case "max-all-beasts":
                engine.devMaxAllBeasts();
                break;
            case "grant-five-star-beasts":
                engine.devGrantFiveStarBeasts(n("count", 1));
                break;
            case "fuse-all-beasts":
                engine.fuseAllDuplicateBeasts();
                break;
            case "clear-beasts":
                engine.devClearBeasts();
                break;
            case "grant-minions":
                engine.devGrantMinions(n("perType", 1));
                break;
            case "level-minions-to-max":
                engine.devLevelMinionsToMax();
                break;
            case "spawn-custom-minion":
                engine.devSpawnCustomMinion(str("type"), n("count", 10), n("lvl", 1));
                break;
            case "clear-army":
                engine.devClearArmy();
                break;
            case "level-hero":
                engine.devLevelHero(n("levels", 1));
                break;
            case "max-all-class-levels":
                engine.devMaxAllClassLevels();
                break;
            case "max-smite":
                engine.devMaxSmite();
                break;
            case "max-training-nodes":
                engine.devMaxTrainingNodes();
                break;
            case "reset-training-nodes":
                engine.devResetTrainingNodes();
                break;
            case "reset-talents":
                engine.devResetTalents();
                break;
            case "unlock-all":
                engine.devUnlockAll();
                break;
            case "complete-all-achievements":
                engine.devCompleteAllAchievements();
                break;
            case "claim-all-achievements":
                engine.devClaimAllAchievements();
                break;
            case "jump-floor":
                engine.devJumpToFloor(n("floor", 1));
                break;
            case "reroll-slayer-task":
                engine.rerollSlayerTask();
                break;
            case "complete-slayer-task":
                engine.devCompleteSlayerTask();
                break;
            case "complete-all-slayer-tasks":
                engine.devCompleteAllSlayerTasks();
                break;
            case "set-slayer-level":
                engine.devSetSlayerLevel(n("level", 1));
                break;
            case "set-all-slayer-targets":
                engine.setAllSlayerSlotTargets(Math.trunc(n("rank", -1)));
                break;
            case "toggle-slayer-automation":
                engine.setSlayerAutomationEnabled(!state.slayer.automation.enabled);
                break;
            case "toggle-slayer-gold":
                engine.updateSlayerAutomation(s => ({ ...s, allowGoldSpending: !s.allowGoldSpending }));
                break;
            case "toggle-slayer-diamonds":
                engine.updateSlayerAutomation(s => ({ ...s, autoCompleteWithDiamonds: !s.autoCompleteWithDiamonds }));
                break;
            case "fill-all-plots":
                engine.devFillAllPlots();
                break;
            case "fill-all-veins":
                engine.devFillAllVeins();
                break;
            case "auto-queue-all":
                engine.devAutoQueueAll();
                break;
            case "run-scenario":
                engine.devRunScenario(str("scenario"));
                break;
            case "set-hp-threshold":
                engine.setHpAutoThreshold(n("pct", 50));
                break;
            case "set-mp-threshold":
                engine.setMpAutoThreshold(n("pct", 50));
                break;
            case "toggle-sound":
                state.automation.soundEnabled = !state.automation.soundEnabled;
                break;
            case "toggle-reduced-motion":
                state.automation.reducedMotion = !state.automation.reducedMotion;
                break;
            case "toggle-battery-saver":
                state.automation.batterySaverEnabled = !state.automation.batterySaverEnabled;
                break;
            case "apply-power-profile":
                engine.applyPowerProfile(str("profile"));
                break;
            case "set-hero-level":
                engine.devSetHeroLevel(n("level", 1));
                break;
            case "save-sandbox-now":
                this.saveSandboxNow();
                return;
            case "exit-sandbox":
                this.exitSandbox();
                return;
            case "hard-reset":
                if (btn.dataset.devConfirm === "true") {
                    engine.devHardReset();
                    this.devPanelConfirmReset = false;
                    this.saveSandboxNow();
                    return;
                }
                this.devPanelConfirmReset = true;
                break;
            default:
                return;
        }
        // Kotlin dev actions mutate the engine and publish the new state.
        this.render(this.engine.getState());
    }
    topBarHTML(s) {
        const gold = fmtShort(s.player.gold);
        const diamonds = fmtShort(s.player.diamonds);
        const level = String(s.player.lvl);
        const floor = String(stageFn.floorOf(s.player.stageIndex));
        return `
      <div class="shell-top">
        <div class="shell-brand">
          <span class="shell-logo">TRUE IDLE</span>
          ${s.meta.playerName ? `<span class="shell-player-tag">${s.meta.playerName}</span>` : ""}
        </div>
        <div class="shell-currency-row">
          <span class="currency-badge">
            <span class="icon">CR</span>
            <span class="value">${gold}</span>
          </span>
          <span class="currency-badge">
            <span class="icon">DIA</span>
            <span class="value">${diamonds}</span>
          </span>
        </div>
        <div class="shell-top-right">
          <span class="stat-pill">LV ${level}</span>
          <span class="stat-pill">FLOOR ${floor}</span>
        </div>
      </div>
    `;
    }
}
function shellAudioFromAutomation(state) {
    const automation = state.automation;
    return {
        enabled: automation.soundEnabled,
        masterPct: automation.masterVolumePct,
        sfxPct: automation.sfxVolumePct,
        celebrations: automation.celebrationSoundsEnabled,
    };
}

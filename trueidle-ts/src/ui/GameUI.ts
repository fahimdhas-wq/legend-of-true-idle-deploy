// ─── TrueIdle Web UI — cyberpunk idle game interface ───

import { GameState, InventoryItem, ActiveBuff, Talent, Beast, Minion, Plot, MiningVein, LogEntry, LootItem, OfflineLoot, PlayerState, Monster, TrainingNode, Achievement, DisciplineUpgrade } from "../model/GameState";
import { fmt, fmtShort } from "../format";
import * as stageFn from "../core/StageHierarchy";
import { derivedStats } from "../core/DerivedStats";
import { Engine } from "../engine/Engine";
import { combatSpeedSanitize } from "../core/CombatSpeed";
import * as balanceMod from "../core/Balance";
import * as combatMathMod from "../core/CombatMath";
import * as xpCurvesMod from "../core/XpCurves";
import { exportSave, importSave, loadSave, saveSave } from "../save/adapter";
import { shellHTML, gameFrameHTML, bootFrameHTML, bindShell } from "./Shell";
import { bootLoginScreenHTML, bindBootLogin } from "./screens/BootLoginScreen";
import { craftCelebrationDialogHTML, offlineLootDialogHTML } from "./components";
import { playSound } from "./audio";
import { SoundEffectTag } from "./audio/SoundEffect";
import { combatShellHTML } from "./screens/CombatScreen";
import { colors } from "./theme";
import { settingsScreenHTML } from "./screens/settings/SettingsScreen";

const balance = balanceMod as any;
const combatMath = combatMathMod as any;
const xpCurves = xpCurvesMod as any;

function localFmtShort(v: unknown): string {
  return fmtShort(v as any);
}

export class GameUI {
  private container!: HTMLElement;
  private engine: Engine;
  private activeTab: string = "combat";

  constructor(engine: Engine) {
    this.engine = engine;
    this.container = document.createElement("div");
    this.container.className = "game-container";

    const appEl = document.getElementById("app");
    if (appEl) appEl.appendChild(this.container);

    this.render(engine.getState());

    document.addEventListener("keydown", (e) => {
      if (e.key === "h" || e.key === "H") {
        // Harvest all ready plots
      }
    });
  }

  render(state: GameState) {
    const html = this.shellFrameHTML(state);
    this.container.innerHTML = html;
    this.bindShellTabs(state);
    this.bindEvents(state);
  }

  private shellFrameHTML(state: GameState): string {
    if (!state.meta.hasCompletedBootSequence) {
      return bootFrameHTML({
        state,
        activeTab: "combat",
        onSelectTab: (tab: string) => this.setActiveTab(tab),
        children: this.bootScreenHTML(state),
      });
    }

    return gameFrameHTML({
      state,
      activeTab: this.activeTab,
      onSelectTab: (tab: string) => this.setActiveTab(tab),
      children: this.tabBodyHTML(state),
    });
  }

  private bootScreenHTML(s: GameState): string {
    return bootLoginScreenHTML({
      scanlinesEnabled: s.automation.scanlineEffectsEnabled,
      particlesEnabled: s.automation.particleEffectsEnabled,
      soundEnabled: s.automation.soundEnabled,
      hasCompletedBootSequence: s.meta.hasCompletedBootSequence,
    });
  }

  private tabBodyHTML(s: GameState): string {
    return `
      <div class="tab-content" id="tabContent">
        ${this.combatTabHTML(s)}
        ${this.trainingTabHTML(s)}
        ${this.classTabHTML(s)}
        ${this.statsTabHTML(s)}
        ${this.inventoryTabHTML(s)}
        ${this.settingsTabHTML(s)}
      </div>
    `;
  }

  private bindShellTabs(state: GameState) {
    bindShell(
      this.container,
      (tab: string) => this.setActiveTab(tab),
      () => { if (this.settingsDialog) this.settingsDialog.open(); },
      () => {
        const s = this.engine.getState();
        s.automation.soundEnabled = !s.automation.soundEnabled;
        this.render(s);
      },
      () => {
        const s = this.engine.getState();
        s.automation.scanlineEffectsEnabled = !s.automation.scanlineEffectsEnabled;
        this.render(s);
      }
    );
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
      onBootComplete: (name: string) => {
        const s = getState();
        s.meta.hasCompletedBootSequence = true;
        s.meta.playerName = name;
        this.render(s);
      },
    });
  }

  private settingsDialog: any = null;

  private bindEvents(_s: GameState) {
    const engine = this.engine;
    const getState = () => engine.getState();
    const render = () => this.render(getState());

    const navForward = document.getElementById("navForward") as HTMLButtonElement | null;
    const navBack = document.getElementById("navBack") as HTMLButtonElement | null;
    const toggleAutoBtn = document.getElementById("toggleAuto") as HTMLButtonElement | null;

    if (navForward) {
      navForward.onclick = () => {
        const s = getState();
        const d = derivedStats(s);
        const count = s.monster.isBoss ? 1 : 1;
        s.player.killsInStage += count;
        s.player.stageIndex = Math.min(100000, s.player.stageIndex + count);
        s.player.maxStageIndex = Math.max(s.player.maxStageIndex, s.player.stageIndex);
        s.player.killsInStage = 0;
        s.player.failuresInRow = 0;
        const newMonster = balance.generateMonsterForStage(s.player.stageIndex, combatMath.playerPower(d, combatMath.totalDps(s, d)));
        s.monster = newMonster;
        render();
      };
    }

    if (navBack) {
      navBack.onclick = () => {
        const s = getState();
        if (s.player.stageIndex > 1) {
          s.player.stageIndex--;
          s.player.killsInStage = 0;
          s.player.failuresInRow++;
          const d = derivedStats(s);
          s.monster = balance.generateMonsterForStage(s.player.stageIndex, combatMath.playerPower(d, combatMath.totalDps(s, d)));
          render();
        }
      };
    }

    if (toggleAutoBtn) {
      toggleAutoBtn.addEventListener("click", () => {
        const s = getState();
        s.player.autoAdvance = !s.player.autoAdvance;
        render();
      });
    }

    document.querySelectorAll<HTMLButtonElement>("[data-speed]").forEach(btn => {
      btn.addEventListener("click", () => {
        const speed = parseInt(btn.dataset.speed ?? "1", 10);
        const s = getState();
        s.player.combatSpeed = combatSpeedSanitize(speed, s.player.lvl);
        render();
      });
    });

    document.querySelectorAll<HTMLButtonElement>("[data-talent]").forEach(btn => {
      btn.addEventListener("click", () => {
        const s = getState();
        const id = btn.dataset.talent ?? "";
        const talent = s.talent.activeTalents.find(t => t.id === id);
        if (talent && talent.cooldownRemaining <= 0 && s.player.mana >= 20) {
          s.player.mana -= 20;
          talent.isActive = talent.durationSeconds > 0;
          talent.durationRemaining = talent.durationSeconds;
          talent.cooldownRemaining = talent.cooldownSeconds;
          render();
        }
      });
    });

    document.querySelectorAll<HTMLButtonElement>("[data-node]").forEach(btn => {
      btn.addEventListener("click", () => {
        const s = getState();
        const nodeId = btn.dataset.node ?? "";
        const node = s.training.nodes.find(n => n.id === nodeId);
        if (node && !node.maxed && s.player.gold >= node.costGold) {
          s.player.gold -= node.costGold;
          if (node.id === "luck_bonus") {
            node.level = Math.min(100, node.level + 1);
          } else if (node.id === "speed_bonus" || node.id === "crit_bonus" || node.id === "xp_bonus") {
            node.level = Math.min(node.maxLevel, node.level + 1);
          } else {
            const perRank = 1000000;
            const total = node.rank * perRank + node.level;
            if (total >= perRank * 10) {
              node.rank = Math.min(10, node.rank + 1);
              node.level = 0;
            } else {
              node.level++;
            }
          }
          render();
        }
      });
    });

    const pendingCraft = getState().pendingCraftCelebration;
    if (pendingCraft) {
      const dismissCelebration = document.querySelector("[data-action='dismiss-celebration']") as HTMLElement | null;
      if (dismissCelebration) {
        dismissCelebration.onclick = () => {
          const s = getState();
          s.pendingCraftCelebration = null;
          render();
        };
      }
    }

    const pendingLoot = getState().pendingOfflineLoot;
    if (pendingLoot) {
      const claimLoot = document.querySelector("[data-action='claim-loot']") as HTMLElement | null;
      const dismissLoot = document.querySelector("[data-action='dismiss-loot']") as HTMLElement | null;
      if (claimLoot) {
        claimLoot.onclick = () => {
          const s = getState();
          if (s.pendingOfflineLoot) {
            engine.claimOfflineLoot();
            render();
          }
        };
      }
      if (dismissLoot) {
        dismissLoot.onclick = () => {
          const s = getState();
          s.pendingOfflineLoot = null;
          render();
        };
      }
    }

    const settingsContainer = this.container.querySelector("[data-settings-panel]") as HTMLElement | null;
    if (settingsContainer) {
      settingsContainer.innerHTML = settingsScreenHTML({
        selectedTab: "system",
        tabs: [{ id: "system", label: "SYSTEM" }],
      });
    }
  }

  private setActiveTab(tab: string): void {
    if (this.activeTab !== tab) {
      this.activeTab = tab;
      this.render(this.engine.getState());
    }
  }

  private engineReplaceState(loaded: GameState): void {
    Object.assign(this.engine.getState(), loaded);
    this.render(this.engine.getState());
  }

  private combatTabHTML(s: GameState): string {
    return this.combatShellHTML(s);
  }

  private trainingTabHTML(s: GameState): string {
    return `<div class="tab-panel"><div class="panel-section"><div class="section-title">TRAINING</div><p class="panel-empty" style="color:${colors.textDisabled};">TRAINING SECTION</p></div></div>`;
  }

  private classTabHTML(s: GameState): string {
    return `<div class="tab-panel"><div class="panel-section"><div class="section-title">CLASS</div><p class="panel-empty" style="color:${colors.textDisabled};">CLASS SECTION</p></div></div>`;
  }

  private statsTabHTML(s: GameState): string {
    return `<div class="tab-panel"><div class="panel-section"><div class="section-title">STATS</div><p class="panel-empty" style="color:${colors.textDisabled};">STATS SECTION</p></div></div>`;
  }

  private inventoryTabHTML(s: GameState): string {
    return `<div class="tab-panel"><div class="panel-section"><div class="section-title">ARSENAL</div><p class="panel-empty" style="color:${colors.textDisabled};">ARSENAL SECTION</p></div></div>`;
  }

  private settingsTabHTML(s: GameState): string {
    return `<div class="tab-panel"><div class="panel-section" data-settings-panel><div class="section-title">SYSTEM</div><p class="panel-empty" style="color:${colors.textDisabled};">SYSTEM SECTION</p></div></div>`;
  }

  private combatShellHTML(s: GameState): string {
    return combatShellHTML(s, this.topBarHTML(s), this.tabBodyHTML(s));
  }

  private topBarHTML(s: GameState): string {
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

function shellAudioFromAutomation(state: GameState): { enabled: boolean; masterPct: number; sfxPct: number; celebrations: boolean } {
  const automation = state.automation;
  return {
    enabled: automation.soundEnabled,
    masterPct: automation.masterVolumePct,
    sfxPct: automation.sfxVolumePct,
    celebrations: automation.celebrationSoundsEnabled,
  };
}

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

const balance = balanceMod as any;
const combatMath = combatMathMod as any;
const xpCurves = xpCurvesMod as any;

function localFmt(v: unknown, _a?: unknown, _b?: unknown): string {
  return fmtShort(v as any);
}

function localFmtShort(v: unknown): string {
  return fmtShort(v as any);
}

export class GameUI {
  private container!: HTMLElement;
  private engine: Engine;

  constructor(engine: Engine) {
    this.engine = engine;
    this.container = document.createElement("div");
    this.container.className = "game-container";

    const appEl = document.getElementById("app");
    if (appEl) appEl.appendChild(this.container);

    this.render(engine.getState());

    // Hotkey handler
    document.addEventListener("keydown", (e) => {
      if (e.key === "h" || e.key === "H") {
        // Harvest all ready plots
      }
    });
  }

  render(state: GameState) {
    const html = this.buildHTML(state);
    this.container.innerHTML = html;
    this.bindEvents(state);
  }

  private buildHTML(s: GameState): string {
    const fmt = localFmt;
    const fmtShort = localFmtShort;
    const isHeroVisible = s.meta.hasCompletedBootSequence;

    return `
      <div class="cyber-bg">
        ${!isHeroVisible ? this.bootScreenHTML(s) : ""}
        ${isHeroVisible ? `
          <div class="top-bar">
            <div class="brand">
              <span class="logo">T</span>
              <span class="title">TRUE IDLE</span>
              ${s.meta.hasCompletedBootSequence ? `<span class="player-tag">${s.meta.playerName}</span>` : ""}
            </div>
            <div class="currency-row">
              <div class="badge gold">
                <span class="icon">CR</span>
                <span class="value">${fmtShort(s.player.gold)}</span>
              </div>
              <div class="badge diamond">
                <span class="icon">DIA</span>
                <span class="value">${fmtShort(s.player.diamonds)}</span>
              </div>
            </div>
            <div class="top-right">
              <div class="stat-pill">LV ${s.player.lvl}</div>
              <div class="stat-pill">FLOOR ${stageFn.floorOf(s.player.stageIndex)}</div>
            </div>
          </div>

          <div class="main-content">
            <div class="left-panel">
              ${this.combatStageHTML(s)}
            </div>
            <div class="center-panel">
              ${this.hudOverlayHTML(s)}
              ${this.offlineDialogHTML(s)}
            </div>
            <div class="right-panel">
              ${this.playerCardHTML(s)}
            </div>
          </div>

          <div class="bottom-bar">
            <div class="tab-row">
              <button class="tab active" data-tab="combat">COMBAT</button>
              <button class="tab" data-tab="training">TRAINING</button>
              <button class="tab" data-tab="class">CLASS</button>
              <button class="tab" data-tab="stats">STATS</button>
              <button class="tab" data-tab="inventory">ARSENAL</button>
              <button class="tab" data-tab="settings">SYSTEM</button>
              <button class="tab" data-tab="alchemy">ALCHEMY</button>
            </div>
            <div class="tab-content">
              ${this.combatTabHTML(s)}
              ${this.trainingTabHTML(s)}
              ${this.classTabHTML(s)}
              ${this.statsTabHTML(s)}
              ${this.inventoryTabHTML(s)}
              ${this.settingsTabHTML(s)}
              ${this.alchemyTabHTML(s)}
            </div>
          </div>

          <div class="log-panel">
            <div class="log-header">COMBAT LOG</div>
            <div class="log-entries">
              ${s.logs.slice(-20).map(l => `
                <div class="log-entry log-${l.type}">
                  <span class="log-time">${new Date(l.timestampMs).toLocaleTimeString()}</span>
                  <span class="log-text">${l.text}</span>
                </div>
              `).join("")}
            </div>
          </div>
        ` : ""}
      </div>
    `;
  }

  private bootScreenHTML(s: GameState): string {
    return `
      <div class="boot-screen">
        <div class="boot-diorama">
          <div class="diorama-title">TRUE IDLE</div>
          <div class="diorama-subtitle">Sector 01 · Identity Protocol</div>
          <div class="boot-field">
            <label>OPERATOR IDENTIFICATION</label>
            <input type="text" id="playerNameInput" maxlength="20"
              value="${s.meta.playerName}" placeholder="HERO" />
            <button id="bootCompleteBtn" class="boot-btn">INITIALIZE</button>
          </div>
          <div class="boot-status">
            <div class="boot-line">RADAR LINK: <span class="ok">ESTABLISHED</span></div>
            <div class="boot-line">WEAPON SYSTEMS: <span class="ok">ARMED</span></div>
            <div class="boot-line">IDLE LOOP: <span class="ok">READY</span></div>
            <div class="boot-line">BOOT SEQUENCE: <span class="pending">AWAITING IDENTIFICATION</span></div>
          </div>
        </div>
      </div>
    `;
  }

  private combatStageHTML(s: GameState): string {
    const m = s.monster;
    const d = derivedStats(s);
    const combatMath = {} as any;
    const balance = {} as any;
    const xpCurves = {} as any;
    const pct = m.maxHp > 0 ? (m.hp / m.maxHp * 100) : 0;
    const playerPct = d.maxHp > 0 ? (s.player.hp / d.maxHp * 100) : 0;

    return `
      <div class="combat-stage">
        <div class="stage-header">
          <div class="stage-info">
            <div class="stage-label">ENCOUNTER ${s.player.stageIndex}</div>
            <div class="stage-floor">Floor ${stageFn.floorOf(s.player.stageIndex)} · Sector ${stageFn.sectorOf(s.player.stageIndex)} · Zone ${stageFn.zoneOf(s.player.stageIndex)}</div>
            <div class="stage-tier tier-${m.isBoss ? "boss" : "normal"}">${m.isBoss ? "⚠ BOSS" : "HOSTILE"}</div>
          </div>
          <div class="kill-counter">
            <div class="kill-label">KILLS REQUIRED</div>
            <div class="kill-value">${m.killsRequired - s.player.killsInStage}</div>
          </div>
        </div>

        <div class="stage-canvas">
          <div class="enemy-unit">
            <div class="enemy-name">${m.name}</div>
            <div class="enemy-tier">${m.tag} · LVL ${m.lvl}</div>
            <div class="enemy-hp-bar">
              <div class="hp-fill" style="width:${pct}%"></div>
              <div class="hp-text">${fmt(m.hp)} / ${fmt(m.maxHp)}</div>
            </div>
            <div class="enemy-stats">
              <span>DMG ${fmt(m.damage)}</span>
              <span>ARM ${fmt(m.armor)}</span>
              ${m.shield > 0 ? `<span>SHLD ${fmt(m.shield)}</span>` : ""}
            </div>
            ${m.isBoss ? '<div class="boss-badge">⚠ BOSS ENCOUNTER</div>' : ""}
          </div>

          <div class="hero-unit">
            <div class="hero-name">HERO</div>
            <div class="hero-hp-bar">
              <div class="hp-fill" style="width:${playerPct}%;background:${s.player.hp < d.maxHp * 0.3 ? "#ff4444" : "#44ff88"}"></div>
              <div class="hp-text">${fmt(s.player.hp)} / ${fmt(d.maxHp)}</div>
            </div>
            <div class="hero-shield-bar">
              <div class="shield-fill" style="width:${d.maxShield > 0 ? (s.player.shield / d.maxShield * 100) : 0}%"></div>
              <div class="shield-text">${fmt(s.player.shield)} / ${fmt(d.maxShield)} SHLD</div>
            </div>
            <div class="hero-mana-bar">
              <div class="mana-fill" style="width:${d.maxMana > 0 ? (s.player.mana / d.maxMana * 100) : 0}%"></div>
              <div class="mana-text">${fmt(s.player.mana)} / ${fmt(d.maxMana)} MANA</div>
            </div>
            <div class="hero-dps">
              <div class="dps-label">COMBAT POWER</div>
              <div class="dps-value">${fmtShort(combatMath.totalDps(s, d))} DPS</div>
              <div class="dps-breakdown">
                <span>${fmtShort(d.physicalDamage)} ATK</span>
                <span>${fmtShort(d.critChance * 100)}% CRIT</span>
                <span>${fmtShort(d.lootChance * 100)}% DROP</span>
              </div>
            </div>
          </div>

          ${s.beasts.beasts.length > 0 ? `
            <div class="beast-squad">
              <div class="squad-title">COMPANION BEASTS (${s.beasts.beasts.length}/${balance.beastCap})</div>
              ${s.beasts.beasts.map(b => `
                <div class="beast-card">
                  <div class="beast-rank rank-${b.rank}">★${b.stars}</div>
                  <div class="beast-name">${b.name}</div>
                  <div class="beast-rank-name">${b.rankName}</div>
                  <div class="beast-stats">
                    <span>Lv ${b.lvl}</span>
                    <span>${fmtShort(b.dps * b.rank * (1 + (b.stars-1)*0.25))} DPS</span>
                  </div>
                </div>
              `).join("")}
            </div>
          ` : ""}

          ${s.necro.army.length > 0 ? `
            <div class="legion-squad">
              <div class="squad-title">REANIMATION CORPS (${s.necro.army.reduce((a,m) => a + m.count, 0)}/${balance.minionCap})</div>
              ${s.necro.army.map(m => `
                <div class="minion-card">
                  <div class="minion-type">${m.type} × ${m.count}</div>
                  <div class="minion-stats">
                    <span>Lv ${m.lvl}</span>
                    <span>${fmtShort(m.dps * m.count * (1 + (m.lvl-1)*0.2))} DPS</span>
                    <span>${fmtShort(m.soak * m.count)} SOAK</span>
                  </div>
                </div>
              `).join("")}
            </div>
          ` : ""}
        </div>

        <div class="stage-controls">
          <button class="btn primary" id="navForward">▲ ADVANCE</button>
          <button class="btn" id="navBack">▼ RETREAT</button>
          <button class="btn" id="toggleAuto" ${s.player.autoAdvance ? 'disabled' : ''}>
            ${s.player.autoAdvance ? "AUTO ON" : "AUTO OFF"}
          </button>
          <div class="combat-speed-selector">
            <span class="speed-label">COMBAT SPEED:</span>
            <button class="speed-btn ${s.player.combatSpeed === 1 ? 'active' : ''}" data-speed="1">1x</button>
            <button class="speed-btn ${s.player.combatSpeed === 2 ? 'active' : ''}" data-speed="2" ${s.player.lvl < 15 ? 'disabled' : ''}>2x</button>
            <button class="speed-btn ${s.player.combatSpeed === 4 ? 'active' : ''}" data-speed="4" ${s.player.lvl < 50 ? 'disabled' : ''}>4x</button>
          </div>
        </div>
      </div>
    `;
  }

  private hudOverlayHTML(s: GameState): string {
    if (s.pendingOfflineLoot) {
      return this.offlineDialogHTML(s);
    }
    return "";
  }

  private offlineDialogHTML(s: GameState): string {
    const loot = s.pendingOfflineLoot!;
    return `
      <div class="modal-overlay">
        <div class="modal offline-modal">
          <div class="modal-title">OFFLINE REPORT</div>
          <div class="modal-body">
            <div class="offline-stats">
              ${loot.timelineLog.slice(0, 4).map(line => `
                <div class="offline-line">${line}</div>
              `).join("")}
            </div>
            <div class="offline-summary">
              <div class="summary-row">
                <span>KILLS</span>
                <span class="summary-value">${fmtShort(loot.kills)}</span>
              </div>
              <div class="summary-row">
                <span>GOLD</span>
                <span class="summary-value gold">+${fmtShort(loot.goldEarned)}</span>
              </div>
              <div class="summary-row">
                <span>XP</span>
                <span class="summary-value">+${fmtShort(loot.xpEarned)}</span>
              </div>
              <div class="summary-row">
                <span>BONES</span>
                <span class="summary-value bone">+${fmtShort(loot.bonesEarned)}</span>
              </div>
              <div class="summary-row">
                <span>FAITH</span>
                <span class="summary-value faith">+${fmtShort(loot.faithEarned)}</span>
              </div>
              <div class="summary-row">
                <span>FLOORS</span>
                <span class="summary-value">${loot.floorsGained >= 0 ? "+" : ""}${loot.floorsGained}</span>
              </div>
            </div>
            <div class="offline-items">
              ${loot.items.slice(0, 8).map(item => `
                <div class="offline-item">
                  ${item.isEquipment ? `[T${item.tier}] ${item.name}` : `${item.count}x ${item.name}`}
                </div>
              `).join("")}
              ${loot.items.length > 8 ? `<div class="offline-more">+${loot.items.length - 8} more</div>` : ""}
            </div>
          </div>
          <div class="modal-actions">
            <button class="btn primary" id="claimLoot">CLAIM REWARDS</button>
            <button class="btn" id="dismissLoot">DISMISS</button>
          </div>
        </div>
      </div>
    `;
  }

  private playerCardHTML(s: GameState): string {
    const d = derivedStats(s);
    return `
      <div class="player-card">
        <div class="card-header">PLAYER STATUS</div>
        <div class="card-body">
          <div class="stat-row">
            <span>LEVEL</span>
            <span class="big-value">${s.player.lvl}</span>
          </div>
          <div class="stat-row">
            <span>XP</span>
            <div class="progress-bar">
              <div class="progress-fill" style="width:${s.player.lvl >= 100 ? 100 : (s.player.xp / xpCurves.player(s.player.lvl) * 100)}%"></div>
              <span class="progress-text">${fmtShort(s.player.xp)} / ${fmtShort(xpCurves.player(s.player.lvl))}</span>
            </div>
          </div>
          <div class="stat-grid">
            <div class="mini-stat">
              <span class="mini-label">STR</span>
              <span class="mini-value">${fmtShort(d.str)}</span>
            </div>
            <div class="mini-stat">
              <span class="mini-label">VIT</span>
              <span class="mini-value">${fmtShort(d.vit)}</span>
            </div>
            <div class="mini-stat">
              <span class="mini-label">INT</span>
              <span class="mini-value">${fmtShort(d.intVal)}</span>
            </div>
            <div class="mini-stat">
              <span class="mini-label">LUCK</span>
              <span class="mini-value">${fmtShort(d.luck)}</span>
            </div>
          </div>
          <div class="stat-row">
            <span>GEAR SCORE</span>
            <span class="big-value">${d.gearScore}</span>
          </div>
          <div class="stat-row">
            <span>PROMOTION</span>
            <span class="big-value">${s.promotion.tierName} (T${s.promotion.tier})</span>
          </div>
          <div class="stat-row">
            <span>TALENT POINTS</span>
            <span class="big-value">${s.talent.talentPoints}</span>
          </div>
        </div>
      </div>
    `;
  }

  private combatTabHTML(s: GameState): string {
    return `
      <div class="tab-panel">
        <div class="panel-section">
          <div class="section-title">TALENT DEPLOYMENT</div>
          <div class="talent-grid">
            ${s.talent.activeTalents.map(t => `
              <button class="talent-btn ${t.isActive ? 'active' : ''} ${t.cooldownRemaining > 0 ? 'on-cooldown' : ''}"
                data-talent="${t.id}" ${t.cooldownRemaining > 0 || s.player.mana < 20 ? 'disabled' : ''}>
                <div class="talent-name">${t.name}</div>
                <div class="talent-desc">${t.description}</div>
                <div class="talent-rank">RANK ${t.rank}</div>
                ${t.cooldownRemaining > 0 ? `<div class="talent-cooldown">${t.cooldownRemaining.toFixed(1)}s</div>` : ""}
              </button>
            `).join("")}
          </div>
        </div>
        <div class="panel-section">
          <div class="section-title">HERO EQUIPMENT</div>
          <div class="equip-grid">
            ${["Rifle", "Blade", "Sidearm", "Vest", "Visor", "Grips", "Node I", "Node II"].map(slot => {
              const equipped = s.inventory.find(i => i.isEquipped && i.slot === slot);
              const candidates = s.inventory.filter(i => i.category === "Equipment" && i.slot === slot && !i.isEquipped);
              const best = candidates.sort((a, b) => (a.atk + a.def) - (b.atk + b.def))
                .reverse()[0];
              return `
                <div class="equip-slot ${equipped ? 'equipped' : ''}">
                  <div class="slot-label">${slot}</div>
                  ${equipped ? `
                    <div class="equip-item">
                      <div class="item-name">${equipped.name}</div>
                      <div class="item-tier tier-${equipped.tier}">T${equipped.tier}</div>
                      <div class="item-stats">${equipped.statDesc}</div>
                      <button class="btn small unequip-btn" data-item="${equipped.id}">UNEQUIP</button>
                    </div>
                  ` : best ? `
                    <div class="equip-item best">
                      <div class="item-name">${best.name}</div>
                      <div class="item-tier tier-${best.tier}">T${best.tier}</div>
                      <div class="item-stats">${best.statDesc}</div>
                      <button class="btn small equip-btn" data-item="${best.id}">EQUIP</button>
                    </div>
                  ` : `<div class="empty-slot">EMPTY</div>`}
                </div>
              `;
            }).join("")}
          </div>
        </div>
      </div>
    `;
  }

  private trainingTabHTML(s: GameState): string {
    return `
      <div class="tab-panel">
        <div class="panel-section">
          <div class="section-title">DOJO · BASIC STATS</div>
          <div class="training-grid">
            ${s.training.nodes.filter(n => ["str_bonus","vit_bonus","int_bonus","luck_bonus"].includes(n.id)).map(n => {
              const perRank = n.id === "luck_bonus" ? 100 : 1000000;
              const total = n.rank * perRank + n.level;
              const maxed = n.maxed;
              return `
                <div class="training-card">
                  <div class="training-name">${n.name}</div>
                  <div class="training-stat">${n.stat}</div>
                  <div class="training-level">
                    <span class="lvl-label">LEVEL ${total}</span>
                    <div class="progress-bar small">
                      <div class="progress-fill" style="width:${n.maxLevel > 0 ? (total / n.maxLevel * 100) : 100}%;background:${maxed ? '#ffaa00' : '#00f0ff'}"></div>
                    </div>
                    <span class="lvl-cost">${fmt(n.costGold)} CR / level</span>
                  </div>
                  <button class="btn primary train-btn" data-node="${n.id}" ${maxed ? 'disabled' : ''}>
                    ${maxed ? "MAXED" : `+1 (${fmt(n.costGold)} CR)`}
                  </button>
                </div>
              `;
            }).join("")}
          </div>
        </div>
        <div class="panel-section">
          <div class="section-title">DOJO · SPECIALIZATIONS</div>
          <div class="training-grid">
            ${s.training.nodes.filter(n => !["str_bonus","vit_bonus","int_bonus","luck_bonus"].includes(n.id)).map(n => {
              const maxed = n.maxed;
              return `
                <div class="training-card">
                  <div class="training-name">${n.name}</div>
                  <div class="training-stat">${n.stat}</div>
                  <div class="training-level">
                    <span class="lvl-label">LEVEL ${n.level} / ${n.maxLevel}</span>
                    <div class="progress-bar small">
                      <div class="progress-fill" style="width:${n.maxLevel > 0 ? (n.level / n.maxLevel * 100) : 100}%;background:${maxed ? '#ffaa00' : '#00f0ff'}"></div>
                    </div>
                    <span class="lvl-cost">${fmt(n.costGold)} CR / level</span>
                  </div>
                  <button class="btn primary train-btn" data-node="${n.id}" ${maxed ? 'disabled' : ''}>
                    ${maxed ? "MAXED" : `+1 (${fmt(n.costGold)} CR)`}
                  </button>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      </div>
    `;
  }

  private classTabHTML(s: GameState): string {
    return `
      <div class="tab-panel">
        <div class="panel-section">
          <div class="section-title">CLASS PROGRESSIONS</div>
          <div class="class-grid">
            ${[
              { name: "Necromancy", lvl: s.necro.lvl, xp: s.necro.xp, color: "#8844aa" },
              { name: "Beast Taming", lvl: s.beasts.lvl, xp: s.beasts.xp, color: "#44aa88" },
              { name: "Smithing", lvl: s.armory.smithingLvl, xp: s.armory.smithingXp, color: "#aa6644" },
              { name: "Herblore", lvl: s.armory.herbloreLvl, xp: s.armory.herbloreXp, color: "#44aa44" },
              { name: "Essence", lvl: s.essence.lvl, xp: s.essence.xp, color: "#4488ff" },
              { name: "Slayer", lvl: s.slayer.lvl, xp: s.slayer.xp, color: "#ff4444" },
            ].map(c => `
              <div class="class-card" style="border-color:${c.color}">
                <div class="class-name">${c.name}</div>
                <div class="class-level">LEVEL ${c.lvl}</div>
                <div class="class-progress">
                  <div class="progress-bar small">
                    <div class="progress-fill" style="width:${c.lvl >= 100 ? 100 : (c.xp / xpCurves.classXp(c.lvl) * 100)}%"></div>
                  </div>
                  <span class="progress-text">${fmtShort(c.xp)} XP</span>
                </div>
                <button class="btn small class-up-btn" data-class="${c.name.toLowerCase()}">NEXT LEVEL</button>
              </div>
            `).join("")}
          </div>
        </div>
        <div class="panel-section">
          <div class="section-title">DISCIPLINE UPGRADES</div>
          ${["HARVEST", "ARMORY", "GENESIS_BEAST", "GENESIS_NECRO", "ESSENCE"].map(cat => `
            <div class="discipline-section">
              <div class="discipline-title">${cat}</div>
              ${this.getDisciplineUpgrades(cat, s).map(u => {
                const maxed = u.rank >= u.maxRank;
                const cost = balance.upgradeCost(u.baseCost, u.rank, u.costMultiplier);
                const currency = u.costCurrency === "FAITH" ? s.essence.faith
                  : u.costCurrency === "BONE" ? s.necro.boneEssence
                  : u.costCurrency === "SLAYER" ? s.slayer.slayerPoints
                  : s.player.gold;
                const canAfford = currency >= cost;
                return `
                  <div class="upgrade-row ${maxed ? 'maxed' : ''} ${canAfford ? 'afford' : ''}">
                    <div class="upgrade-name">${u.name}</div>
                    <div class="upgrade-desc">${u.description}</div>
                    <div class="upgrade-rank">RANK ${u.rank} / ${u.maxRank}</div>
                    <div class="upgrade-cost">${fmt(cost)} ${u.costCurrency}</div>
                    <button class="btn small upgrade-btn" data-upgrade="${u.id}" data-category="${cat}"
                      ${maxed || !canAfford ? 'disabled' : ''}>
                      ${maxed ? "MAXED" : "UPGRADE"}
                    </button>
                  </div>
                `;
              }).join("")}
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }

  private getDisciplineUpgrades(category: string, s: GameState): any[] {
    if (category === "HARVEST") return s.harvest.upgrades;
    if (category === "ARMORY") return s.armory.upgrades;
    if (category === "GENESIS_BEAST") return s.beasts.upgrades;
    if (category === "GENESIS_NECRO") return s.necro.upgrades;
    if (category === "ESSENCE") return s.essence.upgrades;
    return [];
  }

  private statsTabHTML(s: GameState): string {
    const d = derivedStats(s);
    return `
      <div class="tab-panel">
        <div class="panel-section">
          <div class="section-title">COMBAT STATISTICS</div>
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-label">HERO DPS</div>
              <div class="stat-value">${fmtShort(d.physicalDamage)}</div>
            </div>
            <div class="stat-card">
              <div class="stat-label">TOTAL DPS</div>
              <div class="stat-value">${fmtShort(combatMath.totalDps(s, d))}</div>
            </div>
            <div class="stat-card">
              <div class="stat-label">BEAST DPS</div>
              <div class="stat-value">${fmtShort(combatMath.beastDpsTaming(s.beasts))}</div>
            </div>
            <div class="stat-card">
              <div class="stat-label">LEGION DPS</div>
              <div class="stat-value">${fmtShort(combatMath.armyDps(s.necro))}</div>
            </div>
            <div class="stat-card">
              <div class="stat-label">COMBAT POWER</div>
              <div class="stat-value">${fmtShort(combatMath.playerPower(d, combatMath.totalDps(s, d)))}</div>
            </div>
            <div class="stat-card">
              <div class="stat-label">CRIT CHANCE</div>
              <div class="stat-value">${fmtShort(d.critChance * 100)}%</div>
            </div>
            <div class="stat-card">
              <div class="stat-label">CRIT DAMAGE</div>
              <div class="stat-value">${fmtShort(d.critDamage)}x</div>
            </div>
            <div class="stat-card">
              <div class="stat-label">DROP CHANCE</div>
              <div class="stat-value">${fmtShort(d.lootChance * 100)}%</div>
            </div>
          </div>
        </div>
        <div class="panel-section">
          <div class="section-title">ARMORY STATISTICS</div>
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-label">WEAPON DMG</div>
              <div class="stat-value">${fmtShort(d.weaponDmg)}</div>
            </div>
            <div class="stat-card">
              <div class="stat-label">ARMOR DEF</div>
              <div class="stat-value">${fmtShort(d.armorDef)}</div>
            </div>
            <div class="stat-card">
              <div class="stat-label">MAX HP</div>
              <div class="stat-value">${fmtShort(d.maxHp)}</div>
            </div>
            <div class="stat-card">
              <div class="stat-label">MAX SHIELD</div>
              <div class="stat-value">${fmtShort(d.maxShield)}</div>
            </div>
            <div class="stat-card">
              <div class="stat-label">MAX MANA</div>
              <div class="stat-value">${fmtShort(d.maxMana)}</div>
            </div>
            <div class="stat-card">
              <div class="stat-label">HP REGEN</div>
              <div class="stat-value">${fmtShort(d.healthRegen)}/s</div>
            </div>
            <div class="stat-card">
              <div class="stat-label">MANA REGEN</div>
              <div class="stat-value">${fmtShort(d.manaRegen)}/s</div>
            </div>
            <div class="stat-card">
              <div class="stat-label">LIFESTEAL</div>
              <div class="stat-value">${fmtShort(d.lifesteal * 100)}%</div>
            </div>
          </div>
        </div>
        <div class="panel-section">
          <div class="section-title">ACHIEVEMENTS</div>
          <div class="achievement-grid">
            ${s.achievements.map(a => `
              <div class="achievement-card ${a.isUnlocked ? 'unlocked' : ''} ${a.isClaimed ? 'claimed' : ''}">
                <div class="ach-title">${a.title}</div>
                <div class="ach-desc">${a.desc}</div>
                <div class="ach-progress">
                  <div class="progress-bar tiny">
                    <div class="progress-fill" style="width:${a.target > 0 ? (a.progress / a.target * 100) : 100}%"></div>
                  </div>
                  <span class="ach-text">${a.progress} / ${a.target}</span>
                </div>
                <div class="ach-reward">+${fmtShort(a.rewardGold)} CR ${a.rewardDiamonds > 0 ? `· +${fmtShort(a.rewardDiamonds)} DIA` : ""}</div>
                ${a.isUnlocked && !a.isClaimed ? `<button class="btn small claim-ach-btn" data-achievement="${a.id}">CLAIM</button>` : ""}
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    `;
  }

  private inventoryTabHTML(s: GameState): string {
    return `
      <div class="tab-panel">
        <div class="panel-section">
          <div class="section-title">INVENTORY · EQUIPMENT</div>
          <div class="inv-grid">
            ${s.inventory.filter(i => i.category === "Equipment").map(i => `
              <div class="inv-card ${i.isEquipped ? 'equipped' : ''}">
                <div class="inv-tier tier-${i.tier}">T${i.tier}</div>
                <div class="inv-name">${i.name}</div>
                <div class="inv-slot">${i.slot}</div>
                <div class="inv-stats">${i.statDesc}</div>
                ${i.isEquipped ? `<button class="btn small" data-unequip="${i.id}">UNEQUIP</button>` : `
                  <button class="btn small" data-equip="${i.id}">EQUIP</button>
                  <button class="btn small secondary" data-merge="${i.id}">MERGE</button>
                `}
                <button class="btn small sell-btn" data-sell="${i.id}">SELL (${fmtShort(i.sellValue)} CR)</button>
              </div>
            `).join("")}
          </div>
        </div>
        <div class="panel-section">
          <div class="section-title">INVENTORY · POTIONS</div>
          <div class="inv-grid">
            ${s.inventory.filter(i => i.category === "Potion").map(i => `
              <div class="inv-card">
                <div class="inv-name">${i.name}</div>
                <div class="inv-stats">${i.statDesc}</div>
                <div class="inv-count">×${fmtShort(i.count)}</div>
                <button class="btn small" data-use="${i.id}">USE</button>
              </div>
            `).join("")}
          </div>
        </div>
        <div class="panel-section">
          <div class="section-title">INVENTORY · RESOURCES</div>
          <div class="inv-grid">
            ${s.inventory.filter(i => i.category === "Resource").map(i => `
              <div class="inv-card">
                <div class="inv-name">${i.name}</div>
                <div class="inv-count">×${fmtShort(i.count)}</div>
                <button class="btn small sell-btn" data-sell="${i.id}">SELL (${fmtShort(i.sellValue)} CR)</button>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    `;
  }

  private alchemyTabHTML(s: GameState): string {
    const recipes = this.engine.POTION_RECIPES;
    return `
      <div class="tab-panel">
        <div class="panel-section">
          <div class="section-title">POTION SYNTHESIS LAB</div>
          <div class="alchemy-synthesis" id="alchemySynthesisColumn">
            <canvas id="alchemySynthesisCanvas" width="600" height="40"></canvas>
            <div class="alchemy-synthesis-label">CATALYTIC REACTION CHAMBER · ACTIVE</div>
          </div>
          <div class="alchemy-grid">
            ${recipes.map(r => {
              const herbItem = s.inventory.find(i => i.name === r.herb && i.category === "Resource");
              const haveHerb = herbItem ? herbItem.count : 0;
              const maxCraftable = Math.floor(haveHerb / r.herbCost);
              const effectiveQty = Math.min(maxCraftable, 1000);
              const canBrew = haveHerb >= r.herbCost * effectiveQty && effectiveQty > 0;
              const conserveRank = (s.armory.upgrades.find(u => u.id === "herb_conservation")?.rank ?? 0);
              const conserveChance = conserveRank > 0 ? (0.10 * conserveRank * 100).toFixed(0) : 0;
              return `
                <div class="alchemy-card ${canBrew ? 'brewable' : ''}">
                  <div class="alchemy-name">${r.name}</div>
                  <div class="alchemy-desc">${r.effectDesc}</div>
                  <div class="alchemy-req">REQ: ${r.herbCost}x ${r.herb} (Have: ${Math.floor(haveHerb)})</div>
                  <div class="alchemy-tier tier-${r.tier}">T${r.tier}</div>
                  <div class="alchemy-controls">
                    <div class="batch-selector">
                      <button class="batch-btn ${effectiveQty === 1 ? 'active' : ''}" data-batch="1" data-potion="${r.name}" data-herb="${r.herb}">1x</button>
                      <button class="batch-btn ${effectiveQty === 10 ? 'active' : ''}" data-batch="10" data-potion="${r.name}" data-herb="${r.herb}">10x</button>
                      <button class="batch-btn ${effectiveQty === 100 ? 'active' : ''}" data-batch="100" data-potion="${r.name}" data-herb="${r.herb}">100x</button>
                      <button class="batch-btn ${effectiveQty >= 1000 ? 'active' : ''}" data-batch="MAX" data-potion="${r.name}" data-herb="${r.herb}">MAX</button>
                    </div>
                    <button class="btn small brew-btn" data-brew="${r.name}" data-herb="${r.herb}" data-batch="1" ${canBrew ? '' : 'disabled'}>
                      ${canBrew ? `BREW (${Math.floor(haveHerb / r.herbCost)} max)` : 'NO HERBS'}
                    </button>
                  </div>
                  ${Number(conserveChance) > 0 ? `<div class="alchemy-upg">HERB CONSERVE: ${conserveChance}%</div>` : ''}
                </div>
              `;
            }).join("\n")}
          </div>
        </div>
        <div class="panel-section">
          <div class="section-title">HERBLORE UPGRADES</div>
          ${s.armory.upgrades.filter(u => ["alchemy_potency","herb_yield","herb_conservation","elixir_longevity","botanical_transmutation"].includes(u.id)).map(u => {
            const maxed = u.rank >= u.maxRank;
            const cost = balance.upgradeCost(u.baseCost, u.rank, u.costMultiplier);
            const canAfford = s.player.gold >= cost;
            return `
              <div class="upgrade-row ${maxed ? 'maxed' : ''} ${canAfford ? 'afford' : ''}">
                <div class="upgrade-name">${u.name}</div>
                <div class="upgrade-desc">${u.description}</div>
                <div class="upgrade-rank">RANK ${u.rank} / ${u.maxRank}</div>
                <div class="upgrade-cost">${fmt(cost)} CR</div>
                <button class="btn small upgrade-btn" data-upgrade="${u.id}" data-category="ARMORY" ${maxed || !canAfford ? 'disabled' : ''}>
                  ${maxed ? "MAXED" : "UPGRADE"}
                </button>
              </div>
            `;
          }).join("\n")}
        </div>
      </div>
    `;
  }

  private settingsTabHTML(s: GameState): string {
    return `
      <div class="tab-panel">
        <div class="panel-section">
          <div class="section-title">GAME SETTINGS</div>
          <div class="settings-grid">
            <div class="setting-row">
              <span>Run in Background</span>
              <input type="checkbox" id="runInBackground" ${s.automation.runInBackground ? 'checked' : ''} />
            </div>
            <div class="setting-row">
              <span>Sound Enabled</span>
              <input type="checkbox" id="soundEnabled" ${s.automation.soundEnabled ? 'checked' : ''} />
            </div>
            <div class="setting-row">
              <span>Reduced Motion</span>
              <input type="checkbox" id="reducedMotion" ${s.automation.reducedMotion ? 'checked' : ''} />
            </div>
            <div class="setting-row">
              <span>Haptics</span>
              <input type="checkbox" id="hapticsEnabled" ${s.automation.hapticsEnabled ? 'checked' : ''} />
            </div>
            <div class="setting-row">
              <span>Auto-Equip Best Gear</span>
              <input type="checkbox" id="autoEquip" ${s.automation.autoEquipBestGear ? 'checked' : ''} />
            </div>
            <div class="setting-row">
              <span>Auto-Merge Beasts</span>
              <input type="checkbox" id="autoMergeBeasts" ${s.automation.autoMergeBeasts ? 'checked' : ''} />
            </div>
            <div class="setting-row">
              <span>Master Volume</span>
              <input type="range" min="0" max="100" value="${s.automation.masterVolumePct}" id="masterVolume" />
              <span id="masterVolumeVal">${s.automation.masterVolumePct}%</span>
            </div>
            <div class="setting-row">
              <span>SFX Volume</span>
              <input type="range" min="0" max="100" value="${s.automation.sfxVolumePct}" id="sfxVolume" />
              <span id="sfxVolumeVal">${s.automation.sfxVolumePct}%</span>
            </div>
          </div>
        </div>
        <div class="panel-section">
          <div class="section-title">POWER SAVER</div>
          <div class="settings-grid">
            <div class="setting-row">
              <span>Battery Saver</span>
              <input type="checkbox" id="batterySaver" ${s.automation.batterySaverEnabled ? 'checked' : ''} />
            </div>
            <div class="setting-row">
              <span>Auto Battery Saver</span>
              <input type="checkbox" id="batterySaverAuto" ${s.automation.batterySaverAuto ? 'checked' : ''} />
            </div>
            <div class="setting-row">
              <span>Threshold</span>
              <input type="range" min="5" max="50" value="${s.automation.batterySaverThresholdPct}" id="batteryThreshold" />
              <span id="batteryThresholdVal">${s.automation.batterySaverThresholdPct}%</span>
            </div>
            <div class="setting-row">
              <span>Profile</span>
              <select id="batteryProfile">
                ${["ECO", "BALANCED", "PERFORMANCE"].map(p => `
                  <option value="${p}" ${s.automation.batterySaverProfile === p ? 'selected' : ''}>${p}</option>
                `).join("")}
              </select>
            </div>
          </div>
        </div>
        <div class="panel-section">
          <div class="section-title">NUMBER FORMAT</div>
          <div class="settings-grid">
            <div class="setting-row">
              <span>Notation</span>
              <select id="notation">
                ${["ALPHABETIC", "COMPACT", "GROUPED", "SCIENTIFIC"].map(n => `
                  <option value="${n}" ${s.display.notation === n ? 'selected' : ''}>${n}</option>
                `).join("")}
              </select>
            </div>
          </div>
        </div>
        <div class="panel-section">
          <div class="section-title">DATA MANAGEMENT</div>
          <div class="settings-grid">
            <button class="btn" id="exportSave">EXPORT SAVE</button>
            <button class="btn" id="importSave">IMPORT SAVE</button>
            <button class="btn danger" id="resetGame">RESET GAME</button>
          </div>
        </div>
        <div class="panel-section">
          <div class="section-title">DAILY REWARDS</div>
          <div class="settings-grid">
            <div class="daily-status">
              <div class="daily-day">Sprint: ${s.dailyLogin.sprint7ClaimedDays}/7</div>
              <div class="daily-day">Calendar: ${s.dailyLogin.calendar30ClaimedDays}/30</div>
              <div class="daily-total">Total Logins: ${s.dailyLogin.totalLogins}</div>
            </div>
            <button class="btn primary" id="claimDaily">CLAIM DAILY REWARD</button>
          </div>
        </div>
      </div>
    `;
  }

  private bindEvents(_s: GameState) {
    const engine = this.engine;
    const getState = () => engine.getState();
    const render = () => this.render(getState());

    // Combat controls
    const navForward = document.getElementById("navForward") as HTMLButtonElement;
    const navBack = document.getElementById("navBack") as HTMLButtonElement;
    const toggleAutoBtn = document.getElementById("toggleAuto") as HTMLButtonElement;

    if (navForward) {
      navForward.onclick = () => {
        // Advance stage by 1 (kill)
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
      const toggleBtn = toggleAutoBtn as HTMLButtonElement;
      toggleBtn.addEventListener("click", () => {
        const s = getState();
        s.player.autoAdvance = !s.player.autoAdvance;
        render();
      });
    }

    // Combat speed buttons
    document.querySelectorAll("[data-speed]").forEach(btn => {
      const speedBtn = btn as HTMLButtonElement;
      speedBtn.addEventListener("click", () => {
        const speed = parseInt(speedBtn.dataset.speed ?? "1", 10);
        const s = getState();
        s.player.combatSpeed = combatSpeedSanitize(speed, s.player.lvl);
        render();
      });
    });

    // Boot screen
    const bootBtn = document.getElementById("bootCompleteBtn") as HTMLButtonElement | null;
    const nameInput = document.getElementById("playerNameInput") as HTMLInputElement | null;
    if (bootBtn && nameInput) {
      bootBtn.addEventListener("click", () => {
        const s = getState();
        s.meta.playerName = nameInput.value.trim() || "Hero";
        s.meta.hasCompletedBootSequence = true;
        render();
      });
      nameInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && bootBtn) bootBtn.click();
      });
    }

    // Tab navigation
    document.querySelectorAll("[data-tab]").forEach(btn => {
      const tabBtn = btn as HTMLButtonElement;
      tabBtn.addEventListener("click", () => {
        render();
      });
    });

    // Talent buttons
    document.querySelectorAll("[data-talent]").forEach(btn => {
      const talentBtn = btn as HTMLButtonElement;
      talentBtn.addEventListener("click", () => {
        const s = getState();
        const id = talentBtn.dataset.talent ?? "";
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

    // Train buttons
    document.querySelectorAll("[data-node]").forEach(btn => {
      const nodeBtn = btn as HTMLButtonElement;
      nodeBtn.addEventListener("click", () => {
        const s = getState();
        const nodeId = nodeBtn.dataset.node ?? "";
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
              // Rank up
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

    // Upgrade buttons
    document.querySelectorAll("[data-upgrade]").forEach(btn => {
      const upgradeBtn = btn as HTMLButtonElement;
      upgradeBtn.addEventListener("click", () => {
        const s = getState();
        const upgradeId = upgradeBtn.dataset.upgrade ?? "";
        const category = upgradeBtn.dataset.category ?? "";

        let upgrades: DisciplineUpgrade[] = [];
        let currency: number = 0;
        let currencyField: keyof typeof s = "player";

        if (category === "HARVEST") {
          upgrades = s.harvest.upgrades;
          currency = s.player.gold;
          currencyField = "player";
        } else if (category === "ARMORY") {
          upgrades = s.armory.upgrades;
          currency = s.player.gold;
          currencyField = "player";
        } else if (category === "GENESIS_BEAST") {
          upgrades = s.beasts.upgrades;
          currency = s.player.gold;
          currencyField = "player";
        } else if (category === "GENESIS_NECRO") {
          upgrades = s.necro.upgrades;
          currency = s.necro.boneEssence;
          currencyField = "necro";
        } else if (category === "ESSENCE") {
          upgrades = s.essence.upgrades;
          currency = s.essence.faith;
          currencyField = "essence";
        }

        const upgrade = upgrades.find(u => u.id === upgradeId);
        if (upgrade && upgrade.rank < upgrade.maxRank) {
          const cost = balance.upgradeCost(upgrade.baseCost, upgrade.rank, upgrade.costMultiplier);
          if (currency >= cost) {
            if (currencyField === "player") {
              s.player.gold -= cost;
            } else if (currencyField === "necro") {
              s.necro.boneEssence -= cost;
            } else if (currencyField === "essence") {
              s.essence.faith -= cost;
            }
            upgrade.rank++;
            render();
          }
        }
      });
    });

    // Equipment actions
    document.querySelectorAll("[data-equip]").forEach(btn => {
      const equipBtn = btn as HTMLButtonElement;
      equipBtn.addEventListener("click", () => {
        const s = getState();
        const itemId = equipBtn.dataset.equip ?? "";
        const item = s.inventory.find(i => i.id === itemId);
        if (item && item.category === "Equipment") {
          for (const inv of s.inventory) {
            if (inv.isEquipped && inv.slot === item.slot && inv.category === "Equipment") {
              inv.isEquipped = false;
            }
          }
          item.isEquipped = true;
          if (item.slot === "Rifle" || item.slot === "Blade" || item.slot === "Sidearm" || item.slot === "Dagger") {
            s.player.activeWeaponSlot = item.slot;
          }
          render();
        }
      });
    });

    document.querySelectorAll("[data-unequip]").forEach(btn => {
      const unequipBtn = btn as HTMLButtonElement;
      unequipBtn.addEventListener("click", () => {
        const s = getState();
        const itemId = unequipBtn.dataset.unequip ?? "";
        const item = s.inventory.find(i => i.id === itemId);
        if (item) item.isEquipped = false;
        render();
      });
    });

    document.querySelectorAll("[data-sell]").forEach(btn => {
      const sellBtn = btn as HTMLButtonElement;
      sellBtn.addEventListener("click", () => {
        const s = getState();
        const itemId = sellBtn.dataset.sell ?? "";
        const item = s.inventory.find(i => i.id === itemId);
        if (item) {
          const sold = Math.min(1, Math.floor(item.count));
          s.player.gold += item.sellValue * sold;
          item.count -= sold;
          if (item.count <= 0) {
            const idx = s.inventory.indexOf(item);
            if (idx >= 0) s.inventory.splice(idx, 1);
          }
          render();
        }
      });
    });

    document.querySelectorAll("[data-use]").forEach(btn => {
      const useBtn = btn as HTMLButtonElement;
      const handler = () => {
        const s = getState();
        const itemId = useBtn.dataset.use ?? "";
        const item = s.inventory.find(i => i.id === itemId && i.category === "Potion");
        if (item && item.count > 0) {
          const d = derivedStats(s);
          if (item.name.includes("Health") || item.name.includes("HP")) {
            const missing = d.maxHp - s.player.hp;
            s.player.hp = Math.min(d.maxHp, s.player.hp + missing * 0.5);
          }
          if (item.name.includes("Mana") || item.name.includes("MP")) {
            const missing = d.maxMana - s.player.mana;
            s.player.mana = Math.min(d.maxMana, s.player.mana + missing * 0.5);
          }
          item.count -= 1;
          if (item.count <= 0) {
            const idx = s.inventory.indexOf(item);
            if (idx >= 0) s.inventory.splice(idx, 1);
          }
          render();
        }
      };
      useBtn.addEventListener("click", handler);
    });

    // Settings
    const runInBg = document.getElementById("runInBackground") as HTMLInputElement;
    if (runInBg) runInBg.onchange = () => { const s = getState(); s.automation.runInBackground = runInBg.checked; render(); };

    const soundEnabled = document.getElementById("soundEnabled") as HTMLInputElement;
    if (soundEnabled) soundEnabled.onchange = () => { const s = getState(); s.automation.soundEnabled = soundEnabled.checked; render(); };

    const reducedMotion = document.getElementById("reducedMotion") as HTMLInputElement;
    if (reducedMotion) reducedMotion.onchange = () => { const s = getState(); s.automation.reducedMotion = reducedMotion.checked; render(); };

    const haptics = document.getElementById("hapticsEnabled") as HTMLInputElement;
    if (haptics) haptics.onchange = () => { const s = getState(); s.automation.hapticsEnabled = haptics.checked; render(); };

    const autoEquip = document.getElementById("autoEquip") as HTMLInputElement;
    if (autoEquip) autoEquip.onchange = () => { const s = getState(); s.automation.autoEquipBestGear = autoEquip.checked; render(); };

    const autoMergeBeasts = document.getElementById("autoMergeBeasts") as HTMLInputElement;
    if (autoMergeBeasts) autoMergeBeasts.onchange = () => { const s = getState(); s.automation.autoMergeBeasts = autoMergeBeasts.checked; render(); };

    const masterVol = document.getElementById("masterVolume") as HTMLInputElement;
    if (masterVol) masterVol.oninput = () => {
      const s = getState();
      s.automation.masterVolumePct = parseInt(masterVol.value);
      const val = document.getElementById("masterVolumeVal");
      if (val) val.textContent = `${s.automation.masterVolumePct}%`;
      render();
    };

    const sfxVol = document.getElementById("sfxVolume") as HTMLInputElement;
    if (sfxVol) sfxVol.oninput = () => {
      const s = getState();
      s.automation.sfxVolumePct = parseInt(sfxVol.value);
      const val = document.getElementById("sfxVolumeVal");
      if (val) val.textContent = `${s.automation.sfxVolumePct}%`;
      render();
    };

    const batterySaver = document.getElementById("batterySaver") as HTMLInputElement;
    if (batterySaver) batterySaver.onchange = () => { const s = getState(); s.automation.batterySaverEnabled = batterySaver.checked; render(); };

    const batterySaverAuto = document.getElementById("batterySaverAuto") as HTMLInputElement;
    if (batterySaverAuto) batterySaverAuto.onchange = () => { const s = getState(); s.automation.batterySaverAuto = batterySaverAuto.checked; render(); };

    const batteryThreshold = document.getElementById("batteryThreshold") as HTMLInputElement;
    if (batteryThreshold) batteryThreshold.oninput = () => {
      const s = getState();
      s.automation.batterySaverThresholdPct = parseInt(batteryThreshold.value);
      const val = document.getElementById("batteryThresholdVal");
      if (val) val.textContent = `${s.automation.batterySaverThresholdPct}%`;
      render();
    };

    const batteryProfile = document.getElementById("batteryProfile") as HTMLSelectElement;
    if (batteryProfile) batteryProfile.onchange = () => {
      const s = getState();
      s.automation.batterySaverProfile = batteryProfile.value;
      render();
    };

    const notationSel = document.getElementById("notation") as HTMLSelectElement;
    if (notationSel) notationSel.onchange = () => {
      const s = getState();
      s.display.notation = notationSel.value;
      render();
    };

    // Claim daily
    const claimDailyBtn = document.getElementById("claimDaily") as HTMLButtonElement;
    if (claimDailyBtn) {
      claimDailyBtn.onclick = () => {
        const s = getState();
        s.dailyLogin.sprint7ClaimedDays = 7;
        s.dailyLogin.calendar30ClaimedDays = 30;
        s.player.gold += 500;
        s.player.diamonds += 50;
        render();
      };
    }

    // Offline loot
    const claimLootBtn = document.getElementById("claimLoot") as HTMLButtonElement;
    if (claimLootBtn) {
      claimLootBtn.onclick = () => {
        this.engineClaimOfflineLoot();
      };
    }

    const dismissLootBtn = document.getElementById("dismissLoot") as HTMLButtonElement;
    if (dismissLootBtn) {
      dismissLootBtn.onclick = () => {
        const s = getState();
        s.pendingOfflineLoot = null;
        render();
      };
    }

    // Alchemy batch selector
    document.querySelectorAll("[data-batch]").forEach(btn => {
      const batchBtn = btn as HTMLButtonElement;
      batchBtn.addEventListener("click", () => {
        const s = getState();
        const name = batchBtn.dataset.potion ?? "";
        const herb = batchBtn.dataset.herb ?? "";
        const batchStr = batchBtn.dataset.batch ?? "1";
        if (batchStr === "MAX") {
          const herbItem = s.inventory.find(i => i.name === herb && i.category === "Resource");
          const haveHerb = herbItem ? herbItem.count : 0;
          const maxCraftable = Math.floor(haveHerb / 1);
          const effectiveQty = Math.min(maxCraftable, Engine.BREW_BATCH_LIMIT);
          const ok = engine.brewPotion(name, herb, effectiveQty);
          render();
        } else {
          const batch = parseInt(batchStr, 10);
          const ok = engine.brewPotion(name, herb, batch);
          render();
        }
      });
    });

    document.querySelectorAll("[data-brew]").forEach(btn => {
      const brewBtn = btn as HTMLButtonElement;
      brewBtn.addEventListener("click", () => {
        const s = getState();
        const name = brewBtn.dataset.brew ?? "";
        const herb = brewBtn.dataset.herb ?? "";
        const batchStr = brewBtn.dataset.batch ?? "1";
        if (batchStr === "MAX") {
          const herbItem = s.inventory.find(i => i.name === herb && i.category === "Resource");
          const haveHerb = herbItem ? herbItem.count : 0;
          const maxCraftable = Math.floor(haveHerb);
          const effectiveQty = Math.min(maxCraftable, Engine.BREW_BATCH_LIMIT);
          const ok = engine.brewPotion(name, herb, effectiveQty);
          render();
        } else {
          const batch = parseInt(batchStr, 10);
          const ok = engine.brewPotion(name, herb, batch);
          render();
        }
      });
    });

    // Animate the synthesis column after the Alchemy tab renders
    const synthesisEl = document.getElementById("alchemySynthesisColumn");
    if (synthesisEl && !synthesisEl.dataset.animated) {
      synthesisEl.dataset.animated = "1";
      const canvas = document.getElementById("alchemySynthesisCanvas") as HTMLCanvasElement | null;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          let phase = 0;
          let rafId: number | null = null;
          const draw = () => {
            phase = (phase + 0.002) % 1;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            const fluidWidth = canvas.width * 0.55;
            const gradient = ctx.createLinearGradient(0, 0, fluidWidth, 0);
            gradient.addColorStop(0, "rgba(68,200,140,0.15)");
            gradient.addColorStop(1, "rgba(68,200,140,0.4)");
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, fluidWidth, canvas.height);
            ctx.strokeStyle = "rgba(68,200,140,0.85)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            const steps = 18;
            const dx = fluidWidth / steps;
            for (let s = 0; s <= steps; s++) {
              const x = s * dx;
              const angle = (x / canvas.width) * 4 * Math.PI + phase * 2 * Math.PI;
              const y = canvas.height * 0.5 + Math.sin(angle) * 5;
              if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            }
            ctx.stroke();
            for (let i = 0; i < 7; i++) {
              const progress = ((phase + i * 0.143) % 1);
              const bx = progress * (fluidWidth - 8) + 4;
              const by = canvas.height * (0.24 + ((i * 29) % 52) / 100) + Math.sin((progress + i) * 6) * 3;
              const radius = (1.8 + (i % 3) * 0.8) * (1 - progress * 0.35);
              ctx.fillStyle = `rgba(68,200,140,${(1 - progress * 0.65) * 0.7})`;
              ctx.beginPath();
              ctx.arc(bx, by, Math.max(0.5, radius), 0, 2 * Math.PI);
              ctx.fill();
            }
            ctx.strokeStyle = "rgba(255,255,255,0.75)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(fluidWidth, 2);
            ctx.lineTo(fluidWidth, canvas.height - 2);
            ctx.stroke();
            rafId = requestAnimationFrame(draw);
          };
          rafId = requestAnimationFrame(draw);
          (synthesisEl as any)._rafId = rafId;
        }
      }
    }

    // Claim achievements
    document.querySelectorAll("[data-achievement]").forEach(btn => {
      const achBtn = btn as HTMLButtonElement;
      achBtn.addEventListener("click", () => {
        const id = achBtn.dataset.achievement ?? "";
        const result = engine.claimAchievement(id);
        if (result && result.ok) {
          render();
        } else {
          alert("Achievement not claimable yet.");
        }
      });
    })

        // Export / Import / Reset
    const exportBtn = document.getElementById("exportSave") as HTMLButtonElement;
    if (exportBtn) {
      exportBtn.onclick = () => {
        const json = exportSave(this.engine.getState());
        if (!json) {
          alert("No save to export.");
          return;
        }
        const blob = new Blob([json], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "trueidle-save.json";
        a.click();
        URL.revokeObjectURL(url);
      };
    }

    const importBtn = document.getElementById("importSave") as HTMLButtonElement;
    if (importBtn) {
      importBtn.onclick = () => {
        const input = document.createElement("file" as any);
        input.type = "file";
        input.accept = ".json";
        input.onchange = (e: any) => {
          const file = e.target.files[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = (ev: any) => {
            try {
              const loaded = importSave(ev.target.result);
              if (!loaded) {
                alert("Import failed: save envelope invalid or schema mismatch.");
                return;
              }
              this.engineReplaceState(loaded);
            } catch (err) {
              console.error("Import failed", err);
              alert("Import failed.");
            }
          };
          reader.readAsText(file);
        };
        input.click();
      };
    }

    // Reset
    const resetBtn = document.getElementById("resetGame") as HTMLButtonElement;
    if (resetBtn) {
      resetBtn.onclick = () => {
        if (confirm("Reset the game? This cannot be undone.")) {
          this.engineReplaceState(new Engine().getState());
        }
      };
    }

    // END of GameUI.ts alignment pass
  }

  private engineClaimOfflineLoot(): void {
    const s = this.engine.getState();
    if (!s.pendingOfflineLoot) return;
    this.engine.claimOfflineLoot();
    this.render(s);
  }

  /** Replace the live state with a loaded save (from adapter import). */
  private engineReplaceState(loaded: GameState): void {
    Object.assign(this.engine.getState(), loaded);
    this.render(this.engine.getState());
  }
}

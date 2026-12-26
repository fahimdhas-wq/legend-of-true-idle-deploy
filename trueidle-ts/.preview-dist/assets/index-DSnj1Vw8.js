var sa=Object.defineProperty,e=(e,t)=>{let n=Object.setPrototypeOf({},null);for(var r in e)sa(n,r,{get:e[r],enumerable:!0});return t&1||sa(n,Symbol.toStringTag,{value:`Module`}),t&2?n:Object.preventExtensions(n)};(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n).catch(()=>{})}})();function ca(e){return 100/(100+Math.max(0,e))}function lo(e){return(e.str*1.2+e.weaponDmg+e.ringBonus+e.smiteBonus+(e.struggleAtkBonus||0))*e.atkSpeed*e.dmgMultiplier*i(e.critChance,e.critDamage)}function i(e,t){return 1+Math.max(0,Math.min(1,e))*Math.max(0,t-1)}function a(e){return e.dps*e.rank*(1+(e.stars-1)*.25)}function o(e){return e.beasts.reduce((e,t)=>e+a(t),0)*function(e){return 1+.15*(e.upgrades.find(e=>e.id===`beast_ferocity`)?.rank??0)}(e)}function s(e){return e.dps*e.count*(1+(e.lvl-1)*.2)}function c(e){return e.army.reduce((e,t)=>e+s(t),0)*function(e){return 1+.1*(e.upgrades.find(e=>e.id===`necro_dps`)?.rank??0)}(e)}function l(e){return e.talent.activeTalents.some(e=>e.id===`support_overclock`&&e.isActive)?3:1}function u(e,t){let n=l(e);return lo(t)+o(e.beasts)*n+c(e.necro)*n}function d(e,t){return Math.max(0,t)*Math.max(1,e.maxHp+e.maxShield)}function f(e){if(!e.aegisActive)return 0;let t=e.upgrades.find(e=>e.id===`essence_shield`)?.rank??0;return Math.max(0,Math.min(.8,.2*(1+.2*t)))}function p(e,t,n=0){let r=e.damage*(1-Math.max(0,Math.min(.9,n)))*(1-Math.max(0,Math.min(.9,t.damageReduction)));return Math.max(1,r-t.armorDef*.3)}function m(e,t){let n=e>=4?4:e>=2?2:1,r=t>=15;return n===4&&t>=50?4:n===2&&r||n===4&&r?2:1}var h=1e6,g=[`Stone`,`Coal`,`Copper Ore`,`Iron Ore`,`Tin Ore`,`Silver Ore`,`Gold Ore`,`Quartz`,`Diamond`,`Emerald`,`Ruby`,`Sapphire`,`Lapis Lazuli`,`Redstone`,`Obsidian`,`Platinum Ore`,`Titanium Ore`,`Cobalt Ore`,`Uranium Ore`,`Mithril Ore`];function _(e){let t=e.trim();return`${t.toLowerCase().endsWith(` ore`)?t.slice(0,-4):t} Bar`}var v=g.map((e,t)=>({ore:e,bar:_(e),barTier:t+1}));function y(e){let t=v.find(t=>t.barTier===e);return t?t.bar:null}var b=`smelt_overclock`,x=`smelt_mass`,S=`smelt_coal`,C=`smelt_yield`,w=`smelt_expansion`,T=`smelt_automation`,ee=`merge_compression`,te=`merge_batch`,ne=`merge_automation`,re=`merge_precision`,ie=`merge_research`,ae=`merge_capacity`;function oe(){return[{id:b,name:`Furnace Overclock`,description:`-8% smelting time per rank`,rank:0,maxRank:10,baseCost:120,costMultiplier:1.5,costCurrency:`GOLD`},{id:x,name:`Mass Production`,description:`+1 bar produced per smelting batch per rank`,rank:0,maxRank:5,baseCost:400,costMultiplier:1.5,costCurrency:`GOLD`},{id:S,name:`Coal Conservation`,description:`-1 coal per batch per rank (minimum 1)`,rank:0,maxRank:2,baseCost:250,costMultiplier:1.5,costCurrency:`GOLD`},{id:C,name:`Metallurgical Yield`,description:`-1 ore per batch per rank (minimum 5)`,rank:0,maxRank:5,baseCost:300,costMultiplier:1.5,costCurrency:`GOLD`},{id:w,name:`Industrial Expansion`,description:`+1 furnace bay per rank`,rank:0,maxRank:3,baseCost:600,costMultiplier:1.5,costCurrency:`GOLD`},{id:T,name:`Automated Smelting`,description:`Rank 1 unlocks automation; each rank refills one more bay per pass`,rank:0,maxRank:5,baseCost:800,costMultiplier:1.5,costCurrency:`GOLD`}]}function se(){return[{id:ee,name:`Advanced Compression`,description:`-1 bar required per merge per rank (minimum 2)`,rank:0,maxRank:4,baseCost:500,costMultiplier:1.5,costCurrency:`GOLD`},{id:te,name:`Multi-Merge`,description:`Rank 1 unlocks x10, rank 2 x100, rank 3 MAX batches`,rank:0,maxRank:3,baseCost:350,costMultiplier:1.5,costCurrency:`GOLD`},{id:ne,name:`Merge Automation`,description:`Rank 1 unlocks automatic merging; each rank adds +2 merges per pass`,rank:0,maxRank:5,baseCost:900,costMultiplier:1.5,costCurrency:`GOLD`},{id:re,name:`Precision Refinement`,description:`-1 bar required per two ranks (minimum 2)`,rank:0,maxRank:6,baseCost:450,costMultiplier:1.5,costCurrency:`GOLD`},{id:ie,name:`Tier Unlock Research`,description:`+2 mergeable bar tiers per rank`,rank:0,maxRank:9,baseCost:250,costMultiplier:1.5,costCurrency:`GOLD`},{id:ae,name:`Industrial Merger`,description:`Increases automatic merge capacity per rank`,rank:0,maxRank:5,baseCost:700,costMultiplier:1.5,costCurrency:`GOLD`}]}function E(e,t){let n=e.find(e=>e.id===t);return n?n.rank:0}function ce(e){return 100-Math.max(0,Math.min(100,e))}function le(e){return Math.max(9,30*(1-.08*E(e,b)))}function ue(e){return 1+E(e,x)}function de(e){return Math.max(5,10-E(e,C))}function fe(e){return Math.max(1,2-E(e,S))}function pe(e){return 1+E(e,w)}function me(e){return E(e,T)}function he(e){return E(e,T)>0}function ge(e,t){let n=Math.min(8,3+(e-1)),r=E(t,ee),i=Math.floor(E(t,re)/2);return Math.max(2,n-r-i)}function _e(e){let t=E(e,ie);return Math.max(2,Math.min(g.length,3+2*t))}function et(e){return E(e,ne)>0}function tt(e,t,n,r,i,a=0){if(t<1||t+1>r||t+1>g.length)return 0;let o=ge(t,n);if(o<2)return 0;let s=a<=0?e:Math.floor(e*(100-Math.max(0,Math.min(100,a)))/100),c=Math.floor(s/o);return Math.max(0,Math.min(c,Math.max(0,i)))}var nt=`F-.F.F+.E-.E.E+.D-.D.D+.C-.C.C+.B-.B.B+.A-.A.A+.S-.S.S+.SS-.SS.SS+.SSS-.SSS.SSS+.SSR.SSR+.UR.UR+.URR.EX.EX+.Transcendent.Transcendent+.Transcendent++.Transcendent+++.Transcendent EX.Ethereal.Ethereal+.Ethereal++.Ethereal+++.Ethereal EX.Cosmic.Cosmic+.Cosmic++.Cosmic+++.Cosmic EX.Omni.Omni+.Omni++.Omni+++.Omni EX.Singularity.Singularity+.Singularity++.Singularity+++.Singularity EX.Continuum.Continuum+.Continuum++.Continuum+++.Continuum EX.Paradox.Paradox+.Paradox++.Paradox+++.Paradox EX.Reality.Reality+.Reality++.Reality+++.Reality EX.Chronos.Chronos+.Chronos++.Chronos+++.Chronos EX.Eternal.Eternal+.Eternal++.Eternal+++.Eternal EX.Absolute.Absolute+.Absolute++.Absolute+++.Absolute EX.Omega.Omega+.Omega++.Omega+++.Omega EX.Zenith.Zenith+.Zenith++.Zenith+++.Zenith EX.Apotheosis.Apotheosis+.Apotheosis++.Apotheosis+++.Apotheosis EX.Infinite.Infinite+.Infinite++.Infinite+++.Infinite EX`.split(`.`);function D(){return nt.length}function rt(e){let t=nt.indexOf(e);return t>=0?t:-1}function it(e){return e>=0&&e<nt.length?nt[e]:null}function at(e){let t=Math.max(0,Math.min(nt.length-1,e-1));return{id:nt[t],rank:t}}var ot={F:{hue:214,saturation:.2,lightness:.48},E:{hue:206,saturation:.22,lightness:.51},D:{hue:198,saturation:.24,lightness:.54},C:{hue:188,saturation:.26,lightness:.57},B:{hue:178,saturation:.28,lightness:.6},A:{hue:168,saturation:.3,lightness:.63},S:{hue:160,saturation:.48,lightness:.54},SS:{hue:152,saturation:.52,lightness:.57},SSS:{hue:144,saturation:.56,lightness:.6},SSR:{hue:258,saturation:.6,lightness:.56},UR:{hue:268,saturation:.64,lightness:.59},URR:{hue:274,saturation:.66,lightness:.62},EX:{hue:282,saturation:.68,lightness:.65},Transcendent:{hue:298,saturation:.62,lightness:.56},Ethereal:{hue:308,saturation:.64,lightness:.59},Cosmic:{hue:318,saturation:.66,lightness:.62},Omni:{hue:342,saturation:.64,lightness:.54},Singularity:{hue:348,saturation:.66,lightness:.57},Continuum:{hue:354,saturation:.68,lightness:.6},Paradox:{hue:2,saturation:.7,lightness:.63},Reality:{hue:42,saturation:.88,lightness:.5},Chronos:{hue:34,saturation:.9,lightness:.53},Eternal:{hue:48,saturation:.88,lightness:.56},Absolute:{hue:26,saturation:.86,lightness:.59},Omega:{hue:56,saturation:.8,lightness:.62},Zenith:{hue:18,saturation:.72,lightness:.65},Apotheosis:{hue:62,saturation:.62,lightness:.68},Infinite:{hue:8,saturation:.52,lightness:.71}},st=0xffa8afbc;function ct(e){return Math.max(0,Math.min(255,Math.round(e*255)))}function lt(e,t,n){let r=(e%360+360)%360,i=Math.max(0,Math.min(1,t)),a=Math.max(0,Math.min(1,n)),o=(1-Math.abs(2*a-1))*i,s=r/60,c=o*(1-Math.abs(s%2-1)),l=0,u=0,d=0,f=Math.trunc(s);f===0?(l=o,u=c,d=0):f===1?(l=c,u=o,d=0):f===2?(l=0,u=o,d=c):f===3?(l=0,u=c,d=o):f===4?(l=c,u=0,d=o):(l=o,u=0,d=c);let p=a-o/2;return(255<<24|ct(l+p)<<16|ct(u+p)<<8|ct(d+p))>>>0}function ut(e){let t=e/255;return t<=.03928?t/12.92:((t+.055)/1.055)**2.4}function dt(e){let t=ut(e>>>16&255),n=ut(e>>>8&255),r=ut(e&255);return .2126*t+.7152*n+.0722*r}function ft(e,t){let n=dt(e),r=dt(t),i=Math.max(n,r),a=Math.min(n,r);return(i+.05)/(a+.05)}var pt=nt.map(function(e){return e.endsWith(` EX`)||e.endsWith(`+++`)?e.slice(0,-3):e.endsWith(`++`)?e.slice(0,-2):e.endsWith(`+`)||e.endsWith(`-`)?e.slice(0,-1):e}),mt=function(){let e=Array(nt.length),t=new Set,n=0;for(;n<nt.length;){let r=pt[n],i=n;for(;i+1<nt.length&&pt[i+1]===r;)i++;let a=i-n+1,o=ot[r],s=Math.max(0,.94-o.lightness),c=Math.min(.075,s/Math.max(1,a-1));for(let r=n;r<=i;r++){let i=a<=1?0:(r-n)/(a-1),s=o.hue+6*i,l=Math.max(0,Math.min(1,o.saturation*(1-.16*i))),u=o.lightness+c*(r-n),d=lt(s,l,u),f=0;for(;(t.has(d)||ft(d,0xff1a1d24)<3)&&f<200;)u=Math.min(.99,u+.004),d=lt(s,l,u),f++;t.add(d),e[r]=d}n=i+1}return e}();function ht(e){return`#`+(function(e){let t=rt(e);return t===-1?st:mt[t]}(e)&0xffffff).toString(16).padStart(6,`0`)}function O(e,t){return t>0&&e>2**53-1-t?2**53-1:t<0&&e<-(2**53-1)-t?-(2**53-1):e+t}function gt(e,t){return O(Math.max(0,e),Math.max(0,t))}function _t(e,t){return Math.max(0,Math.min(2**53-1,e+t))}function en(e,t){if(e===0||t===0)return 0;let n=e*t;return isFinite(n)?Math.round(n):e>0==t>0?2**53-1:-(2**53-1)}var tn=1e6,nn=1e3,rn=tn,an=.05,on=nn,sn=1e3,cn=1e-5,ln=.01,un=[`Novice`,`Apprentice`,`Initiate`,`Journeyman`,`Adept`,`Veteran`,`Expert`,`Master`,`Grandmaster`,`Apex`],dn={str_bonus:`Strength`,vit_bonus:`Vitality`,int_bonus:`Intelligence`,luck_bonus:`Luck`},fn=[`str_bonus`,`vit_bonus`,`int_bonus`,`luck_bonus`,`shield_bonus`,`regen_bonus`,`speed_bonus`,`crit_bonus`,`xp_bonus`],pn={str_bonus:1,vit_bonus:1,int_bonus:1,luck_bonus:1,shield_bonus:50,crit_bonus:3e3,regen_bonus:70,speed_bonus:1e3,xp_bonus:3e3},mn=2**53-1-1e4;function hn(e,t,n){return Math.max(t,Math.min(n,Math.trunc(e)))}function gn(e){return e===`str_bonus`||e===`vit_bonus`||e===`int_bonus`?tn:e===`luck_bonus`?100:0}function _n(e){switch(e){case`crit_bonus`:return 200;case`speed_bonus`:return 20;case`luck_bonus`:return 100;case`xp_bonus`:return sn;default:return rn}}function er(e,t,n){let r=gn(e);return r===0?hn(n,0,_n(e)):hn(hn(t,0,9)*r+Math.max(0,Math.trunc(n)),0,tr(e))}function tr(e){let t=gn(e);return t===0?_n(e):t*un.length}function nr(e){let t=new Map(e.nodes.map(e=>[e.id,e]));return fn.filter(e=>t.get(e)?.maxed===!0).length}function rr(e,t){let n=function(e){return pn[e]??50}(e)+t*(e===`regen_bonus`||e===`speed_bonus`||e===`xp_bonus`?3:2);return Math.min(n,mn)}var k=`Rifle`,A=`Sidearm`,j=`Blade`,ir=`Visor`,ar=`Vest`,or=`Grips`,sr=`Pants`,cr=`Boots`,lr=`Duster`,M=`Node I`,N=`Node II`,P=`Node III`,ur=[k,A,j],dr=[ir,ar,or,sr,cr,lr,`Rig`],fr=[M,N,P],pr=[M,N,P,k,A,j,ir,ar,or,sr,cr,lr,`Rig`],mr=[...ur,...dr,...fr],hr={"Iron Greatsword":j,"Steel Plate":ar,"Rusty Blade":j,"Tattered Leather":lr,"Ember Band":M,"Warden Sigil":N};function gr(e,t=``){return t in hr?hr[t]:e===`Weapon`?k:e===`Armor`?ar:e===`Ring`?M:e===`Amulet`?N:e}function _r(e){return ur.some(t=>t.toLowerCase()===e.toLowerCase())||e.toLowerCase()===`weapon`}var ei={start:0,end:17};function ti(e){return{visualId:e.visualId,canonicalName:e.canonicalName,slot:e.slot,family:e.family,silhouetteLabel:e.silhouetteLabel,prototypeMkStage:e.prototypeMkStage,helmetSilhouette:e.helmetSilhouette,weaponSilhouette:e.weaponSilhouette,backAttachment:e.backAttachment,atlasId:e.atlasId,atlasRow:e.atlasRow,iconCoord:e.iconCoord,weaponAnchor:e.weaponAnchor??null,supportedPoses:e.supportedPoses??ei,fallbackVisualId:e.fallbackVisualId??e.visualId,fedVariantCol:e.fedVariantCol??null,isLegacyAlias:e.isLegacyAlias??!1}}function F(e,t,n={}){return{col:e,row:t,isNode:n.isNode??!1,isFed:n.isFed??!1}}var I={SCOUT:`SCOUT`,TACTICAL:`TACTICAL`,HEAVY:`HEAVY`,ARC_TECH:`ARC_TECH`,VOID:`VOID`,DIVINE:`DIVINE`,ASCENDANT:`ASCENDANT`},ni={SCOUT:{displayName:`RECON`,silhouetteHint:`Lightweight Reconnaissance Frame`},TACTICAL:{displayName:`TACTICAL`,silhouetteHint:`Modular Military Combat Plate`},HEAVY:{displayName:`JUGGERNAUT`,silhouetteHint:`Heavy Assault Bulwark`},ARC_TECH:{displayName:`FLUX`,silhouetteHint:`Reactor & Conduit Frame`},VOID:{displayName:`PHASE`,silhouetteHint:`Experimental Phase Shroud`},DIVINE:{displayName:`SOVEREIGN`,silhouetteHint:`Sovereign Command Armor`},ASCENDANT:{displayName:`APEX`,silhouetteHint:`Apex Exotic Composite`}},ri=[I.SCOUT,I.TACTICAL,I.HEAVY,I.ARC_TECH,I.VOID,I.DIVINE,I.ASCENDANT];function ii(e){return ni[e].silhouetteHint}function ai(e){return ri.indexOf(e)}var L={CLOSED_VISOR:`CLOSED_VISOR`,SPLIT_OPTIC:`SPLIT_OPTIC`,HEAVY_JUGGERNAUT:`HEAVY_JUGGERNAUT`,HORNED_HELM:`HORNED_HELM`,CROWN_HELM:`CROWN_HELM`},oi={CLOSED_VISOR:{displayName:`SEALED TACTICAL HELM`},SPLIT_OPTIC:{displayName:`DUAL-SENSOR RECON HELM`},HEAVY_JUGGERNAUT:{displayName:`REINFORCED ASSAULT HELM`},HORNED_HELM:{displayName:`DIRECTIONAL SENSOR MAST`},CROWN_HELM:{displayName:`COMMAND SENSOR ARRAY`}};function si(e){return oi[e].displayName}var R={NONE:`NONE`,TACTICAL_DAGGER:`TACTICAL_DAGGER`,KATANA_BLADE:`KATANA_BLADE`,GREATSWORD:`GREATSWORD`,PLASMA_SABER:`PLASMA_SABER`,SPEAR_HALBERD:`SPEAR_HALBERD`,ENERGY_SCYTHE:`ENERGY_SCYTHE`,ASSAULT_CARBINE:`ASSAULT_CARBINE`,PRECISION_RAIL:`PRECISION_RAIL`,PLASMA_LANCE:`PLASMA_LANCE`,SINGULARITY_CANNON:`SINGULARITY_CANNON`,ROTARY_VULCAN:`ROTARY_VULCAN`,QUAD_GATLING:`QUAD_GATLING`,AETHER_STORM:`AETHER_STORM`},ci={NONE:{displayName:`UNARMED`},TACTICAL_DAGGER:{displayName:`TACTICAL DAGGER`},KATANA_BLADE:{displayName:`KATANA BLADE`},GREATSWORD:{displayName:`BREACHER CLEAVER`},PLASMA_SABER:{displayName:`PLASMA SABER`},SPEAR_HALBERD:{displayName:`POLEARM HALBERD`},ENERGY_SCYTHE:{displayName:`ENERGY SCYTHE`},ASSAULT_CARBINE:{displayName:`ASSAULT CARBINE`},PRECISION_RAIL:{displayName:`PRECISION RAILGUN`},PLASMA_LANCE:{displayName:`PLASMA LANCE`},SINGULARITY_CANNON:{displayName:`SINGULARITY CANNON`},ROTARY_VULCAN:{displayName:`ROTARY VULCAN`},QUAD_GATLING:{displayName:`QUAD GATLING`},AETHER_STORM:{displayName:`HYPERION ROTARY`}};R.NONE,R.TACTICAL_DAGGER,R.KATANA_BLADE,R.GREATSWORD,R.PLASMA_SABER,R.SPEAR_HALBERD,R.ENERGY_SCYTHE,R.ASSAULT_CARBINE,R.PRECISION_RAIL,R.PLASMA_LANCE,R.SINGULARITY_CANNON,R.ROTARY_VULCAN,R.QUAD_GATLING,R.AETHER_STORM;function li(e){return ci[e].displayName}var z={NONE:`NONE`,SCOUT_PACK:`SCOUT_PACK`,BACK_SCABBARD:`BACK_SCABBARD`,SCARF_CAPE:`SCARF_CAPE`,REACTOR_CAPACITOR:`REACTOR_CAPACITOR`,DRONE_PINS:`DRONE_PINS`,VOID_HALO:`VOID_HALO`,TACTICAL_PACK:`TACTICAL_PACK`,APEX_FIN_HALO:`APEX_FIN_HALO`},ui={NONE:{displayName:`NONE`},SCOUT_PACK:{displayName:`RECON THRUSTER PACK`},BACK_SCABBARD:{displayName:`REAR WEAPON MOUNT`},SCARF_CAPE:{displayName:`SPLIT-TAIL DUSTER RIG`},REACTOR_CAPACITOR:{displayName:`REACTOR CAPACITOR RIG`},DRONE_PINS:{displayName:`PROPULSION FIN ARRAY`},VOID_HALO:{displayName:`ORBITAL FIELD RING`},TACTICAL_PACK:{displayName:`TACTICAL FIELD PACK`},APEX_FIN_HALO:{displayName:`APEX FIN ARRAY`}};function di(e){return ui[e].displayName}function fi(e,t){switch(e){case L.CLOSED_VISOR:return 0;case L.SPLIT_OPTIC:return t===I.ARC_TECH?5:1;case L.HEAVY_JUGGERNAUT:return 2;case L.HORNED_HELM:return t===I.VOID?6:3;case L.CROWN_HELM:return t===I.ASCENDANT?8:t===I.DIVINE?7:4}}var B={EQUIP_ICON_ATLAS:`img_equip_icon_atlas`,EQUIP_ICON_MK_STAGES:`img_equip_icon_mk_stages`,EQUIP_NANO_FED_ATLAS:`img_equip_nano_fed_atlas`,EQUIP_NANO_ASCENDANT_ATLAS:`img_equip_nano_ascendant_atlas`,EQUIP_NANO_TRANSCENDENT_ATLAS:`img_equip_nano_transcendent_atlas`,EQUIP_NANO_UNIVERSAL_ATLAS:`img_equip_nano_universal_atlas`,EQUIP_NANO_INFINITY_A_ATLAS:`img_equip_nano_infinity_a_atlas`,EQUIP_NANO_INFINITY_B_ATLAS:`img_equip_nano_infinity_b_atlas`,EQUIP_FED_ATLAS:`img_equip_fed_atlas`,EQUIP_ASCENDANT_ATLAS:`img_equip_ascendant_atlas`,EQUIP_TRANSCENDENT_ATLAS:`img_equip_transcendent_atlas`,EQUIP_UNIVERSAL_ATLAS:`img_equip_universal_atlas`,EQUIP_INFINITY_A_ATLAS:`img_equip_infinity_a_atlas`,EQUIP_INFINITY_B_ATLAS:`img_equip_infinity_b_atlas`,HERO_NANO_SUIT_BASE:`img_hero_nano_suit_base`,HERO_ARMOR_FED:`img_hero_armor_fed`,HERO_WEAPONS_FED:`img_hero_weapons_fed`};B.EQUIP_ICON_ATLAS,B.EQUIP_ICON_MK_STAGES,B.EQUIP_NANO_FED_ATLAS,B.EQUIP_NANO_ASCENDANT_ATLAS,B.EQUIP_NANO_TRANSCENDENT_ATLAS,B.EQUIP_NANO_UNIVERSAL_ATLAS,B.EQUIP_NANO_INFINITY_A_ATLAS,B.EQUIP_NANO_INFINITY_B_ATLAS,B.EQUIP_FED_ATLAS,B.EQUIP_ASCENDANT_ATLAS,B.EQUIP_TRANSCENDENT_ATLAS,B.EQUIP_UNIVERSAL_ATLAS,B.EQUIP_INFINITY_A_ATLAS,B.EQUIP_INFINITY_B_ATLAS,B.HERO_NANO_SUIT_BASE,B.HERO_ARMOR_FED,B.HERO_WEAPONS_FED;function pi(e,t,n,r,i,a=null,o=z.NONE,s=3){return ti({visualId:e,canonicalName:t,slot:n,family:I.ARC_TECH,silhouetteLabel:i,prototypeMkStage:3,helmetSilhouette:a,weaponSilhouette:R.NONE,backAttachment:o,atlasId:B.HERO_ARMOR_FED,atlasRow:s,iconCoord:F(r,na(n),{isFed:!0}),fallbackVisualId:`${n.toLowerCase()}_scout_mk1`,fedVariantCol:r})}function mi(e,t,n,r,i,a=null,o=z.NONE,s=4){return ti({visualId:e,canonicalName:t,slot:n,family:I.VOID,silhouetteLabel:i,prototypeMkStage:4,helmetSilhouette:a,weaponSilhouette:R.NONE,backAttachment:o,atlasId:B.HERO_ARMOR_FED,atlasRow:s,iconCoord:F(r,na(n),{isFed:!0}),fallbackVisualId:`${n.toLowerCase()}_scout_mk1`,fedVariantCol:r})}function hi(e,t,n,r,i,a=null,o=z.NONE,s=5){return ti({visualId:e,canonicalName:t,slot:n,family:I.DIVINE,silhouetteLabel:i,prototypeMkStage:5,helmetSilhouette:a,weaponSilhouette:R.NONE,backAttachment:o,atlasId:B.HERO_ARMOR_FED,atlasRow:s,iconCoord:F(r,na(n),{isFed:!0}),fallbackVisualId:`${n.toLowerCase()}_scout_mk1`,fedVariantCol:r})}function gi(e,t,n,r,i,a=null,o=z.NONE,s=6){return ti({visualId:e,canonicalName:t,slot:n,family:I.ASCENDANT,silhouetteLabel:i,prototypeMkStage:6,helmetSilhouette:a,weaponSilhouette:R.NONE,backAttachment:o,atlasId:B.HERO_ARMOR_FED,atlasRow:s,iconCoord:F(r,na(n),{isFed:!0}),fallbackVisualId:`${n.toLowerCase()}_scout_mk1`,fedVariantCol:r})}function _i(e){switch(e){case I.SCOUT:return`Recon`;case I.TACTICAL:return`Tactical`;case I.HEAVY:return`Juggernaut`;case I.ARC_TECH:return`Flux`;case I.VOID:return`Phase`;case I.DIVINE:return`Sovereign`;case I.ASCENDANT:return`Apex`}}function ea(e){switch(e){case I.SCOUT:return 0;case I.TACTICAL:return 3;case I.HEAVY:return 5;case I.ARC_TECH:return 9;default:return null}}function ta(e){switch(e){case ir:case ar:case or:case sr:case cr:case lr:case`Rig`:return B.HERO_ARMOR_FED;case j:case k:case A:return B.HERO_WEAPONS_FED;case M:case N:case P:return B.EQUIP_NANO_FED_ATLAS;default:return B.HERO_ARMOR_FED}}function na(e){switch(e){case k:return 0;case A:return 1;case j:return 2;case ir:return 3;case ar:return 4;case or:return 5;case sr:return 6;case cr:return 7;case lr:return 8;case`Rig`:return 9;case M:return 10;case N:return 11;case P:return 12;default:return 4}}function ra(e,t,n,r,i,a,o={}){return ti({visualId:e,canonicalName:t,slot:n,family:r,silhouetteLabel:a,prototypeMkStage:o.prototypeMkStage??(i>=6?2:1),helmetSilhouette:o.helmet??null,weaponSilhouette:R.NONE,backAttachment:o.back??z.NONE,atlasId:B.HERO_ARMOR_FED,atlasRow:o.atlasRow??ai(r),iconCoord:F(i,na(n),{isFed:!0}),fallbackVisualId:`${n.toLowerCase()}_scout_mk1`,fedVariantCol:i})}function V(e,t,n,r,i,a,o,s){return ti({visualId:e,canonicalName:t,slot:n,family:r,silhouetteLabel:i,prototypeMkStage:a>=6?2:1,helmetSilhouette:null,weaponSilhouette:R.NONE,backAttachment:z.NONE,atlasId:B.EQUIP_NANO_FED_ATLAS,atlasRow:o,iconCoord:F(a,o,{isNode:!0,isFed:!0}),fallbackVisualId:s,fedVariantCol:a})}function ia(e,t,n,r,i,a,o,s,c){return ti({visualId:e,canonicalName:t,slot:n,family:r,silhouetteLabel:i,prototypeMkStage:a,helmetSilhouette:null,weaponSilhouette:R.NONE,backAttachment:z.NONE,atlasId:B.EQUIP_NANO_FED_ATLAS,atlasRow:o,iconCoord:s,fallbackVisualId:c,isLegacyAlias:!0})}var aa=[I.SCOUT,I.TACTICAL,I.HEAVY,I.ARC_TECH,I.VOID,I.DIVINE,I.ASCENDANT];function oa(e){switch(e){case I.SCOUT:case I.TACTICAL:return 1;case I.HEAVY:return 2;case I.ARC_TECH:return 3;case I.VOID:return 4;case I.DIVINE:return 5;case I.ASCENDANT:return 6}}var t=new Map([[R.TACTICAL_DAGGER,n(64,59,62,60,.068,.56)],[R.KATANA_BLADE,n(64,59,61,60,.088,.54)],[R.GREATSWORD,n(64,58,60,60,.095,.53)],[R.PLASMA_SABER,n(64,59,62,60,.09,.54)],[R.SPEAR_HALBERD,n(64,59,59,61,.104,.52)],[R.ENERGY_SCYTHE,n(64,58,59,60,.102,.52)],[R.ASSAULT_CARBINE,n(64,55,52,55,.092,.545)],[R.PRECISION_RAIL,n(64,55,52,55,.112,.542)],[R.PLASMA_LANCE,n(64,55,52,55,.104,.544)],[R.SINGULARITY_CANNON,n(64,55,51,56,.108,.548)],[R.ROTARY_VULCAN,n(65,62,54,62,.1,.585)],[R.QUAD_GATLING,n(65,62,54,62,.108,.583)],[R.AETHER_STORM,n(65,62,53,62,.114,.582)]]);function n(e,t,n,r,i,a,o=!1){return{gripX:e,gripY:t,pivotX:n,pivotY:r,muzzleXOffsetNorm:i,muzzleYNorm:a,allowMirror:o}}I.SCOUT,I.TACTICAL,I.HEAVY,I.ARC_TECH,I.VOID,I.DIVINE,I.ASCENDANT;var la=[...function(){let e=[],t=[[I.SCOUT,L.CLOSED_VISOR,`Recon Sealed Visor`],[I.TACTICAL,L.SPLIT_OPTIC,`Tactical Optic Visor`],[I.HEAVY,L.HEAVY_JUGGERNAUT,`Juggernaut Blast Visor`],[I.ARC_TECH,L.HORNED_HELM,`Flux Mast Visor`],[I.VOID,L.HORNED_HELM,`Phase Mast Visor`],[I.DIVINE,L.CROWN_HELM,`Sovereign Array Visor`],[I.ASCENDANT,L.CROWN_HELM,`Apex Command Visor`]];for(let[n,r,i]of t){let t=oa(n),a=ea(n),o=fi(r,n),s=a===null?o<=6?F(o,6):F(o-7,7):F(a,3,{isFed:!0});e.push(ti({visualId:`visor_${n.toLowerCase()}_mk${t}`,canonicalName:i,slot:ir,family:n,silhouetteLabel:si(r),prototypeMkStage:t,helmetSilhouette:r,weaponSilhouette:R.NONE,backAttachment:z.NONE,atlasId:B.HERO_ARMOR_FED,atlasRow:a===null?o:6,iconCoord:s,fallbackVisualId:`visor_scout_mk1`,fedVariantCol:a,isLegacyAlias:(n===I.VOID||n===I.DIVINE||n===I.ASCENDANT)&&a===null}))}e.push(ti({visualId:`visor_tactical_array_mk3`,canonicalName:`Tactical Command Visor`,slot:ir,family:I.TACTICAL,silhouetteLabel:si(L.CROWN_HELM),prototypeMkStage:3,helmetSilhouette:L.CROWN_HELM,weaponSilhouette:R.NONE,backAttachment:z.NONE,atlasId:B.HERO_ARMOR_FED,atlasRow:6,iconCoord:F(3,3,{isFed:!0}),fallbackVisualId:`visor_scout_mk1`,fedVariantCol:3})),e.push(ti({visualId:`visor_flux_optic_mk3`,canonicalName:`Flux Split-Optic Visor`,slot:ir,family:I.ARC_TECH,silhouetteLabel:si(L.SPLIT_OPTIC),prototypeMkStage:3,helmetSilhouette:L.SPLIT_OPTIC,weaponSilhouette:R.NONE,backAttachment:z.NONE,atlasId:B.HERO_ARMOR_FED,atlasRow:6,iconCoord:F(9,3,{isFed:!0}),fallbackVisualId:`visor_scout_mk1`,fedVariantCol:9}));let n=[[ar,0],[or,1],[sr,2],[cr,3]];for(let[t,r]of n)for(let n of aa){let i=oa(n),a=_i(n),o=ea(n);e.push(ti({visualId:`${t.toLowerCase()}_${n.toLowerCase()}_mk${i}`,canonicalName:`${a} ${t}`,slot:t,family:n,silhouetteLabel:ii(n).toUpperCase(),prototypeMkStage:i,helmetSilhouette:null,weaponSilhouette:R.NONE,backAttachment:z.NONE,atlasId:o===null?ta(t):B.HERO_ARMOR_FED,atlasRow:ai(n),iconCoord:o===null?F(ai(n),r):F(o,na(t),{isFed:!0}),fallbackVisualId:`${t.toLowerCase()}_scout_mk1`,fedVariantCol:o,isLegacyAlias:(n===I.VOID||n===I.DIVINE||n===I.ASCENDANT)&&o===null}))}for(let t of aa){let n=oa(t),r=_i(t),i=ea(t),a=t===I.SCOUT?z.NONE:t===I.DIVINE||t===I.ASCENDANT?z.VOID_HALO:z.SCARF_CAPE,o=t===I.TACTICAL?`Split-Tail Tactical Duster`:`${r} Combat Duster`;e.push(ti({visualId:`duster_${t.toLowerCase()}_mk${n}`,canonicalName:o,slot:lr,family:t,silhouetteLabel:di(z.SCARF_CAPE),prototypeMkStage:n,helmetSilhouette:null,weaponSilhouette:R.NONE,backAttachment:a,atlasId:B.HERO_ARMOR_FED,atlasRow:ai(t),iconCoord:i===null?F(ai(t),4):F(i,8,{isFed:!0}),fallbackVisualId:`duster_scout_mk1`,fedVariantCol:i,isLegacyAlias:(t===I.VOID||t===I.DIVINE||t===I.ASCENDANT)&&i===null}))}let r={SCOUT:[`Recon Thruster Rig`,z.SCOUT_PACK],TACTICAL:[`Tactical Pack Rig`,z.TACTICAL_PACK],HEAVY:[`Juggernaut Mount Rig`,z.BACK_SCABBARD],ARC_TECH:[`Flux Capacitor Rig`,z.REACTOR_CAPACITOR],VOID:[`Phase Propulsion Rig`,z.DRONE_PINS],DIVINE:[`Sovereign Orbital Rig`,z.VOID_HALO],ASCENDANT:[`Apex Orbital Rig`,z.APEX_FIN_HALO]};for(let t of aa){let n=oa(t),[i,a]=r[t],o=ea(t);e.push(ti({visualId:`rig_${t.toLowerCase()}_mk${n}`,canonicalName:i,slot:`Rig`,family:t,silhouetteLabel:di(a),prototypeMkStage:n,helmetSilhouette:null,weaponSilhouette:R.NONE,backAttachment:a,atlasId:B.HERO_ARMOR_FED,atlasRow:ai(t),iconCoord:o===null?F(ai(t),5):F(o,9,{isFed:!0}),fallbackVisualId:`rig_scout_mk1`,fedVariantCol:o,isLegacyAlias:(t===I.VOID||t===I.DIVINE||t===I.ASCENDANT)&&o===null}))}let i=[{idSuffix:`breacher_e`,prefix:`Breacher`,family:I.SCOUT,fedCol:1,visorName:`Breacher Optic Visor`,helmet:L.SPLIT_OPTIC,dusterName:`Breacher Combat Duster`,rigName:`Breacher Comms Rig`,rigBack:z.TACTICAL_PACK},{idSuffix:`vanguard_d`,prefix:`Vanguard`,family:I.TACTICAL,fedCol:2,visorName:`Vanguard Crest Visor`,helmet:L.CLOSED_VISOR,dusterName:`Vanguard Combat Duster`,rigName:`Vanguard Propulsion Rig`,rigBack:z.DRONE_PINS},{idSuffix:`interceptor_b`,prefix:`Interceptor`,family:I.TACTICAL,fedCol:4,visorName:`Interceptor Aero Visor`,helmet:L.SPLIT_OPTIC,dusterName:`Interceptor Combat Duster`,rigName:`Interceptor Vector Rig`,rigBack:z.TACTICAL_PACK},{idSuffix:`warden_s`,prefix:`Warden`,family:I.HEAVY,fedCol:6,visorName:`Warden Mast Visor`,helmet:L.HORNED_HELM,dusterName:`Warden Combat Duster`,rigName:`Warden Stabilizer Rig`,rigBack:z.REACTOR_CAPACITOR},{idSuffix:`paladin_ss`,prefix:`Paladin`,family:I.HEAVY,fedCol:7,visorName:`Paladin Wing Visor`,helmet:L.HORNED_HELM,dusterName:`Paladin Mantle Duster`,rigName:`Paladin Thruster Rig`,rigBack:z.DRONE_PINS},{idSuffix:`hyperion_sss`,prefix:`Hyperion`,family:I.ARC_TECH,fedCol:8,visorName:`Hyperion Crown Visor`,helmet:L.CROWN_HELM,dusterName:`Hyperion Wing Duster`,rigName:`Hyperion Fin Rig`,rigBack:z.APEX_FIN_HALO}];for(let t of i){let n=t.fedCol>=6?2:1;e.push(ra(`visor_${t.idSuffix}`,t.visorName,ir,t.family,t.fedCol,si(t.helmet),{prototypeMkStage:n,helmet:t.helmet,atlasRow:6}));for(let[r,i]of[[ar,`Vest`],[or,`Grips`],[sr,`Pants`],[cr,`Boots`]])e.push(ra(`${r.toLowerCase()}_${t.idSuffix}`,`${t.prefix} ${i}`,r,t.family,t.fedCol,ii(t.family).toUpperCase(),{prototypeMkStage:n}));e.push(ra(`duster_${t.idSuffix}`,t.dusterName,lr,t.family,t.fedCol,di(z.SCARF_CAPE),{prototypeMkStage:n,back:z.SCARF_CAPE})),e.push(ra(`rig_${t.idSuffix}`,t.rigName,`Rig`,t.family,t.fedCol,di(t.rigBack),{prototypeMkStage:n,back:t.rigBack}))}return e.push(...function(){let e=[{idSuffix:`valkyrie_ur`,prefix:`Valkyrie`,fedCol:10,visorName:`Valkyrie Wing Visor`,helmet:L.HORNED_HELM,dusterName:`Valkyrie Aero Duster`,rigName:`Valkyrie Thruster Rig`,rigBack:z.DRONE_PINS},{idSuffix:`tempest_urr`,prefix:`Tempest`,fedCol:11,visorName:`Tempest Horn Visor`,helmet:L.HORNED_HELM,dusterName:`Tempest Storm Duster`,rigName:`Tempest Pylon Rig`,rigBack:z.REACTOR_CAPACITOR},{idSuffix:`overlord_ex`,prefix:`Overlord`,fedCol:12,visorName:`Overlord Crown Visor`,helmet:L.CROWN_HELM,dusterName:`Overlord Command Duster`,rigName:`Overlord Orbital Rig`,rigBack:z.APEX_FIN_HALO}],t=[];for(let n of e)t.push(pi(`visor_${n.idSuffix}`,n.visorName,ir,n.fedCol,si(n.helmet),n.helmet,z.NONE,6),pi(`vest_${n.idSuffix}`,`${n.prefix} Vest`,ar,n.fedCol,ii(I.ARC_TECH).toUpperCase()),pi(`grips_${n.idSuffix}`,`${n.prefix} Grips`,or,n.fedCol,ii(I.ARC_TECH).toUpperCase()),pi(`pants_${n.idSuffix}`,`${n.prefix} Pants`,sr,n.fedCol,ii(I.ARC_TECH).toUpperCase()),pi(`boots_${n.idSuffix}`,`${n.prefix} Boots`,cr,n.fedCol,ii(I.ARC_TECH).toUpperCase()),pi(`duster_${n.idSuffix}`,n.dusterName,lr,n.fedCol,di(z.SCARF_CAPE),null,z.SCARF_CAPE),pi(`rig_${n.idSuffix}`,n.rigName,`Rig`,n.fedCol,di(n.rigBack),null,n.rigBack));return t}()),e.push(...function(){let e=[{idSuffix:`transcendent_t1`,prefix:`Transcendent`,fedCol:25,visorName:`Transcendent Twin Visor`,helmet:L.HORNED_HELM,dusterName:`Transcendent Fin Duster`,dusterBack:z.SCARF_CAPE,rigName:`Transcendent Wing Rig`,rigBack:z.DRONE_PINS},{idSuffix:`ethereal_t2`,prefix:`Ethereal`,fedCol:26,visorName:`Ethereal Wraith Visor`,helmet:L.HORNED_HELM,dusterName:`Ethereal Tattered Duster`,dusterBack:z.SCARF_CAPE,rigName:`Ethereal Spectral Rig`,rigBack:z.DRONE_PINS},{idSuffix:`cosmic_t3`,prefix:`Cosmic`,fedCol:27,visorName:`Cosmic Crown Visor`,helmet:L.CROWN_HELM,dusterName:`Cosmic Starfield Duster`,dusterBack:z.VOID_HALO,rigName:`Cosmic Orbit Rig`,rigBack:z.APEX_FIN_HALO}],t=[];for(let n of e)t.push(mi(`visor_${n.idSuffix}`,n.visorName,ir,n.fedCol,si(n.helmet),n.helmet,z.NONE,6),mi(`vest_${n.idSuffix}`,`${n.prefix} Vest`,ar,n.fedCol,ii(I.VOID).toUpperCase()),mi(`grips_${n.idSuffix}`,`${n.prefix} Grips`,or,n.fedCol,ii(I.VOID).toUpperCase()),mi(`pants_${n.idSuffix}`,`${n.prefix} Pants`,sr,n.fedCol,ii(I.VOID).toUpperCase()),mi(`boots_${n.idSuffix}`,`${n.prefix} Boots`,cr,n.fedCol,ii(I.VOID).toUpperCase()),mi(`duster_${n.idSuffix}`,n.dusterName,lr,n.fedCol,di(n.dusterBack),null,n.dusterBack),mi(`rig_${n.idSuffix}`,n.rigName,`Rig`,n.fedCol,di(n.rigBack),null,n.rigBack));return t}()),e.push(...function(){let e=[{idSuffix:`omni_u1`,prefix:`Omni`,fedCol:13,visorName:`Omni Halo Visor`,helmet:L.CROWN_HELM,dusterName:`Omni Orbital Duster`,dusterBack:z.VOID_HALO,rigName:`Omni Wing Rig`,rigBack:z.VOID_HALO},{idSuffix:`singularity_u2`,prefix:`Singularity`,fedCol:14,visorName:`Singularity Horn Visor`,helmet:L.HORNED_HELM,dusterName:`Singularity Shroud Duster`,dusterBack:z.SCARF_CAPE,rigName:`Singularity Vortex Rig`,rigBack:z.DRONE_PINS},{idSuffix:`continuum_u3`,prefix:`Continuum`,fedCol:15,visorName:`Continuum Crown Visor`,helmet:L.CROWN_HELM,dusterName:`Continuum Mantle Duster`,dusterBack:z.VOID_HALO,rigName:`Continuum Fin Rig`,rigBack:z.APEX_FIN_HALO},{idSuffix:`paradox_u4`,prefix:`Paradox`,fedCol:16,visorName:`Paradox Crest Visor`,helmet:L.CROWN_HELM,dusterName:`Paradox Eclipse Duster`,dusterBack:z.VOID_HALO,rigName:`Paradox Orbital Rig`,rigBack:z.VOID_HALO}],t=[];for(let n of e)t.push(hi(`visor_${n.idSuffix}`,n.visorName,ir,n.fedCol,si(n.helmet),n.helmet,z.NONE,6),hi(`vest_${n.idSuffix}`,`${n.prefix} Vest`,ar,n.fedCol,ii(I.DIVINE).toUpperCase()),hi(`grips_${n.idSuffix}`,`${n.prefix} Grips`,or,n.fedCol,ii(I.DIVINE).toUpperCase()),hi(`pants_${n.idSuffix}`,`${n.prefix} Pants`,sr,n.fedCol,ii(I.DIVINE).toUpperCase()),hi(`boots_${n.idSuffix}`,`${n.prefix} Boots`,cr,n.fedCol,ii(I.DIVINE).toUpperCase()),hi(`duster_${n.idSuffix}`,n.dusterName,lr,n.fedCol,di(n.dusterBack),null,n.dusterBack),hi(`rig_${n.idSuffix}`,n.rigName,`Rig`,n.fedCol,di(n.rigBack),null,n.rigBack));return t}()),e.push(...function(){let e=[{idSuffix:`reality_i1`,prefix:`Reality`,fedCol:17,visorName:`Reality Crown Visor`,helmet:L.CROWN_HELM,dusterName:`Reality Sovereign Duster`,dusterBack:z.VOID_HALO,rigName:`Reality Seraph Rig`,rigBack:z.APEX_FIN_HALO},{idSuffix:`chronos_i2`,prefix:`Chronos`,fedCol:18,visorName:`Chronos Horn Visor`,helmet:L.HORNED_HELM,dusterName:`Chronos Shroud Duster`,dusterBack:z.SCARF_CAPE,rigName:`Chronos Wing Rig`,rigBack:z.DRONE_PINS},{idSuffix:`eternal_i3`,prefix:`Eternal`,fedCol:19,visorName:`Eternal Seraph Visor`,helmet:L.CROWN_HELM,dusterName:`Eternal Coat Duster`,dusterBack:z.SCARF_CAPE,rigName:`Eternal Wing Rig`,rigBack:z.APEX_FIN_HALO},{idSuffix:`absolute_i4`,prefix:`Absolute`,fedCol:20,visorName:`Absolute Monolith Visor`,helmet:L.CROWN_HELM,dusterName:`Absolute Aegis Duster`,dusterBack:z.VOID_HALO,rigName:`Absolute Orbital Rig`,rigBack:z.VOID_HALO},{idSuffix:`omega_i5`,prefix:`Omega`,fedCol:21,visorName:`Omega Horn Visor`,helmet:L.HORNED_HELM,dusterName:`Omega Combat Duster`,dusterBack:z.VOID_HALO,rigName:`Omega Spire Rig`,rigBack:z.APEX_FIN_HALO},{idSuffix:`zenith_i6`,prefix:`Zenith`,fedCol:22,visorName:`Zenith Star Visor`,helmet:L.CROWN_HELM,dusterName:`Zenith Mantle Duster`,dusterBack:z.VOID_HALO,rigName:`Zenith Starlight Rig`,rigBack:z.APEX_FIN_HALO},{idSuffix:`apotheosis_i7`,prefix:`Apotheosis`,fedCol:23,visorName:`Apotheosis Wing Visor`,helmet:L.CROWN_HELM,dusterName:`Apotheosis Seraph Duster`,dusterBack:z.VOID_HALO,rigName:`Apotheosis Halo Rig`,rigBack:z.APEX_FIN_HALO},{idSuffix:`infinite_i8`,prefix:`Infinite`,fedCol:24,visorName:`Infinite Astral Visor`,helmet:L.CROWN_HELM,dusterName:`Infinite Astral Duster`,dusterBack:z.VOID_HALO,rigName:`Infinite Crown Rig`,rigBack:z.APEX_FIN_HALO}],t=[];for(let n of e)t.push(gi(`visor_${n.idSuffix}`,n.visorName,ir,n.fedCol,si(n.helmet),n.helmet,z.NONE,6),gi(`vest_${n.idSuffix}`,`${n.prefix} Vest`,ar,n.fedCol,ii(I.ASCENDANT).toUpperCase()),gi(`grips_${n.idSuffix}`,`${n.prefix} Grips`,or,n.fedCol,ii(I.ASCENDANT).toUpperCase()),gi(`pants_${n.idSuffix}`,`${n.prefix} Pants`,sr,n.fedCol,ii(I.ASCENDANT).toUpperCase()),gi(`boots_${n.idSuffix}`,`${n.prefix} Boots`,cr,n.fedCol,ii(I.ASCENDANT).toUpperCase()),gi(`duster_${n.idSuffix}`,n.dusterName,lr,n.fedCol,di(n.dusterBack),null,n.dusterBack),gi(`rig_${n.idSuffix}`,n.rigName,`Rig`,n.fedCol,di(n.rigBack),null,n.rigBack));return t}()),e}(),...function(e){let t=[];return[{sil:R.TACTICAL_DAGGER,fam:I.SCOUT,name:`Scrapper Dagger Blade`,mk:1,fedCol:0},{sil:R.KATANA_BLADE,fam:I.TACTICAL,name:`Alloy Katana Blade`,mk:1,fedCol:3},{sil:R.GREATSWORD,fam:I.HEAVY,name:`Juggernaut Cleaver Blade`,mk:2,fedCol:5},{sil:R.PLASMA_SABER,fam:I.ARC_TECH,name:`Plasma Saber Blade`,mk:3,fedCol:9},{sil:R.SPEAR_HALBERD,fam:I.VOID,name:`Phase Polearm Blade`,mk:4,fedCol:null},{sil:R.ENERGY_SCYTHE,fam:I.ASCENDANT,name:`Arc Scythe Blade`,mk:6,fedCol:null}].forEach((n,r)=>{let{sil:i,fam:a,name:o,mk:s,fedCol:c}=n;t.push(ti({visualId:`blade_${i.toLowerCase()}`,canonicalName:o,slot:j,family:a,silhouetteLabel:li(i),prototypeMkStage:s,helmetSilhouette:null,weaponSilhouette:i,backAttachment:z.NONE,atlasId:B.HERO_WEAPONS_FED,atlasRow:c===null?r:0,iconCoord:c===null?F(1+r,8):F(c,2,{isFed:!0}),weaponAnchor:e.get(i)??null,fallbackVisualId:`blade_tactical_dagger`,fedVariantCol:c,isLegacyAlias:i===R.ENERGY_SCYTHE||i===R.SPEAR_HALBERD}))}),[{sil:R.ASSAULT_CARBINE,fam:I.TACTICAL,name:`Assault Carbine Rifle`,mk:1,fedCol:3},{sil:R.PRECISION_RAIL,fam:I.ARC_TECH,name:`Hyperion Rail Rifle`,mk:2,fedCol:8},{sil:R.PLASMA_LANCE,fam:I.VOID,name:`Plasma Lance Rifle`,mk:4,fedCol:null},{sil:R.SINGULARITY_CANNON,fam:I.ASCENDANT,name:`Singularity Cannon Rifle`,mk:6,fedCol:null}].forEach((n,r)=>{let{sil:i,fam:a,name:o,mk:s,fedCol:c}=n;t.push(ti({visualId:`rifle_${i.toLowerCase()}`,canonicalName:o,slot:k,family:a,silhouetteLabel:li(i),prototypeMkStage:s,helmetSilhouette:null,weaponSilhouette:i,backAttachment:z.NONE,atlasId:B.HERO_WEAPONS_FED,atlasRow:c===null?r:1,iconCoord:c===null?F(r,9):F(c,0,{isFed:!0}),weaponAnchor:e.get(i)??null,fallbackVisualId:`rifle_assault_carbine`,fedVariantCol:c,isLegacyAlias:i===R.SINGULARITY_CANNON||i===R.PLASMA_LANCE}))}),[{sil:R.ROTARY_VULCAN,fam:I.HEAVY,name:`Rotary Vulcan Sidearm`,mk:2,fedCol:5},{sil:R.QUAD_GATLING,fam:I.ARC_TECH,name:`Quad Gatling Sidearm`,mk:4,fedCol:null},{sil:R.AETHER_STORM,fam:I.ASCENDANT,name:`Apex Rotary Sidearm`,mk:6,fedCol:null}].forEach((n,r)=>{let{sil:i,fam:a,name:o,mk:s,fedCol:c}=n;t.push(ti({visualId:`sidearm_${i.toLowerCase()}`,canonicalName:o,slot:A,family:a,silhouetteLabel:li(i),prototypeMkStage:s,helmetSilhouette:null,weaponSilhouette:i,backAttachment:z.NONE,atlasId:B.HERO_WEAPONS_FED,atlasRow:c===null?r:2,iconCoord:c===null?F(4+r,9):F(c,1,{isFed:!0}),weaponAnchor:e.get(i)??null,fallbackVisualId:`sidearm_rotary_vulcan`,fedVariantCol:c,isLegacyAlias:i===R.AETHER_STORM||i===R.QUAD_GATLING}))}),t.push(...function(e){return[[`blade_breacher_e`,`Breacher Kukri Blade`,j,I.SCOUT,R.TACTICAL_DAGGER,0,1,2,`blade_tactical_dagger`],[`blade_vanguard_d`,`Vanguard Katana Blade`,j,I.TACTICAL,R.KATANA_BLADE,0,2,2,`blade_tactical_dagger`],[`blade_interceptor_b`,`Interceptor Carbon Blade`,j,I.TACTICAL,R.KATANA_BLADE,0,4,2,`blade_tactical_dagger`],[`blade_warden_s`,`Warden Shock Claymore Blade`,j,I.HEAVY,R.GREATSWORD,0,6,2,`blade_tactical_dagger`],[`blade_paladin_ss`,`Paladin Flux Saber Blade`,j,I.HEAVY,R.PLASMA_SABER,0,7,2,`blade_tactical_dagger`],[`blade_hyperion_sss`,`Hyperion Phase Glaive Blade`,j,I.ARC_TECH,R.SPEAR_HALBERD,0,8,2,`blade_tactical_dagger`],[`rifle_scrapper_f`,`Scrapper Carbine Rifle`,k,I.SCOUT,R.ASSAULT_CARBINE,1,0,0,`rifle_assault_carbine`],[`rifle_breacher_e`,`Breacher Burst Rifle`,k,I.SCOUT,R.ASSAULT_CARBINE,1,1,0,`rifle_assault_carbine`],[`rifle_vanguard_d`,`Vanguard Carbine Rifle`,k,I.TACTICAL,R.ASSAULT_CARBINE,1,2,0,`rifle_assault_carbine`],[`rifle_interceptor_b`,`Interceptor Marksman Rifle`,k,I.TACTICAL,R.PRECISION_RAIL,1,4,0,`rifle_assault_carbine`],[`rifle_bulwark_a`,`Bulwark Battle Rifle`,k,I.HEAVY,R.ASSAULT_CARBINE,1,5,0,`rifle_assault_carbine`],[`rifle_warden_s`,`Warden Rail Carbine Rifle`,k,I.HEAVY,R.PRECISION_RAIL,1,6,0,`rifle_assault_carbine`],[`rifle_paladin_ss`,`Paladin Twin-Coil Rifle`,k,I.HEAVY,R.PRECISION_RAIL,1,7,0,`rifle_assault_carbine`],[`sidearm_scrapper_f`,`Scrapper Rotary Sidearm`,A,I.SCOUT,R.ROTARY_VULCAN,2,0,1,`sidearm_rotary_vulcan`],[`sidearm_breacher_e`,`Breacher Twin-Drum Sidearm`,A,I.SCOUT,R.ROTARY_VULCAN,2,1,1,`sidearm_rotary_vulcan`],[`sidearm_vanguard_d`,`Vanguard Gyro Sidearm`,A,I.TACTICAL,R.ROTARY_VULCAN,2,2,1,`sidearm_rotary_vulcan`],[`sidearm_striker_c`,`Striker Pulse Sidearm`,A,I.TACTICAL,R.ROTARY_VULCAN,2,3,1,`sidearm_rotary_vulcan`],[`sidearm_interceptor_b`,`Interceptor Shroud Sidearm`,A,I.TACTICAL,R.ROTARY_VULCAN,2,4,1,`sidearm_rotary_vulcan`],[`sidearm_warden_s`,`Warden Cryo-Vulcan Sidearm`,A,I.HEAVY,R.ROTARY_VULCAN,2,6,1,`sidearm_rotary_vulcan`],[`sidearm_paladin_ss`,`Paladin Quad-Drum Sidearm`,A,I.HEAVY,R.QUAD_GATLING,2,7,1,`sidearm_rotary_vulcan`],[`sidearm_hyperion_sss`,`Hyperion Arc Sidearm`,A,I.ARC_TECH,R.QUAD_GATLING,2,8,1,`sidearm_rotary_vulcan`]].map(([t,n,r,i,a,o,s,c,l])=>function(e,t,n,r,i,a,o,s,c,l){return ti({visualId:e,canonicalName:t,slot:n,family:r,silhouetteLabel:li(i),prototypeMkStage:o>=6?2:1,helmetSilhouette:null,weaponSilhouette:i,backAttachment:z.NONE,atlasId:B.HERO_WEAPONS_FED,atlasRow:a,iconCoord:F(o,s,{isFed:!0}),weaponAnchor:l.get(i)??null,fallbackVisualId:c,fedVariantCol:o})}(t,n,r,i,a,o,s,c,l,e))}(e)),t.push(...function(e){return[[`rifle_flux_ssr`,`Flux Pulse Rifle`,k,R.PRECISION_RAIL,1,9,0,`rifle_assault_carbine`],[`sidearm_flux_ssr`,`Flux Accelerator Sidearm`,A,R.QUAD_GATLING,2,9,1,`sidearm_rotary_vulcan`],[`blade_valkyrie_ur`,`Valkyrie Volt Blade`,j,R.PLASMA_SABER,0,10,2,`blade_tactical_dagger`],[`rifle_valkyrie_ur`,`Valkyrie Lance Rifle`,k,R.PLASMA_LANCE,1,10,0,`rifle_assault_carbine`],[`sidearm_valkyrie_ur`,`Valkyrie Aero Sidearm`,A,R.QUAD_GATLING,2,10,1,`sidearm_rotary_vulcan`],[`blade_tempest_urr`,`Tempest Halberd Blade`,j,R.SPEAR_HALBERD,0,11,2,`blade_tactical_dagger`],[`rifle_tempest_urr`,`Tempest Coil Rifle`,k,R.PRECISION_RAIL,1,11,0,`rifle_assault_carbine`],[`sidearm_tempest_urr`,`Tempest Storm Sidearm`,A,R.QUAD_GATLING,2,11,1,`sidearm_rotary_vulcan`],[`blade_overlord_ex`,`Overlord Phase Blade`,j,R.GREATSWORD,0,12,2,`blade_tactical_dagger`],[`rifle_overlord_ex`,`Overlord Singularity Rifle`,k,R.SINGULARITY_CANNON,1,12,0,`rifle_assault_carbine`],[`sidearm_overlord_ex`,`Overlord Gatling Sidearm`,A,R.AETHER_STORM,2,12,1,`sidearm_rotary_vulcan`]].map(([t,n,r,i,a,o,s,c])=>function(e,t,n,r,i,a,o,s,c){return ti({visualId:e,canonicalName:t,slot:n,family:I.ARC_TECH,silhouetteLabel:li(r),prototypeMkStage:3,helmetSilhouette:null,weaponSilhouette:r,backAttachment:z.NONE,atlasId:B.HERO_WEAPONS_FED,atlasRow:i,iconCoord:F(a,o,{isFed:!0}),weaponAnchor:c.get(r)??null,fallbackVisualId:s,fedVariantCol:a})}(t,n,r,i,a,o,s,c,e))}(e)),t.push(...function(e){return[[`blade_transcendent_t1`,`Transcendent Void Blade`,j,R.PLASMA_SABER,0,25,2,`blade_tactical_dagger`],[`rifle_transcendent_t1`,`Transcendent Rail Rifle`,k,R.PLASMA_LANCE,1,25,0,`rifle_assault_carbine`],[`sidearm_transcendent_t1`,`Transcendent Rotary Sidearm`,A,R.QUAD_GATLING,2,25,1,`sidearm_rotary_vulcan`],[`blade_ethereal_t2`,`Ethereal Halberd Blade`,j,R.SPEAR_HALBERD,0,26,2,`blade_tactical_dagger`],[`rifle_ethereal_t2`,`Ethereal Lance Rifle`,k,R.PLASMA_LANCE,1,26,0,`rifle_assault_carbine`],[`sidearm_ethereal_t2`,`Ethereal Twin-Drum Sidearm`,A,R.QUAD_GATLING,2,26,1,`sidearm_rotary_vulcan`],[`blade_cosmic_t3`,`Cosmic Scythe Blade`,j,R.ENERGY_SCYTHE,0,27,2,`blade_tactical_dagger`],[`rifle_cosmic_t3`,`Cosmic Gravity Rifle`,k,R.SINGULARITY_CANNON,1,27,0,`rifle_assault_carbine`],[`sidearm_cosmic_t3`,`Cosmic Orbital Sidearm`,A,R.AETHER_STORM,2,27,1,`sidearm_rotary_vulcan`]].map(([t,n,r,i,a,o,s,c])=>function(e,t,n,r,i,a,o,s,c){return ti({visualId:e,canonicalName:t,slot:n,family:I.VOID,silhouetteLabel:li(r),prototypeMkStage:4,helmetSilhouette:null,weaponSilhouette:r,backAttachment:z.NONE,atlasId:B.HERO_WEAPONS_FED,atlasRow:i,iconCoord:F(a,o,{isFed:!0}),weaponAnchor:c.get(r)??null,fallbackVisualId:s,fedVariantCol:a})}(t,n,r,i,a,o,s,c,e))}(e)),t.push(...function(e){return[[`blade_omni_u1`,`Omni Radiant Blade`,j,R.ENERGY_SCYTHE,0,13,2,`blade_tactical_dagger`],[`rifle_omni_u1`,`Omni Pulse Rifle`,k,R.SINGULARITY_CANNON,1,13,0,`rifle_assault_carbine`],[`sidearm_omni_u1`,`Omni Aether Sidearm`,A,R.AETHER_STORM,2,13,1,`sidearm_rotary_vulcan`],[`blade_singularity_u2`,`Singularity Cleaver Blade`,j,R.ENERGY_SCYTHE,0,14,2,`blade_tactical_dagger`],[`rifle_singularity_u2`,`Singularity Rift Rifle`,k,R.SINGULARITY_CANNON,1,14,0,`rifle_assault_carbine`],[`sidearm_singularity_u2`,`Singularity Vortex Sidearm`,A,R.AETHER_STORM,2,14,1,`sidearm_rotary_vulcan`],[`blade_continuum_u3`,`Continuum Lance Blade`,j,R.SPEAR_HALBERD,0,15,2,`blade_tactical_dagger`],[`rifle_continuum_u3`,`Continuum Rail Rifle`,k,R.SINGULARITY_CANNON,1,15,0,`rifle_assault_carbine`],[`sidearm_continuum_u3`,`Continuum Rotary Sidearm`,A,R.AETHER_STORM,2,15,1,`sidearm_rotary_vulcan`],[`blade_paradox_u4`,`Paradox Scythe Blade`,j,R.ENERGY_SCYTHE,0,16,2,`blade_tactical_dagger`],[`rifle_paradox_u4`,`Paradox Nova Rifle`,k,R.SINGULARITY_CANNON,1,16,0,`rifle_assault_carbine`],[`sidearm_paradox_u4`,`Paradox Rotary Sidearm`,A,R.AETHER_STORM,2,16,1,`sidearm_rotary_vulcan`]].map(([t,n,r,i,a,o,s,c])=>function(e,t,n,r,i,a,o,s,c){return ti({visualId:e,canonicalName:t,slot:n,family:I.DIVINE,silhouetteLabel:li(r),prototypeMkStage:5,helmetSilhouette:null,weaponSilhouette:r,backAttachment:z.NONE,atlasId:B.HERO_WEAPONS_FED,atlasRow:i,iconCoord:F(a,o,{isFed:!0}),weaponAnchor:c.get(r)??null,fallbackVisualId:s,fedVariantCol:a})}(t,n,r,i,a,o,s,c,e))}(e)),t.push(...function(e){return[[`blade_reality_i1`,`Reality Sovereign Blade`,j,R.ENERGY_SCYTHE,0,17,2,`blade_tactical_dagger`],[`rifle_reality_i1`,`Reality Nova Rifle`,k,R.SINGULARITY_CANNON,1,17,0,`rifle_assault_carbine`],[`sidearm_reality_i1`,`Reality Storm Sidearm`,A,R.AETHER_STORM,2,17,1,`sidearm_rotary_vulcan`],[`blade_chronos_i2`,`Chronos Hourglass Blade`,j,R.SPEAR_HALBERD,0,18,2,`blade_tactical_dagger`],[`rifle_chronos_i2`,`Chronos Temporal Rifle`,k,R.SINGULARITY_CANNON,1,18,0,`rifle_assault_carbine`],[`sidearm_chronos_i2`,`Chronos Dual Sidearm`,A,R.AETHER_STORM,2,18,1,`sidearm_rotary_vulcan`],[`blade_eternal_i3`,`Eternal Halberd Blade`,j,R.SPEAR_HALBERD,0,19,2,`blade_tactical_dagger`],[`rifle_eternal_i3`,`Eternal Lance Rifle`,k,R.SINGULARITY_CANNON,1,19,0,`rifle_assault_carbine`],[`sidearm_eternal_i3`,`Eternal Vulcan Sidearm`,A,R.AETHER_STORM,2,19,1,`sidearm_rotary_vulcan`],[`blade_absolute_i4`,`Absolute Greatsword Blade`,j,R.ENERGY_SCYTHE,0,20,2,`blade_tactical_dagger`],[`rifle_absolute_i4`,`Absolute Siege Rifle`,k,R.SINGULARITY_CANNON,1,20,0,`rifle_assault_carbine`],[`sidearm_absolute_i4`,`Absolute Quad Sidearm`,A,R.AETHER_STORM,2,20,1,`sidearm_rotary_vulcan`],[`blade_omega_i5`,`Omega Reaver Blade`,j,R.ENERGY_SCYTHE,0,21,2,`blade_tactical_dagger`],[`rifle_omega_i5`,`Omega Coil Rifle`,k,R.SINGULARITY_CANNON,1,21,0,`rifle_assault_carbine`],[`sidearm_omega_i5`,`Omega Rotary Sidearm`,A,R.AETHER_STORM,2,21,1,`sidearm_rotary_vulcan`],[`blade_zenith_i6`,`Zenith Sabre Blade`,j,R.ENERGY_SCYTHE,0,22,2,`blade_tactical_dagger`],[`rifle_zenith_i6`,`Zenith Rail Rifle`,k,R.SINGULARITY_CANNON,1,22,0,`rifle_assault_carbine`],[`sidearm_zenith_i6`,`Zenith Gatling Sidearm`,A,R.AETHER_STORM,2,22,1,`sidearm_rotary_vulcan`],[`blade_apotheosis_i7`,`Apotheosis Glaive Blade`,j,R.SPEAR_HALBERD,0,23,2,`blade_tactical_dagger`],[`rifle_apotheosis_i7`,`Apotheosis Arc Rifle`,k,R.SINGULARITY_CANNON,1,23,0,`rifle_assault_carbine`],[`sidearm_apotheosis_i7`,`Apotheosis Storm Sidearm`,A,R.AETHER_STORM,2,23,1,`sidearm_rotary_vulcan`],[`blade_infinite_i8`,`Infinite Astra Blade`,j,R.ENERGY_SCYTHE,0,24,2,`blade_tactical_dagger`],[`rifle_infinite_i8`,`Infinite Oblivion Rifle`,k,R.SINGULARITY_CANNON,1,24,0,`rifle_assault_carbine`],[`sidearm_infinite_i8`,`Infinite Celestial Sidearm`,A,R.AETHER_STORM,2,24,1,`sidearm_rotary_vulcan`]].map(([t,n,r,i,a,o,s,c])=>function(e,t,n,r,i,a,o,s,c){return ti({visualId:e,canonicalName:t,slot:n,family:I.ASCENDANT,silhouetteLabel:li(r),prototypeMkStage:6,helmetSilhouette:null,weaponSilhouette:r,backAttachment:z.NONE,atlasId:B.HERO_WEAPONS_FED,atlasRow:i,iconCoord:F(a,o,{isFed:!0}),weaponAnchor:c.get(r)??null,fallbackVisualId:s,fedVariantCol:a})}(t,n,r,i,a,o,s,c,e))}(e)),t}(t),...function(){let e=[V(`node_i_sensor_mk1`,`Recon Sensor Node I`,M,I.SCOUT,`UTILITY SENSOR MODULE`,0,10,`node_i_sensor_mk1`),V(`node_i_breacher_e`,`Breacher Lens Node I`,M,I.SCOUT,`RELAY SENSOR MODULE`,1,10,`node_i_sensor_mk1`),V(`node_i_vanguard_d`,`Vanguard Pulse Node I`,M,I.TACTICAL,`OPTIC PULSE MODULE`,2,10,`node_i_sensor_mk1`),V(`node_i_tactical_c`,`Tactical Prism Node I`,M,I.TACTICAL,`TACTICAL PRISM MODULE`,3,10,`node_i_sensor_mk1`),V(`node_i_interceptor_b`,`Interceptor Relay Node I`,M,I.TACTICAL,`AERO RELAY MODULE`,4,10,`node_i_sensor_mk1`),V(`node_i_juggernaut_a`,`Juggernaut Hex Node I`,M,I.HEAVY,`HEX SHIELD MODULE`,5,10,`node_i_sensor_mk1`),V(`node_i_warden_s`,`Warden Prism Node I`,M,I.HEAVY,`HEROIC PRISM MODULE`,6,10,`node_i_sensor_mk1`),V(`node_i_paladin_ss`,`Paladin Optic Node I`,M,I.HEAVY,`COBALT OPTIC MODULE`,7,10,`node_i_sensor_mk1`),V(`node_i_hyperion_sss`,`Hyperion Array Node I`,M,I.ARC_TECH,`PHASE ARRAY MODULE`,8,10,`node_i_sensor_mk1`),ia(`node_i_tactical_mk1`,`Tactical Sensor Node I`,M,I.TACTICAL,`UTILITY SENSOR MODULE`,1,0,F(0,0,{isNode:!0}),`node_i_sensor_mk1`),V(`node_ii_scrapper_f`,`Scrapper Relay Node II`,N,I.SCOUT,`FIELD CAPACITOR CORE`,0,11,`node_ii_reactor_mk3`),V(`node_ii_breacher_e`,`Breacher Core Node II`,N,I.SCOUT,`CELL REACTOR CORE`,1,11,`node_ii_reactor_mk3`),V(`node_ii_vanguard_d`,`Vanguard Core Node II`,N,I.TACTICAL,`DUAL CONDUIT CORE`,2,11,`node_ii_reactor_mk3`),V(`node_ii_tactical_c`,`Tactical Capacitor Node II`,N,I.TACTICAL,`GYRO CAPACITOR CORE`,3,11,`node_ii_reactor_mk3`),V(`node_ii_interceptor_b`,`Interceptor Gyro Node II`,N,I.TACTICAL,`VECTOR GYRO CORE`,4,11,`node_ii_reactor_mk3`),V(`node_ii_juggernaut_a`,`Juggernaut Core Node II`,N,I.HEAVY,`ARMORED REACTOR CORE`,5,11,`node_ii_reactor_mk3`),V(`node_ii_warden_s`,`Warden Reactor Node II`,N,I.HEAVY,`EMERALD REACTOR CORE`,6,11,`node_ii_reactor_mk3`),V(`node_ii_paladin_ss`,`Paladin Dynamo Node II`,N,I.HEAVY,`TWIN-RING DYNAMO CORE`,7,11,`node_ii_reactor_mk3`),V(`node_ii_hyperion_sss`,`Hyperion Flux Node II`,N,I.ARC_TECH,`TRI-RING FLUX CORE`,8,11,`node_ii_reactor_mk3`),ia(`node_ii_reactor_mk3`,`Flux Core Node II`,N,I.ARC_TECH,`POWER DISTRIBUTION CORE`,3,1,F(1,0,{isNode:!0}),`node_ii_reactor_mk3`),V(`node_iii_scrapper_f`,`Scrapper Link Node III`,P,I.SCOUT,`CREST UPLINK MODULE`,0,12,`node_iii_phase_mk6`),V(`node_iii_breacher_e`,`Breacher Link Node III`,P,I.SCOUT,`WINGED UPLINK MODULE`,1,12,`node_iii_phase_mk6`),V(`node_iii_vanguard_d`,`Vanguard Halo Node III`,P,I.TACTICAL,`CREST HALO MODULE`,2,12,`node_iii_phase_mk6`),V(`node_iii_tactical_c`,`Tactical Crest Node III`,P,I.TACTICAL,`COMMAND CREST MODULE`,3,12,`node_iii_phase_mk6`),V(`node_iii_interceptor_b`,`Interceptor Wing Node III`,P,I.TACTICAL,`AERO WING MODULE`,4,12,`node_iii_phase_mk6`),V(`node_iii_juggernaut_a`,`Juggernaut Crest Node III`,P,I.HEAVY,`AEGIS CREST MODULE`,5,12,`node_iii_phase_mk6`),V(`node_iii_warden_s`,`Warden Crest Node III`,P,I.HEAVY,`WARDEN HALO MODULE`,6,12,`node_iii_phase_mk6`),V(`node_iii_paladin_ss`,`Paladin Halo Node III`,P,I.HEAVY,`PALADIN HALO MODULE`,7,12,`node_iii_phase_mk6`),V(`node_iii_hyperion_sss`,`Hyperion Crown Node III`,P,I.ARC_TECH,`SOVEREIGN CROWN MODULE`,8,12,`node_iii_phase_mk6`),ia(`node_iii_phase_mk6`,`Apex Phase Node III`,P,I.ASCENDANT,`COMMAND PHASE MODULE`,6,2,F(2,0,{isNode:!0}),`node_iii_phase_mk6`)];return e.push(...[[`node_i_flux_ssr`,`Flux Relay Node I`,M,`FLUX RELAY MODULE`,9,10,`node_i_sensor_mk1`],[`node_i_valkyrie_ur`,`Valkyrie Wing Node I`,M,`VALKYRIE WING MODULE`,10,10,`node_i_sensor_mk1`],[`node_i_tempest_urr`,`Tempest Arc Node I`,M,`TEMPEST ARC MODULE`,11,10,`node_i_sensor_mk1`],[`node_i_overlord_ex`,`Overlord Imperial Node I`,M,`OVERLORD IMPERIAL MODULE`,12,10,`node_i_sensor_mk1`],[`node_ii_flux_ssr`,`Flux Capacitor Node II`,N,`FLUX CAPACITOR CORE`,9,11,`node_ii_reactor_mk3`],[`node_ii_valkyrie_ur`,`Valkyrie Aero Node II`,N,`VALKYRIE AERO CORE`,10,11,`node_ii_reactor_mk3`],[`node_ii_tempest_urr`,`Tempest Coil Node II`,N,`TEMPEST COIL CORE`,11,11,`node_ii_reactor_mk3`],[`node_ii_overlord_ex`,`Overlord Nexus Node II`,N,`OVERLORD NEXUS CORE`,12,11,`node_ii_reactor_mk3`],[`node_iii_flux_ssr`,`Flux Crest Node III`,P,`FLUX CREST MODULE`,9,12,`node_iii_phase_mk6`],[`node_iii_valkyrie_ur`,`Valkyrie Crest Node III`,P,`VALKYRIE CREST MODULE`,10,12,`node_iii_phase_mk6`],[`node_iii_tempest_urr`,`Tempest Storm Node III`,P,`TEMPEST STORM MODULE`,11,12,`node_iii_phase_mk6`],[`node_iii_overlord_ex`,`Overlord Crown Node III`,P,`OVERLORD CROWN MODULE`,12,12,`node_iii_phase_mk6`]].map(([e,t,n,r,i,a,o])=>ti({visualId:e,canonicalName:t,slot:n,family:I.ARC_TECH,silhouetteLabel:r,prototypeMkStage:3,helmetSilhouette:null,weaponSilhouette:R.NONE,backAttachment:z.NONE,atlasId:B.EQUIP_NANO_ASCENDANT_ATLAS,atlasRow:a,iconCoord:F(i,a,{isNode:!0,isFed:!0}),fallbackVisualId:o,fedVariantCol:i}))),e.push(...[[`node_i_transcendent_t1`,`Transcendent Aperture Node I`,M,`TRANSCENDENT APERTURE MODULE`,25,10,`node_i_sensor_mk1`],[`node_i_ethereal_t2`,`Ethereal Rune Node I`,M,`ETHEREAL RUNE MODULE`,26,10,`node_i_sensor_mk1`],[`node_i_cosmic_t3`,`Cosmic Atom Node I`,M,`COSMIC ATOM MODULE`,27,10,`node_i_sensor_mk1`],[`node_ii_transcendent_t1`,`Transcendent Void Core Node II`,N,`TRANSCENDENT VOID CORE`,25,11,`node_ii_reactor_mk3`],[`node_ii_ethereal_t2`,`Ethereal Matrix Node II`,N,`ETHEREAL MATRIX CORE`,26,11,`node_ii_reactor_mk3`],[`node_ii_cosmic_t3`,`Cosmic Vortex Node II`,N,`COSMIC VORTEX CORE`,27,11,`node_ii_reactor_mk3`],[`node_iii_transcendent_t1`,`Transcendent Crest Node III`,P,`TRANSCENDENT CREST MODULE`,25,12,`node_iii_phase_mk6`],[`node_iii_ethereal_t2`,`Ethereal Halo Node III`,P,`ETHEREAL HALO MODULE`,26,12,`node_iii_phase_mk6`],[`node_iii_cosmic_t3`,`Cosmic Crown Node III`,P,`COSMIC CROWN MODULE`,27,12,`node_iii_phase_mk6`]].map(([e,t,n,r,i,a,o])=>ti({visualId:e,canonicalName:t,slot:n,family:I.VOID,silhouetteLabel:r,prototypeMkStage:4,helmetSilhouette:null,weaponSilhouette:R.NONE,backAttachment:z.NONE,atlasId:B.EQUIP_NANO_TRANSCENDENT_ATLAS,atlasRow:a,iconCoord:F(i,a,{isNode:!0,isFed:!0}),fallbackVisualId:o,fedVariantCol:i}))),e.push(...[[`node_i_omni_u1`,`Omni Halo Node I`,M,`OMNI HALO MODULE`,13,10,`node_i_sensor_mk1`],[`node_i_singularity_u2`,`Singularity Rift Node I`,M,`SINGULARITY RIFT MODULE`,14,10,`node_i_sensor_mk1`],[`node_i_continuum_u3`,`Continuum Prism Node I`,M,`CONTINUUM PRISM MODULE`,15,10,`node_i_sensor_mk1`],[`node_i_paradox_u4`,`Paradox Eclipse Node I`,M,`PARADOX ECLIPSE MODULE`,16,10,`node_i_sensor_mk1`],[`node_ii_omni_u1`,`Omni Core Node II`,N,`OMNI REACTOR CORE`,13,11,`node_ii_reactor_mk3`],[`node_ii_singularity_u2`,`Singularity Core Node II`,N,`SINGULARITY WELL CORE`,14,11,`node_ii_reactor_mk3`],[`node_ii_continuum_u3`,`Continuum Reactor Node II`,N,`CONTINUUM REACTOR CORE`,15,11,`node_ii_reactor_mk3`],[`node_ii_paradox_u4`,`Paradox Conduit Node II`,N,`PARADOX CONDUIT CORE`,16,11,`node_ii_reactor_mk3`],[`node_iii_omni_u1`,`Omni Crown Node III`,P,`OMNI CROWN MODULE`,13,12,`node_iii_phase_mk6`],[`node_iii_singularity_u2`,`Singularity Vortex Node III`,P,`SINGULARITY VORTEX MODULE`,14,12,`node_iii_phase_mk6`],[`node_iii_continuum_u3`,`Continuum Spire Node III`,P,`CONTINUUM SPIRE MODULE`,15,12,`node_iii_phase_mk6`],[`node_iii_paradox_u4`,`Paradox Halo Node III`,P,`PARADOX HALO MODULE`,16,12,`node_iii_phase_mk6`]].map(([e,t,n,r,i,a,o])=>ti({visualId:e,canonicalName:t,slot:n,family:I.DIVINE,silhouetteLabel:r,prototypeMkStage:5,helmetSilhouette:null,weaponSilhouette:R.NONE,backAttachment:z.NONE,atlasId:B.EQUIP_NANO_UNIVERSAL_ATLAS,atlasRow:a,iconCoord:F(i,a,{isNode:!0,isFed:!0}),fallbackVisualId:o,fedVariantCol:i}))),e.push(...[[`node_i_reality_i1`,`Reality Lens Node I`,M,`REALITY LENS MODULE`,17,10,`node_i_sensor_mk1`],[`node_i_chronos_i2`,`Chronos Dial Node I`,M,`CHRONOS DIAL MODULE`,18,10,`node_i_sensor_mk1`],[`node_i_eternal_i3`,`Eternal Wing Node I`,M,`ETERNAL WING MODULE`,19,10,`node_i_sensor_mk1`],[`node_i_absolute_i4`,`Absolute Ring Node I`,M,`ABSOLUTE RING MODULE`,20,10,`node_i_sensor_mk1`],[`node_i_omega_i5`,`Omega Prism Node I`,M,`OMEGA PRISM MODULE`,21,10,`node_i_sensor_mk1`],[`node_i_zenith_i6`,`Zenith Star Node I`,M,`ZENITH STAR MODULE`,22,10,`node_i_sensor_mk1`],[`node_i_apotheosis_i7`,`Apotheosis Array Node I`,M,`APOTHEOSIS ARRAY MODULE`,23,10,`node_i_sensor_mk1`],[`node_i_infinite_i8`,`Infinite Astral Node I`,M,`INFINITE ASTRAL MODULE`,24,10,`node_i_sensor_mk1`],[`node_ii_reality_i1`,`Reality Core Node II`,N,`REALITY MATRIX CORE`,17,11,`node_ii_reactor_mk3`],[`node_ii_chronos_i2`,`Chronos Reactor Node II`,N,`CHRONOS REACTOR CORE`,18,11,`node_ii_reactor_mk3`],[`node_ii_eternal_i3`,`Eternal Dynamo Node II`,N,`ETERNAL DYNAMO CORE`,19,11,`node_ii_reactor_mk3`],[`node_ii_absolute_i4`,`Absolute Matrix Node II`,N,`ABSOLUTE MATRIX CORE`,20,11,`node_ii_reactor_mk3`],[`node_ii_omega_i5`,`Omega Core Node II`,N,`OMEGA REACTOR CORE`,21,11,`node_ii_reactor_mk3`],[`node_ii_zenith_i6`,`Zenith Conduit Node II`,N,`ZENITH CONDUIT CORE`,22,11,`node_ii_reactor_mk3`],[`node_ii_apotheosis_i7`,`Apotheosis Reactor Node II`,N,`APOTHEOSIS REACTOR CORE`,23,11,`node_ii_reactor_mk3`],[`node_ii_infinite_i8`,`Infinite Nexus Node II`,N,`INFINITE NEXUS CORE`,24,11,`node_ii_reactor_mk3`],[`node_iii_reality_i1`,`Reality Crest Node III`,P,`REALITY CREST MODULE`,17,12,`node_iii_phase_mk6`],[`node_iii_chronos_i2`,`Chronos Spire Node III`,P,`CHRONOS SPIRE MODULE`,18,12,`node_iii_phase_mk6`],[`node_iii_eternal_i3`,`Eternal Halo Node III`,P,`ETERNAL HALO MODULE`,19,12,`node_iii_phase_mk6`],[`node_iii_absolute_i4`,`Absolute Monolith Node III`,P,`ABSOLUTE MONOLITH MODULE`,20,12,`node_iii_phase_mk6`],[`node_iii_omega_i5`,`Omega Crown Node III`,P,`OMEGA CROWN MODULE`,21,12,`node_iii_phase_mk6`],[`node_iii_zenith_i6`,`Zenith Spire Node III`,P,`ZENITH SPIRE MODULE`,22,12,`node_iii_phase_mk6`],[`node_iii_apotheosis_i7`,`Apotheosis Halo Node III`,P,`APOTHEOSIS HALO MODULE`,23,12,`node_iii_phase_mk6`],[`node_iii_infinite_i8`,`Infinite Astra Node III`,P,`INFINITE ASTRA MODULE`,24,12,`node_iii_phase_mk6`]].map(([e,t,n,r,i,a,o])=>ti({visualId:e,canonicalName:t,slot:n,family:I.ASCENDANT,silhouetteLabel:r,prototypeMkStage:6,helmetSilhouette:null,weaponSilhouette:R.NONE,backAttachment:z.NONE,atlasId:i<21?B.EQUIP_NANO_INFINITY_A_ATLAS:B.EQUIP_NANO_INFINITY_B_ATLAS,atlasRow:a,iconCoord:F(i,a,{isNode:!0,isFed:!0}),fallbackVisualId:o,fedVariantCol:i}))),e}()],ua=new Map,da=new Map,fa=new Map;for(let e of la){let t=e.visualId.toLowerCase();if(t!==e.visualId||t.trim().length===0)throw Error(`Invalid visualId in EquipmentVisualCatalogue: '${e.visualId}'`);if(ua.has(t))throw Error(`Duplicate visualId in EquipmentVisualCatalogue: '${e.visualId}'`);ua.set(t,e);let n=e.canonicalName.trim().toLowerCase();if(n.length===0)throw Error(`Blank canonicalName for ${e.visualId}`);if(da.has(n))throw Error(`Duplicate canonicalName in EquipmentVisualCatalogue: '${e.canonicalName}'`);da.set(n,e)}for(let e of la){let t=ua.get(e.fallbackVisualId);if(t===void 0||t.slot!==e.slot)throw Error(`Invalid fallbackVisualId '${e.fallbackVisualId}' for ${e.visualId}`);if(da.has(e.visualId))throw Error(`visualId '${e.visualId}' collides with canonicalName`)}for(let e of la){let t=fa.get(e.slot);t===void 0?fa.set(e.slot,[e]):t.push(e)}var pa=109;function ma(e,t){let n=gr(e),r=fa.get(n)??[];if(r.length===0)return n;let i=Math.max(1,Math.min(pa,t)),a=i>=1&&i<=27?Math.trunc((i-1)/3):i>=28&&i<=29?9:i>=30&&i<=31?10:i===32?11:i>=33&&i<=34?12:i>=35&&i<=39?25:i>=40&&i<=44?26:i>=45&&i<=49?27:i>=50&&i<=54?13:i>=55&&i<=59?14:i>=60&&i<=64?15:i>=65&&i<=69?16:i>=70&&i<=74?17:i>=75&&i<=79?18:i>=80&&i<=84?19:i>=85&&i<=89?20:i>=90&&i<=94?21:i>=95&&i<=99?22:i>=100&&i<=104?23:i>=105&&i<=109?24:null;if(a!==null){if(n===`Visor`&&i===12){let e=r.find(e=>e.visualId===`visor_tactical_array_mk3`);if(e!==void 0)return e.canonicalName}if(n===`Visor`&&i===29){let e=r.find(e=>e.visualId===`visor_flux_optic_mk3`);if(e!==void 0)return e.canonicalName}let e=r.find(e=>e.fedVariantCol===a);if(e!==void 0)return e.canonicalName}if(_r(n)){let e=function(e,t){switch(e){case j:return t<=6?R.TACTICAL_DAGGER:t<=15?R.KATANA_BLADE:t<=24?R.GREATSWORD:t<=34?R.PLASMA_SABER:t<=49?R.SPEAR_HALBERD:R.ENERGY_SCYTHE;case k:return t<=12?R.ASSAULT_CARBINE:t<=27?R.PRECISION_RAIL:t<=49?R.PLASMA_LANCE:R.SINGULARITY_CANNON;case A:return t<=24?R.ROTARY_VULCAN:t<=49?R.QUAD_GATLING:R.AETHER_STORM;default:return R.NONE}}(n,i),t=r.find(t=>t.weaponSilhouette===e&&t.fedVariantCol===null);if(t!==void 0)return t.canonicalName;let a=r.find(t=>t.weaponSilhouette===e);if(a!==void 0)return a.canonicalName}if(fr.includes(n)){let e=r.find(e=>e.fedVariantCol===null);return e===void 0?r[0].canonicalName:e.canonicalName}let o=i<=6?I.SCOUT:i<=15?I.TACTICAL:i<=24?I.HEAVY:i<=34?I.ARC_TECH:i<=49?I.VOID:i<=69?I.DIVINE:I.ASCENDANT,s=r.filter(e=>e.family===o);if(s.length>0){if(n===`Visor`&&s.length>1){let e=null;if(o===I.TACTICAL?e=i>=12?`visor_tactical_array_mk3`:`visor_tactical_mk1`:o===I.ARC_TECH&&(e=i>=30?`visor_arc_tech_mk3`:`visor_flux_optic_mk3`),e!==null){let t=s.find(t=>t.visualId===e);if(t!==void 0)return t.canonicalName}}return(s.find(e=>e.fedVariantCol===null)??s[0]).canonicalName}return r[(i-1)%r.length].canonicalName}`${j}`,`${j}`,`${k}`,`${A}`;function ha(e){let t=_n(e.id),n=gn(e.id),r=0,i=0;if(n>0){let a=Math.max(0,Math.min(9,e.rank))*n+Math.max(0,e.level),o=Math.max(0,Math.min(tr(e.id),a));r=Math.min(9,Math.trunc(o/n)),i=Math.max(0,Math.min(t,o-r*n))}else i=Math.max(0,Math.min(t,e.level));let a=e.maxLevel===t&&e.rank===r&&e.level===i?e:{...e,maxLevel:t,rank:r,level:i},o=rr(a.id,er(a.id,a.rank,a.level));return a.costGold===o?a:{...a,costGold:o}}function ga(e){return dr.some(t=>t.toLowerCase()===e.toLowerCase())||fr.some(t=>t.toLowerCase()===e.toLowerCase())||[`armor`,`ring`,`amulet`].includes(e.toLowerCase())}function _a(e){return e.category.toLowerCase()===`equipment`||function(e){return pr.some(t=>t.toLowerCase()===e.toLowerCase())}(e.slot)||[`weapon`,`armor`,`ring`,`amulet`].includes(e.slot.toLowerCase())}function eo(e){if(!e)return 0;let t=1+.25*Math.max(0,e.stars);return e.atk>0?e.atk*t:_r(gr(e.slot,e.name))?e.tier*12*t:0}function to(e){if(!e)return 0;let t=1+.25*Math.max(0,e.stars);return e.def>0?e.def*t:ga(gr(e.slot,e.name))?e.tier*8*t:0}function no(e){return e?e.vit*(1+.25*Math.max(0,e.stars)):0}function ro(e,t){return _r(e)?eo(t):to(t)+no(t)}function io(e,t){let n;for(let r of t){if(!n){n=r;continue}let t=[ro(e,r),r.tier,r.stars,+!!r.isEquipped],i=[ro(e,n),n.tier,n.stars,+!!n.isEquipped];for(let e=0;e<t.length;e++)if(t[e]!==i[e]){t[e]>i[e]&&(n=r);break}}return n}function ao(e){let t=new Set;for(let n of e.inventory)if(n.isEquipped){let e=gr(n.slot,n.name);_r(e)&&t.add(e)}if(t.size===0)return null;let n=gr(e.player.activeWeaponSlot);for(let e of t)if(e.toLowerCase()===n.toLowerCase())return e;for(let e of[j,k,A])for(let n of t)if(n.toLowerCase()===e.toLowerCase())return n;return null}function oo(e){return e===1?5:e===2?15:e===3?40:e===4?120:e===5?500:e<=10?1e3*(e-4)*2:e<=20?5e4*(e-9)*3:e<=35?5e6*(e-19)*2:e<=50?5e8*(e-34)*2:e<=70?5e10*(e-49)*3:Math.max(2e13,5e12*Math.max(1,e-69)*4)}var so=(()=>{let e={};for(let t of pr){e[t]=[];for(let n=1;n<=nt.length;n++){let r=_(g[Math.max(0,Math.min(g.length-1,Math.floor((n-1)*g.length/nt.length)))]),i=Math.ceil(oo(n)/10),a=_r(t)?`+${n*12} ATK`:`+${n*8} DEF, +${n*4} VIT`;e[t].push({name:ma(t,n),tier:n,slot:t,reqBar:r,reqQty:i,statPreview:a})}}return e})();Object.values(so).flat();function co(e,t){return(so[gr(e)]??[]).find(e=>e.tier===t)??null}function r(e,t,n,r,i=`GOLD`){return{id:e,name:t,description:n,rank:0,maxRank:10,baseCost:r,costMultiplier:1.5,costCurrency:i}}var uo=[r(`mining_yield`,`Resonant Ore Sieve`,`+1 additional ore per extraction`,200)],fo=[r(`smite_focus`,`Prism Focus`,`+5% Solar Smite damage per rank`,80,`FAITH`),r(`aegis_reserve`,`Barrier Lattice`,`+8% Max Shield per rank`,70,`FAITH`)],po=[{id:`phoenix_protocol`,name:`Phoenix Protocol`,description:`Restores 65% Max HP & 40% Shield instantly (35 Mana)`,type:`ACTIVE`,rank:1,maxRank:10,cooldownSeconds:60,cooldownRemaining:0,durationSeconds:0,durationRemaining:0,isActive:!1,costPoints:1,proficiencyXp:0},{id:`void_pulse`,name:`Void Pulse`,description:`Detonates a 300% attack pulse on the target (35 Mana)`,type:`ACTIVE`,rank:1,maxRank:10,cooldownSeconds:45,cooldownRemaining:0,durationSeconds:0,durationRemaining:0,isActive:!1,costPoints:1,proficiencyXp:0}],mo=[{id:`struggle_shield`,name:`Barrier Memory (SHIELD)`,description:`+2 Max Shield per 200 DMG taken per rank`,type:`PASSIVE_STRUGGLE`,rank:1,maxRank:10,cooldownSeconds:30,cooldownRemaining:0,durationSeconds:10,durationRemaining:0,isActive:!1,costPoints:1,proficiencyXp:0}];function H(e,t,n,r,i,a,o){return{id:e,title:t,desc:n,progress:0,target:r,isUnlocked:!1,isClaimed:!1,rewardGold:i,rewardDiamonds:a,category:o}}var ho=[H(`ach_kills_100`,`Centurion Slayer`,`Defeat 100 sector hostiles`,100,5e4,100,`COMBAT`),H(`ach_kills_1000`,`Abyssal Reaper`,`Defeat 1,000 sector hostiles`,1e3,5e6,500,`COMBAT`),H(`ach_kills_10000`,`Apex Annihilator`,`Defeat 10,000 sector hostiles`,1e4,1e8,2500,`COMBAT`),H(`ach_floor_25`,`Sector Breach`,`Breach and conquer Floor 25`,25,1e5,150,`EXPLORATION`),H(`ach_floor_50`,`Deep Expanse`,`Breach and conquer Floor 50`,50,1e7,1e3,`EXPLORATION`),H(`ach_floor_100`,`Singularity Horizon`,`Conquer the terminal Floor 100`,100,1e9,1e4,`EXPLORATION`),H(`ach_tamer_10`,`Alpha Wrangler`,`Tame 10 companion beasts`,10,5e5,250,`GENESIS`),H(`ach_tamer_25`,`Colossus Menagerie`,`Tame 25 companion beasts`,25,25e6,1500,`GENESIS`),H(`ach_necro_100`,`Undead Legion`,`Assemble an undead army of 100 minions`,100,2e6,500,`NECROMANCY`),H(`ach_necro_500`,`Apocalyptic Host`,`Reach the maximum army cap of 500 minions`,500,5e7,5e3,`NECROMANCY`),H(`ach_miner_500`,`Excavation Foreman`,`Extract 500 raw ores from veins`,500,25e4,200,`MINING`),H(`ach_miner_5000`,`Core Stripper`,`Extract 5,000 raw ores from veins`,5e3,1e7,2e3,`MINING`),H(`ach_herbs_50`,`Master Herbalist`,`Harvest 50 cellular medicinal herbs`,50,1e5,100,`HARVEST`),H(`ach_forge_5`,`Apprentice Blacksmith`,`Fabricate 5 cybernetic gear pieces`,5,25e3,50,`FORGING`),H(`ach_forge_50`,`Cybernetic Fabricator`,`Fabricate 50 cybernetic gear pieces`,50,1e6,500,`FORGING`),H(`ach_forge_200`,`Omega Artificer`,`Fabricate 200 cybernetic gear pieces`,200,5e7,3e3,`FORGING`),H(`ach_promo_2`,`Ascended Vanguard`,`Attain Promotion Rank 2`,2,5e5,300,`ASCENSION`),H(`ach_promo_5`,`Sovereign Commander`,`Attain Promotion Rank 5`,5,2e7,2e3,`ASCENSION`),H(`ach_promo_10`,`Immortal Apex`,`Attain Promotion Rank 10`,10,5e8,1e4,`ASCENSION`),H(`ach_gold_10m`,`Multi-Millionaire`,`Accumulate 10,000,000 Credits`,10,1e6,500,`ECONOMY`),H(`ach_gold_1t`,`Credit Overlord`,`Accumulate 1,000,000,000,000 Credits (1T)`,1e3,1e11,25e3,`ECONOMY`),H(`ach_kills_500`,`Battle-Hardened`,`Defeat 500 sector hostiles`,500,5e5,250,`COMBAT`),H(`ach_kills_50000`,`Endless Tide`,`Defeat 50,000 sector hostiles`,5e4,1e9,15e3,`COMBAT`),H(`ach_kills_100000`,`Legend of the Rim`,`Defeat 100,000 sector hostiles`,1e5,1e10,4e4,`COMBAT`),H(`ach_floor_5`,`First Descent`,`Reach Floor 5`,5,1e4,25,`EXPLORATION`),H(`ach_floor_75`,`The Long Dark`,`Reach Floor 75`,75,75e6,4e3,`EXPLORATION`),H(`ach_slayer_lvl_10`,`Guild Initiate`,`Reach Slayer Level 10`,10,2e5,100,`SLAYER`),H(`ach_slayer_lvl_50`,`Guild Master`,`Reach Slayer Level 50`,50,25e6,1500,`SLAYER`),H(`ach_slayer_lvl_100`,`Grandmaster of Contracts`,`Reach Slayer Level 100`,100,5e8,1e4,`SLAYER`),H(`ach_missions_10`,`Contract Runner`,`Complete 10 Slayer contracts`,10,3e5,150,`SLAYER`),H(`ach_missions_100`,`Guild Regular`,`Complete 100 Slayer contracts`,100,1e7,1e3,`SLAYER`),H(`ach_missions_1000`,`Bounty Legend`,`Complete 1,000 Slayer contracts`,1e3,25e7,7500,`SLAYER`),H(`ach_rerolls_25`,`Tactical Shuffle`,`Reroll contracts 25 times`,25,15e4,75,`AUTOMATION`),H(`ach_rerolls_250`,`Board Engineer`,`Reroll contracts 250 times`,250,5e6,600,`AUTOMATION`),H(`ach_diamonds_spent_100`,`Diamond Investor`,`Spend 100 diamonds on contract buy-outs`,100,4e5,100,`AUTOMATION`),H(`ach_diamonds_spent_5000`,`Guild Financier`,`Spend 5,000 diamonds on contract buy-outs`,5e3,2e7,2e3,`AUTOMATION`),H(`ach_tamer_50`,`Legendary Menagerie`,`Tame 50 companion beasts`,50,15e7,5e3,`GENESIS`),H(`ach_necro_250`,`Bone Sovereign`,`Command 250 minions at once`,250,15e6,2500,`NECROMANCY`),H(`ach_miner_25000`,`Sector Excavator`,`Extract 25,000 raw ores`,25e3,1e8,6e3,`MINING`),H(`ach_herbs_500`,`Apothecary Adept`,`Harvest 500 herbs`,500,2e6,400,`HARVEST`),H(`ach_herbs_5000`,`Botanical Overlord`,`Harvest 5,000 herbs`,5e3,6e7,4e3,`HARVEST`),H(`ach_forge_1000`,`Foundry Sovereign`,`Forge 1,000 equipment pieces`,1e3,2e8,8e3,`FORGING`),H(`ach_brew_25`,`Novice Alchemist`,`Brew 25 potions`,25,1e5,100,`ALCHEMY`),H(`ach_brew_250`,`Master Apothecary`,`Brew 250 potions`,250,8e6,900,`ALCHEMY`),H(`ach_gold_100m`,`War Chest`,`Accumulate 100,000,000 Credits`,100,5e6,1e3,`ECONOMY`),H(`ach_gold_1b`,`Billionaire Protocol`,`Accumulate 1,000,000,000 Credits`,1e3,5e7,3e3,`ECONOMY`),H(`ach_diamonds_100k`,`Diamond Reserve`,`Hold 100,000 diamonds`,100,3e6,1e3,`ECONOMY`),H(`ach_diamonds_1m`,`Crystal Monarch`,`Hold 1,000,000 diamonds`,1e3,8e7,1e4,`ECONOMY`),H(`ach_promo_15`,`Warlord Ascendant`,`Attain Promotion Rank 15`,15,2e9,2e4,`ASCENSION`),H(`ach_promo_20`,`Terminal Authority`,`Attain Promotion Rank 20`,20,1e10,5e4,`ASCENSION`),H(`ach_training_1000`,`Dojo Devotee`,`Purchase 1,000 total training levels`,1e3,5e6,500,`TRAINING`),H(`ach_training_100000`,`Apex Prodigy`,`Purchase 100,000 total training levels`,1e5,3e8,9e3,`TRAINING`),H(`ach_play_1h`,`First Shift`,`Play for 1 hour`,3600,2e5,100,`DEDICATION`),H(`ach_play_10h`,`Long Deployment`,`Play for 10 hours`,36e3,1e6,1e3,`DEDICATION`),H(`ach_play_100h`,`True IDLE Veteran`,`Play for 100 hours`,36e4,25e9,3e4,`DEDICATION`)];function go(e,t,n){if(t.length===0)return e;let r=new Set(e.map(n)),i=t.filter(e=>!r.has(n(e)));return i.length===0?e:[...e,...i.map(e=>({...e}))]}var _o=1.5;function es(e){return Math.max(100,Math.floor(90*Math.max(1,e)**2.3))}function ts(e,t){let n=Math.max(1,Math.min(100,t)),r=e*n**2.3*1.2**(n-1);return Number.isFinite(r)?r:Number.MAX_VALUE}function ns(e){return ts(100,e)}function rs(e){return ts(150,e)}function is(e){return Math.max(50,Math.floor(25*Math.max(1,e)**2.3))}function as(e){return is(e)}function os(e){let t=Math.max(1,e);return Math.max(500,Math.floor(5*(60*t*t+40*t)))}function ss(e){return os(e)}function cs(e){return es(e)}function ls(e){let t=Math.max(1,Math.min(100,e));return Math.max(50,Math.floor(40*t**7+10*t))}function us(e){return 2**(Math.max(1,Math.min(100,e))-1)}function ds(e){return es(e)}function fs(e){return 1+.1*(Math.max(1,e)-1)}function ps(e,t){return e.durationSeconds*fs(t)}function ms(e,t){return Math.max(5,e.cooldownSeconds*(1-.05*(Math.max(1,t)-1)))}function hs(e){return Math.max(1,1+Math.trunc(Math.max(0,e)**1.5/2))}function gs(e){return e<=0?0:2**(e-1)}function _s(e){return function(e){return Math.max(100,Math.floor(100*_o**+Math.max(0,Math.min(15,e))))}(e)}function ec(e){switch(e){case`berserk`:return 20;case`nanite_heal`:return 15;case`support_overclock`:return 30;case`mana_rampage`:return 25;case`aegis_bastion`:return 20;case`arcane_enchant`:return 25;case`phoenix_protocol`:case`void_pulse`:return 35;default:return 0}}function tc(e){let t=e.player.lvl,n=1+e.promotion.bonusPercent/100,r=0,a=!1,o=0,s=0,c=0,l=0,u=!1;for(let t of e.inventory){if(t.isEquipped){let e=t.slot;_r(e)?(a=!0,r+=eo(t)):ga(e)&&(o+=to(t),s+=no(t)),e===`Ring`&&(c=t.atk),e===`Amulet`&&(l=t.def)}if(!u){let e=t.name.toLowerCase();(e===`worldtree leaf`||e===`worldtree dew`)&&(u=!0)}}a||(r=2);let d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=!0;for(let t of fn){let n=e.training.nodes.find(e=>e.id===t);if(!n){b=!1;continue}n.level>=n.maxLevel&&(gn(n.id)===0||n.rank>=9)||(b=!1);let r=er(n.id,n.rank,n.level);switch(n.id){case`str_bonus`:d=r;break;case`luck_bonus`:f=r;break;case`vit_bonus`:p=r;break;case`int_bonus`:m=r;break;case`speed_bonus`:h=r;break;case`crit_bonus`:g=r;break;case`shield_bonus`:_=r;break;case`regen_bonus`:v=r;break;case`xp_bonus`:y=r}}let x=d*d,S=p*p,C=m*m,w=5+Math.min(f*f,100),T=(d===0?1:10+x)*n,ee=w*n,te=(p===0?1:10+S+s)*n,ne=(m===0?1:10+C)*n,re=e.talent.struggleDamageTaken,ie=0,ae=0,oe=0,se=0,E=0;for(let t of e.talent.struggleTalents)switch(t.id){case`struggle_hp`:ie=t.rank;break;case`struggle_def`:ae=t.rank;break;case`struggle_mana`:oe=t.rank;break;case`struggle_atk`:se=t.rank;break;case`struggle_shield`:E=t.rank}let ce=Math.max(1,e.talent.struggleHpThreshold),le=Math.max(1,e.talent.struggleArmorThreshold),ue=Math.max(1,e.talent.struggleManaThreshold),de=Math.max(1,e.talent.struggleAtkThreshold),fe=Math.max(1,e.talent.struggleShieldThreshold),pe=b,me=e=>gs(e),he=pe?re/ce*5*me(ie):0,ge=pe?re/le*1*me(ae):0,_e=pe?re/ue*3*me(oe):0,et=pe?re/de*2*me(se):0,tt=pe?re/fe*2*me(E):0,nt=!1,D=1,rt=!1,it=1;for(let t of e.talent.activeTalents)t.id===`berserk`&&(nt=t.isActive,D=Math.max(1,t.rank)),t.id===`arcane_enchant`&&(rt=t.isActive,it=Math.max(1,t.rank));let at=nt?1+.5*(1+.1*(D-1)):1,ot=nt?1+.35*(1+.1*(D-1)):1,st=rt?.25*(1+.1*(it-1)):0,ct=rt?.5*(1+.1*(it-1)):0,lt=0,ut=0;for(let t of e.armory.upgrades)t.id===`forge_quality`?lt=t.rank:t.id===`nano_reinforce`&&(ut=t.rank);let dt=(1+.12*lt)*(1+.1*ut),ft=r*dt*n,pt=(o+ge)*dt*n,mt=c*n,ht=l*n,O=(1+Math.min(.05*h,1))*at,gt=Math.max(0,Math.min(1,.124+w/100*.1+st+.005*g)),_t=1.85+ct,en=0,tn=0,nn=0;for(let t of e.essence.upgrades)t.id===`smite_overdrive`?en=t.rank:t.id===`smite_focus`?tn=t.rank:t.id===`aegis_reserve`&&(nn=t.rank);let rn=e.essence.smiteLevel*3*(1+.3*en)*(1+.05*tn),sn=0;for(let t of e.beasts.upgrades)if(t.id===`beast_tame_rate`){sn=t.rank;break}let un=.1+w/100+.05*sn,dn=u?1.01:1,pn=0,mn=0,_n=0,tr=0,nr=0,rr=0;for(let t of e.activeBuffs)switch(t.type){case`REGEN_HP`:pn+=t.value;break;case`REGEN_MANA`:mn+=t.value;break;case`SHIELD`:_n+=t.value;break;case`DAMAGE_REDUCTION`:tr+=t.value;break;case`LIFESTEAL`:nr+=t.value;break;case`HEAL_BOOST`:rr+=t.value}tr=Math.max(0,Math.min(.75,tr));let k=10+S+s,A=10+C,j=((40+5*k+10*t+25*p)*n+he)*dn,ir=(20+5*t)*n*(1+.05*_)*(1+.08*nn)+tt+j*_n,ar=(30+2*A+15*m)*n+_e,or=(T*1.2+ft+mt+rn+et)*O*ot*i(gt,_t),sr=1200+t*15+Math.trunc(ft*20)+Math.trunc(pt*20)+Math.trunc((mt+ht)*15+s*10),cr=j*.015*(1+.04*v)+j*pn,lr=5+ar*mn;return{str:T,intVal:ne,vit:te,luck:ee,atkSpeed:O,maxHp:j,maxShield:ir,maxMana:ar,weaponDmg:ft,armorDef:pt,lootChance:function(e){return an+.95*(hn(e,0,on)/on)}(f),tameChance:un,smiteBonus:rn,ringBonus:mt,dmgMultiplier:ot,critChance:gt,critDamage:_t,xpGain:1+.02*t+Math.min(cn*y,ln),physicalDamage:e.dev.oneShot?or*1e3:or,gearScore:sr,healthRegen:cr,shieldRegen:ir*.05*(1+.04*v),manaRegen:lr,damageReduction:tr,lifesteal:nr,healBoost:rr,struggleHpBonus:he,struggleDefBonus:ge,struggleManaBonus:_e,struggleAtkBonus:et,struggleShieldBonus:tt}}var nc=1e3,rc=100*nc,ic=rc,ac=`SUBTERRANEAN DRIFT.SUNKEN CAUSEWAY.ROOTWAY MAZE.CAVERN OF ECHOES.FLOODED MINE.MOSSGROVE HOLLOW.SPINE OF THE EARTH.BURIED CITADEL.PALE UNDERWORLD.DEEP ROOT ABYSS.EMBERFALL SHALLOWS.MOLTEN WORKS.CINDER GALLERIES.FURNACE DEEP.OBSIDIAN STEPS.ASH VEIL.MAGMA NERVE.SLAGHEAP SPIRAL.PYROCLAST BASIN.CALDERA THRONE.FROSTBITE PASS.GLACIER TEETH.SVALBARD VAULTS.ICEHOLLOW MARCH.RIMEFANG CAVERNS.WHITEOUT RIDGE.CRYPT OF SIGHING SNOW.PERMAFROST CORE.AURORA FISSURE.ETERNAL WINTER.OVERGROWN SPIRE.SPOREWOOD.THORNKEEPER'S GROVE.PETRIFIED JUNGLE.MOSS TEMPLE.ROT ROOT.SILVAN RELIQUARY.BLOOMFALL GARDEN.THOUSAND-LEAF LABYRINTH.HEARTWOOD SANCTUM.COLLAPSED SPRAWL.GLASS RECKONING.FALLEN TRANSIT.RUST CARAVAN.BROKEN MARKET.HOLLOW PLAZA.TOMB OF SIGNALS.CRUMBLING HIGHRISE.DERELICT SPIRE.DEADLINE TOWER.TIDEBREAK SHELF.SALTMAW TRENCH.CORAL LATTICE.ABYSSAL CURRENT.DROWNED ARCHIVE.KELPEN CATHEDRAL.MARIANA STAIR.PRESSURE VAULT.LEVIATHAN GRAVE.TRENCH OF WHISPERS.SERVO DEPTHS.ASSEMBLY CRYPT.GEARWORKS.PISTON HOLLOW.COOLANT RIVER.BATTERY FARM.FOUNDRY SPINE.CALIBRATION MAZE.REACTOR VEIN.TURBINE CORE.STATIC SHORES.NULL CAVERN.GLITCH GALLERY.ABSENCE CHAMBER.ANTIMATTER TRENCH.GRAVITY WELL.SILENCE FLOOR.UNWRITTEN HALL.ENTROPY STAIR.VOID ANCHOR.STARFALL LANDING.COMET CLOISTER.SOLAR AISLE.NEBULA GALLERY.ASTRAL FORUM.PULSAR CHAPEL.ORBITAL OSSUARY.CONSTELLATION VAULT.NOVA THRESHOLD.HELIOS PRIORY.EVENT HORIZON.SINGULARITY RIM.TIME FRACTURE.CAUSAL LOOP.RECURSION PIT.OMEGA GATE.LAST SANCTUM.THRONE OF ECHOES.TRUE IDLE.TERMINAL HORIZON`.split(`.`),oc=[{name:`Neon Perimeter`,zones:[`Entrance`,`Perimeter Walk`,`Checkpoint Nine`,`Vent Cluster`,`Signalfire Yard`,`Fallen Billboard`,`Rainline Alley`,`Neon Stacks`,`Warden's Round`,`Sector Boss Arena`]},{name:`Reactor Foundry`,zones:[`Intake`,`Slag Channel`,`Coolant Basin`,`Crucible Row`,`Piston Hall`,`Furnace Mouth`,`Overheat Gallery`,`Smelter Deep`,`Foundry Warden`,`Sector Boss Arena`]},{name:`Forgotten Caverns`,zones:[`Entrance`,`Collapsed Passage`,`Underground Lake`,`Ancient Ruins`,`Crystal Mines`,`Dark Tunnels`,`Abyssal Chamber`,`Lost Sanctuary`,`Guardian's Domain`,`Sector Boss Arena`]},{name:`Sunken Vaults`,zones:[`Floodgate`,`Tidal Stair`,`Drowned Hall`,`Briny Archive`,`Pressure Door`,`Air Pocket`,`Deep Cistern`,`Reliquary Cell`,`Drowned Warden`,`Sector Boss Arena`]},{name:`Fungal Hollow`,zones:[`Spore Gate`,`Rot Garden`,`Mycelium Lattice`,`Pale Bloom`,`Cap Forest`,`Fungal Deep`,`Choking Hollow`,`Root Nursery`,`Bloomkeeper`,`Sector Boss Arena`]},{name:`Bone Cathedral`,zones:[`Ossuary Steps`,`Rib Gallery`,`Femur Nave`,`Silent Choir`,`Marrow Crypt`,`Skull Vault`,`Sepulcher Deep`,`Relic Throne`,`Pale Hierarch`,`Sector Boss Arena`]},{name:`Rift Scar`,zones:[`Fracture Mouth`,`Static Edge`,`Glitch Shelf`,`Null Corridor`,`Gravity Notch`,`Echo Split`,`Unwritten Room`,`Falling Deep`,`Rift Warden`,`Sector Boss Arena`]},{name:`Obsidian Spires`,zones:[`Glass Approach`,`Shard Walk`,`Black Mirror Hall`,`Volcanic Stair`,`Smoke Landing`,`Molten Rift`,`Obsidian Heart`,`Smoldering Vault`,`Glass Sentinel`,`Sector Boss Arena`]},{name:`Machine Depths`,zones:[`Servo Gate`,`Conveyor Deep`,`Piston Gallery`,`Battery Garden`,`Gear Lattice`,`Coolant Fall`,`Assembly Crypt`,`Turbine Heart`,`Machine Warden`,`Sector Boss Arena`]},{name:`Guardian Sanctum`,zones:[`Outer Seal`,`Warden's Approach`,`Broken Oath`,`Hall of Names`,`Trial Grounds`,`Sanctum Step`,`Guardian's Antechamber`,`Sealed Court`,`Sanctum Warden`,`Sector Boss Arena`]}];function sc(e,t,n){return Math.max(t,Math.min(n,Math.trunc(e)))}function cc(e){return sc(e,1,rc)}function lc(e){let t=cc(e),n=t-1,r=Math.floor(n/nc)+1,i=Math.floor(n%nc/100)+1,a=Math.floor(n%100/10)+1,o=n%10+1,s;s=o===10?a<10?`ZONE_BOSS`:i<10?`SECTOR_GUARDIAN`:`FLOOR_GUARDIAN`:`ENCOUNTER`;let c=String(o).padStart(2,`0`),l=s===`ENCOUNTER`?`ENCOUNTER ${c}`:s.replace(`_`,` `);return{index:t,floor:r,sector:i,zone:a,encounter:o,tier:s,encounterCode:c,label:l}}function uc(e,t,n,r){let i=sc(e,1,100),a=sc(t,1,10),o=sc(n,1,10),s=sc(r,1,10);return(i-1)*nc+(a-1)*100+(o-1)*10+s}function dc(e){return uc(e,1,1,1)}function fc(e){return lc(e).tier}function pc(e){return lc(e).floor}function mc(e){return lc(e).sector}function hc(e){return lc(e).zone}function gc(e){return 1+(cc(e)-1)/nc}function _c(e){return ac[sc(e,1,100)-1]}function el(e,t){return function(e,t){let n=sc(e,1,100),r=sc(t,1,10);return oc[(((n-1)*3+(r-1))%oc.length+oc.length)%oc.length]}(e,t).name}function tl(e){return 1}var nl=288e5,rl=.65,il=1.5,al=1.4,ol=1.2,sl=.5,cl=ic/nc,ll=[`Skeleton`,`Bone Mage`,`Dread Knight`,`Bone Lich`,`Bone Wyrm`,`Soul Reaper`,`Void Herald`],ul=[`Cave Rat`,`Goblin Scout`,`Crypt Spider`,`Skeletal Raider`,`Bandit Marauder`,`Dungeon Ogre`,`Shadow Wraith`,`Infernal Hound`,`Stone Golem`,`Dark Sorcerer`,`Abyssal Drake`,`Void Fiend`],dl=[`Broodmother Spider`,`Goblin King Gorm`,`Bone Dragon Malgok`,`Overlord of Embers`,`Arch-Lich Valok`,`Hydra of the Deeps`,`Void Reaver Titan`,`Grand Patriarch Xur`,`Chronos Singularity`,`Omega Prime Sovereign`],fl=[`Ossuary Warden`,`Tidebound Sentinel`,`Forge Custodian`,`Rimekeeper`,`Rootbound Colossus`,`Circuit Prelate`,`Glass Arbiter`,`Null Warden`,`Starforged Keeper`,`Threshold Guardian`],pl=[`Drift Sovereign`,`Ember Tyrant`,`Winter Monarch`,`Verdant Usurper`,`Ruin Marshal`,`Abyssal Sovereign`,`Machine Regent`,`Void Emperor`,`Celestial Imperator`,`Horizon Absolute`],ml=[`Novice Vanguard`,`Ironbound Warden`,`Crypt Cleaver`,`Aether Sentinel`,`Dawnbreaker`,`Void Sovereign`,`Abyssal Juggernaut`,`Eclipse Titan`,`Solar Warlord`,`Apex Immortal`,`Storm Herald`,`Rift Strider`,`Obsidian Marshal`,`Crimson Arbiter`,`Nova Ascendant`,`Eternal Sentinel`,`Starforged Champion`,`Dread Colossus`,`Celestial Overlord`,`Singularity Prime`],hl=nc/100;function gl(e,t=0){let n=_l(e),r=function(e,t){if(!isFinite(t)||t<=0)return 1;let n=t/function(e){let t=_l(e,`ENCOUNTER`),n=(t.maxHp+t.maxShield)/6,r=t.damage*30;return Math.max(1,n*r)}(e);return n<=1?1:Math.min(function(e){let t=gc(ic);return Math.min(2.5,1+.04*(Math.max(1,Math.min(t,e))-1))}(gc(e)),n**.5)}(e,t);if(r<=1)return n;let i=n.maxHp*r,a=n.maxShield*r;return{...n,hp:i,maxHp:i,shield:a,maxShield:a,damage:n.damage*r}}function _l(e,t){let n=Math.max(1,Math.min(ic,e)),r=fc(n),i=lc(n),a=i.floor,o=i.sector,s=i.zone,c=gc(n),l;switch(r){case`ENCOUNTER`:l=ul[(n-1)%ul.length];break;case`ZONE_BOSS`:l=dl[(a+s-1)%dl.length];break;case`SECTOR_GUARDIAN`:l=fl[(a+o-1)%fl.length];break;case`FLOOR_GUARDIAN`:l=pl[(a-1)%pl.length];break;default:l=ul[0]}let u=(55*1.15**(c-1)+c*20)*(r===`ENCOUNTER`?1:r===`ZONE_BOSS`?4:r===`SECTOR_GUARDIAN`?6:r===`FLOOR_GUARDIAN`?8:1)*il,d=7*1.11**(c-1)+c*2.8,f=c>5,p=f?al:1,m=f?ol:1,h=d*(r===`ENCOUNTER`?1:r===`ZONE_BOSS`?2.5:r===`SECTOR_GUARDIAN`?2.8:r===`FLOOR_GUARDIAN`?3:1)*il*p,g=r!==`ENCOUNTER`,_=g?u*.35:c>3?u*.18:0,v=function(e){let t=gc(rc),n=Math.max(1,Math.min(t,e));return n<=1?2:n<=2?2.5:2.5*1.155**(n-2)}(c),y=r===`ENCOUNTER`?1:r===`ZONE_BOSS`?5:r===`SECTOR_GUARDIAN`?8:r===`FLOOR_GUARDIAN`?12:1,b=8*c*v*y/hl,x=15*c*(g?4:1)/hl,S=Math.max(1.5,c*2.2)*m;return{name:l,lvl:Math.max(1,Math.ceil(c)),hp:u,maxHp:u,shield:_,maxShield:_,damage:h,armor:S,tag:g?`BOSS`:`Normal`,isBoss:g,goldReward:Math.max(1,Math.min(5e10,Math.round(b))),xpReward:Math.max(1,Math.round(x)),killsRequired:tl(n)}}function eu(e,t,n=1.5){return Math.floor(e*n**+t)}function tu(e){return cs(e)}function nu(e){let t=e.toLowerCase();return ll.find(e=>e.toLowerCase()===t)??`Skeleton`}function ru(e){switch(nu(e)){case`Bone Mage`:return 8;case`Dread Knight`:return 16;case`Bone Lich`:return 35;case`Bone Wyrm`:return 55;case`Soul Reaper`:return 85;case`Void Herald`:return 130;default:return 4}}function iu(e){switch(nu(e)){case`Bone Mage`:return 25;case`Dread Knight`:return 50;case`Bone Lich`:return 100;case`Bone Wyrm`:return 150;case`Soul Reaper`:return 220;case`Void Herald`:return 320;default:return 10}}function au(e){return ml[e-1]??`Apex Rank ${e}`}var ou=[`Stone`,`Coal`,`Copper Ore`,`Iron Ore`,`Tin Ore`,`Silver Ore`,`Gold Ore`,`Quartz`,`Diamond`,`Emerald`,`Ruby`,`Sapphire`,`Lapis Lazuli`,`Redstone`,`Obsidian`,`Platinum Ore`,`Titanium Ore`,`Cobalt Ore`,`Uranium Ore`,`Mithril Ore`],su=[`Healing Herb`,`Lesser Healing Herb`,`Mana Herb`,`Antidote Herb`,`Vitality Herb`,`Spirit Grass`,`Moonshade Herb`,`Sunroot Herb`,`Silverleaf Herb`,`Windwhisper Grass`,`Bloodroot`,`Frostbloom`,`Emberleaf`,`Dreamer's Sage`,`Golden Ginseng`,`Moonlight Blossom`,`Sacred Lotus`,`Mandrake Root`,`Spiritbloom`,`Worldtree Leaf`],cu=new Map(ou.map((e,t)=>[e.toLowerCase(),t+1])),lu=new Map(su.map((e,t)=>[e.toLowerCase(),t+1])),uu={felweed:`healing herb`,moonflower:`moonlight blossom`,starbloom:`spiritbloom`,voidcap:`worldtree leaf`,"obsidian ore":`obsidian`};function du(e,t){if(Number.isNaN(t)||t<=0)return 0;if(!Number.isFinite(t))return Number.MAX_VALUE;let n=t*function(e){let t=e.toLowerCase(),n=uu[t]??t;return 12*(cu.get(n)??lu.get(n)??1)}(e);return Number.isFinite(n)?n:Number.MAX_VALUE}var fu=(e,t,n,r,i,a,o,s)=>({id:e,title:t,desc:n,period:r,metric:i,target:a,rewardGold:o,rewardDiamonds:s}),pu=[fu(`qd_purge_250`,`Sector Purge`,`Defeat 250 sector hostiles.`,`DAILY`,`kills`,250,25e5,250),fu(`qd_ore_40`,`Ore Detail`,`Extract 40 ores from mining veins.`,`DAILY`,`ores`,40,15e5,150),fu(`qd_herb_40`,`Herb Detail`,`Harvest 40 medicinal herbs.`,`DAILY`,`herbs`,40,15e5,150),fu(`qd_contract_5`,`Guild Shift`,`Complete 5 Slayer contracts.`,`DAILY`,`slayerMissions`,5,3e6,300),fu(`qd_breed_2`,`Genesis Sampling`,`Tame 2 companion beasts.`,`DAILY`,`beasts`,2,2e6,200),fu(`qd_floor_3`,`Forward Push`,`Unlock 3 new sectors.`,`DAILY`,`maxFloor`,3,4e6,400)],mu=[fu(`qw_kills_2500`,`Weekly Attrition`,`Defeat 2,500 sector hostiles.`,`WEEKLY`,`kills`,2500,4e7,2e3),fu(`qw_ore_500`,`Bulk Extraction`,`Extract 500 ores.`,`WEEKLY`,`ores`,500,25e6,1200),fu(`qw_forge_25`,`Production Quota`,`Forge 25 equipment pieces.`,`WEEKLY`,`forged`,25,3e7,1500),fu(`qw_contract_40`,`Guild Week`,`Complete 40 Slayer contracts.`,`WEEKLY`,`slayerMissions`,40,5e7,2500),fu(`qw_floor_15`,`Deep Advance`,`Unlock 15 new sectors.`,`WEEKLY`,`maxFloor`,15,6e7,3e3),fu(`qw_play_3600`,`Field Hours`,`Spend 1 hour of active play.`,`WEEKLY`,`playSeconds`,3600,2e7,1e3)],hu=[fu(`qm_kills_25000`,`Monthly Carnage`,`Defeat 25,000 sector hostiles.`,`MONTHLY`,`kills`,25e3,75e7,2e4),fu(`qm_forge_200`,`Industrial Month`,`Forge 200 equipment pieces.`,`MONTHLY`,`forged`,200,5e8,15e3),fu(`qm_brew_200`,`Alchemy Month`,`Brew 200 potions.`,`MONTHLY`,`brewed`,200,5e8,15e3),fu(`qm_promo_3`,`Career Ascent`,`Earn 3 promotion ranks.`,`MONTHLY`,`promotions`,3,9e8,25e3),fu(`qm_contract_500`,`Guild Dynasty`,`Complete 500 Slayer contracts.`,`MONTHLY`,`slayerMissions`,500,1e9,3e4),fu(`qm_floor_60`,`Sector Sovereignty`,`Unlock 60 new sectors.`,`MONTHLY`,`maxFloor`,60,12e8,35e3)],gu=[fu(`qr_kills_100`,`Bounty Loop`,`Defeat 100 hostiles. Repeatable.`,`REPEATED`,`kills`,100,5e5,50),fu(`qr_ore_100`,`Ore Circuit`,`Extract 100 ores. Repeatable.`,`REPEATED`,`ores`,100,35e4,35),fu(`qr_herb_100`,`Herb Circuit`,`Harvest 100 herbs. Repeatable.`,`REPEATED`,`herbs`,100,35e4,35),fu(`qr_forge_10`,`Forge Cycle`,`Forge 10 equipment pieces. Repeatable.`,`REPEATED`,`forged`,10,6e5,60),fu(`qr_contract_10`,`Contract Cycle`,`Complete 10 Slayer contracts. Repeatable.`,`REPEATED`,`slayerMissions`,10,8e5,80),fu(`qr_reroll_25`,`Guild Favour`,`Reroll 25 Slayer contracts. Repeatable.`,`REPEATED`,`rerolls`,25,4e5,40)],_u=[...pu,...mu,...hu,...gu],ed=new Map(_u.map(e=>[e.id,e]));function td(e){return ed.get(e)}function nd(e){switch(e){case`DAILY`:return pu;case`WEEKLY`:return mu;case`MONTHLY`:return hu;case`REPEATED`:return gu}}function rd(e=Date.now()){let t=new Date(e);return Math.floor((e-t.getTimezoneOffset()*6e4)/864e5)}var id=e=>Math.max(0,Math.min(0x7fffffff,Math.trunc(e)));function ad(e,t){switch(t){case`ach_first_blood`:case`ach_kills_100`:case`ach_kills_500`:case`ach_kills_1000`:case`ach_kills_10000`:case`ach_kills_50000`:case`ach_kills_100000`:return id(e.lifetime.totalKills);case`ach_floor_5`:case`ach_floor_10`:case`ach_floor_25`:case`ach_floor_50`:case`ach_floor_75`:case`ach_floor_100`:return pc(e.player.maxStageIndex);case`ach_tamer`:case`ach_tamer_10`:case`ach_tamer_25`:case`ach_tamer_50`:return id(Math.max(0,e.lifetime.beastsTamed)+1);case`ach_necro`:case`ach_necro_100`:case`ach_necro_250`:case`ach_necro_500`:return e.necro.army.reduce((e,t)=>e+t.count,0);case`ach_miner`:case`ach_miner_500`:case`ach_miner_5000`:case`ach_miner_25000`:return id(e.lifetime.oresMined);case`ach_herbs_50`:case`ach_herbs_500`:case`ach_herbs_5000`:return id(e.lifetime.herbsHarvested);case`ach_forge_5`:case`ach_forge_50`:case`ach_forge_200`:case`ach_forge_1000`:return id(e.lifetime.forged);case`ach_brew_25`:case`ach_brew_250`:return id(e.lifetime.brewed);case`ach_slayer_lvl_10`:case`ach_slayer_lvl_50`:case`ach_slayer_lvl_100`:return e.slayer.lvl;case`ach_missions_10`:case`ach_missions_100`:case`ach_missions_1000`:return id(e.lifetime.slayerMissions);case`ach_rerolls_25`:case`ach_rerolls_250`:return id(e.lifetime.rerolls);case`ach_diamonds_spent_100`:case`ach_diamonds_spent_5000`:return id(e.lifetime.diamondsSpent);case`ach_promo_2`:case`ach_promo_5`:case`ach_promo_10`:case`ach_promo_15`:case`ach_promo_20`:return e.promotion.tier;case`ach_gold_10m`:case`ach_gold_100m`:case`ach_gold_1b`:return id(e.player.gold/1e6);case`ach_gold_1t`:return id(e.player.gold/1e9);case`ach_diamonds_100k`:case`ach_diamonds_1m`:return id(e.player.diamonds/1e3);case`ach_training_1000`:case`ach_training_100000`:return e.training.nodes.reduce((e,t)=>e+er(t.id,t.rank,t.level),0);case`ach_play_1h`:case`ach_play_10h`:case`ach_play_100h`:return id(e.lifetime.playTimeSeconds);default:return 0}}function od(e){for(let t of e.achievements){if(t.isUnlocked)continue;let n=Math.min(ad(e,t.id),t.target);t.progress=n,n>=t.target&&(t.isUnlocked=!0)}}var sd={directMissingHpPct:0,directMissingManaPct:0,directMaxHpPct:0,cleanseNegatives:!1,regenHpPctPerSec:0,regenManaPctPerSec:0,regenDurationSec:0,shieldPctMaxHp:0,shieldDurationSec:0,damageReductionPct:0,damageReductionDurationSec:0,lifestealPct:0,lifestealDurationSec:0,healBoostPct:0,healBoostDurationSec:0,grantsPermanentMaxHpWhileCarried:!1},cd=e=>({...sd,...e}),ld=[cd({name:`Minor Health Flask`,herb:`Healing Herb`,herbCost:4,effectDesc:`Restores 5% of current missing HP.`,directMissingHpPct:.05}),cd({name:`Lesser Health Draught`,herb:`Lesser Healing Herb`,herbCost:4,effectDesc:`Restores 10% of current missing HP.`,directMissingHpPct:.1}),cd({name:`Mana Infusion Tonic`,herb:`Mana Herb`,herbCost:4,effectDesc:`Restores 25% of current missing mana.`,directMissingManaPct:.25}),cd({name:`Cleansing Antidote`,herb:`Antidote Herb`,herbCost:5,effectDesc:`Cleanses negative status and restores 5% Max HP.`,cleanseNegatives:!0,directMaxHpPct:.05}),cd({name:`Vitality Elixir`,herb:`Vitality Herb`,herbCost:5,effectDesc:`Restores 15% missing HP, +2.5% max HP/s regen for 15s.`,directMissingHpPct:.15,regenHpPctPerSec:.025,regenDurationSec:15}),cd({name:`Spirit Grass Philter`,herb:`Spirit Grass`,herbCost:5,effectDesc:`Restores 20% missing HP, +4% max mana/s regen for 12s.`,directMissingHpPct:.2,regenManaPctPerSec:.04,regenDurationSec:12}),cd({name:`Moonshade Concoction`,herb:`Moonshade Herb`,herbCost:6,effectDesc:`Restores 25% missing HP, +12% max HP shield for 15s.`,directMissingHpPct:.25,shieldPctMaxHp:.12,shieldDurationSec:15}),cd({name:`Sunroot Extract`,herb:`Sunroot Herb`,herbCost:6,effectDesc:`Restores 30% missing HP, +1.5% max mana/s regen for 12s.`,directMissingHpPct:.3,regenManaPctPerSec:.015,regenDurationSec:12}),cd({name:`Silverleaf Cordial`,herb:`Silverleaf Herb`,herbCost:6,effectDesc:`Restores 35% missing HP, reduces incoming damage by 6% for 14s.`,directMissingHpPct:.35,damageReductionPct:.06,damageReductionDurationSec:14}),cd({name:`Windwhisper Brew`,herb:`Windwhisper Grass`,herbCost:7,effectDesc:`Restores 40% missing HP, +5% max mana/s regen for 12s.`,directMissingHpPct:.4,regenManaPctPerSec:.05,regenDurationSec:12}),cd({name:`Bloodroot Restorative`,herb:`Bloodroot`,herbCost:7,effectDesc:`Restores 45% missing HP, 8% damage dealt back as HP for 10s.`,directMissingHpPct:.45,lifestealPct:.08,lifestealDurationSec:10}),cd({name:`Frostbloom Draught`,herb:`Frostbloom`,herbCost:7,effectDesc:`Restores 50% missing HP, reduces incoming damage by 8% for 14s.`,directMissingHpPct:.5,damageReductionPct:.08,damageReductionDurationSec:14}),cd({name:`Emberleaf Tincture`,herb:`Emberleaf`,herbCost:8,effectDesc:`Restores 55% missing HP, increases healing received by 10% for 12s.`,directMissingHpPct:.55,healBoostPct:.1,healBoostDurationSec:12}),cd({name:`Dreamer's Balm`,herb:`Dreamer's Sage`,herbCost:8,effectDesc:`Restores 20% missing HP and 20% missing mana, +3% max mana/s for 10s.`,directMissingHpPct:.2,directMissingManaPct:.2,regenManaPctPerSec:.03,regenDurationSec:10}),cd({name:`Golden Ginseng Panacea`,herb:`Golden Ginseng`,herbCost:8,effectDesc:`Restores 70% missing HP, +6% max HP/s regen for 18s.`,directMissingHpPct:.7,regenHpPctPerSec:.06,regenDurationSec:18}),cd({name:`Moonlight Blossom Philter`,herb:`Moonlight Blossom`,herbCost:9,effectDesc:`Restores 75% missing HP, +7% max mana/s regen for 16s.`,directMissingHpPct:.75,regenManaPctPerSec:.07,regenDurationSec:16}),cd({name:`Sacred Lotus Ambrosia`,herb:`Sacred Lotus`,herbCost:9,effectDesc:`Restores 85% missing HP, +18% max HP shield for 20s.`,directMissingHpPct:.85,shieldPctMaxHp:.18,shieldDurationSec:20}),cd({name:`Mandrake Elixir`,herb:`Mandrake Root`,herbCost:9,effectDesc:`Restores 90% missing HP, +8% max mana/s for 18s, reduces damage by 10% for 14s.`,directMissingHpPct:.9,regenManaPctPerSec:.08,regenDurationSec:18,damageReductionPct:.1,damageReductionDurationSec:14}),cd({name:`Spiritbloom Nectar`,herb:`Spiritbloom`,herbCost:10,effectDesc:`Restores 95% missing HP and 25% missing mana, +9% max HP/s for 20s.`,directMissingHpPct:.95,directMissingManaPct:.25,regenHpPctPerSec:.09,regenDurationSec:20}),cd({name:`Worldtree Dew`,herb:`Worldtree Leaf`,herbCost:10,effectDesc:`Restores 100% missing HP and 40% missing mana, +10% max mana/s for 20s. Grants +1% Max HP permanently while carried in inventory.`,directMissingHpPct:1,directMissingManaPct:.4,regenManaPctPerSec:.1,regenDurationSec:20,grantsPermanentMaxHpWhileCarried:!0})];function ud(e){let t=e.toLowerCase();return ld.find(e=>e.name.toLowerCase()===t)}ld.filter(function(e){return e.directMissingHpPct>0||e.directMaxHpPct>0||e.regenHpPctPerSec>0}),ld.filter(function(e){return e.directMissingManaPct>0||e.regenManaPctPerSec>0});var dd=(e,t,n,r,i={})=>({day:e,gold:t,diamonds:n,faith:0,bones:0,potionName:``,potionCount:0,title:r,...i}),fd=[dd(1,1e8,1e5,`Vanguard Starter`),dd(2,5e8,25e4,`Recon Bounty`),dd(3,25e8,75e4,`War Chest`),dd(4,15e9,25e5,`Sector Cache`),dd(5,8e10,1e7,`Strike Fund`),dd(6,35e10,35e6,`Armory Reserve`),dd(7,1e12,1e8,`Apex Grand Jackpot`)],pd=Array.from({length:30},(e,t)=>{let n=t+1,r,i;if(n===7)return dd(7,1e11,15e6,`Week 1 Imperial Cache`,{faith:1e6,bones:1e6,potionName:`Vitality Elixir`,potionCount:50});if(n===14)return dd(14,5e11,5e7,`Fortnight Sovereign Treasury`,{faith:3e6,bones:3e6,potionName:`Moonshade Concoction`,potionCount:75});if(n===21)return dd(21,15e11,15e7,`Three-Week Royal Bounty`,{faith:75e5,bones:75e5,potionName:`Sacred Lotus Ambrosia`,potionCount:100});if(n===30)return dd(30,1e13,1e9,`Apex Grandmaster Trove`,{faith:2e7,bones:2e7,potionName:`Worldtree Dew`,potionCount:200});r=n<7?1e8*n*n:n<14?1e10+(n-7)*4e10:n<21?15e10+(n-14)*12e10:1e12+(n-21)*8e11,i=n<7?1e5+(n-1)*15e4:n<14?15e5+(n-7)*3e6:n<21?25e6+(n-14)*15e6:1e8+(n-21)*8e7;let a=1e5+n*15e4,o=1e5+n*15e4,s=n%5==0?[`Vitality Elixir`,25]:n%5==1?[`Mana Infusion Tonic`,25]:n%5==2?[`Moonshade Concoction`,30]:n%5==3?[`Sacred Lotus Ambrosia`,30]:[`Worldtree Dew`,20];return dd(n,r,i,`Day ${n} Royal Supply`,{faith:a,bones:o,potionName:s[0],potionCount:s[1]})});function md(e){return e.sprint7ClaimedDays>=7?1:e.sprint7ClaimedDays+1}function hd(e){return e.calendar30ClaimedDays>=30?1:e.calendar30ClaimedDays+1}function gd(e=Date.now()){let t=-new Date(e).getTimezoneOffset()*6e4;return Math.floor((e+t)/864e5)}function _d(e=Date.now()){let t=new Date(e),n=new Date(t.getFullYear(),t.getMonth(),t.getDate()+1,0,0,0,0);return Math.max(0,n.getTime()-e)}function ef(e){let t=Math.max(0,Math.floor(e/1e3)),n=Math.floor(t/3600),r=Math.floor(t%3600/60),i=t%60,a=e=>String(e).padStart(2,`0`);return`${a(n)}h ${a(r)}m ${a(i)}s`}function tf(e,t=Date.now()){return e.lastSprintClaimEpochDay!==gd(t)}function nf(e,t=Date.now()){return e.lastCalendarClaimEpochDay!==gd(t)}var rf=e({ANY_HOSTILE:()=>af,KILL_COUNTS:()=>of,LEVELS_PER_BONUS_POINT:()=>10,MAX_REROLL_CHARGES:()=>5,MAX_TASKS:()=>10,REROLL_CHARGES_PER_COMPLETION:()=>1,REROLL_PITY:()=>3,SLOT_INHERIT:()=>-1,bonusGoldPercent:()=>uf,bonusPoints:()=>lf,contractXp:()=>pf,diamondCompletionCost:()=>mf,killCountPool:()=>sf,matchesTarget:()=>cf,maxTasksForLevel:()=>ep,maxTierRankForLevel:()=>np,nextBonusPointLevel:()=>_f,nextRerollCost:()=>gf,nextTaskSlotLevel:()=>tp,rerollGoldCost:()=>hf,rollBonusRewards:()=>rp,scaledGold:()=>ff,scaledPoints:()=>df,tierIdForRank:()=>ip}),af=`Any Hostile`,of=[5,7,11,25,50,111,333,777,1111];function sf(e){return e>=24?[333,777,1111]:e>=8?[25,50,111,333]:[5,7,11,25]}function cf(e,t){let n=e.trim();return n===``||n.toLowerCase()===`any hostile`||n.toLowerCase()===t.trim().toLowerCase()}function lf(e){return Math.floor((Math.max(1,e)-1)/10)}function uf(e){return(Math.max(1,e)-1)*2}function df(e,t){return e+lf(t)}function ff(e,t){return Math.trunc(e*(100+uf(t))/100)}function pf(e){return Math.trunc(100*(1+Math.max(0,e)*.25))}function mf(e,t){let n=2+Math.floor(Math.max(0,e)/3)+Math.floor(Math.max(1,t)/25);return Math.max(2,Math.min(500,n))}function hf(e,t){let n=(10+Math.max(1,e)*2)*2**Math.max(0,Math.min(6,t));return Math.max(10,Math.min(5e6,Math.trunc(n)))}function gf(e,t,n){return t>0?0:hf(e,n)}function _f(e){return(lf(e)+1)*10+1}function ep(e){return Math.max(1,Math.min(10,e))}function tp(e){return e>=10?null:Math.max(1,e)+1}function np(e){let t=Math.max(1,e);return Math.max(0,Math.min(D()-1,t-1))}function rp(e,t,n=Math.random,r=!1){if(e<8)return{diamonds:0,faith:0,bones:0,extraGold:0};let i=e-7,a=0,o=0,s=0,c=0,l=Math.floor(n()*4);return l===0?(a=Math.max(1,i*2),e>=16&&(c=Math.trunc(t*.4))):l===1?(o=Math.max(10,i*25),e>=16&&(a=Math.max(1,i))):l===2?(s=Math.max(10,i*20),e>=16&&(a=Math.max(1,i))):(c=Math.trunc(t*.5*(1+i*.05)),a=Math.max(1,i)),e>=25&&(a=Math.max(a,i*3),o=Math.max(o,i*30),s=Math.max(s,i*25)),r&&(a=Math.max(a,i*3+2),o=Math.max(o,i*25),s=Math.max(s,i*20)),{diamonds:a,faith:o,bones:s,extraGold:c}}function ip(e){return it(e)??`F-`}var ap=1e5,op=1e13,sp=[0,30,50,75],cp=(e,t,n)=>Math.max(t,Math.min(n,e)),U=(e,t,n)=>cp(Math.trunc(Number.isFinite(e)?e:t),t,n),lp=e=>Number.isFinite(e)&&e>0?e:0,up=/[_-](\d+)$/;function dp(e){return e.map(e=>({...e,rank:U(e.rank,0,e.maxRank),cooldownRemaining:lp(e.cooldownRemaining),durationRemaining:lp(e.durationRemaining),proficiencyXp:Math.max(0,Math.trunc(e.proficiencyXp||0))}))}function fp(e){return e.map(e=>({...e,rank:U(e.rank,0,e.maxRank)}))}function pp(e){let t=JSON.parse(JSON.stringify(e));t.meta.savedWallMs=lp(t.meta.savedWallMs),t.meta.savedElapsedMs=lp(t.meta.savedElapsedMs),t.meta.bootCount=Math.max(0,Math.trunc(t.meta.bootCount||0));let n=typeof t.meta.playerName==`string`?t.meta.playerName.trim().slice(0,24):``;t.meta.playerName=n||`Commander`,t.meta.nextId=Math.max(function(e){let t=99;for(let n of e.logs)t=Math.max(t,n.id);let n=e=>{for(let n of e){let e=up.exec(n);if(e){let n=Number(e[1]);Number.isFinite(n)&&(t=Math.max(t,n))}}};return n(e.inventory.map(e=>e.id)),n(e.beasts.beasts.map(e=>e.id)),n(e.necro.army.map(e=>e.id)),Math.max(t+1,Number(e.meta.nextId)||0,100)}(e),100);let r=t.player;r.lvl=U(r.lvl,1,100),r.xp=Math.max(0,Math.trunc(r.xp||0)),r.gold=Math.max(0,Math.trunc(r.gold||0)),r.diamonds=Math.max(0,Math.trunc(r.diamonds||0)),r.hp=lp(r.hp),r.shield=lp(r.shield),r.mana=lp(r.mana),r.maxStageIndex=U(r.maxStageIndex,1,ap),r.stageIndex=U(r.stageIndex,1,r.maxStageIndex);let i=tl(r.stageIndex);r.killsInStage=U(r.killsInStage,0,i),r.recoverLeft=cp(Number.isFinite(r.recoverLeft)?r.recoverLeft:0,0,3),r.failuresInRow=Math.max(0,Math.trunc(r.failuresInRow||0)),r.combatSpeed=m(r.combatSpeed,r.lvl);let a=new Set;t.inventory=t.inventory.map(e=>{if(!(e.category===`Equipment`||_a(e)||hr?.[e.name]))return e;let t=gr(e.slot,e.name),n=hr?.[e.name],r=_r(t),i=r?e.atk>0?e.atk:e.tier*12:0,o=r?0:e.def>0?e.def:e.tier*8,s=r?0:e.vit>0?e.vit:e.tier*4,c=r?`+${Math.trunc(i)} ATK`:`+${Math.trunc(o)} DEF, +${Math.trunc(s)} VIT`,l=e.isEquipped&&!a.has(t.toLowerCase());return l&&a.add(t.toLowerCase()),{...e,name:n?t:e.name,slot:t,atk:i,def:o,vit:s,statDesc:c,isEquipped:l}});let o=ao?.(t),s=gr(r.activeWeaponSlot,``);t.player.activeWeaponSlot=o??(_r(s)?s:`Blade`);let c=gl(r.stageIndex,0),l=t.monster;!l||l.hp<=0||l.maxHp<=0||l.lvl!==c.lvl||l.isBoss!==c.isBoss?t.monster=c:(l.hp=cp(l.hp,0,l.maxHp),l.shield=cp(l.shield||0,0,Math.max(0,l.maxShield||0)));let u=t.potionSettings;u.hpAutoThresholdPct=sp.includes(u.hpAutoThresholdPct)?u.hpAutoThresholdPct:0,u.mpAutoThresholdPct=sp.includes(u.mpAutoThresholdPct)?u.mpAutoThresholdPct:0,u.selectedHpPotion=ud(u.selectedHpPotion)?u.selectedHpPotion:`Minor Health Flask`,u.selectedMpPotion=ud(u.selectedMpPotion)?u.selectedMpPotion:`Mana Infusion Tonic`,t.activeBuffs=t.activeBuffs.filter(e=>e.durationRemaining>0),t.dev.gameSpeed=U(t.dev.gameSpeed,1,100);let d=t.necro;d.lvl=U(d.lvl,1,100),d.xp=Math.max(0,Math.trunc(d.xp||0)),d.boneEssence=Math.max(0,Math.trunc(d.boneEssence||0));let f=500;d.army=d.army.reduce((e,t)=>{if(f<=0)return e;let n=U(t.count,1,f);return f-=n,e.push({...t,count:n,lvl:U(t.lvl,1,100)}),e},[]),d.upgrades=fp(d.upgrades);let p=t.harvest;p.farmingLvl=U(p.farmingLvl,1,100),p.miningLvl=U(p.miningLvl,1,100),p.farmingXp=lp(p.farmingXp),p.miningXp=lp(p.miningXp),p.autoCollectUnlocked=!!p.autoCollectUnlocked||p.farmingLvl>=10||p.miningLvl>=10;let h=0,g=1+Math.floor(p.farmingLvl/10);p.plots=p.plots.map((e,t)=>{let n=t===0?1:t*5,r=e.autoQueue&&p.farmingLvl>=n&&h<g;return r&&h++,{...e,id:t,reqLvl:n,growthProgress:cp(Number.isFinite(e.growthProgress)?e.growthProgress:0,0,1),isReady:e.isReady&&p.farmingLvl>=n,autoQueue:r,proficiencyLevel:U(e.proficiencyLevel||1,1,100),proficiencyXp:Math.max(0,Math.trunc(e.proficiencyXp||0))}});let _=0,v=1+Math.floor(p.miningLvl/10);p.veins=p.veins.map((e,t)=>{let n=t===0?1:t*5,r=e.autoQueue&&p.miningLvl>=n&&_<v;return r&&_++,{...e,id:t,reqLvl:n,miningProgress:cp(Number.isFinite(e.miningProgress)?e.miningProgress:0,0,1),isReady:e.isReady&&p.miningLvl>=n,autoQueue:r,proficiencyLevel:U(e.proficiencyLevel||1,1,100),proficiencyXp:Math.max(0,Math.trunc(e.proficiencyXp||0))}}),p.upgrades=fp(p.upgrades);let y=t.armory;y.smithingLvl=U(y.smithingLvl,1,100),y.herbloreLvl=U(y.herbloreLvl,1,100),y.smithingXp=Math.max(0,Math.trunc(y.smithingXp||0)),y.herbloreXp=Math.max(0,Math.trunc(y.herbloreXp||0)),y.upgrades=fp(y.upgrades);let b=t.forge;b.smeltingUpgrades=fp(b.smeltingUpgrades),b.mergeUpgrades=fp(b.mergeUpgrades),b.batches=(b.batches||[]).map(e=>({...e,remainingSeconds:Number.isFinite(e.remainingSeconds)?cp(e.remainingSeconds,0,20):5,bars:U(e.bars,1,11)})),b.autoCraftTier=U(b.autoCraftTier||1,1,D()),b.barsSmelted=Math.max(0,Math.trunc(b.barsSmelted||0)),b.mergesDone=Math.max(0,Math.trunc(b.mergesDone||0)),t.training.lvl=U(t.training.lvl,1,100),t.training.xp=Math.max(0,Math.trunc(t.training.xp||0)),t.training.nodes=t.training.nodes.map(e=>ha(e));let x=t.essence;x.lvl=U(x.lvl,1,100),x.xp=Math.max(0,Math.trunc(x.xp||0)),x.faith=Math.max(0,Math.trunc(x.faith||0)),x.faithRemainder=cp(Number.isFinite(x.faithRemainder)?x.faithRemainder:0,0,1),x.smiteLevel=U(x.smiteLevel,1,100),x.upgrades=fp(x.upgrades);let S=t.beasts;S.lvl=U(S.lvl,1,100),S.xp=Math.max(0,Math.trunc(S.xp||0)),S.beasts=S.beasts.slice(0,100).map(e=>({...e,rank:U(e.rank,1,7),stars:U(e.stars||1,1,5),lvl:U(e.lvl,1,100),xp:Math.max(0,Math.trunc(e.xp||0))})),S.upgrades=fp(S.upgrades);let C=t.talent;C.talentPoints=Math.max(0,Math.trunc(C.talentPoints||0)),C.struggleDamageTaken=Math.max(0,Math.trunc(C.struggleDamageTaken||0)),C.struggleDamageFraction=cp(Number.isFinite(C.struggleDamageFraction)?C.struggleDamageFraction:0,0,1),C.activeTalents=dp(C.activeTalents),C.struggleTalents=dp(C.struggleTalents);let w=t.slayer;if(w.lvl=U(w.lvl,1,100),w.xp=Math.max(0,Math.trunc(w.xp||0)),w.slayerPoints=Math.max(0,Math.trunc(w.slayerPoints||0)),w.rerollCharges=U(w.rerollCharges||0,0,3),w.rerollStreak=U(w.rerollStreak||0,0,64),w.bonusPity=U(w.bonusPity||0,0,64),w.currentTask&&(w.currentTask.currentKills=Math.max(0,Math.trunc(w.currentTask.currentKills||0)),w.currentTask.requiredKills=Math.max(1,Math.trunc(w.currentTask.requiredKills||1))),w.tasks=(w.tasks||[]).map(e=>({...e,currentKills:Math.max(0,Math.trunc(e.currentKills||0)),requiredKills:Math.max(1,Math.trunc(e.requiredKills||1))})),w.automation){let e=w.automation;e.quickHuntTargetRank=U(e.quickHuntTargetRank,-1,D()-1),e.globalTargetRank=U(e.globalTargetRank,-1,D()-1),e.slotTargetRanks=Array.from({length:10},(t,n)=>U(e.slotTargetRanks?.[n]??-1,-1,D()-1)),e.goldReserve=Math.max(0,Math.trunc(e.goldReserve||0)),e.goldBudgetPerAction=Math.max(0,Math.trunc(e.goldBudgetPerAction||0)),e.diamondReserve=Math.max(0,Math.trunc(e.diamondReserve||0)),e.diamondBudgetPerContract=Math.max(0,Math.trunc(e.diamondBudgetPerContract||0)),e.diamondSessionBudget=Math.max(0,Math.trunc(e.diamondSessionBudget||0)),e.intervalMs=U(e.intervalMs||0,1e3,6e5),e.actionsThisSession=Math.max(0,Math.trunc(e.actionsThisSession||0)),e.diamondsSpentThisSession=Math.max(0,Math.trunc(e.diamondsSpentThisSession||0))}t.promotion.maxTier=Math.max(1,Math.trunc(t.promotion.maxTier||1)),t.promotion.tier=U(t.promotion.tier||1,1,t.promotion.maxTier),t.promotion.bonusPercent=lp(t.promotion.bonusPercent),t.promotion.requiredGearScore=Math.max(0,Math.trunc(t.promotion.requiredGearScore||0));let T=t.automation,ee=[`Rifle`,`Sidearm`,`Blade`,`Visor`,`Vest`,`Grips`,`Node I`,`Node II`];T.manualEquipSlots=Array.from(new Set((T.manualEquipSlots||[]).map(e=>ee.find(t=>t.toLowerCase()===String(e).toLowerCase())).filter(e=>!!e))),T.craftMaterialUsagePct=U(T.craftMaterialUsagePct,0,100),T.autoBarUsagePct=U(T.autoBarUsagePct,0,100),T.masterVolumePct=U(T.masterVolumePct,0,100),T.sfxVolumePct=U(T.sfxVolumePct,0,100),T.animationSpeedPct=U(T.animationSpeedPct,50,200),T.batterySaverThresholdPct=U(T.batterySaverThresholdPct,5,50);let te=String(T.batterySaverProfile||``).toUpperCase();return T.batterySaverProfile=[`ECO`,`BALANCED`,`PERFORMANCE`].includes(te)?te:`BALANCED`,T.autosaveIntervalSec=U(T.autosaveIntervalSec,10,300),t.dailyLogin.sprint7ClaimedDays=U(t.dailyLogin.sprint7ClaimedDays,0,7),t.dailyLogin.calendar30ClaimedDays=U(t.dailyLogin.calendar30ClaimedDays,0,30),t.dailyLogin.totalLogins=Math.max(1,Math.trunc(t.dailyLogin.totalLogins||1)),t}var mp=/^\[T\d+\]\s*/,hp=/^Tier\s+\d+\s*/,gp=/\b([a-zA-Z0-9]+)\s+\1\b/gi;function _p(e,t=``){let n=e,r=Math.min(34,nt.length);for(let e=0;e<r;e++){let t=nt[e];if(n.startsWith(`${t} `)){n=n.slice(t.length+1).trim();break}}return n.indexOf(`[`)>=0&&(n=n.replace(mp,``)),n.startsWith(`Tier`)&&(n=n.replace(hp,``)),n.length>0&&(n=n.replace(gp,`$1`).trim()),n.trim().length===0&&(n=t.trim().length>0?t:`Equipment`),n}function em(e){let t=e.sellValue>0?e.sellValue:e.tier*35,n=1+.5*Math.max(0,e.stars??0);return Math.max(10,Math.trunc(t*n))}var tm=e=>!!e&&typeof e==`object`&&!Array.isArray(e),nm=e=>typeof e==`number`&&Number.isFinite(e)?e:typeof e==`string`&&e.trim()!==``&&Number.isFinite(Number(e))?Number(e):null,rm=e=>{let t=nm(e);return t==null?null:Math.trunc(t)},im=e=>typeof e==`boolean`?e:null,am=e=>typeof e==`string`?e:null;function om(e){let t=/[_-](\d+)$/.exec(e);return t?Number(t[1]):null}function sm(e,t){let n=JSON.parse(JSON.stringify(e)),r=t;if(r<1&&(n=function(e){let t={...e};for(let[e,n]of[[`gathering`,`harvest`],[`crafting`,`armory`],[`sanctified`,`essence`]])if(e in t){let r=t[e];delete t[e],n in t||(t[n]=r)}Array.isArray(t.inventory)&&(t.inventory=t.inventory.map(e=>{if(!tm(e)||e.category!==`Equipment`)return e;let t=am(e.slot)??``,n=gr(t,am(e.name)??``),r=rm(e.tier)??1,i=function(e){let t=/\+(\d+(?:\.\d+)?)/.exec(e);return t?Number(t[1]):null}(am(e.statDesc)??``),a=nm(e.atk),o=nm(e.def),s=_r(n)?i??r*12:t===`Ring`?a??r*3:a??0,c=ga(n)?i??r*8:t===`Amulet`?o??r*3:o??0;return{...e,atk:s,def:c}}));let n=tm(t.meta)?{...t.meta}:{};return n.nextId=Math.max(rm(n.nextId)??0,function(e){let t=0,n=e=>{if(Array.isArray(e))for(let n of e){if(!tm(n))continue;let e=am(n.id);if(e){let n=om(e);n!=null&&(t=Math.max(t,n))}}};return n(e.inventory),n(tm(e.beasts)?e.beasts.beasts:void 0),n(tm(e.necro)?e.necro.army:void 0),t}(t),function(e){let t=e.logs;if(!Array.isArray(t))return 0;let n=0;for(let e of t)if(tm(e)){let t=rm(e.id);t!=null&&(n=Math.max(n,t))}return n}(t)+1,100),`agentName`in n&&!(`playerName`in n)&&(n.playerName=n.agentName),t.meta=n,delete t.lastSaveTimestamp,delete t.totalKills,delete t.rank,t}(n),r=1),r!==1)throw Error(`no migration path from schema ${t}`);return n=function(e){let t=e.training;if(!tm(t)||!Array.isArray(t.nodes))return e;let n=t.nodes.map(e=>{if(!tm(e)||!(`rank`in e)&&!(`maxRank`in e))return e;let t={...e};if(`rank`in t){let e=t.rank;delete t.rank,`level`in t||(t.level=e)}if(`maxRank`in t){let e=t.maxRank;delete t.maxRank,`maxLevel`in t||(t.maxLevel=e)}return t});return{...e,training:{...t,nodes:n}}}(n),n=function(e){let t=e.slayer;if(!tm(t))return e;let n=rm(t.autoRunTarget)??-1,r=tm(t.automation)?t.automation:null,i=r?{...r}:{},a=!1;if(r){if(!(`strategy`in i)){let e=im(i.autoRerollAlways)===!0,t=Array.isArray(i.slotTargetRanks)&&i.slotTargetRanks.some(e=>(rm(e)??-1)>=0);i.strategy=e?`MAXIMUM_RANK`:t?`CUSTOM`:`MAINTAIN_BOARD`,a=!0}`autoRerollAlways`in i&&(delete i.autoRerollAlways,a=!0);let e=im(i.useCredits);`useCredits`in i&&(delete i.useCredits,e!=null&&!(`allowGoldSpending`in i)&&(i.allowGoldSpending=e));let t=im(i.autoBuyWithDiamonds);`autoBuyWithDiamonds`in i&&(delete i.autoBuyWithDiamonds,t!=null&&!(`autoCompleteWithDiamonds`in i)&&(i.autoCompleteWithDiamonds=t));let n=rm(i.diamondBudget);`diamondBudget`in i&&(delete i.diamondBudget,n!=null&&!(`diamondBudgetPerContract`in i)&&(i.diamondBudgetPerContract=n))}if(n>=0&&(im(i.enabled)!==!0&&(i.enabled=!0,i.strategy=`QUICK_HUNT`,i.quickHuntTargetRank=n),a=!0),!a&&!(`autoRunTarget`in t))return e;let o={...t,automation:i};return delete o.autoRunTarget,{...e,slayer:o}}(n),n=function(e){if(`forge`in e||!Array.isArray(e.inventory))return e;let t=null;for(let n of e.inventory){if(!tm(n))continue;let e=am(n.name);if(e&&g.some(t=>t.toLowerCase()===e.toLowerCase())&&e.toLowerCase()!==`coal`){t=e;break}}return t?{...e,forge:{selectedOre:t}}:e}(n),n=function(e){let t=e.player;if(!tm(t)||`stageIndex`in t)return e;let n=rm(t.currentFloor)??1,r=rm(t.maxUnlockedFloor)??n,i=rm(t.killsInStage)??rm(t.killsOnFloor)??0,a=rm(t.killsRequired)??0,o=Math.max(1,Math.min(100,n)),s=Math.max(1,Math.min(100,r)),c=a>0?Math.max(0,Math.min(nc-1,Math.trunc(i/a*nc))):0,l=Math.max(1,Math.min(rc,dc(o)+c)),u=Math.max(l,Math.min(rc,dc(s))),d={...t};return delete d.currentFloor,delete d.maxUnlockedFloor,delete d.killsOnFloor,delete d.killsRequired,d.stageIndex=l,d.maxStageIndex=u,d.killsInStage=0,{...e,player:d}}(n),n=function(e){let t=e.meta;if(!tm(t)||`hasCompletedBootSequence`in t)return e;let n=am(t.playerName)??am(t.agentName);return!n||n.trim()===``?e:{...e,meta:{...t,hasCompletedBootSequence:!0}}}(n)}var cm=`true-idle`,lm=`slot`,um=`slot.prev`,dm=`slot.quarantine`,fm=`trueidle_save_slots_v1`;function pm(){try{return typeof localStorage<`u`?localStorage:null}catch{return null}}function mm(e){return function(e){let t=new TextEncoder().encode(e),n=0xffffffff;for(let e=0;e<t.length;e++){n^=t[e];for(let e=0;e<8;e++)n&1?n=n>>>1^0xedb88320:n>>>=1}return(n^0xffffffff)>>>0}(e).toString(16).padStart(8,`0`)}function hm(e){var t;return JSON.stringify((t=JSON.stringify(e),{format:cm,schema:1,savedWallMs:e.meta.savedWallMs??0,crc32:mm(t),payload:t}))}function gm(e){return`player`in e||`meta`in e||`lifetime`in e}function _m(e){if(e==null)return null;try{let t=JSON.parse(e);if(!t||typeof t!=`object`||Array.isArray(t))return null;if(t.format===cm){if(typeof t.schema!=`number`||t.schema>1||typeof t.payload!=`string`||t.crc32!==mm(t.payload))return null;let e=JSON.parse(t.payload);return!e||typeof e!=`object`||Array.isArray(e)?null:sm(e,t.schema)}return gm(t)?sm(t,0):null}catch{return null}}function eh(e,t){pm()?.setItem(e,t)}function th(e){try{return pm()?.getItem(e)??null}catch{return null}}function nh(e){try{let t=hm(e);if(_m(t)==null)return!1;let n=th(lm);n!=null&&_m(n)!=null&&eh(um,n),eh(lm,t);let r=rh(),i=e.meta.bootCount,a={id:i,name:e.meta.playerName,lastPlayedMs:Date.now(),playerName:e.meta.playerName},o=r.findIndex(e=>e.id===i);return o>=0?r[o]=a:r.push(a),eh(fm,JSON.stringify(r)),!0}catch{return!1}}function rh(){try{let e=th(fm);return e?JSON.parse(e):[]}catch{return[]}}var ih=[`Healing Herb`,`Lesser Healing Herb`,`Mana Herb`,`Antidote Herb`,`Vitality Herb`,`Spirit Grass`,`Moonshade Herb`,`Sunroot Herb`,`Silverleaf Herb`,`Windwhisper Grass`,`Bloodroot`,`Frostbloom`,`Emberleaf`,`Dreamer's Sage`,`Golden Ginseng`,`Moonlight Blossom`,`Sacred Lotus`,`Mandrake Root`,`Spiritbloom`,`Worldtree Leaf`];function ah(e,t,n,r,i=`GOLD`){return{id:e,name:t,description:n,rank:0,maxRank:10,baseCost:r,costMultiplier:1.5,costCurrency:i}}function oh(){let e=(e,t,n,r,i,a,o,s,c,l,u)=>({id:e,name:t,category:n,count:r,tier:1,slot:i,statDesc:a,sellValue:o,isEquipped:s,atk:c,def:l,vit:u,stars:0});return[e(`item_rifle_f`,`Scrapper Carbine Rifle`,`Equipment`,1,`Rifle`,`+12 ATK`,35,!0,12,0,0),e(`item_vest_f`,`Recon Vest`,`Equipment`,1,`Vest`,`+8 DEF, +4 VIT`,35,!0,0,8,4),e(`item_blade_f`,`Scrapper Dagger Blade`,`Equipment`,1,`Blade`,`+12 ATK`,35,!0,12,0,0),e(`item_visor_f`,`Recon Sealed Visor`,`Equipment`,1,`Visor`,`+8 DEF, +4 VIT`,35,!0,0,8,4),e(`item_node1_f`,`Recon Sensor Node I`,`Equipment`,1,`Node I`,`+8 DEF, +4 VIT`,35,!0,0,8,4),e(`item_node2_f`,`Scrapper Relay Node II`,`Equipment`,1,`Node II`,`+8 DEF, +4 VIT`,35,!0,0,8,4),e(`item_hp_flask`,`Minor Health Flask`,`Potion`,5,``,`Restores 5% missing HP`,10,!1,0,0,0),e(`item_mp_tonic`,`Mana Infusion Tonic`,`Potion`,5,``,`Restores 25% missing mana`,15,!1,0,0,0),e(`item_copper`,`Copper Ore`,`Resource`,12,``,`Conductive red metal ore`,3,!1,0,0,0),e(`item_healing_herb`,`Healing Herb`,`Resource`,8,``,`Cellular regenerative herb`,2,!1,0,0,0)]}function sh(){return[{id:1,text:`SYSTEM INITIALIZED: Welcome to True IDLE Sector 01.`,type:`system`,timestampMs:0},{id:2,text:`RADAR CONTACT: Hostiles detected in perimeter.`,type:`combat`,timestampMs:0}]}function ch(){return[{id:`ach_first_blood`,title:`First Blood`,desc:`Defeat your first monster`,progress:0,target:1,isUnlocked:!1,isClaimed:!1,rewardGold:50,rewardDiamonds:0,category:`COMBAT`},{id:`ach_floor_10`,title:`Dungeon Crawler`,desc:`Reach Floor 10`,progress:1,target:10,isUnlocked:!1,isClaimed:!1,rewardGold:250,rewardDiamonds:0,category:`COMBAT`},{id:`ach_tamer`,title:`Beast Whisperer`,desc:`Tame 3 companion beasts`,progress:0,target:3,isUnlocked:!1,isClaimed:!1,rewardGold:200,rewardDiamonds:0,category:`COMBAT`},{id:`ach_necro`,title:`Lord of Bones`,desc:`Summon an army of 10 minions`,progress:2,target:10,isUnlocked:!1,isClaimed:!1,rewardGold:300,rewardDiamonds:0,category:`COMBAT`},{id:`ach_miner`,title:`Master Miner`,desc:`Mine 50 ores`,progress:0,target:50,isUnlocked:!1,isClaimed:!1,rewardGold:150,rewardDiamonds:0,category:`COMBAT`}]}function lh(){return[ah(`forge_quality`,`Molecular Tempering`,`+12% ATK & DEF rating on forged equipment`,120),ah(`resource_saving`,`Alloy Recycling`,`12% chance to conserve crafting materials`,180),ah(`nano_reinforce`,`Nano-Alloy Reinforcement`,`+10% Gear VIT & Armor DEF effectiveness`,250),ah(`alchemy_potency`,`Nanite Catalyst`,`+25% Potion healing & regeneration potency`,100),ah(`herb_yield`,`Herbal Yield Mastery`,`+15% Extra herb yield when harvesting crops`,140),ah(`herb_conservation`,`Catalyst Conservation`,`+10% Chance to retain herbs during potion brewing`,160),ah(`elixir_longevity`,`Elixir Longevity`,`+20% Extended potion buff duration & efficiency`,200),ah(`botanical_transmutation`,`Botanical Transmutation`,`Generate +2 Faith & Essence when brewing potions`,250)]}function uh(){return[[`Healing Herb`,1,4],[`Lesser Healing Herb`,5,5],[`Mana Herb`,10,6],[`Antidote Herb`,15,7],[`Vitality Herb`,20,8],[`Spirit Grass`,25,10],[`Moonshade Herb`,30,12],[`Sunroot Herb`,35,14],[`Silverleaf Herb`,40,16],[`Windwhisper Grass`,45,18],[`Bloodroot`,50,20],[`Frostbloom`,55,22],[`Emberleaf`,60,24],[`Dreamer's Sage`,65,26],[`Golden Ginseng`,70,28],[`Moonlight Blossom`,75,30],[`Sacred Lotus`,80,32],[`Mandrake Root`,85,35],[`Spiritbloom`,90,38],[`Worldtree Leaf`,95,42]].map(([e,t,n],r)=>({id:r,herbName:e,reqLvl:t,growthProgress:0,durationSeconds:n,isReady:!1,autoQueue:!1,proficiencyLevel:1,proficiencyXp:0}))}function dh(){return[[`Stone`,1,3],[`Coal`,5,4],[`Copper Ore`,10,5],[`Iron Ore`,15,6],[`Tin Ore`,20,7],[`Silver Ore`,25,8],[`Gold Ore`,30,10],[`Quartz`,35,12],[`Diamond`,40,14],[`Emerald`,45,16],[`Ruby`,50,18],[`Sapphire`,55,20],[`Lapis Lazuli`,60,22],[`Redstone`,65,24],[`Obsidian`,70,26],[`Platinum Ore`,75,28],[`Titanium Ore`,80,30],[`Cobalt Ore`,85,32],[`Uranium Ore`,90,35],[`Mithril Ore`,95,40]].map(([e,t,n],r)=>({id:r,oreName:e,reqLvl:t,miningProgress:0,durationSeconds:n,isReady:!1,autoQueue:!1,proficiencyLevel:1,proficiencyXp:0}))}function fh(){return[ah(`harvest_speed`,`Accelerated Bio-Growth`,`-8% Farm plot growth duration per rank`,80),ah(`mining_speed`,`Sonic Laser Drills`,`-8% Ore extraction time per rank`,100),ah(`harvest_yield`,`Rich Bio-Extracts`,`+1 additional resource yield per harvest`,150)]}function ph(){let e=(e,t,n,r,i)=>({id:e,name:t,stat:n,level:0,maxLevel:r,costGold:i,rank:0});return[e(`str_bonus`,`Strength`,`+2r-1 STR per level (r^2 total)`,1e6,1),e(`vit_bonus`,`Vitality`,`+2r-1 VIT per level (r^2 total)`,1e6,1),e(`int_bonus`,`Intelligence`,`+2r-1 INT per level (r^2 total)`,1e6,1),e(`luck_bonus`,`Luck`,`5% -> 100% drop chance over 1,000 levels (100 per rank)`,100,1),e(`shield_bonus`,`Layered Plating`,`+5% Max Shield per level`,1e6,50),e(`regen_bonus`,`Cellular Repair`,`+4% HP & Shield regen per level`,1e6,70),e(`speed_bonus`,`Swift Strikes`,`+5% Attack Speed per level (max +100%)`,20,1e3),e(`crit_bonus`,`Precision Targeting`,`+0.5% Crit Chance per level (max 100%)`,200,3e3),e(`xp_bonus`,`Data Assimilation`,`+0.001% XP gain per level (max +1%)`,1e3,3e3)]}function mh(e,t,n,r,i,a,o=1){return{id:e,name:t,description:n,type:r,rank:1,maxRank:10,cooldownSeconds:i,cooldownRemaining:0,durationSeconds:a,durationRemaining:0,isActive:!1,costPoints:o,proficiencyXp:0}}function hh(){return[mh(`berserk`,`Berserk Overdrive`,`+50% ATK Speed & +35% Damage for 10s (20 Mana)`,`ACTIVE`,30,10),mh(`nanite_heal`,`Nanite Repair`,`Instantly restores 40% Max HP & 25% Shield (15 Mana)`,`ACTIVE`,25,0),mh(`support_overclock`,`Legion Overclock`,`Minions and Beasts deal 300% DPS for 12s (30 Mana)`,`ACTIVE`,40,12),mh(`mana_rampage`,`Mana Tempest`,`Consumes 25 Mana to strike enemy with 250% Arcane Damage`,`ACTIVE`,20,0),mh(`aegis_bastion`,`Aegis Bastion`,`Deploys a defensive kinetic barrier (+60% Max Shield, 20 Mana)`,`ACTIVE`,35,0),mh(`arcane_enchant`,`Enchantment Matrix`,`+25% Critical Strike Chance & +50% Crit DMG for 12s (25 Mana)`,`ACTIVE`,30,12)]}function gh(){return[mh(`struggle_hp`,`Pain Adaptation (HP)`,`+5 Max HP per 100 DMG taken per rank`,`PASSIVE_STRUGGLE`,30,10),mh(`struggle_def`,`Kinetic Hardening (DEF)`,`+1 DEF per 500 DMG taken per rank`,`PASSIVE_STRUGGLE`,30,10),mh(`struggle_mana`,`Neural Siphon (MANA)`,`+3 Max Mana per 150 DMG taken per rank`,`PASSIVE_STRUGGLE`,30,10),mh(`struggle_atk`,`Vengeful Rebound (ATK)`,`+2 Base ATK per 250 DMG taken per rank`,`PASSIVE_STRUGGLE`,30,10)]}function _h(){return[ah(`beast_ferocity`,`Predatory Conditioning`,`+15% Companion beast DPS per rank`,150),ah(`beast_tame_rate`,`Pheromone Baits`,`+5% Beast taming encounter chance per floor`,200),ah(`beast_vitality`,`Primal Constitution`,`+25% Companion beast Max HP per rank`,250),ah(`beast_xp_boost`,`Alpha Mentorship`,`+25% Companion beast battle XP gain per rank`,300),ah(`beast_crit`,`Savage Claws`,`+5% Companion beast Critical Strike chance per rank`,350)]}function eg(){return[ah(`necro_soak`,`Hardened Bone Plating`,`+20% Minion damage absorption per rank`,30,`BONE`),ah(`necro_harvest`,`Soul Siphon`,`+25% Bone essence salvage from fallen foes`,50,`BONE`),ah(`necro_dps`,`Grave Momentum`,`+15% Reanimation Corps DPS per rank`,80,`BONE`),ah(`necro_xp_boost`,`Necrotic Catalyst`,`+25% Minion battle XP gain per rank`,100,`BONE`),ah(`necro_capacity`,`Tomb Expansion`,`+50 Max minion army capacity per rank`,150,`BONE`)]}function tg(){return[ah(`essence_shield`,`Radiant Capacitor`,`+20% Aegis barrier absorption efficiency`,40,`FAITH`),ah(`smite_overdrive`,`Solar Lance`,`+30% Smite burst damage per rank`,50,`FAITH`),ah(`faith_preserve`,`Aura Efficiency`,`-15% Faith drain rate during Aegis deployment`,60,`FAITH`)]}function ng(e){e.inventory.length===0&&(e.inventory=oh()),e.logs.length===0&&(e.logs=sh()),e.achievements.length===0&&(e.achievements=ch()),e.achievements=go(e.achievements,ho,e=>e.id),e.armory.upgrades.length===0&&(e.armory.upgrades=lh()),e.harvest.plots.length===0&&(e.harvest.plots=uh()),e.harvest.veins.length===0&&(e.harvest.veins=dh()),e.harvest.upgrades.length===0&&(e.harvest.upgrades=fh()),e.harvest.upgrades=go(e.harvest.upgrades,uo,e=>e.id),e.training.nodes.length===0&&(e.training.nodes=ph()),e.training.nodes=e.training.nodes.map(ha),e.talent.activeTalents.length===0&&(e.talent.activeTalents=hh()),e.talent.activeTalents=go(e.talent.activeTalents,po,e=>e.id),e.talent.struggleTalents.length===0&&(e.talent.struggleTalents=gh()),e.talent.struggleTalents=go(e.talent.struggleTalents,mo,e=>e.id),e.beasts.upgrades.length===0&&(e.beasts.upgrades=_h()),e.necro.upgrades.length===0&&(e.necro.upgrades=eg()),e.essence.upgrades.length===0&&(e.essence.upgrades=tg()),e.essence.upgrades=go(e.essence.upgrades,fo,e=>e.id),e.forge.smeltingUpgrades.length===0&&(e.forge.smeltingUpgrades=oe()),e.forge.mergeUpgrades.length===0&&(e.forge.mergeUpgrades=se())}var rg=0,ig=`_`+Math.floor(Math.random()*0x7fffffff).toString(36);function ag(e){return rg+=1,`${e}_${rg}${ig}`}function og(e,t){let n=Math.max(1,Math.min(100,Math.trunc(t)||0));return{...e,dev:{...e.dev,gameSpeed:n}}}function sg(e,t,n){let r=Math.max(0,Math.trunc(n)||0);if(r===0)return e;switch(t.toUpperCase()){case`GOLD`:return{...e,player:{...e.player,gold:O(e.player.gold,r)}};case`DIAMONDS`:return{...e,player:{...e.player,diamonds:O(e.player.diamonds,r)}};case`FAITH`:return{...e,essence:{...e.essence,faith:O(e.essence.faith,r),aegisActive:!0}};case`BONES`:return{...e,necro:{...e.necro,boneEssence:O(e.necro.boneEssence,r)}};case`SLAYER`:return{...e,slayer:{...e.slayer,slayerPoints:_t(e.slayer.slayerPoints,r)}};case`TALENT`:return{...e,talent:{...e.talent,talentPoints:_t(e.talent.talentPoints,r)}};default:return e}}function cg(e,t,n){let r=Math.max(0,Math.trunc(n)||0);switch(t.toUpperCase()){case`GOLD`:return{...e,player:{...e.player,gold:r}};case`DIAMONDS`:return{...e,player:{...e.player,diamonds:r}};case`FAITH`:return{...e,essence:{...e.essence,faith:r}};case`BONES`:return{...e,necro:{...e.necro,boneEssence:r}};case`SLAYER`:return{...e,slayer:{...e.slayer,slayerPoints:Math.min(r,2**53-1)}};case`TALENT`:return{...e,talent:{...e.talent,talentPoints:Math.min(r,2**53-1)}};default:return e}}function lg(e){return e.map(e=>({...e,rank:e.maxRank}))}function ug(e){let t=gn(e.id)>0?9:0,n=e.maxLevel;return{...e,rank:t,level:n,costGold:rr(e.id,er(e.id,t,n))}}function dg(e){return{...e,player:{...e.player,maxStageIndex:ap},harvest:{...e.harvest,farmingLvl:Math.max(e.harvest.farmingLvl,100),miningLvl:Math.max(e.harvest.miningLvl,100),plots:e.harvest.plots.map(e=>({...e,reqLvl:1,isReady:!0})),veins:e.harvest.veins.map(e=>({...e,reqLvl:1,isReady:!0})),upgrades:lg(e.harvest.upgrades)},armory:{...e.armory,smithingLvl:Math.max(e.armory.smithingLvl,100),herbloreLvl:Math.max(e.armory.herbloreLvl,100),upgrades:lg(e.armory.upgrades)},training:{...e.training,nodes:e.training.nodes.map(ug)},essence:{...e.essence,smiteLevel:Math.max(e.essence.smiteLevel,100),upgrades:lg(e.essence.upgrades)},beasts:{...e.beasts,lvl:Math.max(e.beasts.lvl,100),upgrades:lg(e.beasts.upgrades)},necro:{...e.necro,lvl:Math.max(e.necro.lvl,100),upgrades:lg(e.necro.upgrades)},slayer:{...e.slayer,lvl:Math.max(e.slayer.lvl,100)},talent:{...e.talent,activeTalents:e.talent.activeTalents.map(e=>({...e,rank:e.maxRank,cooldownRemaining:0})),struggleTalents:e.talent.struggleTalents.map(e=>({...e,rank:e.maxRank}))},achievements:e.achievements.map(e=>({...e,isUnlocked:!0,isClaimed:!1})),dev:{...e.dev,unlockedAll:!0}}}function fg(e,t){let n=Math.max(1,Math.min(100,e.player.lvl+Math.trunc(t)));return{...e,player:{...e.player,lvl:n}}}function pg(e){return{...e,harvest:{...e.harvest,farmingLvl:100,miningLvl:100,plots:e.harvest.plots.map(e=>({...e,reqLvl:1})),veins:e.harvest.veins.map(e=>({...e,reqLvl:1})),upgrades:lg(e.harvest.upgrades)},armory:{...e.armory,smithingLvl:100,herbloreLvl:100},essence:{...e.essence,smiteLevel:100},beasts:{...e.beasts,lvl:100},necro:{...e.necro,lvl:100},slayer:{...e.slayer,lvl:100},training:{...e.training,lvl:100,nodes:e.training.nodes.map(e=>({...e,level:_n(e.id)}))}}}function mg(e){return{...e,training:{...e.training,nodes:e.training.nodes.map(ug)}}}function hg(e){return{...e,necro:{...e.necro,army:[]}}}function gg(e){return{...e,beasts:{...e.beasts,beasts:[]}}}function _g(e,t=1){let n=Math.max(1,Math.min(20,Math.trunc(t))),r=[`Apex Raptor`,`Void Stalker`,`Ironhide Behemoth`,`Solar Revenant`,`Abyss Maw`],i=[`Physical`,`Fire`,`Arcane`,`Nature`,`Shadow`],a=[];for(let e=0;e<n;e++)r.forEach((t,r)=>{a.push({id:ag(`dev_beast_star_${e}_${r}`),name:n>1?`${t} ★5 #${e+1}`:`${t} ★5`,rank:7,stars:5,lvl:100,xp:0,dps:150,hp:1e3,maxHp:1e3,trait:`Apex Predator`,element:i[r]})});let o=[...e.beasts.beasts,...a];return{...e,beasts:{...e.beasts,beasts:o.slice(Math.max(0,o.length-100))}}}function e_(e){let t=e.slayer.currentTask;if(t.isCompleted||t.requiredKills<=1)return e;let n={...t,currentKills:t.requiredKills-1};return{...e,slayer:{...e.slayer,currentTask:n,tasks:e.slayer.tasks.map(e=>e.id===t.id?n:e)}}}function t_(e,t,n=1,r=1,i=1,a=`Alpha Hunter`,o=`Arcane`,s=1){let c=Math.max(1,Math.min(7,Math.trunc(n)||1)),l=Math.max(1,Math.min(5,Math.trunc(r)||1)),u=Math.max(1,Math.min(100,Math.trunc(i)||1)),d=Math.max(1,Math.min(100,Math.trunc(s)||1)),f=15*(1+.1*(u-1))*1.5**(c-1)*(1+.25*(l-1)),p=100*(1+.12*(u-1))*1.4**(c-1)*(1+.25*(l-1)),m=[];for(let e=0;e<d;e++)m.push({id:ag(`dev_custom_beast_${e}`),name:d>1?`${t} #${e+1}`:t,rank:c,stars:l,lvl:u,xp:0,dps:f,hp:p,maxHp:p,trait:a,element:o});let h=[...e.beasts.beasts,...m];return{...e,beasts:{...e.beasts,beasts:h.slice(Math.max(0,h.length-100))}}}function n_(e){return{...e,beasts:{...e.beasts,lvl:100,beasts:e.beasts.beasts.map(e=>{let t=e.dps*2.5,n=e.maxHp*2.5;return{...e,rank:7,stars:5,lvl:100,xp:0,dps:t,maxHp:n,hp:n}})}}}function r_(e,t,n=10,r=1){let i=nu(t),a=e.necro.army.map(e=>({...e})),o=a.findIndex(e=>e.type===i),s=Math.max(1,Math.min(100,Math.trunc(r)||1)),c=ru(i)*(1+.08*(s-1)),l=15*(1+.1*(s-1));return o>=0?a[o]={...a[o],count:a[o].count+n,lvl:Math.max(a[o].lvl,s)}:a.push({id:ag(`dev_custom_minion_${n}_${s}`),type:i,count:n,lvl:s,xp:0,dps:c,soak:l}),{...e,necro:{...e.necro,army:a}}}function i_(e,t,n=1,r=1,i=1){let a=Math.max(1,Math.min(D(),Math.trunc(n)||1)),o=Math.max(0,Math.min(3,Math.trunc(r)||0)),s=Math.max(1,Math.min(100,Math.trunc(i)||1)),c=_r(t),l=1+.25*o,u=c?a*12*l:0,d=c?0:a*8*l,f=c?0:a*4*l,p=o>0?` (★${o})`:``,m=c?`+${Math.trunc(u)} ATK${p}`:`+${Math.trunc(d)} DEF, +${Math.trunc(f)} VIT${p}`,h=[];for(let e=0;e<s;e++)h.push({id:ag(`dev_gear_custom_${e}`),name:t,category:`Equipment`,count:1,tier:a,slot:t,statDesc:m,sellValue:a*35*(o+1),isEquipped:!1,atk:u,def:d,vit:f,stars:o});return{...e,inventory:[...e.inventory,...h]}}function a_(e,t){let n=e.inventory.map(e=>({...e}));for(let e of pr){let r=_r(e),i=r?t*12:0,a=r?0:t*8,o=r?0:t*4,s=r?`+${Math.trunc(i*1.75)} ATK (★3)`:`+${Math.trunc(a*1.75)} DEF, +${Math.trunc(o*1.75)} VIT (★3)`,c={id:ag(`dev_t${t}_${e.replace(/ /g,`_`)}`),name:ma(e,t),category:`Equipment`,count:1,tier:t,slot:e,statDesc:s,sellValue:t*1e3,isEquipped:!0,atk:i,def:a,vit:o,stars:3};for(let t=0;t<n.length;t++)n[t].slot.toLowerCase()===e.toLowerCase()&&n[t].isEquipped&&(n[t]={...n[t],isEquipped:!1});n.push(c)}return{...e,inventory:n}}function o_(e){return a_(e,D())}function s_(e){let t=[];for(let e=1;e<=100;e++)t.push({id:ag(`dev_beast_${e}`),name:`Apex Dread Beast #${e}`,rank:7,stars:5,lvl:100,xp:0,dps:150,hp:1e3,maxHp:1e3,trait:`Apex Predator`,element:`Physical`});let n=[{id:ag(`dev_m1`),type:`Skeleton`,count:100,lvl:100,xp:0,dps:20,soak:50},{id:ag(`dev_m2`),type:`Zombie`,count:100,lvl:100,xp:0,dps:25,soak:80},{id:ag(`dev_m3`),type:`Wraith`,count:100,lvl:100,xp:0,dps:35,soak:40},{id:ag(`dev_m4`),type:`Bone Golem`,count:100,lvl:100,xp:0,dps:45,soak:120},{id:ag(`dev_m5`),type:`Lich`,count:100,lvl:100,xp:0,dps:60,soak:70}];return{...e,beasts:{...e.beasts,beasts:t,lvl:100},necro:{...e.necro,army:n,lvl:100,boneEssence:O(e.necro.boneEssence,1e6)}}}function c_(e){return{...e,inventory:e.inventory.filter(e=>e.isEquipped)}}function l_(e,t,n){let r=e.findIndex(e=>e.name.toLowerCase()===t.toLowerCase()&&e.category===`Resource`);if(r>=0){let t=e.map(e=>({...e}));return t[r]={...t[r],count:t[r].count+n},t}return[...e,{id:`dev_res_${t.toLowerCase().replace(/ /g,`_`)}`,name:t,category:`Resource`,count:n,tier:1,slot:``,statDesc:``,sellValue:10,isEquipped:!1,atk:0,def:0,vit:0,stars:0}]}function u_(e){let t=e.inventory;for(let e of[...g,...ih])t=l_(t,e,1e4);return{...e,inventory:t}}function d_(e,t,n){let r=e.findIndex(e=>e.name.toLowerCase()===t.toLowerCase()&&e.category===`Potion`);if(r>=0){let t=e.map(e=>({...e}));return t[r]={...t[r],count:t[r].count+n},t}return[...e,{id:`dev_pot_${t.toLowerCase().replace(/ /g,`_`)}`,name:t,category:`Potion`,count:n,tier:1,slot:``,statDesc:ud(t)?.effectDesc??``,sellValue:0,isEquipped:!1,atk:0,def:0,vit:0,stars:0}]}function f_(e){let t=e.inventory;for(let e of ld)t=d_(t,e.name,99);return{...e,inventory:t}}function p_(e,t){return m_(e,dc(t))}function m_(e,t){let n=Math.max(1,Math.min(ap,Math.trunc(t))),r=Math.max(e.player.maxStageIndex,n),i=tc(e),a=gl(n,d(i,u(e,i)));return{...e,player:{...e.player,stageIndex:n,maxStageIndex:r,killsInStage:0},monster:a}}function h_(e){let t=tc(e);return{...e,player:{...e.player,hp:t.maxHp,shield:t.maxShield,mana:t.maxMana,recoverLeft:0}}}function g_(e){let t=e;for(let e of[`GOLD`,`DIAMONDS`,`FAITH`,`BONES`,`SLAYER`,`TALENT`])t=sg(t,e,op);return t}function __(e){return{...e,achievements:e.achievements.map(e=>({...e,isUnlocked:!0,isClaimed:!1}))}}function e1(e){let t=e.achievements.filter(e=>e.isUnlocked&&!e.isClaimed),n=t.reduce((e,t)=>e+t.rewardGold,0),r=t.reduce((e,t)=>e+t.rewardDiamonds,0);return{...e,player:{...e.player,gold:O(e.player.gold,n),diamonds:O(e.player.diamonds,r)},achievements:e.achievements.map(e=>({...e,isUnlocked:!0,isClaimed:!0}))}}function t1(e,t){switch(t){case`NEAR_DEATH`:return{...e,player:{...e.player,hp:1,shield:0,mana:0,recoverLeft:0}};case`ZERO_CURRENCIES`:return{...e,player:{...e.player,gold:0,diamonds:0},essence:{...e.essence,faith:0},necro:{...e.necro,boneEssence:0},slayer:{...e.slayer,slayerPoints:0},talent:{...e.talent,talentPoints:0}};case`FLOOD_INVENTORY`:{let t=e;for(let e=0;e<52;e++)t=i_(t,pr[e%pr.length],D(),e%4);return t=u_(t),f_(t)}case`EMPTY_ROSTERS`:return gg(hg(e));case`ENDGAME_PEAK`:{let t=c_(e);return t=o_(t),t=s_(t),t=n_(t),t=pg(t),t=mg(t),t=g_(t),t=fg(t,100),{...t,dev:{...t.dev,unlockedAll:!0}}}case`MAX_FLOOR`:return p_(e,cl);default:return e}}function n1(e){let t=e=>e.map(e=>{let t=td(e.id);return{...e,progress:t?.target??e.progress,isClaimed:!1,isMet:!0}});return{...e,quests:{...e.quests,daily:{...e.quests.daily,quests:t(e.quests.daily.quests)},weekly:{...e.quests.weekly,quests:t(e.quests.weekly.quests)},monthly:{...e.quests.monthly,quests:t(e.quests.monthly.quests)},repeated:t(e.quests.repeated)}}}function r1(e,t){if(e===void 0)return t;switch(e.toLowerCase()){case`on`:case`true`:case`1`:case`yes`:return!0;case`off`:case`false`:case`0`:case`no`:return!1;default:return t}}var i1=`gold <amt> · diamonds <amt> · faith <amt> · bones <amt> · slayer <amt> · talent <amt>
add <gold|diamonds|faith|bones|slayer|talent> <amt>
speed <1-100> · floor <n> · hero <n> · slayer.level <n> · slayer.max
slayer.target <rank|off> · slayer.complete · slayer.reroll
quests.fill · achievements.unlock · achievements.claim
heal · kill · respawn · gear.max · beasts.max · army.max
sound <on|off> · motion <on|off> · battery <on|off> · profile <eco|balanced|performance>
scenario <near_death|flood_inventory|endgame_peak|empty_rosters>
reset · unlockall · notation`,a1={mode:`ALPHABETIC`,firstSuffixExponent:12,exponentStep:3,suffixAlphabet:`ABCDEFGHIJKLMNOPQRSTUVWXYZ`,compactLetters:`KMBT`,compactFirstExponent:3,decimals:2,rounding:`HALF_UP`,useGrouping:!0,groupSeparator:`,`,groupSize:3,scientificDigits:2,carryThresholdMantissa:null},o1=`—`,s1={...a1};Array(2048);function c1(e){return isFinite(e)?f1(e,s1,s1.decimals):o1}function W(e){return f1(e,s1,0)}var l1=1e3,u1=10,d1=100;function f1(e,t,n){if(e===0)return`0`;let r=e<0,i=Math.abs(e),a=[];switch(r&&a.push(`-`),t.mode){case`GROUPED`:n0(a,i,t,n);break;case`SCIENTIFIC`:m1(a,i,t);break;case`COMPACT`:p1(a,i,t,n,t.compactFirstExponent,!1);break;default:p1(a,i,t,n,t.firstSuffixExponent,!0)}return a.join(``)}function p1(e,t,n,r,i,a){let o=r0(t);if(o<i){a?t<1?e.push(function(e){if(!e.includes(`.`))return e;let t=e.length;for(;t>0&&e[t-1]===`0`;)t--;return t>0&&e[t-1]===`.`&&t--,e.substring(0,t)}(i0(t,r).toFixed(r))):n0(e,t,n,0):Number.isInteger(t)?n0(e,t,n,0):e.push(i0(t,1).toFixed(1));return}let s=Math.floor((o-i)/n.exponentStep);s<0&&(s=0);let c=0;for(;;){let o=t/10**(i+s*n.exponentStep),l=Math.min(e0(o),r),u=i0(o,l),d=n.carryThresholdMantissa;if(h1(s+1,n,a)&&c<4&&(d===null?u>=l1:o>=d)){s++,c++;continue}let f=g1(s,n,a);if(f===null){e.push(_1(t,n));return}e.push(t0(u,l)),e.push(f);return}}function m1(e,t,n){let r=r0(t);r>=-3&&r<6?n0(e,t,n,n.decimals):e.push(_1(t,n))}function h1(e,t,n){return n?e>=0:e>=0&&e<t.compactLetters.length}function g1(e,t,n){return n?function(e,t){let n=t.length,r=1,i=n,a=i;for(;e>=a;)r++,i*=n,a+=i;let o=Array(r),s=e;for(let e=r-1;e>=0;e--)o[e]=t[s%n],s=Math.floor(s/n)-1;return o.join(``)}(e,t.suffixAlphabet):e>=0&&e<t.compactLetters.length?t.compactLetters[e].toString():null}function _1(e,t){let n=r0(e),r=i0(e/10**n,t.scientificDigits),i=n;return r>=u1&&(r=i0(r/u1,t.scientificDigits),i++),r.toFixed(t.scientificDigits)+(i<0?`e-`:`e+`)+Math.abs(i).toString()}function e0(e){return e<u1?2:+(e<d1)}function t0(e,t){return t===0?Math.floor(e).toString():e.toFixed(t)}function n0(e,t,n,r){let i=i0(t,r),a=r>0?i.toFixed(r):i.toString(),o=a.indexOf(`.`);if(function(e,t,n){if(!n.useGrouping){e.push(t);return}let r=n.groupSize,i=t.length%r,a=0;for(i>0&&(e.push(t.substring(0,i)),(a=i)<t.length&&e.push(n.groupSeparator));a<t.length;)e.push(t.substring(a,a+r)),(a+=r)<t.length&&e.push(n.groupSeparator)}(e,o>=0?a.substring(0,o):a,n),r>0){let t=o>=0?a.substring(o+1).replace(/0+$/,``):``;t.length>0&&(e.push(`.`),e.push(t))}}function r0(e){return e===0?0:Math.floor(Math.log10(e))}function i0(e,t){let n=10**t;switch(s1.rounding){case`HALF_UP`:return Math.round(e*n)/n;case`DOWN`:return Math.floor(e*n)/n;case`UP`:return Math.ceil(e*n)/n;case`HALF_EVEN`:{let t=e*n,r=Math.floor(t),i=t-r;return i<.5?r/n:i>.5?(r+1)/n:(r%2==0?r:r+1)/n}default:return Math.round(e*n)/n}}var a0=.35;function o0(e,t=`ENCOUNTER`,n=Math.random){let r=function(e){let t=Math.max(1,Math.min(100,e)),n=D(),r=Math.trunc((t-1)/99*(n-1))+1;return Math.max(1,Math.min(n,r))}(e),i=0;if(t===`ENCOUNTER`){let t=n();t<.2?i=1:t<.3&&e>1&&(i=-1)}else t===`ZONE_BOSS`?i=n()<.25?2:1:t===`SECTOR_GUARDIAN`?i=n()<.25?3:2:t===`FLOOR_GUARDIAN`&&(i=n()<.25?4:3);return Math.max(1,Math.min(D(),r+i))}function s0(e){let t=Math.max(1,Math.min(100,e));return Math.max(0,Math.min(g.length-1,Math.floor((t-1)/5)))}function c0(e,t,n){if(!n)return Math.max(0,Math.min(t,e));let r=n(),i=e;return r<.1&&e>0?i=e-1:r>=.9&&e<t&&(i=e+1),Math.max(0,Math.min(t,i))}function l0(e,t){return g[c0(s0(e),g.length-1,t)]}function u0(e,t){return ih[c0(s0(e),ih.length-1,t)]}function d0(e,t,n,r=1){let i=Math.max(1,Math.min(D(),n)),a=gr(t),o=_r(a),s=o?i*12:0,c=o?0:i*8,l=o?0:i*4,u=ma(a,i),d=o?`+${Math.trunc(s)} ATK`:`+${Math.trunc(c)} DEF, +${Math.trunc(l)} VIT`;return{id:e,name:u,category:`Equipment`,count:Math.max(1,r),tier:i,slot:a,statDesc:d,sellValue:i*35,isEquipped:!1,atk:s,def:c,vit:l,stars:0}}var f0=1.25,p0=.5,m0=[`Rifle`,`Sidearm`,`Blade`,`Visor`,`Vest`,`Grips`,`Node I`,`Node II`];function h0(e,t,n){if(t<=0||n<=0)return 0;if(n>=1)return t;if(t<=30){let r=0;for(let i=0;i<t;i++)e()<n&&r++;return r}let r=Math.max(e(),1e-12),i=e(),a=Math.sqrt(-2*Math.log(r))*Math.cos(2*Math.PI*i),o=t*n,s=Math.sqrt(t*n*(1-n));return Math.max(0,Math.min(t,Math.round(o+s*a)))}function g0(e,t,n,r,i){let a=gl(e,d(n,t)),o=t*ca(a.armor),s=(a.maxHp+a.maxShield)/Math.max(o,1e-6),c=p(a,n,f(r.essence))*i+p(a,n,0)*(1-i),l=n.maxHp+n.maxShield,u=n.healthRegen+n.shieldRegen,m=(s+5)*a.killsRequired,h=(l+u*m)/c;return{perKillS:s+5,survivable:h>m*f0,monster:a}}function _0(e,t,n,r,i){let a={name:e,count:t};return n&&(a.category=n),r!==void 0&&(a.tier=r),i!==void 0&&(a.slot=i),a}function ev(e,t=tc(e),n,r=Math.random){let i=Math.max(0,n),a=Math.min(i,nl),o=i>=nl,s=a/1e3,c=rl,l=s*c,f=u(e,t),p=e.player.stageIndex,m=pc(p),h=p,_=e.essence.upgrades.find(e=>e.id===`faith_preserve`)?.rank??0,v=p0*Math.max(.2,1-.15*_),y=e.essence.aegisActive&&v>0?Math.min(s,e.essence.faith/v):0,b=s>0?Math.max(0,Math.min(1,y/s)):0,x=[nc,100,10,1];for(let n of x)for(;h>n&&!g0(h,f,t,e,b).survivable;)h-=n;for(;h>1&&!g0(h,f,t,e,b).survivable;)h--;let S=h,C=0,w=0,T=0,ee=0,te=0,ne=0,re=0,ie=new Map,ae=e.slayer.currentTask,oe=ae&&!ae.isCompleted?ae.targetName:null,se=(e,n)=>{if(n<=0)return;let r=gl(e,d(t,f));C+=n,w+=n*r.goldReward;let i=Math.max(1,Math.trunc(r.xpReward*t.xpGain));T+=n*i,ee+=n*(r.isBoss?5:1),r.isBoss&&(te+=n),oe!==null&&(oe===`Any Hostile`||r.name.includes(oe))&&(ne+=n);let a=pc(e);ie.set(a,(ie.get(a)??0)+n)};if(l>0){let n=0;for(;l>0&&n<2e4;){n++;let r=g0(h,f,t,e,b);if(!r.survivable)break;let i=Math.max(r.perKillS,.05);if(l<i)break;let a=h+1,o=a>1e5||fc(a)!==`ENCOUNTER`,s=o?Math.trunc(l/i):1;if(s>0&&(se(h,s),l-=s*i),o)break;h=a,re++}}let E=pc(h),ce=pc(S),le=m-ce,ue=Math.min(C,0x7fffffff),de=new Map,fe=new Map,pe=new Map,me=(e,t,n)=>{let r=`${e}|${t}`,i=pe.get(r);i?i.count+=n:pe.set(r,{slot:e,tier:t,count:n})},he=(e,t,n)=>{if(e<=0)return;if(e<=t){for(let t=0;t<e;t++)n(1);return}let r=Math.trunc(e/t),i=e%t;for(let e=0;e<t;e++){let e=r+ +(i-->0);e>0&&n(e)}},ge=ie.size>0?Array.from(ie.entries()):ue>0?[[E,ue]]:[];for(let[e,n]of ge){let i=h0(r,n,t.lootChance);if(i<=0)continue;let a=h0(r,i,a0),o=i-a;if(he(a,24,t=>{let n=m0[Math.floor(r()*m0.length)],i=o0(e,`ENCOUNTER`,r);me(n,i,t)}),o>0){let t=h0(r,o,.5),n=o-t;he(t,12,t=>{let n=l0(e,r);de.set(n,(de.get(n)??0)+t)}),he(n,12,t=>{let n=u0(e,r);fe.set(n,(fe.get(n)??0)+t)})}}if(te>0){he(te,12,e=>{let t=m0[Math.floor(r()*m0.length)],n=o0(E,`ZONE_BOSS`,r);me(t,n,e)});let e=l0(E,r),t=u0(E,r);de.set(e,(de.get(e)??0)+te),fe.set(t,(fe.get(t)??0)+te)}let _e=Array.from(pe.values()).sort((e,t)=>t.tier-e.tier||m0.indexOf(e.slot)-m0.indexOf(t.slot)).map(e=>_0(ma(e.slot,e.tier),e.count,`Equipment`,e.tier,e.slot)),et=Array.from(de.entries()).sort((e,t)=>g.indexOf(t[0])-g.indexOf(e[0])).map(([e,t])=>_0(e,t)),tt=Array.from(fe.entries()).sort((e,t)=>ih.indexOf(t[0])-ih.indexOf(e[0])).map(([e,t])=>_0(e,t)),nt=te>0?[_0(`Boss Trophy`,te,`Trophy`)]:[],D=[..._e,...nt,...et,...tt],rt=_e.reduce((e,t)=>e+t.count,0),it=_e[0]?.tier??0,ot=et.reduce((e,t)=>e+t.count,0),st=tt.reduce((e,t)=>e+t.count,0),ct=et[0]?.name??null,lt=tt[0]?.name??null,ut=Math.min(h0(r,ue,t.tameChance),Math.max(0,100-e.beasts.beasts.length)),dt=1+.25*(e.necro.upgrades.find(e=>e.id===`necro_harvest`)?.rank??0),ft=Math.trunc(C*2*dt),pt=Math.max(.01,a/36e5),mt=Math.trunc(C/pt),ht=Math.trunc(w/pt),O=Math.trunc(T/pt),gt=0,_t=Math.max(1,Math.min(100,e.player.lvl)),en=_t>=100?0:e.player.xp+T;for(;_t<100&&en>=ss(_t);)en-=ss(_t),_t++,gt++;let tn=te*2,nn=[];nn.push(`AWAY ${function(e){let t=Math.max(0,Math.floor(e)),n=Math.floor(t/3600),r=Math.floor(t%3600/60),i=t%60;return n>0?`${n}h ${r}m`:r>0?`${r}m ${i}s`:`${i}s`}(a/1e3)} AT ${Math.trunc(c*100)}% EFFICIENCY`),le>0&&nn.push(`THREAT EXCEEDED DEFENSES AT FLOOR ${m}: FELL BACK TO FLOOR ${ce}`);let rn=Array.from(ie.entries());for(let[e,t]of rn.slice(-5))nn.push(`FLOOR ${e} · ${t} hostiles neutralized`);ie.size>5&&nn.push(`... and ${ie.size-5} earlier floor engagement(s)`),re>0&&nn.push(`CLEARED ${re} ENCOUNTERS UNTIL THE NEXT GUARDIAN`),E>m?nn.push(`ADVANCED ${E-m} FLOOR(S): ${m} -> ${E}`):E<m?nn.push(`FINAL POSITION: FLOOR ${E} (STARTED AT ${m})`):nn.push(`HELD FLOOR ${E} with no fatal breaches`),te>0&&nn.push(`BOSS KILLS: ${te} (+${tn} TP, +${te} TROPHY)`),ne>0&&oe&&nn.push(`SLAYER DIRECTIVE: +${ne} kills on ${oe.toUpperCase()}`),rt>0&&nn.push(`RECOVERED ${rt} EQUIPMENT PIECE(S) (TOP [${at(it).id}])`),nn.push(`SECURED +${w} CREDITS, +${T} XP, +${ft} BONE ESSENCE, +${ee} FAITH`),o&&nn.push(`${nl/36e5}-HOUR CAP ENGAGED`);let an=st<=0?`No herbs gathered`:tt.length===1&&lt?`${st} ${lt} gathered`:lt?`${st} herbs gathered (top: ${lt})`:`${st} herbs gathered`,on=ot<=0?`No ore mined`:et.length===1&&ct?`${ot} ${ct} mined`:ct?`${ot} ore mined (top: ${ct})`:`${ot} ore mined`;return{timeAwaySeconds:Math.trunc(a/1e3),rawAwaySeconds:Math.trunc(i/1e3),effectiveSeconds:Math.trunc(s*c),kills:C,goldEarned:w,xpEarned:T,bonesEarned:ft,faithEarned:ee,bossKills:te,slayerKills:ne,playerLevelsGained:gt,talentPointsGained:tn,floorsGained:Math.max(0,E-m),floorsLost:le,startFloor:m,finalFloor:E,startStage:p,finalStage:h,stagesGained:re,stagesLost:Math.max(0,p-S),killsInStage:0,efficiency:c,capApplied:o,aegisCoveragePct:Math.round(b*100),dps:f,xpMultiplier:t.xpGain,killsPerHour:mt,goldPerHour:ht,xpPerHour:O,items:D,beastsTamed:Math.max(0,ut),farmingGainsSummary:an,miningGainsSummary:on,dropsSummary:D.slice(0,6).map(e=>e.category===`Equipment`?`${e.count}x [${at(e.tier).id}] ${e.name}`:`${e.count} ${e.name}`),timelineLog:nn,faithDrained:0}}var tv=[`ECO`,`BALANCED`,`PERFORMANCE`],nv=class e{state;running=!1;playTimeSubSec=0;questCooldown=0;forgeAutoCooldown=0;forgeCraftCooldown=0;respawnLeft=0;hpPotionCooldown=0;mpPotionCooldown=0;slayerAutomationCooldown=0;slayerAutomationCursor=0;eightHourIdleAlertPending=!1;constructor(){this.state=this.createDefaultState(),this.state.slayer.tasks=this.ensureSlayerTasks(this.state.slayer.tasks),this.state.slayer.currentTask=this.state.slayer.tasks[0]??this.state.slayer.currentTask}createDefaultState(){return{meta:{savedWallMs:0,savedElapsedMs:0,bootCount:0,nextId:100,playerName:`Hero`,hasCompletedBootSequence:!1},lifetime:{totalKills:0,oresMined:0,herbsHarvested:0,beastsTamed:0,forged:0,brewed:0,defeats:0,playTimeSeconds:0,slayerMissions:0,rerolls:0,diamondsSpent:0},player:{lvl:1,xp:0,gold:100,diamonds:0,hp:100,shield:25,mana:50,stageIndex:1,maxStageIndex:1,currentFloor:1,killsInStage:0,autoAdvance:!0,recoverLeft:0,failuresInRow:0,activeWeaponSlot:`Blade`,combatSpeed:1},monster:{name:`Cave Rat`,lvl:1,hp:82.5,maxHp:82.5,shield:0,maxShield:0,damage:10.5,armor:1.5,tag:`Normal`,isBoss:!1,goldReward:5,xpReward:15,killsRequired:10},beasts:{lvl:1,xp:0,beasts:[{id:`beast_1`,name:`Dusk Wolf`,rank:1,stars:1,lvl:1,xp:0,dps:6,hp:50,maxHp:50,trait:`Pack Hunter`,element:`Physical`}],upgrades:_h()},necro:{lvl:1,xp:0,boneEssence:20,army:[{id:`minion_1`,type:`Skeleton`,count:2,lvl:1,xp:0,dps:5,soak:10}],upgrades:eg()},harvest:{farmingLvl:1,farmingXp:0,miningLvl:1,miningXp:0,plots:uh(),veins:dh(),autoCollectUnlocked:!1,autoCollectEnabled:!1,upgrades:fh()},armory:{smithingLvl:1,smithingXp:0,herbloreLvl:1,herbloreXp:0,upgrades:lh(),discoveredRecipes:[]},forge:{selectedOre:`Copper Ore`,batches:[],smeltingUpgrades:oe(),mergeUpgrades:se(),autoSmelt:!1,autoMerge:!1,autoCraft:!1,autoCraftTier:1,barsSmelted:0,mergesDone:0},training:{lvl:1,xp:0,nodes:ph()},essence:{lvl:1,xp:0,faith:50,faithRemainder:0,aegisActive:!0,smiteLevel:1,upgrades:tg()},slayer:{lvl:1,xp:0,slayerPoints:10,currentTask:{id:`slayer_1`,targetName:`Any Hostile`,tier:`F-`,targetFloor:1,currentKills:0,requiredKills:15,rewardGold:200,rewardPoints:5,rewardDiamonds:0,rewardFaith:0,rewardBones:0,isCompleted:!1},tasks:[],automation:{enabled:!1,strategy:`MAINTAIN_BOARD`,quickHuntTargetRank:-1,globalTargetRank:-1,slotTargetRanks:Array(20).fill(-1),autoReroll:!0,allowGoldSpending:!1,goldReserve:0,goldBudgetPerAction:0,autoCompleteWithDiamonds:!1,diamondReserve:0,diamondBudgetPerContract:0,diamondSessionBudget:0,intervalMs:500,actionsThisSession:0,diamondsSpentThisSession:0},rerollCharges:3,rerollStreak:0,bonusPity:0},quests:{daily:{periodKey:``,baseline:{kills:0,ores:0,herbs:0,beasts:0,forged:0,brewed:0,slayerMissions:0,rerolls:0,diamondsSpent:0,playSeconds:0,maxFloor:1,promotions:1,minions:0,heroLevel:1,gearScore:0},quests:[]},weekly:{periodKey:``,baseline:{kills:0,ores:0,herbs:0,beasts:0,forged:0,brewed:0,slayerMissions:0,rerolls:0,diamondsSpent:0,playSeconds:0,maxFloor:1,promotions:1,minions:0,heroLevel:1,gearScore:0},quests:[]},monthly:{periodKey:``,baseline:{kills:0,ores:0,herbs:0,beasts:0,forged:0,brewed:0,slayerMissions:0,rerolls:0,diamondsSpent:0,playSeconds:0,maxFloor:1,promotions:1,minions:0,heroLevel:1,gearScore:0},quests:[]},repeated:[]},talent:{talentPoints:5,struggleDamageTaken:0,struggleDamageFraction:0,struggleHpThreshold:100,struggleArmorThreshold:500,struggleManaThreshold:150,struggleAtkThreshold:250,struggleShieldThreshold:200,activeTalents:hh(),struggleTalents:gh()},automation:{autoEquipBestGear:!0,manualEquipSlots:[],autoMergeBeasts:!1,craftMaterialUsagePct:100,autoBarUsagePct:100,runInBackground:!1,soundEnabled:!0,reducedMotion:!1,hapticsEnabled:!0,adaptiveQualityEnabled:!0,masterVolumePct:100,sfxVolumePct:100,celebrationSoundsEnabled:!0,screenShakeEnabled:!0,particleEffectsEnabled:!0,scanlineEffectsEnabled:!0,animationSpeedPct:100,batterySaverEnabled:!1,batterySaverAuto:!1,batterySaverThresholdPct:20,batterySaverProfile:`BALANCED`,autosaveIntervalSec:30},display:{notation:`ALPHABETIC`},promotion:{tier:1,maxTier:20,tierName:`Novice Vanguard`,requiredFloor:5,requiredGearScore:0,bonusPercent:0},potionSettings:{hpAutoThresholdPct:0,mpAutoThresholdPct:0,selectedHpPotion:`Minor Health Flask`,selectedMpPotion:`Mana Infusion Tonic`},activeBuffs:[],dailyLogin:{lastClaimWallMs:0,lastSprintClaimEpochDay:-1,lastCalendarClaimEpochDay:-1,sprint7ClaimedDays:0,calendar30ClaimedDays:0,totalLogins:1,lastLoginEpochDay:-1},dev:{gameSpeed:1,unlockedAll:!1,invulnerable:!1,oneShot:!1,infiniteMana:!1,lastCommand:``,lastCommandResult:``},inventory:oh(),logs:sh(),pendingOfflineLoot:null,pendingCraftCelebration:null,achievements:ch()}}start(){this.running=!0}tick(e){if(!this.running)return;let t=e/1e3,n=Math.max(1,Math.min(10,this.state.dev.gameSpeed)),r=m(this.state.player.combatSpeed,this.state.player.lvl),i=t*n,a=i*r;this.checkDayRollover(),this.tickPlayTime(i),this.tickBuffs(a),this.tickTalentTimers(a),this.autoTriggerTalents(),this.tickRegeneration(a),this.tickAegisDrain(a),this.tickHarvest(i),this.tickDevOverrides(),this.state.player.recoverLeft>0?this.tickRecovery(a):this.respawnLeft>0?this.respawnLeft=Math.max(0,this.respawnLeft-a):this.tickCombat(a),this.tickForgeAndQuests(i)}tickTalentTimers(e){this.state.talent.activeTalents=function(e,t){return e.map(e=>{if(e.cooldownRemaining<=0&&e.durationRemaining<=0&&!e.isActive)return e;let n=Math.max(0,e.durationRemaining-t);return{...e,cooldownRemaining:Math.max(0,e.cooldownRemaining-t),durationRemaining:n,isActive:n>0}})}(this.state.talent.activeTalents,e)}tickDevOverrides(){let e=this.state.dev;if(!e.infiniteMana&&!e.invulnerable)return;let t=tc(this.state);e.infiniteMana&&(this.state.player.mana=t.maxMana),e.invulnerable&&(this.state.player.hp=t.maxHp,this.state.player.shield=t.maxShield)}tickRecovery(e){let t=Math.max(0,this.state.player.recoverLeft-e);if(t===0){let e=tc(this.state);this.state.player.recoverLeft=0,this.state.player.hp=e.maxHp,this.state.player.shield=e.maxShield,this.addLog(`system`,`SYSTEMS REBOOTED: Defensive shields and vital reserves restored.`)}else this.state.player.recoverLeft=t}tickForgeAndQuests(e){this.smeltingTick(e),this.forgeAutoCooldown-=e,this.forgeCraftCooldown-=e,this.forgeAutoCooldown<=0&&(this.forgeAutoCooldown=.5,this.state.forge.autoSmelt&&he(this.state.forge.smeltingUpgrades)&&this.startSmelting(me(this.state.forge.smeltingUpgrades),ce(this.state.automation.autoBarUsagePct)),this.state.forge.autoMerge&&et(this.state.forge.mergeUpgrades)&&this.autoMergePass(ce(this.state.automation.autoBarUsagePct))),this.forgeCraftCooldown<=0&&this.state.forge.autoCraft&&(this.forgeCraftCooldown=5,this.craftTierSet(this.state.forge.autoCraftTier)),this.tickSlayerAutomation(e),this.questCooldown-=e,this.questCooldown<=0&&(this.questCooldown=1,this.evaluateQuestPeriods()),this.evaluateAchievements()}tickPlayTime(e){if(this.playTimeSubSec+=e,this.playTimeSubSec>=1){let e=Math.floor(this.playTimeSubSec);this.playTimeSubSec-=e,this.state.lifetime.playTimeSeconds+=e}}tickBuffs(e){if(this.state.activeBuffs.length===0)return;let t=[];for(let n of this.state.activeBuffs){let r=n.durationRemaining-e;r>0&&t.push({...n,durationRemaining:r})}this.state.activeBuffs=t}tickRegeneration(e){if(this.state.player.recoverLeft>0)return;let t=tc(this.state);this.state.player.hp=Math.min(t.maxHp,this.state.player.hp+t.healthRegen*e),this.state.player.shield=Math.min(t.maxShield,this.state.player.shield+t.shieldRegen*e),this.state.player.mana=Math.min(t.maxMana,this.state.player.mana+t.manaRegen*e)}tickAegisDrain(e){if(!this.state.essence.aegisActive)return;let t=this.state.essence.upgrades.find(e=>e.id===`faith_preserve`)?.rank??0,n=Math.max(.2,1-.15*t),r=this.state.essence.faithRemainder+.5*n*e,i=Math.floor(r);if(this.state.essence.faith<=0)this.state.essence.aegisActive=!1,this.state.essence.faithRemainder=0;else{let e=Math.max(0,this.state.essence.faith-i);this.state.essence.faith=e,this.state.essence.faithRemainder=e===0?0:r-i,this.state.essence.aegisActive=e>0}}tickHarvest(e){let t=this.state.harvest,n=t.upgrades.find(e=>e.id===`harvest_speed`)?.rank??0,r=t.upgrades.find(e=>e.id===`mining_speed`)?.rank??0,i=(t.upgrades.find(e=>e.id===`harvest_yield`)?.rank??0)+(this.state.armory.upgrades.find(e=>e.id===`herb_yield`)?.rank??0),a=t.upgrades.find(e=>e.id===`mining_yield`)?.rank??0,o=Math.max(.2,.97**(t.farmingLvl-1)*.92**n),s=Math.max(.2,.97**(t.miningLvl-1)*.92**r),c=t.autoCollectUnlocked&&t.autoCollectEnabled,l=new Map,u=new Map,d=0,f=0;for(let n of t.plots){if(t.farmingLvl<n.reqLvl){n.growthProgress=0,n.isReady=!1,n.autoQueue=!1;continue}let r=Math.max(.1,n.durationSeconds*o),a=n.autoQueue||c,s=(2+i)*us(n.proficiencyLevel),u=Math.max(1,Math.trunc(s));if(a){let t=this.harvestCycles(n.growthProgress,n.isReady,r,e);if(n.growthProgress=t.progress,n.isReady=!1,t.batches>0){l.set(n.herbName,(l.get(n.herbName)??0)+s*t.batches),d=O(d,du(n.herbName,s)*t.batches);for(let e=0;e<t.batches;e++){let[e,t]=this.advanceProficiency(n.proficiencyLevel,n.proficiencyXp,u);n.proficiencyLevel=e,n.proficiencyXp=t}}}else if(!n.isReady){let t=n.growthProgress+e/r;n.growthProgress=Math.min(1,t),t>=1&&(n.isReady=!0)}}for(let n of t.veins){if(t.miningLvl<n.reqLvl){n.miningProgress=0,n.isReady=!1,n.autoQueue=!1;continue}let r=Math.max(.1,n.durationSeconds*s),o=n.autoQueue||c,l=(3+i+a)*us(n.proficiencyLevel),d=Math.max(1,Math.trunc(l));if(o){let t=this.harvestCycles(n.miningProgress,n.isReady,r,e);if(n.miningProgress=t.progress,n.isReady=!1,t.batches>0){u.set(n.oreName,(u.get(n.oreName)??0)+l*t.batches),f=O(f,du(n.oreName,l)*t.batches);for(let e=0;e<t.batches;e++){let[e,t]=this.advanceProficiency(n.proficiencyLevel,n.proficiencyXp,d);n.proficiencyLevel=e,n.proficiencyXp=t}}}else if(!n.isReady){let t=n.miningProgress+e/r;n.miningProgress=Math.min(1,t),t>=1&&(n.isReady=!0)}}let p=Math.max(1,Math.min(100,t.farmingLvl)),m=Math.max(1,Math.min(100,t.miningLvl)),h=Number.isFinite(t.farmingXp)?Math.max(0,t.farmingXp):0,g=Number.isFinite(t.miningXp)?Math.max(0,t.miningXp):0;if(l.size>0){for(let[e,t]of l)this.addToInventory(e,t);this.state.lifetime.herbsHarvested=O(this.state.lifetime.herbsHarvested,l.size),h=O(h,d)}if(u.size>0){for(let[e,t]of u)this.addToInventory(e,t);this.state.lifetime.oresMined=O(this.state.lifetime.oresMined,u.size),g=O(g,f)}for(;p<100&&h>=ns(p);)h-=ns(p),p++,this.addLog(`class`,`CLASS LEVEL UP: Farming reached Level ${p}!`);for(;m<100&&g>=rs(m);)g-=rs(m),m++,this.addLog(`class`,`CLASS LEVEL UP: Mining reached Level ${m}!`);p>=100&&(h=0),m>=100&&(g=0),t.farmingLvl=p,t.farmingXp=h,t.miningLvl=m,t.miningXp=g,t.autoCollectUnlocked=p>=10||m>=10}harvestCycles(e,t,n,r){let i=Math.max(.1,n),a=0,o=0,s=Math.max(0,r);for(t||e>=1?a=1:o=Math.max(0,Math.min(1,e));s>0&&a<500;){let e=(1-o)*i;s>=e?(s-=e,o=0,a++):(o+=s/i,s=0)}return{batches:a,progress:Math.max(0,Math.min(1,o))}}tickCombat(e){let t=tc(this.state),n=this.state.monster,r=function(e,t,n,r){let i=n?3:1,o=1+.15*(e.upgrades.find(e=>e.id===`beast_ferocity`)?.rank??0);return r+(e.beasts.reduce((e,t)=>e+a(t),0)*o+c(t))*i}(this.state.beasts,this.state.necro,this.state.talent.activeTalents.some(e=>e.id===`support_overclock`&&e.isActive),lo(t))*ca(n.armor)*e;if(n.shield>0){let e=Math.min(r,n.shield);this.state.monster.shield=n.shield-e,this.state.monster.hp=Math.max(0,n.hp-(r-e))}else this.state.monster.hp=Math.max(0,n.hp-r);let i=this.state.necro.upgrades.find(e=>e.id===`necro_soak`)?.rank??0,o=function(e,t){return e<=0?0:Math.min(.5,e/(e+100)*(1+.2*t))}(this.state.necro.army.reduce((e,t)=>e+t.soak*t.count,0),i),s=p(n,t,f(this.state.essence))*(1-o)*e;if(this.state.player.shield>0){let e=Math.min(s,this.state.player.shield);this.state.player.shield=this.state.player.shield-e,this.state.player.hp=Math.max(0,this.state.player.hp-(s-e))}else this.state.player.hp=Math.max(0,this.state.player.hp-s);if(t.lifesteal>0&&r>0){let e=r*t.lifesteal;this.state.player.hp=Math.min(t.maxHp,this.state.player.hp+e)}this.hpPotionCooldown=Math.max(0,this.hpPotionCooldown-e),this.mpPotionCooldown=Math.max(0,this.mpPotionCooldown-e);let l=this.state.potionSettings;if(this.hpPotionCooldown<=0&&l.hpAutoThresholdPct>0&&t.maxHp>0&&this.state.player.hp/t.maxHp*100<=l.hpAutoThresholdPct&&this.usePotionByName(l.selectedHpPotion)&&(this.hpPotionCooldown=1),this.mpPotionCooldown<=0&&l.mpAutoThresholdPct>0&&t.maxMana>0&&this.state.player.mana/t.maxMana*100<=l.mpAutoThresholdPct&&this.usePotionByName(l.selectedMpPotion)&&(this.mpPotionCooldown=1),s>0){let e=this.state.talent.struggleDamageFraction+s,t=Math.floor(e);this.state.talent.struggleDamageFraction=e-t,this.state.talent.struggleDamageTaken+=t}this.state.monster.hp<=0&&this.resolveKill(),this.state.player.hp<=0&&this.state.monster.hp>0&&this.resolveDeath()}resolveKill(){let e=this.state.monster,t=tc(this.state);e.isBoss;let n=en(Math.max(1,e.xpReward),1),r=en(e.goldReward,1);this.state.lifetime.totalKills=_t(this.state.lifetime.totalKills,1),this.tickSlayerKill();let i=Math.max(1,Math.min(100,this.state.player.lvl)),a=i>=100?0:gt(this.state.player.xp,n),o=0;for(;i<100&&a>=ss(i);)a-=ss(i),i++,o++;if(i>=100&&(a=0),this.state.player.gold=O(this.state.player.gold,r),this.state.player.xp=a,this.state.player.lvl=i,this.state.player.killsInStage+=1,o>0){let e=tc(this.state);this.state.player.hp=e.maxHp,this.state.player.shield=e.maxShield,this.state.player.mana=e.maxMana,this.state.talent.talentPoints=_t(this.state.talent.talentPoints,o)}e.isBoss&&(this.state.talent.talentPoints=_t(this.state.talent.talentPoints,2));let s=1+.25*(this.state.necro.upgrades.find(e=>e.id===`necro_harvest`)?.rank??0);this.state.necro.boneEssence=O(this.state.necro.boneEssence,+s),this.state.essence.faith=O(this.state.essence.faith,e.isBoss?5:1);let c=fc(this.state.player.stageIndex);this.rollTame(e,t);let l=this.rollLoot(t,1,c);e.isBoss&&this.grantTrophy(c),this.state.automation.autoEquipBestGear&&(l||e.isBoss)&&this.autoEquipBestGear(!0);let f=this.state.player.stageIndex,p=Math.min(1e5,f+1),m=this.state.player.autoAdvance?p:f;this.state.player.stageIndex=m,this.state.player.maxStageIndex=Math.max(this.state.player.maxStageIndex,p),this.state.player.killsInStage=0,this.state.player.failuresInRow=0;let h=gl(m,d(t,u(this.state,t)));this.state.monster=h,this.addLog(`gain`,`HOSTILE NEUTRALIZED: ${e.name.toUpperCase()} (+${r} CR, +${n} XP)`),this.state.automation.autoMergeBeasts&&this.autoMergeBeasts(),this.state.talent.activeTalents.length===0&&(this.state.talent.activeTalents=hh())}rollLoot(e,t,n){let r=pc(this.state.player.stageIndex),i=!1,a=Math.max(1,Math.trunc(t));for(let t=0;t<a;t++)Math.random()>=e.lootChance||(Math.random()<.35?(this.awardEquipmentDrop(r,n,1),i=!0):Math.random()<.5?this.awardOre(r,1):this.awardHerb(r,1));return i}addEquipmentDrop(e){let t=this.state.inventory.findIndex(t=>!t.isEquipped&&t.category===`Equipment`&&t.slot.toLowerCase()===e.slot.toLowerCase()&&t.tier===e.tier&&(t.stars||0)===(e.stars||0)&&t.name.toLowerCase()===e.name.toLowerCase());t>=0?this.state.inventory[t].count+=e.count:this.state.inventory.push(e)}awardEquipmentDrop(e,t,n){let r=[`Rifle`,`Sidearm`,`Blade`,`Visor`,`Vest`,`Grips`,`Node I`,`Node II`],i=r[Math.floor(Math.random()*r.length)],a=o0(e,t),o=at(a),s=d0(`loot_${this.state.meta.nextId++}`,i,a,n);this.addEquipmentDrop(s);let c=n>1?`${n}x `:``;this.addLog(`loot`,`TACTICAL DROP: Secured ${c}[${o.id}] ${s.name} (${s.statDesc})`)}awardOre(e,t){let n=l0(e,Math.random);this.addToInventory(n,t),this.state.lifetime.oresMined=O(this.state.lifetime.oresMined,t),this.addLog(`loot`,`SALVAGE ACQUIRED: ${t>1?`${t}x `:``}${n}`)}awardHerb(e,t){let n=u0(e,Math.random);this.addToInventory(n,t),this.state.lifetime.herbsHarvested=O(this.state.lifetime.herbsHarvested,t),this.addLog(`loot`,`SALVAGE ACQUIRED: ${t>1?`${t}x `:``}${n}`)}grantTrophy(e){this.addToInventory(`Boss Trophy`,1),this.addLog(`loot`,`TROPHY CLAIMED: Boss Trophy`);let t=pc(this.state.player.stageIndex),n=e===`ENCOUNTER`?`ZONE_BOSS`:e;this.awardEquipmentDrop(t,n,1);let r=function(e){switch(e){case`ZONE_BOSS`:return 1;case`SECTOR_GUARDIAN`:return 2;case`FLOOR_GUARDIAN`:return 3;default:return 0}}(n);r>0&&(this.awardOre(t,r),this.awardHerb(t,r))}rollTame(e,t){if(this.state.beasts.beasts.length>=100||Math.random()>=t.tameChance)return;let n={id:`beast_${this.state.meta.nextId++}`,name:e.name,rank:1,stars:1,lvl:1,xp:0,dps:Math.max(4,e.damage*.6),hp:e.maxHp*.5,maxHp:e.maxHp*.5,trait:`Tamed Hunter`,element:``};this.state.beasts.beasts.push(n),this.state.lifetime.beastsTamed=O(this.state.lifetime.beastsTamed,1),this.addLog(`loot`,`BEAST TAMED: Secured ${n.name} into the squad!`)}autoMergeBeasts(){let e=this.state.beasts.beasts,t=!0;for(;t;){t=!1;let n=e.findIndex(t=>!(t.rank>=7&&t.stars>=5)&&e.some(e=>e.id!==t.id&&e.name===t.name&&e.rank===t.rank&&e.stars===t.stars));if(n<0)break;let r=e[n],i=e.findIndex(e=>e.id!==r.id&&e.name===r.name&&e.rank===r.rank&&e.stars===r.stars);if(i<0)break;let a=e[i],o=r.stars>=5,s=o?Math.min(7,r.rank+1):r.rank,c=o?1:r.stars+1,l=Math.max(r.dps,a.dps),u=Math.max(r.maxHp,a.maxHp),d={...r,rank:s,stars:c,lvl:Math.max(r.lvl||1,a.lvl||1),xp:Math.max(r.xp||0,a.xp||0),dps:l*(o?1.8:1.5),hp:u*(o?1.6:1.4),maxHp:u*(o?1.6:1.4)},f=new Set([r.id,a.id]);for(let t=e.length-1;t>=0;t--)f.has(e[t].id)&&e.splice(t,1);e.push(d),o?this.addLog(`milestone`,`AUTO-EVOLVE: ${r.name} ascended to Rank ${s} ★1!`):this.addLog(`milestone`,`AUTO-MERGE: ${r.name} upgraded to ★${c} (Rank ${s}).`),t=!0}}resolveDeath(){let e=this.state.player.failuresInRow+1;this.state.lifetime.defeats=_t(this.state.lifetime.defeats,1),this.addLog(`combat`,`SYSTEMS REBOOTING: Hull compromised. Initializing emergency stasis.`);let t=this.state.player.stageIndex,n=e;e>=3&&this.state.player.stageIndex>1&&(t=this.state.player.stageIndex-1,n=0),this.state.player.hp=0,this.state.player.recoverLeft=3,this.state.player.failuresInRow=n,this.state.player.stageIndex=t,this.state.player.killsInStage=0,this.respawnLeft=0;let r=tc(this.state),i=gl(t,d(r,u(this.state,r)));this.state.monster=i}smeltingTick(e){let t=[];for(let n of this.state.forge.batches)n.remainingSeconds-=e,n.remainingSeconds<=0&&t.push({ore:n.ore,bars:n.bars});if(t.length>0){this.state.forge.batches=this.state.forge.batches.filter(e=>e.remainingSeconds>0);for(let e of t)this.addToInventory(_(e.ore),e.bars),this.state.forge.barsSmelted+=e.bars;if(t.length===1){let e=t[0];this.addLog(`gain`,`SMELTING COMPLETE: ${e.bars}x ${_(e.ore)} from ${e.ore}`)}else this.addLog(`gain`,`SMELTING COMPLETE: ${t.length} batches delivered`)}}autoMergePass(e){let t=this.state.forge.mergeUpgrades;if(!et(t))return;let n=_e(t),r=function(e){let t=E(e,ne);return t<=0?0:t+2*E(e,ae)}(t);for(let i=0;i<r;i++){let r=!1;for(let i=1;i<n;i++){let a=y(i),o=y(i+1);if(!a||!o)continue;let s=tt(this.getBarCount(a),i,t,n,1,e);if(s>0){let e=ge(i,t);this.consumeBars(a,e*s),this.addToInventory(o,s),this.state.forge.mergesDone+=s,this.addLog(`gain`,`BAR MERGE: ${e*s} ${a} -> ${s} ${o}`),r=!0;break}}if(!r)break}}craftTierSetInternal(e){let t=Math.max(1,Math.min(D(),e)),n=this.state.automation.craftMaterialUsagePct,r=this.state.armory.upgrades.find(e=>e.id===`resource_saving`)?.rank??0,i=[];for(let e of pr){let a=co(e,t);if(!a)continue;let o=this.state.inventory.findIndex(e=>e.name===a.reqBar&&e.category===`Resource`),s=o>=0?this.state.inventory[o].count:0;if(o<0||s<a.reqQty)continue;let c=s-a.reqQty,l=s*(100-n)/100;n>0&&c<l||(r>0&&Math.random()<Math.min(.6,.12*r)||(this.state.inventory[o].count>a.reqQty?this.state.inventory[o].count-=a.reqQty:this.state.inventory.splice(o,1)),i.push(a))}let a=at(t).id;if(i.length===0)return this.addLog(`system`,`AUTO-FORGE FAILED: Insufficient bars to craft ${a} set.`),{completed:!1};let o=null;return i.forEach((e,n)=>{let r=_r(e.slot),i=r?t*12:0,a=r?0:t*8,s=r?0:t*4,c=r?`+${i} ATK`:`+${a} DEF, +${s} VIT`;this.state.inventory.push({id:`craft_${this.state.meta.nextId++}_${n}`,name:e.name,category:`Equipment`,count:1,tier:t,slot:e.slot,statDesc:c,sellValue:t*35,isEquipped:!1,atk:i,def:a,vit:s,stars:0});let l=`${e.slot}_${t}`;this.state.armory.discoveredRecipes.includes(l)||(this.state.armory.discoveredRecipes.push(l),o||={itemName:e.name,tier:t,slot:e.slot,statDesc:c})}),this.grantSmithingXp(50*i.length),this.state.lifetime.forged+=i.length,o&&(this.state.pendingCraftCelebration=o),this.addLog(`gain`,`AUTO-FORGE COMPLETE: Fabricated ${i.length}/${pr.length} ${a} set items.`),this.state.automation.autoEquipBestGear&&this.autoEquipBestGear(!1),{completed:!0}}autoEquipBestGear(e=!1){let t=e?new Set(this.state.automation.manualEquipSlots.map(e=>e.toLowerCase())):new Set,n=!1;for(let e of mr){if(t.has(e.toLowerCase()))continue;let r=this.state.inventory.filter(t=>_a(t)&&gr(t.slot,t.name).toLowerCase()===e.toLowerCase());if(r.length===0)continue;let i=io(e,r);if(!i||i.isEquipped)continue;for(let t of this.state.inventory)t.id!==i.id&&t.isEquipped&&gr(t.slot,t.name).toLowerCase()===e.toLowerCase()&&(t.isEquipped=!1);let a=this.state.inventory.findIndex(e=>e.id===i.id);if(a>=0){let e=this.state.inventory[a];e.count>1?(this.state.inventory[a]={...e,count:e.count-1,isEquipped:!1},this.state.inventory.push({...e,id:`eq_${this.state.meta.nextId++}`,count:1,isEquipped:!0})):this.state.inventory[a]={...e,isEquipped:!0}}n=!0}if(n){let e=ao(this.state)??this.state.player.activeWeaponSlot;this.state.player.activeWeaponSlot=e,this.addLog(`system`,`AUTO-EQUIP: best available gear equipped.`)}!e&&this.state.automation.manualEquipSlots.length>0&&(this.state.automation.manualEquipSlots=[])}craftHighestPossible(){let e=this.state.automation.craftMaterialUsagePct,t=this.state.armory.upgrades.find(e=>e.id===`resource_saving`)?.rank??0,n=[];for(let r of pr){let i=so[r]??[],a=null;for(let t=D();t>=1;t--){let n=i[t-1];if(!n)continue;let r=this.state.inventory.findIndex(e=>e.name===n.reqBar&&e.category===`Resource`),o=r>=0?this.state.inventory[r].count:0;if(r>=0&&o>=n.reqQty){let t=o-n.reqQty,r=o*(100-e)/100;if(e<=0||t>=r){a=n;break}}}if(a){if(!(t>0&&Math.random()<Math.min(.6,.12*t))){let e=this.state.inventory.findIndex(e=>e.name===a.reqBar&&e.category===`Resource`);if(e>=0){let t=this.state.inventory[e];t.count>a.reqQty?t.count-=a.reqQty:this.state.inventory.splice(e,1)}}n.push(a)}}if(n.length===0)return this.addLog(`system`,`HIGHEST GEAR FORGE: No affordable recipes found with current bar stockpile.`),!1;let r=0,i=0;for(let e of n){let t=e.tier;t>r&&(r=t);let n=_r(e.slot),a=n?t*12:0,o=n?0:t*8,s=n?0:t*4,c=n?`+${a} ATK`:`+${o} DEF, +${s} VIT`;this.state.inventory.push({id:`craft_${this.state.meta.nextId++}_${i++}`,name:e.name,category:`Equipment`,count:1,tier:t,slot:e.slot,statDesc:c,sellValue:t*35,isEquipped:!1,atk:a,def:o,vit:s,stars:0})}this.grantSmithingXp(50*n.length),this.state.lifetime.forged+=n.length;let a=at(r).id;return this.addLog(`gain`,`APEX FORGE: Fabricated ${n.length} best-possible gear items (Peak: ${a}).`),this.state.automation.autoEquipBestGear&&this.autoEquipBestGear(!1),!0}grantSmithingXp(e){let t=Math.max(1,Math.min(100,this.state.armory.smithingLvl)),n=t>=100?0:this.state.armory.smithingXp+e;for(;t<100&&n>=ds(t);)n-=ds(t),t++,this.addLog(`skill`,`CLASS LEVEL UP: Armory Smithing reached Level ${t}!`);t>=100&&(n=0),this.state.armory.smithingLvl=t,this.state.armory.smithingXp=n}checkDayRollover(){let e=gd(Date.now()),t=this.state.dailyLogin;if(t.lastLoginEpochDay!==e){let n=t.lastLoginEpochDay===-1;t.lastLoginEpochDay=e,t.totalLogins+=+!n,n||this.addLog(`milestone`,`A NEW DAY HAS ARRIVED: Daily login rewards are available to claim!`)}}claimDailyLogin(e){let t=Date.now(),n=this.state.dailyLogin;if(e){if(!tf(n,t))return}else if(!nf(n,t))return;let r=e?md(n):hd(n),i=e?fd[r-1]:pd[r-1];if(!i)return;this.state.player.gold=O(this.state.player.gold,i.gold),this.state.player.diamonds=O(this.state.player.diamonds,i.diamonds),i.faith>0&&(this.state.essence.faith=O(this.state.essence.faith,i.faith)),i.bones>0&&(this.state.necro.boneEssence=O(this.state.necro.boneEssence,i.bones)),i.potionName&&i.potionCount>0&&this.addToInventory(i.potionName,i.potionCount);let a=gd(t);e?(n.sprint7ClaimedDays=r,n.lastClaimWallMs=t,n.lastSprintClaimEpochDay=a):(n.calendar30ClaimedDays=r,n.lastClaimWallMs=t,n.lastCalendarClaimEpochDay=a),n.lastLoginEpochDay=a,this.addLog(`milestone`,`DAILY REWARD CLAIMED [${e?`7-DAY SPRINT`:`30-DAY CALENDAR`}]: Day ${r} (${i.title}) -> +${i.gold} CR, +${i.diamonds} DIA`)}claimAllDailyLogin(){this.claimDailyLogin(!0),this.claimDailyLogin(!1)}simulateNextDay(){let e=this.state.dailyLogin,t=gd(),n=e.lastLoginEpochDay>0?e.lastLoginEpochDay+1:t+1;e.lastSprintClaimEpochDay=-1,e.lastCalendarClaimEpochDay=-1,e.lastLoginEpochDay=n,e.totalLogins+=1,this.addLog(`system`,`CALENDAR ADVANCE: Day rollover simulated! New daily rewards ready to claim.`)}questCounters(){let e=this.state.inventory.filter(e=>e.isEquipped);return{kills:this.state.lifetime.totalKills,ores:this.state.lifetime.oresMined,herbs:this.state.lifetime.herbsHarvested,beasts:this.state.lifetime.beastsTamed,forged:this.state.lifetime.forged,brewed:this.state.lifetime.brewed,slayerMissions:this.state.lifetime.slayerMissions,rerolls:this.state.lifetime.rerolls,diamondsSpent:this.state.lifetime.diamondsSpent,playSeconds:this.state.lifetime.playTimeSeconds,maxFloor:pc(this.state.player.maxStageIndex),promotions:this.state.promotion.tier,minions:this.state.necro.army.reduce((e,t)=>e+t.count,0),heroLevel:this.state.player.lvl,gearScore:Math.trunc(e.reduce((e,t)=>e+t.atk+t.def+t.vit,0))}}questEntry(e,t){return{id:e.id,title:e.title,progress:0,baselineValue:t,isClaimed:!1,isMet:!1,goldReward:e.rewardGold,diamondReward:e.rewardDiamonds,faithReward:0,talentPointReward:0,metric:e.metric,target:e.target}}evaluateQuestPeriods(){let e=Date.now(),t=rd(e),n=this.questCounters(),r=(r,i)=>{let a=this.state.quests[r],o=function(e,t,n){switch(e){case`DAILY`:return`D${n}`;case`WEEKLY`:return`W${Math.floor(n/7)}`;case`MONTHLY`:{let e=new Date(t);return`M${String(e.getFullYear()).padStart(4,`0`)}-${String(e.getMonth()+1).padStart(2,`0`)}`}case`REPEATED`:return`R`}}(i,e,t),s=nd(i);if(a.periodKey!==o){this.state.quests[r]={periodKey:o,baseline:{...n},quests:s.map(e=>this.questEntry(e,this.baselineValueFor(n,e.metric)))};return}let c=new Map(a.quests.map(e=>[e.id,e]));a.quests=s.map(e=>c.get(e.id)??this.questEntry(e,this.baselineValueFor(a.baseline,e.metric)));for(let e of a.quests){let t=s.find(t=>t.id===e.id);if(!t)continue;let r=this.baselineValueFor(n,t.metric),i=this.baselineValueFor(a.baseline,t.metric);e.target=t.target,e.goldReward=t.rewardGold,e.diamondReward=t.rewardDiamonds,e.metric=t.metric,e.isClaimed||(e.progress=Math.max(0,Math.min(t.target,r-i)),e.isMet=e.progress>=t.target)}};r(`daily`,`DAILY`),r(`weekly`,`WEEKLY`),r(`monthly`,`MONTHLY`);let i=gu,a=new Map(this.state.quests.repeated.map(e=>[e.id,e]));this.state.quests.repeated=i.map(e=>{let t=a.get(e.id)??this.questEntry(e,this.baselineValueFor(n,e.metric));t.target=e.target,t.goldReward=e.rewardGold,t.diamondReward=e.rewardDiamonds,t.metric=e.metric;let r=this.baselineValueFor(n,e.metric);return t.progress=Math.max(0,Math.min(e.target,r-t.baselineValue)),t.isMet=t.progress>=e.target,t})}baselineValueFor(e,t){return e[t]??0}claimQuest(e){let t=td(e),n={ok:!1,gold:0,diamonds:0,faith:0,talentPoints:0};if(!t)return n;this.evaluateQuestPeriods();let r=this.questCounters();if(t.period===`REPEATED`){let i=this.state.quests.repeated.find(t=>t.id===e);if(!i||i.progress<t.target)return n;let a=this.baselineValueFor(r,t.metric);i.baselineValue+=t.target,i.progress=Math.max(0,Math.min(t.target,a-i.baselineValue)),i.isMet=i.progress>=t.target,i.isClaimed=!1}else{let r=t.period===`WEEKLY`?`weekly`:t.period===`MONTHLY`?`monthly`:`daily`,i=this.state.quests[r].quests.find(t=>t.id===e);if(!i||i.isClaimed||i.progress<t.target)return n;i.isClaimed=!0,i.progress=t.target,i.isMet=!1}return this.state.player.gold=O(this.state.player.gold,t.rewardGold),this.state.player.diamonds=O(this.state.player.diamonds,t.rewardDiamonds),this.addLog(`milestone`,`QUEST COMPLETE [${t.period}]: ${t.title} (+${t.rewardGold} CR${t.rewardDiamonds>0?`, +${t.rewardDiamonds} DIAMONDS`:``})`),{ok:!0,gold:t.rewardGold,diamonds:t.rewardDiamonds,faith:0,talentPoints:0}}claimAllQuests(e){let t=e===`weekly`?`WEEKLY`:e===`monthly`?`MONTHLY`:e===`repeated`?`REPEATED`:`DAILY`,n=0;for(let e of nd(t))this.claimQuest(e.id).ok&&n++;return n}static BREW_BATCH_LIMIT=1e3;POTION_RECIPES=[{name:`Minor Health Flask`,herb:`Healing Herb`,herbCost:4,effectDesc:`Restores 5% of current missing HP.`,tier:1,baseValue:20},{name:`Lesser Health Draught`,herb:`Lesser Healing Herb`,herbCost:4,effectDesc:`Restores 10% of current missing HP.`,tier:1,baseValue:30},{name:`Mana Infusion Tonic`,herb:`Mana Herb`,herbCost:4,effectDesc:`Restores 25% of current missing mana.`,tier:1,baseValue:40},{name:`Cleansing Antidote`,herb:`Antidote Herb`,herbCost:5,effectDesc:`Cleanses negative status and restores 5% Max HP.`,tier:1,baseValue:50},{name:`Vitality Elixir`,herb:`Vitality Herb`,herbCost:5,effectDesc:`Restores 15% missing HP, +2.5% max HP/s regen for 15s.`,tier:2,baseValue:70},{name:`Spirit Grass Philter`,herb:`Spirit Grass`,herbCost:5,effectDesc:`Restores 20% missing HP, +4% max mana/s regen for 12s.`,tier:2,baseValue:80},{name:`Moonshade Concoction`,herb:`Moonshade Herb`,herbCost:6,effectDesc:`Restores 25% missing HP, +12% max HP shield for 15s.`,tier:2,baseValue:100},{name:`Sunroot Extract`,herb:`Sunroot Herb`,herbCost:6,effectDesc:`Restores 30% missing HP, +1.5% max mana/s regen for 12s.`,tier:2,baseValue:120},{name:`Silverleaf Cordial`,herb:`Silverleaf Herb`,herbCost:6,effectDesc:`Restores 35% missing HP, reduces incoming damage by 6% for 14s.`,tier:2,baseValue:140},{name:`Windwhisper Brew`,herb:`Windwhisper Grass`,herbCost:7,effectDesc:`Restores 40% missing HP, +5% max mana/s regen for 12s.`,tier:3,baseValue:160},{name:`Bloodroot Restorative`,herb:`Bloodroot`,herbCost:7,effectDesc:`Restores 45% missing HP, 8% damage dealt back as HP for 10s.`,tier:3,baseValue:190},{name:`Frostbloom Draught`,herb:`Frostbloom`,herbCost:7,effectDesc:`Restores 50% missing HP, reduces incoming damage by 8% for 14s.`,tier:3,baseValue:220},{name:`Emberleaf Tincture`,herb:`Emberleaf`,herbCost:8,effectDesc:`Restores 55% missing HP, increases healing received by 10% for 12s.`,tier:3,baseValue:260},{name:`Dreamer's Balm`,herb:`Dreamer's Sage`,herbCost:8,effectDesc:`Restores 20% missing HP and 20% missing mana, +3% max mana/s for 10s.`,tier:3,baseValue:300},{name:`Golden Ginseng Panacea`,herb:`Golden Ginseng`,herbCost:8,effectDesc:`Restores 70% missing HP, +6% max HP/s regen for 18s.`,tier:4,baseValue:360},{name:`Moonlight Blossom Philter`,herb:`Moonshade Herb`,herbCost:9,effectDesc:`Restores 75% missing HP, +7% max mana/s regen for 16s.`,tier:4,baseValue:420},{name:`Sacred Lotus Ambrosia`,herb:`Sacred Lotus`,herbCost:9,effectDesc:`Restores 85% missing HP, +18% max HP shield for 20s.`,tier:4,baseValue:500},{name:`Mandrake Elixir`,herb:`Mandrake Root`,herbCost:9,effectDesc:`Restores 90% missing HP, +8% max mana/s for 18s, reduces damage by 10% for 14s.`,tier:4,baseValue:600},{name:`Spiritbloom Nectar`,herb:`Spiritbloom`,herbCost:10,effectDesc:`Restores 95% missing HP and 25% missing mana, +9% max HP/s for 20s.`,tier:5,baseValue:720},{name:`Worldtree Dew`,herb:`Worldtree Leaf`,herbCost:10,effectDesc:`Restores 100% missing HP and 40% missing mana, +10% max mana/s for 20s. Grants +1% Max HP permanently while carried.`,tier:5,baseValue:900}];ACHIEVEMENT_DEFS=[{id:`first_kill`,title:`First Blood`,desc:`Neutralize your first hostile.`,target:1,rewardGold:50,rewardDiamonds:0,category:`combat`},{id:`level_5`,title:`Ascending`,desc:`Reach player level 5.`,target:5,rewardGold:100,rewardDiamonds:0,category:`progression`},{id:`floor_5`,title:`Fifth Floor`,desc:`Reach floor 5.`,target:5,rewardGold:100,rewardDiamonds:0,category:`progression`},{id:`gold_1000`,title:`Stash Starter`,desc:`Accumulate 1000 gold in a single session.`,target:1e3,rewardGold:200,rewardDiamonds:0,category:`economy`},{id:`forge_10`,title:`Forge Initiate`,desc:`Forge 10 equipment.`,target:10,rewardGold:100,rewardDiamonds:0,category:`crafting`},{id:`slayer_1`,title:`First Contract`,desc:`Complete your first slayer contract.`,target:1,rewardGold:100,rewardDiamonds:0,category:`slayer`}];evaluateAchievements(e=!1){od(this.state)}achievementSeenCount=0;ensureAchievement(e,t){let n=this.state.achievements.find(t=>t.id===e);if(!n){let r=this.ACHIEVEMENT_DEFS.find(t=>t.id===e);n={id:e,title:r?.title??t,desc:r?.desc??t,progress:0,target:r?.target??1,isUnlocked:!1,isClaimed:!1,rewardGold:r?.rewardGold??0,rewardDiamonds:r?.rewardDiamonds??0,category:r?.category??`general`},this.state.achievements.push(n)}return n}claimAchievement(e){let t=this.state.achievements.find(t=>t.id===e);return!t||!t.isUnlocked||t.isClaimed?{ok:!1,gold:0,diamonds:0}:(t.isClaimed=!0,this.state.player.gold+=t.rewardGold,this.state.player.diamonds+=t.rewardDiamonds,this.addLog(`milestone`,`ACHIEVEMENT CLAIMED: ${t.title} completed.`),{ok:!0,gold:t.rewardGold,diamonds:t.rewardDiamonds})}evaluateAchievementsUnlocks(){od(this.state)}getState(){return this.state}nowWallMs(){return Date.now()}snapshotForSave(){return this.state.meta.savedWallMs=Date.now(),this.state.meta.savedElapsedMs=Date.now(),this.state.meta.nextId=this.state.meta.nextId,this.state}restore(e){this.loadState(e)}exportSaveJson(){return hm(this.state)}importSaveJson(e){let t=function(e){let t=_m(e);if(!t)return null;t.meta.bootCount=(t.meta.bootCount??0)+1;let n=rh();return n.push({id:t.meta.bootCount,name:t.meta.playerName,lastPlayedMs:Date.now(),playerName:t.meta.playerName}),eh(fm,JSON.stringify(n)),t}(e.trim());return t?(this.loadState(t),this.state.pendingOfflineLoot=null,this.addLog(`system`,`SAVE RESTORED: game state imported from archive.`),!0):!1}resetGame(){this.loadState(this.createDefaultState()),this.respawnLeft=0,this.slayerAutomationCooldown=0,this.slayerAutomationCursor=0,this.eightHourIdleAlertPending=!1,this.addLog(`system`,`SYSTEM RESET: factory protocol restored.`)}consumeEightHourIdleAlert(){let e=this.eightHourIdleAlertPending;return this.eightHourIdleAlertPending=!1,e}loadState(e){this.slayerAutomationCooldown=0,this.slayerAutomationCursor=0,this.state=pp(e),ng(this.state),this.state.slayer.tasks=this.ensureSlayerTasks(this.state.slayer.tasks),this.state.slayer.currentTask=this.state.slayer.tasks[0]??this.state.slayer.currentTask,this.evaluateAchievementsUnlocks()}harvestPlot(e){let t=this.state.harvest.plots.find(t=>t.id===e);!t||this.state.harvest.farmingLvl<t.reqLvl||!t.isReady||this.collectPlot(e)}mineVein(e){let t=this.state.harvest.veins.find(t=>t.id===e);!t||this.state.harvest.miningLvl<t.reqLvl||!t.isReady||this.collectVein(e)}togglePlotAutoQueue(e){let t=this.state.harvest.plots.find(t=>t.id===e);t&&(t.autoQueue=!t.autoQueue)}toggleVeinAutoQueue(e){let t=this.state.harvest.veins.find(t=>t.id===e);t&&(t.autoQueue=!t.autoQueue)}toggleAutoAdvance(){this.state.player.autoAdvance=!this.state.player.autoAdvance}equipItem(e){let t=this.state.inventory.find(t=>t.id===e);if(!t)return;if(t.category===`Potion`){this.usePotion(e);return}if(!_a(t)||t.slot.trim()===``)return;let n=gr(t.slot,t.name);for(let e of this.state.inventory)e.isEquipped&&gr(e.slot,e.name).toLowerCase()===n.toLowerCase()&&(e.isEquipped=!1);let r=this.state.inventory.findIndex(t=>t.id===e);if(r>=0){let e=this.state.inventory[r];e.count>1?(this.state.inventory[r]={...e,count:e.count-1,isEquipped:!1},this.state.inventory.push({...e,id:`eq_${this.state.meta.nextId++}`,count:1,isEquipped:!0})):this.state.inventory[r]={...e,isEquipped:!0}}_r(n)&&(this.state.player.activeWeaponSlot=n),this.state.automation.manualEquipSlots.push(n),this.addLog(`system`,`GEAR EQUIPPED: ${t.name.toUpperCase()} -> ${t.slot}.`)}unequipItem(e){let t=this.state.inventory.find(t=>t.id===e);if(!t||!t.isEquipped)return;t.isEquipped=!1;let n=ao(this.state)??this.state.player.activeWeaponSlot;this.state.player.activeWeaponSlot=n,this.state.automation.manualEquipSlots.push(gr(t.slot,t.name)),this.addLog(`system`,`GEAR UNEQUIPPED: ${t.name.toUpperCase()}.`)}sellItem(e,t=1){let n=this.state.inventory.findIndex(t=>t.id===e);if(n<0)return;let r=this.state.inventory[n];if(r.isEquipped){this.addLog(`system`,`SALE REFUSED: ${r.name} is equipped.`);return}let i=Math.max(1,Math.min(r.count,t)),a=Math.trunc(i*r.sellValue);r.count>i?this.state.inventory[n]={...r,count:r.count-i}:this.state.inventory.splice(n,1),this.state.player.gold=O(this.state.player.gold,a),this.addLog(`gain`,`ITEM SOLD: ${i} x ${r.name} for +${a} CREDITS.`)}usePotion(e){let t=this.state.inventory.find(t=>t.id===e);return!t||t.category!==`Potion`?!1:this.usePotionByName(t.name)}addPotionBuff(e,t,n,r,i){this.state.activeBuffs=this.state.activeBuffs.filter(e=>e.type!==n||e.name!==t),this.state.activeBuffs.push({id:`buff_${e}_${this.state.meta.nextId++}`,name:t,type:n,value:r,durationRemaining:i,totalDuration:i})}usePotionByName(e){if(this.state.player.recoverLeft>0)return!1;let t=ud(e);if(!t)return!1;let n=this.state.inventory.find(t=>t.name.toLowerCase()===e.toLowerCase()&&t.category===`Potion`);if(!n||n.count<=0)return!1;let r=tc(this.state),i=this.state.player.hp>=r.maxHp,a=this.state.player.mana>=r.maxMana,o=t.directMissingHpPct>0||t.directMaxHpPct>0||t.regenHpPctPerSec>0,s=t.directMissingManaPct>0||t.regenManaPctPerSec>0;if(!(t.shieldPctMaxHp>0||t.damageReductionPct>0||t.lifestealPct>0||t.healBoostPct>0||t.cleanseNegatives)&&(!o||i)&&(!s||a)){let e=o&&s?`health and mana`:o?`health`:`mana`;return this.addLog(`system`,`POTION HELD: ${e} already full.`),!1}let c=Math.max(0,r.maxHp-this.state.player.hp)*t.directMissingHpPct*(1+r.healBoost);t.directMaxHpPct>0&&(c+=r.maxHp*t.directMaxHpPct*(1+r.healBoost));let l=Math.max(0,r.maxMana-this.state.player.mana)*t.directMissingManaPct;if(this.state.player.hp=Math.min(r.maxHp,this.state.player.hp+c),this.state.player.mana=Math.min(r.maxMana,this.state.player.mana+l),t.cleanseNegatives&&(this.state.player.failuresInRow=0),t.regenHpPctPerSec>0&&this.addPotionBuff(`hp`,`${n.name} Regen`,`REGEN_HP`,t.regenHpPctPerSec,t.regenDurationSec),t.regenManaPctPerSec>0&&this.addPotionBuff(`mp`,`${n.name} Mana Regen`,`REGEN_MANA`,t.regenManaPctPerSec,t.regenDurationSec),t.shieldPctMaxHp>0&&this.addPotionBuff(`shd`,`${n.name} Shield`,`SHIELD`,t.shieldPctMaxHp,t.shieldDurationSec),t.damageReductionPct>0&&this.addPotionBuff(`red`,`${n.name} Protection`,`DAMAGE_REDUCTION`,t.damageReductionPct,t.damageReductionDurationSec),t.lifestealPct>0&&this.addPotionBuff(`ls`,`${n.name} Lifesteal`,`LIFESTEAL`,t.lifestealPct,t.lifestealDurationSec),t.healBoostPct>0&&this.addPotionBuff(`hb`,`${n.name} Heal Boost`,`HEAL_BOOST`,t.healBoostPct,t.healBoostDurationSec),--n.count,n.count<=0){let e=this.state.inventory.indexOf(n);e>=0&&this.state.inventory.splice(e,1)}return this.addLog(`loot`,`POTION DEPLOYED: ${n.name}.`),!0}selectActiveWeapon(e){let t=gr(e,``);if(!_r(t))return;let n=this.state.inventory.find(e=>e.isEquipped&&_a(e)&&gr(e.slot,e.name).toLowerCase()===t.toLowerCase());n&&this.state.player.activeWeaponSlot.toLowerCase()!==t.toLowerCase()&&(this.state.player.activeWeaponSlot=t,this.addLog(`system`,`WEAPON DRAWN: ${n.name.toUpperCase()}.`))}setActiveWeaponSlot(e){this.selectActiveWeapon(e)}selectHpPotion(e){ud(e)&&(this.state.potionSettings.selectedHpPotion=e)}selectMpPotion(e){ud(e)&&(this.state.potionSettings.selectedMpPotion=e)}dismantleEquipment(e,t=1){let n=this.state.inventory,r=n.find(t=>t.id===e&&!t.isEquipped&&_a(t));if(!r)return;let i=_p(r.name,r.slot),a=(r.slot??``).toLowerCase(),o=Math.max(0,t),s=0,c=0;for(let e of n){if(o<=0)break;if(e.isEquipped||!_a(e)||e.tier!==r.tier||(e.slot??``).toLowerCase()!==a||(e.stars??0)!==(r.stars??0)||_p(e.name,e.slot).toLowerCase()!==i.toLowerCase())continue;let t=Math.max(1,Math.trunc(e.count)),n=Math.min(o,t);s=O(s,en(em(e),n)),c+=n,o-=n,e.count-=n}this.state.inventory=n.filter(e=>e.count>0),this.state.player.gold=O(this.state.player.gold,s);let l=(r.stars??0)>0?` ${r.stars}★`:``;this.addLog(`gain`,`DISMANTLED: ${c}x ${i} [T${r.tier}${l}] for +${W(s)} CREDITS.`)}dismantleAllUnequipped(){let e=this.state.inventory,t=e.filter(e=>!e.isEquipped&&_a(e));if(t.length===0){this.addLog(`system`,`DISMANTLE: No unequipped gear in inventory.`);return}let n=0,r=0;for(let e of t){let t=Math.max(1,Math.trunc(e.count));n=O(n,en(em(e),t)),r+=t}this.state.inventory=e.filter(e=>e.isEquipped||!_a(e)),this.state.player.gold=O(this.state.player.gold,n),this.addLog(`gain`,`TACTICAL SALVAGE: Dismantled ${r} unequipped items for +${W(n)} CREDITS.`)}mergeEquipment(e){let t=this.state.inventory,n=t.find(t=>t.id===e&&!t.isEquipped&&_a(t));if(!n)return;let r=_p(n.name,n.slot),i=gr(n.slot,n.name),a=t.filter(e=>!e.isEquipped&&_a(e)&&e.tier===n.tier&&(e.stars??0)===(n.stars??0)&&gr(e.slot,e.name).toLowerCase()===i.toLowerCase()&&_p(e.name,e.slot).toLowerCase()===r.toLowerCase()),o=a.reduce((e,t)=>e+Math.max(1,Math.trunc(t.count)),0);if(o<3){this.addLog(`system`,`MERGE FAILED: Requires 3x duplicate items (have ${o}).`);return}if(n.tier>=D()){this.addLog(`system`,`MERGE CAP: ${r} is already at the apex tier (${at(n.tier).id}).`);return}let s=3;for(let e of a){if(s<=0)break;let t=Math.max(1,Math.trunc(e.count)),n=Math.min(s,t);s-=n,e.count-=n}let c=n.tier+1,l=_r(n.slot),u=l?c*12:0,d=l?0:c*8,f=l?0:c*4,p=l?`+${u} ATK`:`+${d} DEF, +${f} VIT`,m=at(n.tier),h=at(c),g={id:`merge_${this.state.meta.nextId++}`,name:r,category:`Equipment`,count:1,tier:c,slot:n.slot,statDesc:p,sellValue:c*35,isEquipped:!1,atk:u,def:d,vit:f,stars:n.stars??0};this.state.inventory=t.filter(e=>e.count>0),this.addEquipmentDrop(g),this.addLog(`gain`,`EQUIPMENT MERGE: Fused 3x ${m.id} ${r} into 1x ${h.id} ${r}!`)}mergeAllEquipment(){let e=0,t=0,n=[];for(;t++<100;){let t=new Map;for(let e of this.state.inventory){if(e.isEquipped||!_a(e)||e.tier>=D())continue;let n=_p(e.name,e.slot),r=gr(e.slot,e.name),i=`${n}_${e.tier}_${r}_s${e.stars??0}`,a=t.get(i);a?a.push(e):t.set(i,[e])}let r=0;for(let e of t.values()){let t=e.reduce((e,t)=>e+Math.max(1,Math.trunc(t.count)),0),i=Math.trunc(t/3);if(i<=0)continue;let a=e[0],o=a.tier,s=o+1,c=_p(a.name,a.slot),l=_r(a.slot),u=l?s*12:0,d=l?0:s*8,f=l?0:s*4,p=l?`+${u} ATK`:`+${d} DEF, +${f} VIT`,m=i*3;for(let t of e){if(m<=0)break;let e=Math.max(1,Math.trunc(t.count)),n=Math.min(m,e);m-=n,t.count-=n}let h={id:`merge_${this.state.meta.nextId++}`,name:c,category:`Equipment`,count:i,tier:s,slot:a.slot,statDesc:p,sellValue:s*35,isEquipped:!1,atk:u,def:d,vit:f,stars:a.stars??0};this.state.inventory=this.state.inventory.filter(e=>e.count>0),this.addEquipmentDrop(h),r+=i;let g=at(o).id,_=at(s).id;n.push(`EQUIPMENT MERGE: Fused ${i*3}x ${g} ${c} into ${i}x ${_} ${c}!`)}if(r===0)break;e+=r;for(let e of n)this.addLog(`gain`,e);n=[]}e>0&&this.addLog(`gain`,`BATCH MERGE COMPLETE: Executed ${e} tactical equipment fusion(s)!`)}setHpAutoThreshold(e){this.state.potionSettings.hpAutoThresholdPct=Math.max(0,Math.min(100,e))}setMpAutoThreshold(e){this.state.potionSettings.mpAutoThresholdPct=Math.max(0,Math.min(100,e))}setCombatSpeed(e){this.state.player.combatSpeed=m(e,this.state.player.lvl)}applyTalentEffect(e,t){let n=tc(this.state),r=fs(t),i=this.state.player,a=this.state.monster,o=e=>{var t=n;let r=lo(t)/Math.max(1e-6,t.atkSpeed)*e*ca(a.armor),i=Math.min(a.shield,r);a.shield-=i;let o=r-i;o>0&&(a.hp=Math.max(0,a.hp-o))};switch(e){case`nanite_heal`:i.hp=Math.min(n.maxHp,i.hp+n.maxHp*.4*r),i.shield=Math.min(n.maxShield,i.shield+n.maxShield*.25*r);break;case`mana_rampage`:o(2.5*r);break;case`aegis_bastion`:i.shield=Math.min(n.maxShield*1.5,i.shield+n.maxShield*.6*r);break;case`phoenix_protocol`:i.hp=n.maxHp,i.shield=Math.min(n.maxShield,i.shield+n.maxShield*.4*r);break;case`void_pulse`:o(3*r)}}activateTalent(e){let t=this.state.talent.activeTalents.find(t=>t.id===e);if(!t||t.cooldownRemaining>0||this.state.player.recoverLeft>0||this.respawnLeft>0)return!1;let n=ec(e);if(this.state.player.mana<n)return!1;this.state.player.mana-=n;let r=Math.max(1,t.rank);return this.applyTalentEffect(e,r),t.isActive=t.durationSeconds>0,t.durationRemaining=ps(t,r),t.cooldownRemaining=ms(t,r),this.addLog(`milestone`,`TALENT DEPLOYED: ${t.name} (Rank ${r}).`),!0}upgradeTalent(e){let t=this.state.talent.talentPoints,n=this.state.talent.activeTalents.find(t=>t.id===e);if(n){if(n.rank>=n.maxRank)return!1;let e=hs(n.rank);return t<e?!1:(this.state.talent.talentPoints=Math.max(0,t-e),n.rank++,!0)}let r=this.state.talent.struggleTalents.find(t=>t.id===e);if(!r||r.rank>=r.maxRank)return!1;let i=hs(r.rank);return t<i?!1:(this.state.talent.talentPoints=Math.max(0,t-i),r.rank++,!0)}autoTriggerTalents(){if(!(this.state.player.recoverLeft>0||this.respawnLeft>0))for(let e of this.state.talent.activeTalents){if(e.rank<=0||e.cooldownRemaining>0)continue;let t=ec(e.id);if(this.state.player.mana<t)continue;this.state.player.mana-=t;let n=Math.max(1,e.rank);this.applyTalentEffect(e.id,n),e.isActive=e.durationSeconds>0,e.durationRemaining=ps(e,n),e.cooldownRemaining=ms(e,n)}}brewPotion(t,n,r=1){let i=Math.max(1,Math.min(e.BREW_BATCH_LIMIT,r)),a=this.POTION_RECIPES.find(e=>e.name===t);if(!a)return this.addLog(`system`,`ALCHEMY FAILED: unknown potion ${t}.`),!1;let o=this.state.inventory.findIndex(e=>e.name===n&&e.category===`Resource`),s=o>=0?this.state.inventory[o].count:0,c=a.herbCost*i;if(s<c)return this.addLog(`system`,`ALCHEMY FAILED: requires ${c}x ${n} (have ${Math.floor(s)}).`),!1;let l=this.state.armory.upgrades.find(e=>e.id===`herb_conservation`)?.rank??0,u=l>0&&Math.random()<.1*l?c-a.herbCost:c;o>=0&&(this.state.inventory[o].count-=u);let d=this.state.inventory.findIndex(e=>e.name===t&&e.category===`Potion`);d>=0?this.state.inventory[d].count+=i:this.state.inventory.push({id:`potion_${this.state.meta.nextId++}`,name:t,category:`Potion`,count:i,tier:a.tier,slot:`Potion`,statDesc:a.effectDesc,sellValue:a.baseValue,isEquipped:!1,atk:0,def:0,vit:0,stars:0}),this.state.lifetime.brewed+=i;let f=function(e){return es(e)}(Math.max(1,this.state.armory.herbloreLvl))*i/100;this.state.armory.herbloreXp=Math.max(0,this.state.armory.herbloreXp+f);let p=this.state.armory.upgrades.find(e=>e.id===`botanical_transmutation`)?.rank??0;if(p>0){let e=p*2*i;this.state.essence.faith+=e,this.addLog(`gain`,`ALCHEMY SYNTHESIZED: ${t} x${i} (botanical transmutation).`)}else this.addLog(`gain`,`ALCHEMY SYNTHESIZED: ${t} x${i}.`);return!0}newSlayerTask(e,t=null,n=0,r=!1){let i=Math.max(1,Math.min(100,pc(this.state.player.maxStageIndex))),a=Math.max(1,Math.min(i,pc(this.state.player.stageIndex))),o=Math.max(1,a-5),s=Math.max(o,Math.min(a,i)),c=t===null?s>o?o+Math.floor(Math.random()*(s-o+1)):o:Math.max(1,Math.min(i,t)),l=np(this.state.slayer.lvl),u=Math.max(0,l-4),d=l>u?u+Math.floor(Math.random()*(l-u+1)):u,f=Math.max(d,Math.max(0,Math.min(l,n))),p=ip(f),m=sf(f),h=m[Math.floor(Math.random()*m.length)],g=1+f*.35,_=1+h/100,v=ff(Math.trunc((c*35+100)*g*_),this.state.slayer.lvl),y=Math.trunc((3+Math.floor(c/5)+Math.floor(f/3))*(1+h/250)),b=df(Math.max(3,Math.min(500,y)),this.state.slayer.lvl),x=rp(f,v,Math.random,r);return{id:e,targetName:af,tier:p,targetFloor:c,currentKills:0,requiredKills:h,rewardGold:v+x.extraGold,rewardPoints:b,rewardDiamonds:x.diamonds,rewardFaith:x.faith,rewardBones:x.bones,isCompleted:!1}}ensureSlayerTasks(e){let t=ep(this.state.slayer.lvl),n=e.slice(0,t);for(;n.length<t;){let e=`slayer_${n.length+1}_${1e3+Math.floor(Math.random()*8999)}`;n.push(this.newSlayerTask(e))}return n}applySlayerCompletionRewards(e){let t=Math.max(0,rt(e.tier));this.state.player.gold=O(this.state.player.gold,e.rewardGold),this.state.player.diamonds=O(this.state.player.diamonds,e.rewardDiamonds),this.state.slayer.slayerPoints=_t(this.state.slayer.slayerPoints,e.rewardPoints),this.state.slayer.rerollCharges=Math.min(5,this.state.slayer.rerollCharges+1),this.state.slayer.rerollStreak=0,e.rewardFaith>0&&(this.state.essence.faith=O(this.state.essence.faith,e.rewardFaith)),e.rewardBones>0&&(this.state.necro.boneEssence=O(this.state.necro.boneEssence,e.rewardBones));let n=pf(t),r=Math.max(1,Math.min(100,this.state.slayer.lvl)),i=r>=100?0:gt(this.state.slayer.xp,n);for(;r<100&&i>=as(r);)i-=as(r),r++,this.addLog(`skill`,`CLASS LEVEL UP: Slayer reached Level ${r}!`);r>=100&&(i=0),this.state.slayer.lvl=r,this.state.slayer.xp=i;let a=``;e.rewardDiamonds>0&&(a+=`, +${e.rewardDiamonds} DIA`),e.rewardFaith>0&&(a+=`, +${e.rewardFaith} FAITH`),e.rewardBones>0&&(a+=`, +${e.rewardBones} BONE`),this.addLog(`milestone`,`SLAYER CONTRACT COMPLETE [${e.tier}]: ${e.targetName} (+${e.rewardGold} CR, +${e.rewardPoints} PTS${a})`),this.state.lifetime.slayerMissions=O(this.state.lifetime.slayerMissions,1)}completeSlayerTask(e){let t=this.ensureSlayerTasks(this.state.slayer.tasks),n=t.findIndex(t=>t.id===e&&!t.isCompleted);if(n<0)return this.state.slayer.tasks=t,!1;let r=t[n];return r.currentKills<r.requiredKills?(this.state.slayer.tasks=t,!1):(this.applySlayerCompletionRewards(r),t[n]=this.newSlayerTask(r.id),this.state.slayer.tasks=this.ensureSlayerTasks(t),this.state.slayer.currentTask=this.state.slayer.tasks[0]??this.state.slayer.currentTask,!0)}claimSlayerTask(e){let t=this.state.slayer.tasks.find(t=>t.id===e&&!t.isCompleted);return!t||t.currentKills<t.requiredKills?{ok:!1,gold:0,points:0,diamonds:0,faith:0,bones:0}:this.completeSlayerTask(e)?{ok:!0,gold:t.rewardGold,points:t.rewardPoints,diamonds:t.rewardDiamonds,faith:t.rewardFaith,bones:t.rewardBones}:{ok:!1,gold:0,points:0,diamonds:0,faith:0,bones:0}}rerollSlayerTask(e=``){let t=this.state.slayer,n=this.ensureSlayerTasks(t.tasks),r=e===``?0:n.findIndex(t=>t.id===e);if(r<0)return this.state.slayer.tasks=n,!1;let i=t.rerollCharges>0,a=i?0:hf(t.lvl,t.rerollStreak);if(!i&&this.state.player.gold<a)return this.state.slayer.tasks=n,!1;let o=n[r],s=Math.max(0,rt(o.tier)),c=t.bonusPity+1>=3,l=this.newSlayerTask(o.id,null,s,c);n[r]=l,a>0&&(this.state.player.gold=O(this.state.player.gold,-a));let u=l.rewardDiamonds>0||l.rewardFaith>0||l.rewardBones>0;this.state.slayer.tasks=n,this.state.slayer.currentTask=n[0]??l,this.state.slayer.rerollCharges=i?t.rerollCharges-1:t.rerollCharges,this.state.slayer.rerollStreak=i?0:Math.min(64,t.rerollStreak+1),this.state.slayer.bonusPity=u?0:Math.min(64,t.bonusPity+1),this.state.lifetime.rerolls=O(this.state.lifetime.rerolls,1);let d=i?`1 FREE CHARGE`:`${a} CR`,f=c?` · PITY SPOILS`:``;return this.addLog(`system`,`SLAYER CONTRACT REROLLED [${d}]: ${o.tier} → ${l.tier}, ${l.requiredKills} kills${f}`),!0}buyOutSlayerTask(e){let t=this.ensureSlayerTasks(this.state.slayer.tasks),n=t.findIndex(t=>t.id===e);if(n<0)return this.state.slayer.tasks=t,!1;let r=t[n];if(r.isCompleted)return!1;let i=mf(Math.max(0,rt(r.tier)),r.requiredKills);return this.state.player.diamonds<i?(this.state.slayer.tasks=t,!1):(this.state.player.diamonds=O(this.state.player.diamonds,-i),this.state.lifetime.diamondsSpent=O(this.state.lifetime.diamondsSpent,i),this.applySlayerCompletionRewards(r),t[n]=this.newSlayerTask(r.id),this.state.slayer.tasks=this.ensureSlayerTasks(t),this.state.slayer.currentTask=this.state.slayer.tasks[0]??this.state.slayer.currentTask,this.addLog(`milestone`,`SLAYER CONTRACT BOUGHT OUT [${r.tier}]: ${r.targetName} for ${i} DIAMONDS (+${r.rewardGold} CR, +${r.rewardPoints} PTS)`),!0)}drainFaith(e,t){if(!e.aegisActive)return e;let n=e.upgrades.find(e=>e.id===`faith_preserve`)?.rank??0,r=Math.max(.2,1-.15*n),i=Math.floor(t/1e3*.5*r),a=Math.max(0,e.faith-i);return{...e,faith:a,faithRemainder:0,aegisActive:a>0}}resume(){let e=Date.now();if(this.state.pendingOfflineLoot){this.state.meta.savedWallMs=e,this.state.meta.savedElapsedMs=e;return}let t=this.state.meta.savedWallMs>0?e-this.state.meta.savedWallMs:0;if(t<5e3){this.state.meta.savedWallMs=e,this.state.meta.savedElapsedMs=e;return}this.eightHourIdleAlertPending=t>=288e5;let n=this.computeOfflineLoot(t),r=this.drainFaith(this.state.essence,t),i={...n,rawAwaySeconds:Math.floor(t/1e3),faithDrained:Math.max(0,this.state.essence.faith-r.faith)};this.state.essence=r,this.state.pendingOfflineLoot=i,this.state.meta.savedWallMs=e,this.state.meta.savedElapsedMs=e,this.checkDayRollover()}claimOfflineLoot(){let e=this.state.pendingOfflineLoot;if(!e)return;this.applyOfflineLoot(e);let t=e.items.some(e=>e.category===`Equipment`&&e.slot!==``&&e.tier>0);this.state.automation.autoEquipBestGear&&t&&this.autoEquipBestGear(!0),this.tickForgeOffline(e),this.evaluateAchievementsUnlocks(),this.state.pendingOfflineLoot=null}dismissOfflineLoot(){this.state.pendingOfflineLoot=null}applyOfflineLoot(e){let t=Math.max(1,Math.min(1e5,e.finalStage)),n=tc(this.state);this.state.monster=gl(t,d(n,u(this.state,n)));let r=0,i=0;for(let t of e.items)if(!(t.count<=0)){if(t.isEquipment===!0||t.category===`Equipment`&&t.slot!==``&&t.tier>0){let e=d0(`loot_${this.state.meta.nextId++}`,t.slot,t.tier,t.count);this.addEquipmentDrop(e)}else this.addToInventory(t.name,t.count),ih.includes(t.name)&&(r+=t.count),g.includes(t.name)&&(i+=t.count)}if(e.beastsTamed>0){let r=gl(t,d(n,u(this.state,n))),i=0;for(let t=0;t<e.beastsTamed&&this.state.beasts.beasts.length<100;t++)this.state.beasts.beasts.push({id:`beast_${this.state.meta.nextId++}`,name:r.name,rank:1,stars:1,lvl:1,xp:0,dps:Math.max(4,r.damage*.6),hp:r.maxHp*.5,maxHp:r.maxHp*.5,trait:`Autonomous Scout`,element:``}),i++;i>0&&(this.state.lifetime.beastsTamed=O(this.state.lifetime.beastsTamed,i))}let a=0,o=0,s=0,c=0,l=0,f=e.slayerKills;if(f>0){let e=this.ensureSlayerTasks(this.state.slayer.tasks);for(let t=0;t<e.length;t++){let n=e[t];if(n.isCompleted)continue;let r=n.currentKills+f;if(r<n.requiredKills){e[t]={...n,currentKills:r};continue}a=O(a,n.rewardGold),o=O(o,n.rewardDiamonds),s=O(s,n.rewardFaith),c=O(c,n.rewardBones);let i=pf(Math.max(0,rt(n.tier))),u=Math.max(1,Math.min(100,this.state.slayer.lvl)),d=u>=100?0:gt(this.state.slayer.xp,i);for(;u<100&&d>=as(u);)d-=as(u),u++;u>=100&&(d=0),this.state.slayer.lvl=u,this.state.slayer.xp=d,this.state.slayer.slayerPoints=_t(this.state.slayer.slayerPoints,n.rewardPoints),this.state.slayer.rerollCharges=Math.min(5,this.state.slayer.rerollCharges+1),this.state.slayer.rerollStreak=0,l++,e[t]=this.newSlayerTask(n.id)}this.state.slayer.tasks=this.ensureSlayerTasks(e),this.state.slayer.currentTask=this.state.slayer.tasks[0]??this.state.slayer.currentTask}let p=Math.max(1,Math.min(100,this.state.player.lvl)),m=p>=100?0:gt(this.state.player.xp,e.xpEarned),h=0;for(;p<100&&m>=ss(p);)m-=ss(p),p++,h++;if(p>=100&&(m=0),this.state.player.gold=O(O(this.state.player.gold,e.goldEarned),a),this.state.player.diamonds=O(this.state.player.diamonds,o),this.state.player.xp=m,this.state.player.lvl=p,this.state.player.stageIndex=t,this.state.player.maxStageIndex=Math.max(this.state.player.maxStageIndex,t),this.state.player.killsInStage=0,this.state.player.failuresInRow=0,h>0){let e=tc(this.state);this.state.player.hp=e.maxHp,this.state.player.shield=e.maxShield,this.state.player.mana=e.maxMana}this.state.necro.boneEssence=O(O(this.state.necro.boneEssence,e.bonesEarned),c),this.state.essence.faith=O(O(this.state.essence.faith,e.faithEarned),s),this.state.talent.talentPoints=_t(_t(this.state.talent.talentPoints,h),e.talentPointsGained),this.state.lifetime.totalKills=O(this.state.lifetime.totalKills,e.kills),this.state.lifetime.herbsHarvested=O(this.state.lifetime.herbsHarvested,r),this.state.lifetime.oresMined=O(this.state.lifetime.oresMined,i),this.state.lifetime.slayerMissions=O(this.state.lifetime.slayerMissions,l),this.addLog(`milestone`,`OFFLINE REPORT PROCESSED: +${e.goldEarned} CREDITS, +${e.xpEarned} XP, +${e.bonesEarned} BONE ESSENCE, +${e.faithEarned} FAITH (${e.kills} kills).`)}tickForgeOffline(e){let t=Math.min(Math.max(e.rawAwaySeconds,e.effectiveSeconds),28800);if(t<=0)return;this.smeltingTick(Math.min(t,3600));let n=this.state.forge.smeltingUpgrades;if(this.state.forge.autoSmelt&&he(n)){let e=0;for(;e<1e4;){e++;let r=this.state.forge.batches.length;if(this.startSmelting(me(n),ce(this.state.automation.autoBarUsagePct)),this.state.forge.batches.length===r)break;this.smeltingTick(Math.min(t,3600))}}if(this.state.forge.autoMerge&&et(this.state.forge.mergeUpgrades)){let e=Math.min(200,Math.floor(t*2)),n=ce(this.state.automation.autoBarUsagePct);for(let t=0;t<e;t++){let e=this.state.forge.mergesDone;if(this.autoMergePass(n),this.state.forge.mergesDone===e)break}}}computeOfflineLoot(e){return ev(this.state,tc(this.state),e)}simulateOffline(e=8){this.state.pendingOfflineLoot=this.computeOfflineLoot(e*36e5)}simulateOfflineRecon(e=8){this.state.pendingOfflineLoot=this.computeOfflineLoot(Math.trunc(e)*36e5)}reanchor(e=Date.now()){this.state.meta.savedWallMs=e,this.state.meta.savedElapsedMs=e,this.state.meta.nextId=this.state.meta.nextId}reachableStage(){return Math.max(1,Math.min(1e5,this.state.player.maxStageIndex))}navStage(e){if(this.state.player.recoverLeft>0)return;let t=Math.max(1,Math.min(this.reachableStage(),this.state.player.stageIndex+Math.trunc(e)));t!==this.state.player.stageIndex&&this.moveToStage(t,!0)}setStage(e){this.state.player.recoverLeft>0||this.moveToStage(Math.max(1,Math.min(this.reachableStage(),Math.trunc(e))),!1)}spawnMonster(e,t=this.state){let n=tc(t);return gl(e,d(n,u(t,n)))}moveToStage(e,t){this.respawnLeft=sl;let n=lc(e);this.state.player.stageIndex=e,this.state.player.killsInStage=0,this.state.player.failuresInRow=0,this.state.monster=this.spawnMonster(e),t&&this.addLog(`system`,`STAGE TRANSFER: traversing to Floor ${n.floor} / Sector ${n.sector} / Zone ${n.zone} / Encounter ${n.encounterCode}.`)}tickSlayerKill(){let e=this.ensureSlayerTasks(this.state.slayer.tasks),t=!1,n=e.map(e=>{if(e.isCompleted)return e;t=!0;let n=e.currentKills+1;return n<e.requiredKills?{...e,currentKills:n}:(this.applySlayerCompletionRewards(e),this.newSlayerTask(e.id))});t&&(this.state.slayer.tasks=this.ensureSlayerTasks(n),this.state.slayer.currentTask=this.state.slayer.tasks[0]??this.state.slayer.currentTask)}collectPlot(e){let t=this.state.harvest.plots.find(t=>t.id===e);if(!t)return;let n=(2+((this.state.harvest.upgrades.find(e=>e.id===`harvest_yield`)?.rank??0)+(this.state.armory.upgrades.find(e=>e.id===`herb_yield`)?.rank??0)))*2**(t.proficiencyLevel-1);this.addToInventory(t.herbName,n);let r=Math.max(1,Math.floor(n)),[i,a]=this.advanceProficiency(t.proficiencyLevel,t.proficiencyXp,r);t.proficiencyLevel=i,t.proficiencyXp=a,t.growthProgress=0,t.isReady=!1,this.state.harvest.farmingLvl<100&&(this.state.harvest.farmingXp=O(this.state.harvest.farmingXp,du(t.herbName,n))),this.state.lifetime.herbsHarvested++,this.addLog(`loot`,`FARMING: Collected ${n}x ${t.herbName}`)}collectVein(e){let t=this.state.harvest.veins.find(t=>t.id===e);if(!t)return;let n=(3+((this.state.harvest.upgrades.find(e=>e.id===`harvest_yield`)?.rank??0)+(this.state.armory.upgrades.find(e=>e.id===`herb_yield`)?.rank??0)+(this.state.harvest.upgrades.find(e=>e.id===`mining_yield`)?.rank??0)))*2**(t.proficiencyLevel-1);this.addToInventory(t.oreName,n);let r=Math.max(1,Math.floor(n)),[i,a]=this.advanceProficiency(t.proficiencyLevel,t.proficiencyXp,r);t.proficiencyLevel=i,t.proficiencyXp=a,t.growthSeconds=0,t.isReady=!1,this.state.harvest.miningLvl<100&&(this.state.harvest.miningXp=O(this.state.harvest.miningXp,du(t.oreName,n))),this.state.lifetime.oresMined++,this.addLog(`loot`,`ORE EXTRACTED: Excavated ${n}x ${t.oreName}`)}advanceProficiency(e,t,n){let r=e,i=t+n;for(;r<100&&i>=ls(r+1);)i-=ls(r+1),r++;return[r,i]}addToInventory(e,t){let n=this.state.inventory.find(t=>t.name===e&&t.category!==`Equipment`&&t.category!==`Potion`);n?n.count+=t:this.state.inventory.push({id:`item_${this.state.meta.nextId++}`,name:e,category:`Resource`,count:t,tier:1,slot:``,statDesc:``,sellValue:10,isEquipped:!1,atk:0,def:0,vit:0,stars:0})}getBarCount(e){let t=this.state.inventory.find(t=>t.name===e&&t.category===`Resource`);return t?Math.floor(t.count):0}consumeBars(e,t){let n=this.state.inventory.find(t=>t.name===e&&t.category===`Resource`);if(n&&(n.count-=t,n.count<=0)){let e=this.state.inventory.indexOf(n);this.state.inventory.splice(e,1)}}startSmelting(e,t=0){let n=this.state.forge.smeltingUpgrades,r=this.state.forge.selectedOre;for(let i=0;i<e&&!(this.possibleSmeltBatches(r,t)<=0);i++)this.consumeResource(r,de(n)),this.consumeResource(`Coal`,fe(n)),this.state.forge.batches.push({ore:r,bars:ue(n),remainingSeconds:le(n)})}possibleSmeltBatches(e,t){let n=this.state.forge.smeltingUpgrades,r=pe(n)-this.state.forge.batches.length;if(r<=0)return 0;let i=de(n),a=fe(n),o=Math.max(0,Math.min(100,t))/100,s=Math.floor(this.resourceCount(e)*(1-o)),c=Math.floor(this.resourceCount(`Coal`)*(1-o)),l=i>0?Math.floor(s/i):0,u=a>0?Math.floor(c/a):2**53-1;return Math.max(0,Math.min(r,l,u))}resourceCount(e){let t=this.state.inventory.find(t=>t.name===e&&t.category===`Resource`);return t?Math.floor(t.count):0}consumeResource(e,t){if(t<=0)return;let n=this.state.inventory.find(t=>t.name===e&&t.category===`Resource`);if(n&&(n.count-=t,n.count<=0)){let e=this.state.inventory.indexOf(n);e>=0&&this.state.inventory.splice(e,1)}}craftEquipment(e){let{name:t,tier:n,slot:r,reqBar:i,reqQty:a}=e;if(a<=0)return!1;let o=this.state.inventory.findIndex(e=>e.name===i&&e.category===`Resource`),s=o>=0?this.state.inventory[o].count:0;if(o<0||s<a)return this.addLog(`system`,`FORGE FAILED: requires ${a}x ${i} (have ${Math.floor(s)}).`),!1;let c=this.state.automation.craftMaterialUsagePct,l=s-a,u=s*(100-c)/100;if(c>0&&l<u)return this.addLog(`system`,`FORGE REFUSED: ${c}% material-usage cap would be exceeded for ${i}.`),!1;let d=this.state.armory.upgrades.find(e=>e.id===`resource_saving`)?.rank??0;if(!(d>0&&Math.random()<Math.min(.6,.12*d))){let e=this.state.inventory[o];e.count>a?e.count-=a:this.state.inventory.splice(o,1)}let f=_r(r),p=f?n*12:0,m=f?0:n*8,h=f?0:n*4,g=f?`+${p} ATK`:`+${m} DEF, +${h} VIT`;this.state.inventory.push({id:`craft_${this.state.meta.nextId++}`,name:t,category:`Equipment`,count:1,tier:n,slot:r,statDesc:g,sellValue:n*35,isEquipped:!1,atk:p,def:m,vit:h,stars:0}),this.grantSmithingXp(50);let _=`${r}_${n}`;return this.state.armory.discoveredRecipes.includes(_)||(this.state.armory.discoveredRecipes.push(_),this.state.pendingCraftCelebration={itemName:t,tier:n,slot:r,statDesc:g}),this.state.lifetime.forged+=1,this.addLog(`gain`,`FORGE SUCCESS: Forged ${t} (Tier ${n}).`),this.state.automation.autoEquipBestGear&&this.autoEquipBestGear(!1),!0}selectSmeltingOre(e){return g.includes(e)?(this.state.forge.selectedOre=e,!0):!1}setAutoSmelt(e){this.state.forge.autoSmelt=e}setAutoMerge(e){this.state.forge.autoMerge=e}setAutoCraft(e){this.state.forge.autoCraft=e}setAutoCraftTier(e){this.state.forge.autoCraftTier=Math.max(1,Math.min(D(),e))}craftTierSet(e){let t=this.craftTierSetInternal(e);return t.completed&&this.evaluateAchievements(!0),t.completed}setAutoBarUsage(e){this.state.automation.autoBarUsagePct=Math.max(0,Math.min(100,e))}dismissCraftCelebration(){this.state.pendingCraftCelebration=null}maxMerges(e,t=0){let n=_e(this.state.forge.mergeUpgrades),r=y(e);return r?tt(this.getBarCount(r),e,this.state.forge.mergeUpgrades,n,h,t):0}mergeBars(e,t,n=0){let r=_e(this.state.forge.mergeUpgrades),i=y(e),a=y(e+1);if(!i||!a)return 0;let o=tt(this.getBarCount(i),e,this.state.forge.mergeUpgrades,r,Math.min(t,h),n);if(o<=0)return 0;let s=ge(e,this.state.forge.mergeUpgrades);return this.consumeBars(i,s*o),this.addToInventory(a,o),this.state.forge.mergesDone+=o,this.addLog(`gain`,`BAR MERGE: ${s*o}x ${i} -> ${o}x ${a}`),o}toggleEssenceAegis(){let e=this.state.essence;!e.aegisActive&&e.faith<=0||(e.aegisActive=!e.aegisActive)}upgradeEssenceSmite(){let e=this.state.essence;if(e.smiteLevel>=100)return;let t=function(e){return Math.floor(25*1.5**Math.max(0,e))}(e.smiteLevel);e.faith<t||(e.faith-=t,e.smiteLevel+=1)}summonMinion(e){let t=this.state.necro,n=nu(e),r=iu(n);if(t.army.reduce((e,t)=>e+t.count,0)>=500)return this.addLog(`system`,`REANIMATION REFUSED: legion at 500/500.`),!1;if(t.boneEssence<r)return!1;let i=t.army.find(e=>e.type===n);i?i.count+=1:t.army.push({id:`minion_${this.state.meta.nextId++}`,type:n,count:1,lvl:1,xp:0,dps:ru(n),soak:15});let a=Math.max(1,Math.min(100,t.lvl)),o=a>=100?0:t.xp+20;for(;a<100&&o>=tu(a);)o-=tu(a),a++;return a>=100&&(o=0),t.boneEssence-=r,t.lvl=a,t.xp=o,this.addLog(`system`,`NECRO ANIMATION: reanimated ${n} for ${r} BONE ESSENCE.`),!0}toggleAutoCollect(){this.state.harvest.autoCollectEnabled=!this.state.harvest.autoCollectEnabled}toggleAutoEquipBestGear(){this.state.automation.autoEquipBestGear=!this.state.automation.autoEquipBestGear}toggleAutoMergeBeasts(){this.state.automation.autoMergeBeasts=!this.state.automation.autoMergeBeasts}toggleRunInBackground(){this.state.automation.runInBackground=!this.state.automation.runInBackground}toggleSound(){this.state.automation.soundEnabled=!this.state.automation.soundEnabled}toggleReducedMotion(){this.state.automation.reducedMotion=!this.state.automation.reducedMotion}toggleHaptics(){this.state.automation.hapticsEnabled=!this.state.automation.hapticsEnabled}toggleAdaptiveQuality(){this.state.automation.adaptiveQualityEnabled=!this.state.automation.adaptiveQualityEnabled}setCraftMaterialUsage(e){this.state.automation.craftMaterialUsagePct=Math.max(0,Math.min(100,e))}setNotation(e){this.state.display.notation=e}applyNotation(){}updateAutomation(e){let t=e(this.state.automation),n=t.batterySaverProfile.toUpperCase();this.state.automation={...t,craftMaterialUsagePct:Math.max(0,Math.min(100,t.craftMaterialUsagePct)),masterVolumePct:Math.max(0,Math.min(100,t.masterVolumePct)),sfxVolumePct:Math.max(0,Math.min(100,t.sfxVolumePct)),animationSpeedPct:Math.max(50,Math.min(200,t.animationSpeedPct)),batterySaverThresholdPct:Math.max(5,Math.min(50,t.batterySaverThresholdPct)),batterySaverProfile:tv.includes(n)?n:`BALANCED`,autosaveIntervalSec:Math.max(10,Math.min(300,t.autosaveIntervalSec))}}applyPowerProfile(e){let t=e.toUpperCase(),n=[`ECO`,`PERFORMANCE`,`BALANCED`].includes(t)?t:`BALANCED`,r=this.state.automation;r.batterySaverProfile=n,n===`ECO`?(r.batterySaverEnabled=!0,r.reducedMotion=!0,r.screenShakeEnabled=!1,r.particleEffectsEnabled=!1,r.scanlineEffectsEnabled=!1,r.animationSpeedPct=75,r.autosaveIntervalSec=60):(r.batterySaverEnabled=!1,r.reducedMotion=!1,r.screenShakeEnabled=!0,r.particleEffectsEnabled=!0,r.scanlineEffectsEnabled=!0,r.animationSpeedPct=100,r.autosaveIntervalSec=30)}clearLogs(){this.state.logs=[]}nextTrainingCost(e,t){return rr(e,t)}trainedNode(e){let t=gn(e.id),n=e.level+1,r=t>0&&n>=e.maxLevel&&e.rank<9,i=r?e.rank+1:e.rank,a=r?0:Math.min(n,e.maxLevel),o=er(e.id,i,a);return{...e,rank:i,level:a,totalLevel:o,maxed:!1,costGold:rr(e.id,o)}}trainingLogMessage(e,t){if(t.rank>e.rank){let n=dn[e.id];return`DOJO RANK UP: ${n?function(e,t){return`${function(e){return un[hn(e,0,9)]}(t)} ${e}`}(n,t.rank):e.name} unlocked at Level ${t.totalLevel??0}.`}return`DOJO ENHANCEMENT: ${e.name} upgraded to Level ${t.level}.`}grantClassXpTrack(e,t,n){let r=e===`training`?this.state.training:e===`beasts`?this.state.beasts:this.state.necro,i=Math.max(1,Math.min(100,r.lvl)),a=i>=100?0:r.xp+t;for(;i<100&&a>=cs(i);)a-=cs(i),i++;i>=100&&(a=0),r.lvl=i,r.xp=a,this.addLog(`gain`,n)}trainNode(e){let t=this.state.training.nodes.findIndex(t=>t.id===e);if(t<0)return!1;let n=this.state.training.nodes[t];if(n.maxed||this.state.player.gold<n.costGold)return!1;let r=n.costGold,i=this.trainedNode(n);return this.state.player.gold=Math.max(0,this.state.player.gold-r),this.state.training.nodes[t]=i,this.grantClassXpTrack(`training`,40,this.trainingLogMessage(n,i)),!0}trainNodeBulk(e,t){let n=this.state.training.nodes.findIndex(t=>t.id===e);if(n<0||t<=0)return 0;let r=0;for(;r<t;){let e=this.state.training.nodes[n];if(e.maxed||this.state.player.gold<e.costGold)break;let t=e.costGold,i=this.trainedNode(e);this.state.player.gold-=t,this.state.training.nodes[n]=i,this.grantClassXpTrack(`training`,40,this.trainingLogMessage(e,i)),r++}return r}grantBeastXp(e,t){this.grantClassXpTrack(`beasts`,e,t)}mergeBeasts(e,t){if(e===t)return!1;let n=this.state.beasts.beasts,r=n.find(t=>t.id===e),i=n.find(e=>e.id===t);if(!r||!i||r.name!==i.name||r.rank!==i.rank||r.stars!==i.stars||r.rank>=7&&r.stars>=5)return!1;let a=r.stars>=5,o=a?Math.min(7,r.rank+1):r.rank,s=a?1:r.stars+1,c={...r,rank:o,stars:s,lvl:Math.max(r.lvl,i.lvl),xp:Math.max(r.xp,i.xp),dps:r.dps*(a?1.8:1.5),maxHp:r.maxHp*(a?1.6:1.4),hp:r.maxHp*(a?1.6:1.4)};this.state.beasts.beasts=n.filter(n=>n.id!==e&&n.id!==t),this.state.beasts.beasts.push(c);let l=a?`BEAST EVOLUTION: ${c.name} ascended to Rank ${o} (${c.rankName??``}) ★1!`:`BEAST SYNTHESIS: ${c.name} upgraded to ★${s} (Rank ${o} - ${c.rankName??``}).`;return this.grantBeastXp(a?150:60,l),!0}fuseAllDuplicateBeasts(){let e=this.state.beasts.beasts,t=0,n=!0;for(;n;){n=!1;let r=new Map;for(let t of e){let e=`${t.name}_${t.rank}_${t.stars}`,n=r.get(e)??[];n.push(t),r.set(e,n)}for(let i of r.values()){if(i.length<2)continue;let r=i[0],a=i[1];if(r.rank>=7&&r.stars>=5)continue;let o=r.stars>=5,s=o?Math.min(7,r.rank+1):r.rank,c=o?1:r.stars+1,l={...r,rank:s,stars:c,lvl:Math.max(r.lvl,a.lvl),xp:Math.max(r.xp,a.xp),dps:r.dps*(o?1.8:1.5),maxHp:r.maxHp*(o?1.6:1.4),hp:r.maxHp*(o?1.6:1.4)},u=new Set([r.id,a.id]);this.state.beasts.beasts=e.filter(e=>!u.has(e.id)),this.state.beasts.beasts.push(l),e.length=0,e.push(...this.state.beasts.beasts),t++,n=!0;break}}return t===0?(this.addLog(`system`,`No compatible duplicate beasts found.`),0):(this.grantBeastXp(60*t,`MASS BIO-FUSION: Synthesized ${t} companion pairs into higher star and rank evolutions!`),t)}salvageBeasts(e){let t=new Set(e);if(t.size===0)return{bones:0,gold:0};let n=this.state.beasts.beasts.filter(e=>t.has(e.id));if(n.length===0)return{bones:0,gold:0};let r=0,i=0;for(let e of n){let t=Math.max(0,Math.min(30,e.stars-1));r=O(r,(5+3*Math.max(1,e.rank))*2**t),i=O(i,50*Math.max(1,e.stars)*Math.max(1,e.rank))}return this.state.beasts.beasts=this.state.beasts.beasts.filter(e=>!t.has(e.id)),this.state.player.gold=O(this.state.player.gold,i),this.state.necro.boneEssence=O(this.state.necro.boneEssence,r),this.addLog(`loot`,`BEAST SALVAGE: ${n.length} beast(s) dismantled (+${r} BONE ESSENCE, +${i} CREDITS).`),{bones:r,gold:i}}summonMinionBatch(e,t){let n=this.state.necro,r=nu(e),i=iu(r);if(i<=0)return 0;let a=n.army.reduce((e,t)=>e+t.count,0),o=Math.max(0,500-a);if(o<=0)return this.addLog(`system`,`REANIMATION REFUSED: legion at 500/500.`),0;let s=Math.min(2**53-1,Math.floor(n.boneEssence/i)),c=Math.min(t,o,s);if(c<=0)return this.addLog(`system`,`REANIMATION FAILED: Insufficient Bone Essence (costs ${i} each).`),0;let l=en(i,c),u=n.army.find(e=>e.type===r);return u?u.count+=c:n.army.push({id:`minion_${this.state.meta.nextId++}`,type:r,count:c,lvl:1,xp:0,dps:ru(r),soak:15}),n.boneEssence-=l,this.grantClassXpTrack(`necro`,20*c,`REANIMATION SWARM: Reanimated ${c}x ${r} for ${W(l)} BONE ESSENCE.`),c}upgradeDiscipline(e,t){let n=e.toUpperCase(),r=null;if(n===`HARVEST`?r=this.state.harvest.upgrades:n===`ARMORY`?r=this.state.armory.upgrades:n===`GENESIS_BEAST`?r=this.state.beasts.upgrades:n===`GENESIS_NECRO`?r=this.state.necro.upgrades:n===`ESSENCE`&&(r=this.state.essence.upgrades),!r)return!1;let i=r.find(e=>e.id===t);if(!i||i.rank>=i.maxRank)return!1;let a=eu(i.baseCost,i.rank,i.costMultiplier),o=i.costCurrency.toUpperCase();return(o===`FAITH`?this.state.essence.faith:o===`BONE`?this.state.necro.boneEssence:o===`SLAYER`?this.state.slayer.slayerPoints:this.state.player.gold)<a?!1:(o===`FAITH`?this.state.essence.faith-=a:o===`BONE`?this.state.necro.boneEssence-=a:o===`SLAYER`?this.state.slayer.slayerPoints-=a:this.state.player.gold-=a,i.rank+=1,this.addLog(`milestone`,`UPGRADE COMPLETE: ${i.name} -> Rank ${i.rank}.`),!0)}fightPromotionBoss(){let e=this.state.promotion,t=tc(this.state).gearScore??0;if(pc(this.state.player.maxStageIndex)<e.requiredFloor||t<e.requiredGearScore)return!1;let n=Math.min(e.maxTier,e.tier+1);return n!==e.tier&&(e.tier=n,e.tierName=au(n),e.requiredFloor=function(e){return Math.max(1,Math.min(cl,5+6*(e-1)))}(n+1),e.requiredGearScore=(n+1-1)*400,e.bonusPercent+=8,this.addLog(`milestone`,`PROMOTION ACHIEVED: ascended to ${au(n)} (+${e.bonusPercent}% all stats).`),!0)}updateSlayerAutomation(e){let t=np(this.state.slayer.lvl),n=e(this.state.slayer.automation),r=e=>Math.max(-1,Math.min(t,e)),i=Array.from({length:10},(e,t)=>r(n.slotTargetRanks[t]??-1));this.state.slayer.automation={...n,quickHuntTargetRank:r(n.quickHuntTargetRank),globalTargetRank:r(n.globalTargetRank),slotTargetRanks:i,goldReserve:Math.max(0,n.goldReserve),goldBudgetPerAction:Math.max(0,n.goldBudgetPerAction),diamondReserve:Math.max(0,n.diamondReserve),diamondBudgetPerContract:Math.max(0,n.diamondBudgetPerContract),diamondSessionBudget:Math.max(0,n.diamondSessionBudget),intervalMs:Math.max(200,Math.min(5e3,n.intervalMs)),actionsThisSession:Math.max(0,n.actionsThisSession),diamondsSpentThisSession:Math.max(0,n.diamondsSpentThisSession)}}setSlayerAutomationEnabled(e){let t=e&&!this.state.slayer.automation.enabled;t&&(this.slayerAutomationCooldown=0,this.slayerAutomationCursor=0),this.updateSlayerAutomation(n=>({...n,enabled:e,actionsThisSession:t?0:n.actionsThisSession,diamondsSpentThisSession:t?0:n.diamondsSpentThisSession})),this.addLog(`system`,e?`SLAYER AUTOMATION ENGAGED.`:`SLAYER AUTOMATION STOPPED.`)}stopSlayerAutomation(){this.setSlayerAutomationEnabled(!1)}setSlayerAutomationStrategy(e){this.slayerAutomationCooldown=0,this.slayerAutomationCursor=0,this.updateSlayerAutomation(t=>({...t,strategy:e}))}setSlayerQuickHuntTarget(e){this.updateSlayerAutomation(t=>({...t,quickHuntTargetRank:e}))}setSlayerGlobalTarget(e){this.updateSlayerAutomation(t=>({...t,globalTargetRank:e}))}setSlayerSlotTarget(e,t){this.updateSlayerAutomation(n=>{let r=n.slotTargetRanks.slice();return e>=0&&e<r.length&&(r[e]=t),{...n,slotTargetRanks:r}})}setAllSlayerSlotTargets(e){this.updateSlayerAutomation(t=>({...t,slotTargetRanks:Array.from({length:10},()=>e)}))}clearSlayerSlotTargets(){this.updateSlayerAutomation(e=>({...e,slotTargetRanks:Array.from({length:10},()=>-1)}))}completeSlayerTaskByDiamonds(e){return this.buyOutSlayerTask(e)}buyForgeUpgrade(e){let t=this.state.forge,n=t.smeltingUpgrades.find(t=>t.id===e),r=t.mergeUpgrades.find(t=>t.id===e),i=n??r;if(!i||i.rank>=i.maxRank)return!1;let a=eu(i.baseCost,i.rank,i.costMultiplier);return this.state.player.gold<a?!1:(this.state.player.gold-=a,i.rank+=1,!0)}setAgentBootComplete(e){this.state.meta.playerName=e.trim()?e.trim():`Agent`,this.state.meta.hasCompletedBootSequence=!0}slayerUnlockedRank(){return np(this.state.slayer.lvl)}slayerTargetForSlot(e,t,n){let r;if(e.strategy===`QUICK_HUNT`)r=e.quickHuntTargetRank;else if(e.strategy===`MAINTAIN_BOARD`)r=e.globalTargetRank;else if(e.strategy===`MAXIMUM_RANK`)r=n;else{let n=e.slotTargetRanks[t]??-1;r=n>=0?n:e.globalTargetRank}return r<0?-1:Math.max(0,Math.min(n,r))}slayerHasTarget(e,t){return e.strategy===`MAXIMUM_RANK`?!0:e.strategy===`QUICK_HUNT`?e.quickHuntTargetRank>=0:e.globalTargetRank>=0||e.strategy===`CUSTOM`&&e.slotTargetRanks.some(e=>e>=0)}slotPlans(){let e=this.state.slayer.automation,t=this.slayerUnlockedRank();return this.state.slayer.tasks.map((n,r)=>{let i=Math.max(0,rt(n.tier)),a=this.slayerTargetForSlot(e,r,t);return{index:r,taskId:n.id,tierRank:i,targetRank:a,isCompleted:n.isCompleted,needsReroll:!n.isCompleted&&a>=0&&i<a,targetMet:a>=0&&i>=a}})}rerollCostNow(){return gf(this.state.slayer.lvl,this.state.slayer.rerollCharges,this.state.slayer.rerollStreak)}canAffordReroll(e){let t=this.rerollCostNow();return t<=0?this.state.slayer.rerollCharges>0:!e.allowGoldSpending||e.goldBudgetPerAction>0&&t>e.goldBudgetPerAction?!1:this.state.player.gold>=t&&this.state.player.gold-t>=e.goldReserve}completionCost(e){return mf(Math.max(0,rt(e.tier)),e.requiredKills)}canCompleteWithDiamonds(e,t){if(!e.autoCompleteWithDiamonds||t.isCompleted)return!1;let n=this.completionCost(t);return e.diamondBudgetPerContract>0&&n>e.diamondBudgetPerContract||e.diamondSessionBudget>0&&e.diamondsSpentThisSession+n>e.diamondSessionBudget||this.state.player.diamonds<n?!1:this.state.player.diamonds-n>=e.diamondReserve}nextSlayerAutomationAction(e=0){let t=this.state.slayer.automation;if(!t.enabled)return null;let n=this.slayerUnlockedRank();if(!this.slayerHasTarget(t,n))return null;let r=this.state.slayer.tasks,i=r.length;if(i===0)return null;if(t.strategy===`QUICK_HUNT`){let e=this.slayerTargetForSlot(t,0,n);if(e>=0&&r.some(t=>Math.max(0,rt(t.tier))>=e))return{kind:`quick`,slotIndex:0}}let a=(e%i+i)%i;if(t.autoCompleteWithDiamonds)for(let e=0;e<i;e++){let n=(a+e)%i,o=r[n];if(this.canCompleteWithDiamonds(t,o))return{kind:`complete`,slotIndex:n,taskId:o.id,cost:this.completionCost(o)}}if(t.autoReroll&&this.canAffordReroll(t))for(let e=0;e<i;e++){let o=(a+e)%i,s=r[o];if(s.isCompleted)continue;let c=this.slayerTargetForSlot(t,o,n);if(!(c<0)&&Math.max(0,rt(s.tier))<c)return{kind:`reroll`,slotIndex:o,taskId:s.id}}return null}slayerAutomationStatus(){let e=this.state.slayer.automation,t=this.slayerUnlockedRank();if(!this.slayerHasTarget(e,t))return`NO_TARGET`;let n=this.state.slayer.tasks;if(e.strategy===`QUICK_HUNT`){let r=this.slayerTargetForSlot(e,0,t),i=n.some(e=>!e.isCompleted&&Math.max(0,rt(e.tier))>=r);if(r>=0&&i)return`TARGET_SECURED`}if(!e.enabled)return`OFF`;if(!e.autoReroll&&!e.autoCompleteWithDiamonds)return`NOTHING_ENABLED`;if(this.nextSlayerAutomationAction(0)!==null)return`RUNNING`;let r=!1,i=!1;for(let a=0;a<n.length;a++){let o=n[a];if(!o.isCompleted&&(e.autoCompleteWithDiamonds&&(i=!0),e.autoReroll)){let n=this.slayerTargetForSlot(e,a,t);n>=0&&Math.max(0,rt(o.tier))<n&&(r=!0)}}return r?`BLOCKED_GOLD`:i?`BLOCKED_DIAMONDS`:`RUNNING`}finishQuickHunt(e){if(!e.enabled)return;let t=it(e.quickHuntTargetRank)??`?`;this.state.slayer.automation.enabled=!1,this.addLog(`milestone`,`QUICK HUNT COMPLETE: a ${t} contract is on the board. Automation stopped.`)}tickSlayerAutomation(e){let t=this.state.slayer.automation;if(!t.enabled){this.slayerAutomationCooldown=0;return}if(t.strategy===`QUICK_HUNT`){let e=this.slayerUnlockedRank(),n=this.slayerTargetForSlot(t,0,e);if(n>=0&&this.state.slayer.tasks.some(e=>!e.isCompleted&&Math.max(0,rt(e.tier))>=n)){this.finishQuickHunt(t);return}}if(this.slayerAutomationCooldown-=e,this.slayerAutomationCooldown>0)return;let n=this.nextSlayerAutomationAction(this.slayerAutomationCursor);if(!n)return;if(n.kind===`quick`){this.finishQuickHunt(t);return}let r=Math.max(200,Math.min(5e3,t.intervalMs))/1e3,i=!1,a=0;if(n.kind===`reroll`?i=this.rerollSlayerTask(n.taskId):(i=this.completeSlayerTaskByDiamonds(n.taskId),a=n.cost),!i)return;this.slayerAutomationCooldown=r;let o=this.state.slayer.tasks.length;this.slayerAutomationCursor=o>0?(n.slotIndex+1)%o:0;let s=this.state.slayer.automation;s.actionsThisSession+=1,s.diamondsSpentThisSession+=a}setGameSpeed(e){this.state=og(this.state,e)}devAddCurrency(e,t){this.state=sg(this.state,e,t)}devMaxCurrency(e){this.devAddCurrency(e,1e13)}devUnlockAll(){this.state=dg(this.state)}devHardReset(){this.resetGame()}devJumpToFloor(e){this.state=p_(this.state,e)}devResetCooldowns(){var e;this.state=(e=this.state,{...e,talent:{...e.talent,activeTalents:e.talent.activeTalents.map(e=>({...e,cooldownRemaining:0}))}})}devFullHeal(){this.state=h_(this.state)}devGrantMaxTierGear(){this.state=o_(this.state)}devGrantMaxArmyAndBeasts(){this.state=s_(this.state)}devClearUnequippedInventory(){this.state=c_(this.state)}devFastForward(e){let t=Math.min(Math.max(1,Math.min(300,Math.trunc(e)||1))*4,1200),n=this.running;this.running=!0;for(let e=0;e<t;e++)this.tick(250);this.running=n,this.evaluateAchievements()}devInstantKill(){this.state.monster.hp=0}devToggleGodMode(){this.state.dev.invulnerable=!this.state.dev.invulnerable}devToggleOneShot(){this.state.dev.oneShot=!this.state.dev.oneShot}devToggleInfiniteMana(){this.state.dev.infiniteMana=!this.state.dev.infiniteMana}devRespawnNow(){this.respawnLeft=0,this.state.player.recoverLeft=0}devSpawnFreshMonster(){let e=tc(this.state);this.state.monster=gl(this.state.player.stageIndex,d(e,u(this.state,e)))}devMaxAllCurrencies(){this.state=g_(this.state)}devGrantResourceStockpile(){this.state=u_(this.state)}devGrantPotionStockpile(){this.state=f_(this.state)}devGrantStarterGearSet(){this.state=a_(this.state,5)}devGrantRandomEpicGear(){this.state=function(e){let t=pr[Math.floor(Math.random()*pr.length)],n=D(),r=Math.max(1,n-Math.floor(n/10)),i=r+Math.floor(Math.random()*(n-r+1)),a=_r(t),o=a?i*12:0,s=a?0:i*8,c=a?0:i*4,l=2+Math.floor(Math.random()*2),u=1+.25*l,d=a?`+${Math.trunc(o*u)} ATK (★${l})`:`+${Math.trunc(s*u)} DEF, +${Math.trunc(c*u)} VIT (★${l})`,f={id:ag(`dev_epic_${i}_${t.replace(/ /g,`_`)}`),name:t,category:`Equipment`,count:1,tier:i,slot:t,statDesc:d,sellValue:i*1e3,isEquipped:!1,atk:o,def:s,vit:c,stars:l};return{...e,inventory:[...e.inventory,f]}}(this.state)}devSellAllJunk(){this.state=function(e){let t=e.inventory.filter(e=>!e.isEquipped&&e.category===`Equipment`);if(t.length===0)return e;let n=t.reduce((e,t)=>e+Math.trunc(t.sellValue*t.count),0),r=new Set(t);return{...e,player:{...e.player,gold:O(e.player.gold,n)},inventory:e.inventory.filter(e=>!r.has(e))}}(this.state)}devLevelHero(e){this.state=fg(this.state,e)}devMaxAllClassLevels(){this.state=pg(this.state)}devMaxSmite(){var e;this.state=(e=this.state,{...e,essence:{...e.essence,smiteLevel:100,faith:Math.max(e.essence.faith,1e5)}})}devMaxTrainingNodes(){this.state=mg(this.state)}devResetTrainingNodes(){var e;this.state=(e=this.state,{...e,training:{...e.training,nodes:e.training.nodes.map(e=>({...e,rank:0,level:0,costGold:rr(e.id,0)}))}})}devResetTalents(){this.state=function(e){let t=[...e.talent.activeTalents,...e.talent.struggleTalents].reduce((e,t)=>e+t.rank*t.costPoints,0);return{...e,talent:{...e.talent,talentPoints:e.talent.talentPoints+t,activeTalents:e.talent.activeTalents.map(e=>({...e,rank:0,isActive:!1,cooldownRemaining:0,durationRemaining:0})),struggleTalents:e.talent.struggleTalents.map(e=>({...e,rank:0}))}}}(this.state)}devFillAllPlots(){var e;this.state=(e=this.state,{...e,harvest:{...e.harvest,plots:e.harvest.plots.map(e=>({...e,isReady:!0,growthProgress:1}))}})}devFillAllVeins(){var e;this.state=(e=this.state,{...e,harvest:{...e.harvest,veins:e.harvest.veins.map(e=>({...e,isReady:!0,miningProgress:1}))}})}devAutoQueueAll(){var e;this.state=(e=this.state,{...e,harvest:{...e.harvest,plots:e.harvest.plots.map(e=>({...e,autoQueue:!0})),veins:e.harvest.veins.map(e=>({...e,autoQueue:!0}))}})}devGrantMinions(e){this.state=function(e,t){if(t<=0)return e;let n=e.necro.army.map(e=>({...e}));for(let e of ll){let r=n.findIndex(t=>t.type.toLowerCase()===e.toLowerCase());r>=0?n[r]={...n[r],count:n[r].count+t}:n.push({id:ag(`dev_minion_${e.toLowerCase().replace(/ /g,`_`)}`),type:e,count:t,lvl:1,xp:0,dps:ru(e),soak:5})}return{...e,necro:{...e.necro,army:n}}}(this.state,e)}devLevelMinionsToMax(){var e;this.state=(e=this.state,{...e,necro:{...e.necro,army:e.necro.army.map(e=>({...e,lvl:100}))}})}devClearArmy(){this.state=hg(this.state)}devClearBeasts(){this.state=gg(this.state)}devGrantFiveStarBeasts(e=1){this.state=_g(this.state,e)}devCompleteSlayerTask(){this.state=e_(this.state)}devSpawnCustomBeast(e,t=1,n=1,r=1,i=`Alpha Hunter`,a=`Arcane`,o=1){this.state=t_(this.state,e,t,n,r,i,a,o)}devMaxAllBeasts(){this.state=n_(this.state)}devSpawnCustomMinion(e,t=10,n=1){this.state=r_(this.state,e,t,n)}devGenerateCustomEquipment(e,t=1,n=1,r=1){this.state=i_(this.state,e,t,n,r)}devRunScenario(e){this.state=t1(this.state,e)}devCompleteAllAchievements(){this.state=__(this.state)}devClaimAllAchievements(){this.state=e1(this.state)}devSetSlayerLevel(e){this.state=function(e,t){return{...e,slayer:{...e.slayer,lvl:Math.max(1,Math.min(100,Math.trunc(t))),xp:0}}}(this.state,e)}devCompleteAllSlayerTasks(){for(let e=0;e<10;e++){let e=this.state.slayer.tasks.find(e=>!e.isCompleted);if(!e)break;let t=mf(Math.max(0,rt(e.tier)),e.requiredKills);this.state.player.diamonds=O(this.state.player.diamonds,t),this.completeSlayerTaskByDiamonds(e.id)}}devCompleteAllQuests(){this.state=n1(this.state)}devResetQuestBoard(e){let t=this.questCounters();this.state=function(e,t,n,r){let i=t.toUpperCase();if(![`DAILY`,`WEEKLY`,`MONTHLY`,`REPEATED`].includes(i))return e;let a={periodKey:`DEV-${Date.now()}`,baseline:{...n},quests:nd(i).map(e=>({id:e.id,title:e.title,progress:0,baselineValue:0,isClaimed:!1,isMet:!1,goldReward:e.rewardGold,diamondReward:e.rewardDiamonds,faithReward:0,talentPointReward:0,metric:e.metric,target:e.target}))};return i===`REPEATED`?{...e,quests:{...e.quests,repeated:gu.map(e=>({id:e.id,title:e.title,progress:0,baselineValue:r(n,e.metric),isClaimed:!1,isMet:!1,goldReward:e.rewardGold,diamondReward:e.rewardDiamonds,faithReward:0,talentPointReward:0,metric:e.metric,target:e.target}))}}:i===`DAILY`?{...e,quests:{...e.quests,daily:a}}:i===`WEEKLY`?{...e,quests:{...e.quests,weekly:a}}:{...e,quests:{...e.quests,monthly:a}}}(this.state,e,t,(e,t)=>this.baselineValueFor(e,t))}devSetCurrency(e,t){this.state=cg(this.state,e,t)}devSetHeroLevel(e){this.state=function(e,t){return{...e,player:{...e.player,lvl:Math.max(1,Math.min(100,Math.trunc(t))),xp:0}}}(this.state,e)}devRunCommand(e){let t=function(e,t){let n=t.trim();if(n.length===0)return{state:e,output:`No command.`};let r=n.split(/\s+/),i=r[0].toLowerCase().replace(/-/g,`_`),a=r.slice(1),o=(e,t=0)=>{let n=a[e];return n===void 0?t:function(e){let t=e.trim().toLowerCase().replace(/,/g,``).replace(/_/g,``),n=1;t.endsWith(`t`)?n=1e12:t.endsWith(`b`)?n=1e9:t.endsWith(`m`)?n=1e6:t.endsWith(`k`)&&(n=1e3);let r=t.replace(/[a-z]+$/g,``),i=Number(r);return isFinite(i)?Math.max(0,Math.trunc(i*n)):0}(n)},s=e,c=``;switch(i){case`help`:case`?`:c=i1;break;case`gold`:s=cg(s,`GOLD`,o(0)),c=`GOLD = ${s.player.gold}`;break;case`diamonds`:s=cg(s,`DIAMONDS`,o(0)),c=`DIAMONDS = ${s.player.diamonds}`;break;case`faith`:s=cg(s,`FAITH`,o(0)),c=`FAITH = ${s.essence.faith}`;break;case`bones`:s=cg(s,`BONES`,o(0)),c=`BONES = ${s.necro.boneEssence}`;break;case`slayer`:s=cg(s,`SLAYER`,o(0)),c=`SLAYER PTS = ${s.slayer.slayerPoints}`;break;case`talent`:s=cg(s,`TALENT`,o(0)),c=`TALENT PTS = ${s.talent.talentPoints}`;break;case`add`:{let t=a[0]?.toUpperCase();if(t===void 0)return{state:e,output:`Usage: add <kind> <amount>`};s=sg(s,t,o(1)),c=`ADDED ${o(1)} ${t}`;break}case`speed`:s=og(s,Math.trunc(o(0))),c=`SPEED = ${s.dev.gameSpeed}X`;break;case`floor`:s=p_(s,Math.trunc(o(0))),c=`FLOOR = ${pc(s.player.stageIndex)}`;break;case`stage`:s=m_(s,Math.trunc(o(0))),c=`STAGE = ${s.player.stageIndex}`;break;case`sector`:{let e=Math.max(1,Math.min(10,Math.trunc(o(0)))),t=pc(s.player.stageIndex);s=m_(s,uc(t,e,1,1)),c=`SECTOR = ${e} / ${el(t,e)}`;break}case`zone`:{let e=Math.max(1,Math.min(10,Math.trunc(o(0)))),t=pc(s.player.stageIndex),n=mc(s.player.stageIndex);s=m_(s,uc(t,n,e,1)),c=`ZONE = ${e}`;break}case`hero`:{let e=Math.max(1,Math.min(100,Math.trunc(o(0))));s={...s,player:{...s.player,lvl:e,xp:0}},c=`HERO LEVEL = ${s.player.lvl}`;break}case`slayer.level`:{let e=Math.max(1,Math.min(100,Math.trunc(o(0))));s={...s,slayer:{...s.slayer,lvl:e,xp:0}},c=`SLAYER LEVEL = ${s.slayer.lvl}`;break}case`slayer.max`:s={...s,slayer:{...s.slayer,lvl:100,xp:0}},c=`SLAYER MAXED`;break;case`slayer.target`:{let e=(a[0]??`off`).toLowerCase(),t;if(e===`off`||e===`-1`)t=-1;else{let n=rt(e),r=Number(e);t=n>=0?n:Number.isFinite(r)?Math.trunc(r):-1}let n={...s.slayer.automation,enabled:t>=0,strategy:`MAINTAIN_BOARD`,quickHuntTargetRank:t,globalTargetRank:t,slotTargetRanks:Array.from({length:10},()=>-1)};s={...s,slayer:{...s.slayer,automation:n}},c=`AUTOMATION TARGET = ${t<0?`OFF`:it(t)??`?`}`;break}case`slayer.complete`:s.slayer.tasks.find(e=>!e.isCompleted)===void 0?c=`No open contract.`:(s=e_(s),c=`CONTRACT AT 1 KILL`);break;case`slayer.reroll`:c=`Use the Slayer board reroll; console reroll needs a slot id.`;break;case`quests.fill`:s=n1(s),c=`ALL QUESTS READY`;break;case`achievements.unlock`:s=__(s),c=`ALL ACHIEVEMENTS UNLOCKED`;break;case`achievements.claim`:s=e1(s),c=`ALL ACHIEVEMENTS CLAIMED`;break;case`heal`:s=h_(s),c=`VITALS RESTORED`;break;case`kill`:s={...s,monster:{...s.monster,hp:0}},c=`MONSTER ZEROED`;break;case`respawn`:s={...s,player:{...s.player,recoverLeft:0}},c=`RECOVERY CLEARED`;break;case`gear.max`:s=o_(s),c=`MAX SET EQUIPPED`;break;case`beasts.max`:s=n_(s),c=`BEASTS MAXED`;break;case`army.max`:s=s_(s),c=`ARMY MAXED`;break;case`sound`:{let e=r1(a[0],!0);s={...s,automation:{...s.automation,soundEnabled:e}},c=`SOUND = ${e?`ON`:`OFF`}`;break}case`motion`:{let e=r1(a[0],!0);s={...s,automation:{...s.automation,reducedMotion:!e}},c=`MOTION = ${e?`FULL`:`REDUCED`}`;break}case`battery`:{let e=r1(a[0],!0);s={...s,automation:{...s.automation,batterySaverEnabled:e}},c=`BATTERY SAVER = ${e?`ON`:`OFF`}`;break}case`profile`:{let e=(a[0]??`BALANCED`).toUpperCase();s={...s,automation:{...s.automation,batterySaverProfile:e}},c=`PROFILE = ${e}`;break}case`scenario`:s=t1(s,(a[0]??`ENDGAME_PEAK`).toUpperCase()),c=`SCENARIO APPLIED`;break;case`unlockall`:s=dg(s),c=`EVERYTHING UNLOCKED`;break;case`notation`:c=`Use the Settings screen notation control; the engine owns the formatter.`;break;case`reset`:c=`Hard reset is destructive; use the DANGER ZONE button.`;break;default:c=`Unknown command '${i}'. Type help.`}return{state:s,output:c}}(this.state,e);this.state=t.state,this.state.dev.lastCommand=e,this.state.dev.lastCommandResult=t.output,this.evaluateAchievements(),this.evaluateQuestPeriods()}addLog(e,t){this.state.logs.push({id:this.state.meta.nextId++,text:t,type:e,timestampMs:Date.now()}),this.state.logs.length>40&&(this.state.logs=this.state.logs.slice(-40))}},rv=function(e){return e.DPS=`DPS`,e.RANK=`RANK`,e.STARS=`STARS`,e.LEVEL=`LEVEL`,e.HP=`HP`,e.NAME=`NAME`,e}({}),iv=[`DPS`,`STARS`,`RANK`,`LEVEL`,`HP`,`NAME`],av={combat:`<svg viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M6.92 5L5 6.92L8.08 10L3 15.08L3 17L4.92 17L10 11.92L13.08 15L15 13.08L11.92 10L17 4.92L17 3L15.08 3L10 8.08Z"/><path d="M18.08 16.08L21 19L19 21L16.08 18.08Z"/></svg>`,training:`<svg viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M8 11L16 11L16 13L8 13Z"/><path d="M6 7L8 7L8 17L6 17Z"/><path d="M16 7L18 7L18 17L16 17Z"/><path d="M3 9L5 9L5 15L3 15Z"/><path d="M19 9L21 9L21 15L19 15Z"/></svg>`,skills:`<svg viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5Z"/></svg>`,stats:`<svg viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M2 20L22 20L22 22L2 22Z"/><path d="M4 14L8 14L8 19L4 19Z"/><path d="M10 6L14 6L14 19L10 19Z"/><path d="M16 10L20 10L20 19L16 19Z"/></svg>`,armour:`<svg viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M5 4L19 4L21 11L12 21L3 11Z"/><path d="M8 7L16 7L17 11L12 17L7 11Z"/></svg>`,settings:`<svg viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26Z"/></svg>`,shield:`<svg viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M12 2L21 5L21 12L17 18L12 22L7 18L3 12L3 5Z"/><path d="M12 5L18 7.5L18 11.5L15 16L12 19L9 16L6 11.5L6 7.5Z"/></svg>`,skull:`<svg viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><path fill="currentColor" fill-rule="evenodd" d="M12 2C7 2 3.5 5.6 3.5 10.2C3.5 13.2 5 15.4 7 16.6L7 20C7 20.6 7.4 21 8 21L16 21C16.6 21 17 20.6 17 20L17 16.6C19 15.4 20.5 13.2 20.5 10.2C20.5 5.6 17 2 12 2ZM6.4 10.8C6.4 9.6 8.2 9.6 8.2 10.8C8.2 12 6.4 12 6.4 10.8ZM13.2 10.8C13.2 9.6 17.6 9.6 17.6 10.8C17.6 12 13.2 12 13.2 10.8Z"/></svg>`,diamond:`<svg viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M6 3L18 3L22 9L12 22L2 9Z"/><path d="M7.5 8.5L12 19.2L16.5 8.5Z"/></svg>`,essence:`<svg viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M12 2C7 2 3.5 5.6 3.5 10.2C3.5 13.2 5 15.4 7 16.6L7 20C7 20.6 7.4 21 8 21L16 21C16.6 21 17 20.6 17 20L17 16.6C19 15.4 20.5 13.2 20.5 10.2C20.5 5.6 17 2 12 2Z"/></svg>`,credit:`<svg viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M12 2L21 7L21 17L12 22L3 17L3 7Z"/><path d="M12 5.5L5.5 9.2L5.5 14.8L12 18.5L18.5 14.8L18.5 9.2Z"/><path d="M10 9L14 9L14 11L11 11L11 13L14 13L14 15L10 15Z"/></svg>`,slash:`<svg viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M6.92 5L5 6.92L8.08 10H3L3 17H4.92L10 11.92L13.08 15L15 13.08L11.92 10H17L17 4.92L15.08 3H10L10 8.08Z"/></svg>`},ov={render(e){let t=e.hasBootCompleted&&e.playerName?`<span class="shell-player-tag">${e.playerName}</span>`:``,n=e.onOpenSettings?`
        <button class="topbar-settings-shortcut" data-action="open-settings" title="Settings" aria-label="Settings">
          <span class="chrome-icon settings-icon" aria-hidden="true">${av.settings}</span>
          ${e.dailyRewardReady?`<span class="daily-reward-dot" aria-hidden="true"></span>`:``}
        </button>
      `:``,r=e.soundEnabled!==void 0&&e.onToggleSound?`
        <button
          class="topbar-toggle-chip ${e.soundEnabled?`on`:`off`}"
          data-action="toggle-sound"
          title="Toggle sound"
          aria-label="${e.soundEnabled?`Mute`:`Unmute`}"
          aria-pressed="${e.soundEnabled}"
        >
          <span class="chip-label">SOUND</span>
        </button>
      `:``,i=e.scanlinesEnabled!==void 0&&e.onToggleScanline?`
        <button
          class="topbar-toggle-chip ${e.scanlinesEnabled?`on`:`off`}"
          data-action="toggle-scanline"
          title="Toggle scanline effects"
          aria-label="${e.scanlinesEnabled?`Disable`:`Enable`} scanline effects"
          aria-pressed="${e.scanlinesEnabled}"
        >
          <span class="chip-label">SCAN</span>
        </button>
      `:``;return`
      <div class="shell-top">
        <div class="shell-brand">
          <span class="shell-logo">TRUE IDLE</span>
          ${t}
        </div>
        <div class="shell-currency-row">
          <span class="currency-badge">
            <span class="icon">CR</span>
            <span class="value">${e.gold}</span>
          </span>
          <span class="currency-badge">
            <span class="icon">DIA</span>
            <span class="value">${e.diamonds}</span>
          </span>
        </div>
        <div class="shell-top-right">
          <span class="stat-pill">LV ${e.level}</span>
          <span class="stat-pill">FLOOR ${e.floor}</span>
          <div class="shell-top-controls">
            ${r}
            ${i}
            ${n}
          </div>
        </div>
      </div>
    `},bind(e,t){if(!e)return;let n=e.querySelector(`[data-action='toggle-sound']`),r=e.querySelector(`[data-action='toggle-scanline']`),i=e.querySelector(`[data-action='open-settings']`);n&&t.onToggleSound&&n.addEventListener(`click`,t.onToggleSound),r&&t.onToggleScanline&&r.addEventListener(`click`,t.onToggleScanline),i&&t.onOpenSettings&&i.addEventListener(`click`,t.onOpenSettings)}},sv={render(e){return`
      <div class="shell-bottom">
        <div class="tab-row">
          ${[{id:`combat`,label:`COMBAT`,icon:av.combat},{id:`training`,label:`TRAINING`,icon:av.training},{id:`class`,label:`CLASS`,icon:av.skills},{id:`stats`,label:`STATS`,icon:av.stats},{id:`inventory`,label:`ARSENAL`,icon:av.armour},{id:`settings`,label:`SYSTEM`,icon:av.settings}].map(t=>`
        <button
          class="tab ${e.activeTab===t.id?`active`:``}"
          data-tab="${t.id}"
          title="${t.label}"
        >
          ${av[t.icon]}<span>${t.label}</span>
        </button>`).join(``)}
        </div>
      </div>
    `},bind(e,t){e&&e.querySelectorAll(`[data-tab]`).forEach(e=>{e.addEventListener(`click`,()=>{let n=e.dataset.tab??`combat`;t&&t(n)})})}},cv=20,lv=`Hero`,uv=240,dv=480,fv=1080,pv=180,mv=[{message:`TARGET: APEX SIEGE-TITAN`,state:`TERMINATED`},{message:`CORE THERMAL CONTAINMENT`,state:`OK`},{message:`OPERATIVE RIG & DRONES`,state:`STABLE`},{message:`SECTOR-01 UPLINK`,state:`READY`}],G={stage:`diagnostics`,playerName:``,error:``,revealedLogs:0,progress:0,completed:!1};function hv(e){let t=``;for(let n of e){let e=n.codePointAt(0)??0;e<=31||e>=127&&e<=159||(t+=n)}t=t.trim();let n=t.slice(0,cv);if(n.length>0){let e=n.charCodeAt(n.length-1);e>=55296&&e<=56319&&(n=n.slice(0,-1))}return n}function gv(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`).replace(/'/g,`&#39;`)}function _v(){return typeof window<`u`&&typeof window.matchMedia==`function`&&window.matchMedia(`(prefers-reduced-motion: reduce)`).matches}function ey(e,t,n){let r=``;for(let e=0;e<8;e++)r+=`<i style="--boot-bar:${e}"></i>`;return`
    <div class="boot-tac-head">
      <div class="boot-tac-main">
        <span class="boot-tac-mark" aria-hidden="true"></span>
        <div class="boot-tac-copy">
          <span class="boot-tac-sector">${gv(e)}</span>
          <span class="boot-tac-title">${gv(t)}</span>
        </div>
      </div>
      <div class="boot-tac-side">
        <span class="boot-wave" aria-hidden="true">${r}</span>
        <span class="boot-status-tag">${gv(n)}</span>
      </div>
    </div>
    <div class="boot-tac-rule" aria-hidden="true"></div>`}var ty=null,ny=[];function ry(){for(let e of ny)window.clearTimeout(e);ny=[],ty!==null&&(window.cancelAnimationFrame(ty),ty=null)}function iy(e,t){return e.querySelector(t)}function ay(e){e.querySelectorAll(`[data-boot-log]`).forEach(e=>{let t=Number(e.dataset.bootLog??`-1`);e.hidden=t>=G.revealedLogs,e.classList.toggle(`is-highlight`,t===G.revealedLogs-1)})}function oy(e){let t=e.querySelectorAll(`[data-boot-seg]`),n=Math.round(Math.min(1,Math.max(0,G.progress))*t.length);t.forEach((e,r)=>{e.classList.toggle(`is-on`,r<n),e.classList.toggle(`is-tip`,r===n-1&&n>0&&n<t.length)});let r=iy(e,`[data-boot-percent]`);r&&(r.textContent=`${Math.round(G.progress*100)}%`)}function sy(e){let t=iy(e,`[data-boot-name]`),n=iy(e,`[data-boot-name-count]`),r=iy(e,`[data-boot-name-error]`);t&&t.value!==G.playerName&&(t.value=G.playerName),n&&(n.textContent=`${G.playerName.length}/${cv}`),r&&(r.textContent=G.error,r.hidden=G.error.length===0);let i=iy(e,`.boot-name-field`);i&&i.classList.toggle(`is-error`,G.error.length>0),t&&t.setAttribute(`aria-invalid`,G.error.length>0?`true`:`false`)}function cy(e,t){G.stage=t,e.dataset.bootStage=t,e.querySelectorAll(`[data-boot-panel]`).forEach(e=>{e.hidden=e.dataset.bootPanel!==t}),ay(e),oy(e),sy(e)}function ly(e){let t=iy(e,`[data-boot-name]`);t&&t.focus()}function uy(e,t){if(!e)return;let n=e.querySelector(`[data-boot-root]`);if(!n)return;ry(),cy(n,G.stage);let r=iy(n,`[data-boot-sound]`);r&&(r.onclick=()=>{let e=r.dataset.bootSoundEnabled!==`true`;r.dataset.bootSoundEnabled=e?`true`:`false`,r.setAttribute(`aria-pressed`,e?`true`:`false`),r.classList.toggle(`is-on`,e);let i=iy(n,`[data-boot-sound-label]`);i&&(i.textContent=e?`SFX`:`MUTE`),t.onToggleSound()});let i=iy(n,`[data-boot-name]`);i&&(i.value=G.playerName,i.oninput=()=>{G.playerName=hv(i.value),i.value!==G.playerName&&(i.value=G.playerName),G.error=``,sy(n)},i.onkeydown=e=>{e.key===`Enter`&&(e.preventDefault(),dy(n,t.onBootComplete))});let a=iy(n,`[data-boot-skip]`);a&&(a.onclick=()=>{G.stage===`diagnostics`&&(ry(),G.progress=1,cy(n,`identify`),ny.push(window.setTimeout(()=>{G.stage===`identify`&&n.isConnected&&ly(n)},_v()?40:pv)))});let o=iy(n,`[data-boot-enter]`);o&&(o.onclick=()=>dy(n,t.onBootComplete));let s=iy(n,`[data-boot-guest]`);if(s&&(s.onclick=()=>{G.completed||(G.playerName=lv,G.error=``,G.completed=!0,t.onBootComplete(lv))}),G.stage===`diagnostics`)(function(e){if(G.stage!==`diagnostics`)return;(function(e){if(G.stage!==`diagnostics`)return;let t=_v()?240:fv,n=Math.max(0,Math.min(1,G.progress));if(n>=1){oy(e);return}let r=performance.now(),i=a=>{if(!e.isConnected||G.stage!==`diagnostics`){ty=null;return}let o=Math.min(1,(a-r)/t);G.progress=n+(1-n)*o,oy(e),ty=o<1?window.requestAnimationFrame(i):null};ty=window.requestAnimationFrame(i)})(e),G.revealedLogs<1&&(G.revealedLogs=1,ay(e));let t=G.revealedLogs;for(let n=t;n<mv.length;n++)ny.push(window.setTimeout(()=>{G.stage===`diagnostics`&&e.isConnected&&(G.revealedLogs=n+1,ay(e))},uv*(n-t+1)));let n=uv*Math.max(0,mv.length-t)+dv;ny.push(window.setTimeout(()=>{G.stage===`diagnostics`&&e.isConnected&&(G.progress=1,cy(e,`identify`),ny.push(window.setTimeout(()=>{G.stage===`identify`&&e.isConnected&&ly(e)},_v()?40:pv)))},n))})(n);else{let e=document.activeElement;e instanceof HTMLElement&&n.contains(e)||ny.push(window.setTimeout(()=>{G.stage===`identify`&&n.isConnected&&ly(n)},0))}}function dy(e,t){if(G.completed)return;let n=iy(e,`[data-boot-name]`),r=hv(n?n.value:G.playerName);r.length===0?(G.error=`NAME REQUIRED`,sy(e),n&&n.focus()):(G.playerName=r,G.error=``,sy(e),G.completed=!0,t(r))}var K={base:`#0B0C0F`,raised:`#121419`,card:`#1A1D24`,overlay:`#242833`,border:`#333A47`,textPrimary:`#F5F2EA`,textSecondary:`#A8AFBC`,textDisabled:`#6B7E8E`,chrome:`#6EC6FF`,hp:`#E14B5A`,shield:`#4F8CFF`,mana:`#38BDF8`,credits:`#F5C542`,rank:`#F5C542`,diamonds:`#F472B6`,faith:`#FFE9A8`,bone:`#D6C7A1`,enemyHp:`#FF8A3D`,success:`#34D399`,warn:`#FFB020`,danger:`#FF3B5C`,scrim:`rgba(0,0,0,0.667)`},fy={x05:`2px`,x1:`4px`,x15:`6px`,x2:`8px`,x25:`10px`,x3:`12px`,x35:`14px`,x4:`16px`,x5:`20px`,x6:`24px`,x7:`28px`,x8:`32px`};function py(e,t,n,r){return`
    <div class="gauge">
      <div class="gauge-label">${e}</div>
      <div class="gauge-track">
        <div class="gauge-fill" style="width:${Math.max(0,Math.min(1,n))*100}%;background:${r}"></div>
      </div>
      <div class="gauge-value">${t}</div>
    </div>
  `}var my=`panel`;function hy(e,t,n,r,i){return`
    <div class="panel ${i??``}">
      <div class="panel-title-row">
        <span class="panel-accent-bar" style="background:${t}"></span>
        <h2 class="panel-title">${e}</h2>
        ${n?`<span class="panel-eyebrow">${n}</span>`:``}
      </div>
      <div class="panel-body">${r}</div>
    </div>
  `}function q(e){return String(e??``).replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`).replace(/'/g,`&#39;`)}function J(e){return q(e)}function gy(e){if(!e)return``;let t=``;for(let[n,r]of Object.entries(e))r!=null&&r!==!1&&(t+=r===!0?` data-${J(n)}`:` data-${J(n)}="${J(r)}"`);return t}function _y(){return[`--sui-base:${K.base}`,`--sui-raised:${K.raised}`,`--sui-card:${K.card}`,`--sui-overlay:${K.overlay}`,`--sui-border:${K.border}`,`--sui-text-primary:${K.textPrimary}`,`--sui-text-secondary:${K.textSecondary}`,`--sui-text-disabled:${K.textDisabled}`,`--sui-chrome:${K.chrome}`,`--sui-hp:${K.hp}`,`--sui-shield:${K.shield}`,`--sui-mana:${K.mana}`,`--sui-credits:${K.credits}`,`--sui-rank:${K.rank}`,`--sui-diamonds:${K.diamonds}`,`--sui-faith:${K.faith}`,`--sui-bone:${K.bone}`,`--sui-enemy-hp:${K.enemyHp}`,`--sui-success:${K.success}`,`--sui-warn:${K.warn}`,`--sui-danger:${K.danger}`,`--sui-scrim:${K.scrim??`rgba(0,0,0,0.75)`}`].join(`;`)}function e2(e){return Number.isFinite(e)?`${Math.round(e*100)}%`:`—`}function t2(e){if(!Number.isFinite(e)||e<0)return`0s`;let t=Math.floor(e),n=Math.floor(t/86400),r=Math.floor(t%86400/3600),i=Math.floor(t%3600/60),a=t%60;return n>0?`${n}d ${String(r).padStart(2,`0`)}h`:r>0?`${r}h ${String(i).padStart(2,`0`)}m`:i>0?`${i}m ${String(a).padStart(2,`0`)}s`:`${a}s`}function n2(e,t){return Number.isFinite(e)?e.toFixed(t):`—`}var r2=`sui-btn`;function i2(e){let t=e.color??K.chrome,n=e.className?` ${e.className}`:``,r=e.content??q(e.label);return`
    <button type="button"
            class="${r2}${e.filled?` sui-btn--filled`:``}${n}"
            style="${_y()};--btn-color:${J(t)}"
            ${e.disabled?`disabled`:``}
            ${gy({...e.extraAttrs,action:e.dataAction,soundEffect:e.soundEffect,testid:e.testId})}
            aria-label="${J(e.label)}">
      ${r}
    </button>`}var a2=`sui-log sui-root`,o2=[`all`,`combat`,`loot`,`skills`,`system`],s2={all:`ALL`,combat:`COMBAT`,loot:`LOOT`,skills:`CLASS`,system:`SYSTEM`},c2={all:K.chrome,combat:K.hp,loot:K.credits,skills:K.success,system:K.chrome};function l2(e){return(e??``).toLowerCase()}function u2(e,t,n){let r=n.trim(),i=t||`all`;return e.filter(e=>{let t=l2(e.type);return(i===`combat`?t===`combat`:i===`loot`?t===`loot`||t===`gain`:i===`skills`?t===`skill`:i!==`system`||t===`system`||t===`milestone`)&&(r.length===0||e.text.toLowerCase().includes(r.toLowerCase()))})}var d2=`combat-telemetry sui-root`,f2=`combat-telemetry-grid`,p2=`combat-telemetry-cell`;function m2(e){let t=e.unit?`<span class="combat-telemetry-cell-unit">${q(e.unit)}</span>`:``;return`
    <div class="${p2}" style="--cell-accent:${J(e.accent)}">
      <span class="combat-telemetry-cell-label">${q(e.label)}</span>
      <span class="combat-telemetry-cell-value" style="color:${J(e.accent)}">${q(e.value)}${t}</span>
    </div>`}var h2={TALENT_POINTS_MAX:100,BEAST:100,MINION:500,MAX_LEVEL:100,MAX_RANK:10,MAX_FLOOR:100};function g2(e,t={}){let n=tc(e),r=e.monster,i=r.maxHp>0?r.hp/r.maxHp:0,d=n.maxHp>0?e.player.hp/n.maxHp:0,m=n.maxShield>0?e.player.shield/n.maxShield:0,h=n.maxMana>0?e.player.mana/n.maxMana:0,g=u(e,n)*ca(r.armor),_=p(r,n,f(e.essence)),v=W(g)+` DPS`,y=W(_)+` DPS`,b=e.player.recoverLeft>0?c1(e.player.recoverLeft)+`s`:null,x=e.player.recoverLeft>0?`HERO RECOVERING (${b})`:`BATTLE ACTIVE · ${v} · ${y}`,S=e.player.recoverLeft>0?K.warn:K.chrome,C=os(e.player.lvl),w={count:e.beasts.beasts.length,cap:h2.BEAST,totalDps:W(o(e.beasts))+` DPS`,emptyText:`NO BEASTS ACTIVE. DEFEAT HOSTILES TO TAME.`,top:e.beasts.beasts.slice().sort((e,t)=>a(t)-a(e)).slice(0,3).map(e=>({name:e.name.toUpperCase(),rank:e.rank,stars:e.stars,dpsText:W(a(e))+` DPS`,meta:(function(e){if(e==null)return null;let t=[`BROKEN`,`GENESIS`,`DIVINE`,`ARCH`,`TRUE`,`ASCENDANT`,`RADIANT`];return e<1||e>t.length?`RANK `+e:t[e-1]}(e.rank)??`RANK `+e.rank).toUpperCase()+` · `+(e.trait?.toUpperCase()??``)}))},T={count:e.necro.army.reduce((e,t)=>e+t.count,0),cap:h2.MINION,totalDps:W(c(e.necro))+` DPS`,emptyText:`NO MINIONS ACTIVE. REANIMATE AT ALTAR OF BONES.`,top:e.necro.army.slice().sort((e,t)=>s(t)-s(e)).slice(0,3).map(e=>({name:e.type.toUpperCase(),rank:0,stars:0,dpsText:W(s(e))+` DPS`,meta:`CORPS x`+e.count+` · LVL `+e.lvl}))},ee={floor:pc(e.player.stageIndex),sector:mc(e.player.stageIndex),zone:hc(e.player.stageIndex),encounterCode:`E`+e.player.stageIndex,tierIsBoss:r.isBoss,tierLabel:r.isBoss?`BOSS ENCOUNTER`:`HOSTILE`,sectorName:function(e){return`SECTOR `+mc(e)}(e.player.stageIndex),zoneName:function(e){return`ZONE `+hc(e)}(e.player.stageIndex)},te=e.inventory.filter(e=>e.isEquipped).reduce((e,t)=>(e[t.slot]=t,e),{}),ne=n.weaponDmg,re=function(e){let t=0;for(let n of Object.keys(e))t+=e[n].def??0;return t}(te),ie=function(e){let t=0;for(let n of Object.keys(e))t+=e[n].vit??0;return t}(te),ae=function(e){let t={};for(let n of e)n.category===`Potion`&&(t[n.name]=(t[n.name]??0)+(n.count??1));return t}(e.inventory),oe=e.talent.activeTalents.filter(e=>e.type!==`PASSIVE_STRUGGLE`),se=e.slayer.currentTask,E=Math.max(1,r.killsRequired),ce=e.player.killsInStage/E,le=`
    ${hy(`STAGE CONTROL`,K.chrome,`STAGE `+String(e.player.stageIndex).padStart(2,`0`),`
        <div class="stage-card">
          <button class="btn" data-combat-nav="-1" ${e.player.stageIndex<=1?`disabled`:``}>◀ PREV</button>
          <div class="stage-card-readout">
            <div class="stage-card-stage">SECTOR ${mc(e.player.stageIndex)} · STAGE ${e.player.stageIndex}</div>
            <div class="stage-card-meta">${r.isBoss?`BOSS`:`HOSTILE`} · ${r.name} · LVL ${r.lvl}</div>
            <div class="stage-card-meta">STAGE ${e.player.stageIndex} / ${e.player.maxStageIndex} · ${e.player.autoAdvance?`AUTO ARMED`:`AUTO HOLD`}</div>
            ${py(`PACK `+e.player.killsInStage+` / `+E+` HOSTILES`,``,ce,K.chrome)}
          </div>
          <button class="btn primary" data-combat-nav="1">NEXT ▶</button>
        </div>
        <div class="stage-card-actions">
          <button class="btn" data-combat-open-map>JUMP MAP</button>
          <button class="btn ${e.player.autoAdvance?`primary`:``}" data-combat-auto>${e.player.autoAdvance?`AUTO ON`:`AUTO OFF`}</button>
        </div>
      `,my)}
  `,ue=oe.length>0?hy(`TACTICAL TALENTS`,K.mana,oe.length+` SLOTS`,`
        <div class="talent-quickbar">
          ${oe.map(e=>`
            <button class="btn ${e.cooldownRemaining<=0&&!e.isActive?`primary`:``}" data-combat-talent="${e.id}" ${e.cooldownRemaining>0||e.isActive?`disabled`:``}>
              ${e.name}${e.cooldownRemaining>0?` · `+e.cooldownRemaining.toFixed(1)+`s`:``}
            </button>
          `).join(``)}
        </div>
      `,my):``,de=`
    ${hy(`SLAYER CONTRACT`,K.hp,se?`LV `+e.slayer.lvl:`NO CONTRACT`,se?`
          <div class="slayer-contract">
            <div class="slayer-contract-name">${se.targetName}</div>
            <div class="slayer-contract-meta">${se.currentKills} / ${se.requiredKills} KILLS · ${se.tier}</div>
            <div class="slayer-contract-meta">REWARD ${W(se.rewardGold)} CR · ${se.rewardPoints} SP</div>
            <button class="btn" data-combat-open-slayer>OPEN SLAYER</button>
          </div>
        `:`<div class="support-empty">NO ACTIVE SLAYER CONTRACT.</div><button class="btn" data-combat-open-slayer>OPEN SLAYER</button>`,my)}
  `,fe=function(e){let t=e.telemetry,n=t.hero+t.beasts+t.legion,r=e.className?` ${e.className}`:``,i=[{label:`HERO`,value:W(t.hero),accent:K.credits,unit:`DPS`},{label:`BEASTS`,value:W(t.beasts),accent:K.success,unit:`DPS`},{label:`LEGION`,value:W(t.legion),accent:K.mana,unit:`DPS`},{label:`SPEED`,value:`${n2(t.speed,2)}x`,accent:K.textPrimary,unit:null}];return`
    <section class="${d2}${r}"
             style="${_y()}"${gy({testid:e.testId??`combat_telemetry_card`})}
             aria-label="Combat DPS breakdown">
      <div class="combat-telemetry-header">
        <span class="combat-telemetry-title sui-tag">COMBAT DPS BREAKDOWN</span>
        <span class="combat-telemetry-tag" data-combat-total="${n}">TOTAL: ${q(W(n))} DPS</span>
      </div>
      <div class="${f2}">
        ${i.map(m2).join(``)}
      </div>
    </section>`}({telemetry:function(e,t){let n=l(e);return{hero:lo(t),beasts:o(e.beasts)*n,legion:c(e.necro)*n,speed:t.atkSpeed}}(e,n)}),pe=function(e){let t=e.currentFilter||`all`,n=e.searchQuery??``,r=u2(e.logs,t,n),i=e.className?` ${e.className}`:``,a=e.copyFeedback??``,o=o2.map(e=>`
      <button type="button" class="sui-log-filter" role="tab" aria-pressed="${t===e}"
              style="--filter-accent:${J(c2[e])}"
              data-log-filter="${e}" data-action="log-filter" data-value="${e}"
              data-sound-effect="LOG_FILTER"
              ${gy({testid:`log_filter_${e}`})}>${q(s2[e])}</button>`).join(``),s=r.map(e=>{let t=function(e){switch(l2(e)){case`combat`:return{label:`CMB`,accent:K.hp};case`loot`:case`gain`:return{label:`LOT`,accent:K.credits};case`skill`:return{label:`CLS`,accent:K.success};case`system`:case`milestone`:return{label:`SYS`,accent:K.chrome};default:return{label:`INFO`,accent:K.textPrimary}}}(e.type),n=l2(e.type)===`combat`;return`
        <div class="sui-log-row" data-log-row data-log-type="${J(l2(e.type))}" data-log-id="${J(String(e.id))}">
          <span class="sui-log-time">[${q(function(e){if(!(e>0))return`--:--:--`;let t=new Date(e),n=e=>String(e).padStart(2,`0`);return`${n(t.getHours())}:${n(t.getMinutes())}:${n(t.getSeconds())}`}(e.timestampMs))}]</span>
          <span class="sui-log-type" style="color:${J(t.accent)};border-color:${J(t.accent)}">${q(t.label)}</span>
          <span class="sui-log-text" style="color:${J(n?K.textPrimary:t.accent)}">${q(e.text)}</span>
        </div>`}).join(``),c=i2({label:a.length>0?a:`COPY LOG`,color:K.chrome,soundEffect:`MODAL_CONFIRM`,dataAction:`log-copy`,testId:`export_logs_button`}),l=i2({label:`CLEAR LOG`,color:K.hp,soundEffect:`LOG_CLEAR`,dataAction:`log-clear`,testId:`clear_logs_button`});return`
    <section class="${a2}${i}" style="${_y()}"${gy({testid:e.testId??`combat_logs_card`})}>
      <header class="sui-log-header">
        <span class="sui-log-title sui-title"><span style="color:${J(K.chrome)}">◈</span> MISSION TELEMETRY</span>
        <span class="sui-log-badge" style="color:${J(K.credits)}">PLAY: ${q(t2(e.playTimeSeconds))}</span>
      </header>
      <div class="sui-log-toolbar">
        <label class="sui-log-search">
          <span aria-hidden="true" style="color:${J(K.chrome)}">⌕</span>
          <input class="sui-log-search-input" type="text" value="${J(n)}"
                 placeholder="FILTER LOG STREAM..." aria-label="Filter log stream"
                 data-log-search data-action="log-search" />
          ${n.length>0?`<button type="button" class="sui-log-icon-btn" aria-label="Clear log search"
                       data-log-search-clear data-action="log-search-clear">✕</button>`:``}
        </label>
      </div>
      <div class="sui-log-filters" role="tablist" aria-label="Log filters">${o}</div>
      <div class="sui-log-actions">
        ${c}
        ${l}
        ${a?`<span class="sui-log-feedback" data-log-feedback>${q(a)}</span>`:``}
      </div>
      <div class="sui-log-list" role="log" aria-label="Mission telemetry log" data-log-list>
        ${r.length===0?`<div class="sui-log-empty sui-meta">NO TELEMETRY MATCHING CURRENT PROTOCOL</div>`:s}
      </div>
    </section>`}({logs:e.logs,currentFilter:t.logFilter,searchQuery:t.logSearch,playTimeSeconds:e.lifetime.playTimeSeconds,copyFeedback:t.logCopyFeedback});return`
    ${hy(`COMBAT HEADER`,K.chrome,v,`
        <div class="progress-row">
          ${py(`LEVEL`,`LV `+e.player.lvl,e.player.lvl/100,K.chrome)}
          ${py(`XP`,W(e.player.xp)+` / `+W(C),e.player.xp/C,K.success)}
        </div>
      `,my)}
    <div class="combat-jump-bar" role="tablist" aria-label="Combat sections">
      ${[`stage`,`loadout`,`squad`,`telemetry`].map(e=>`
        <button class="combat-jump-pill ${(t.jumpSection??`stage`)===e?`active`:``}" data-combat-jump="${e}" role="tab" aria-selected="${(t.jumpSection??`stage`)===e}">
          ${{stage:`STAGE`,loadout:`LOADOUT`,squad:`SQUAD`,telemetry:`TELEM`}[e]}
        </button>`).join(``)}
    </div>
    <span id="combat-section-stage" class="combat-anchor"></span>
    ${le}
    ${function(e,t,n,r){return`
    <div class="progression-banner" style="--accent:${r}">
      <span class="progression-code">${e.encounterCode}</span>
      <span class="progression-sector">${e.sectorName}</span>
      <span class="progression-zone">${e.zoneName}</span>
      ${e.tierIsBoss?`<span class="progression-boss">BOSS</span>`:``}
    </div>
  `}(ee,10,`MAP`,r.isBoss?K.enemyHp:K.chrome)}
    ${function(e,t){return`<div class="clash-banner" style="--clash-color:${t}">${e}</div>`}(x,S)}
    <div class="combat-pair">
      ${function(e,t,n,r,i,a){return`
    <div class="panel hero-card">
      <div class="panel-title-row">
        <span class="panel-accent-bar" style="background:${K.hp};"></span>
        <h2 class="panel-title">HERO STATUS</h2>
      </div>
      <div class="panel-body">
        ${py(`HEALTH (HP)`,c1(e.player.hp)+` / `+c1(t.maxHp),n,K.hp)}
        ${py(`ENERGY SHIELD`,c1(e.player.shield)+` / `+c1(t.maxShield),r,K.shield)}
        ${py(`MANA RESERVES`,c1(e.player.mana)+` / `+c1(t.maxMana),i,K.mana)}
        <div class="progress-row" style="margin-top:${fy.x2}">
          ${py(`XP TO NEXT`,W(e.player.xp)+` / `+W(a),e.player.xp/a,K.success)}
        </div>
      </div>
    </div>
  `}(e,n,d,m,h,C)}
      ${function(e,t,n){return`
    <div class="panel enemy-card">
      <div class="panel-title-row">
        <span class="panel-accent-bar" style="background:${K.enemyHp};"></span>
        <h2 class="panel-title">HOSTILE</h2>
        ${t.isBoss?`<span class="panel-tag" style="color:${K.hp};">⚠ BOSS</span>`:``}
      </div>
      <div class="panel-body">
        <div class="enemy-header">
          <span class="enemy-name">${t.name}</span>
          <span class="enemy-meta">${t.tag} · LVL ${t.lvl}</span>
        </div>
        ${py(`HP`,c1(t.hp)+` / `+c1(t.maxHp),n,K.enemyHp)}
        <div class="stat-row">
          <span>DMG ${c1(t.damage)}</span>
          <span>ARM ${c1(t.armor)}</span>
          ${t.shield>0?`<span>SHLD ${c1(t.shield)}</span>`:``}
        </div>
      </div>
    </div>
  `}(e,r,i)}
    </div>
    ${e.activeBuffs.length>0?`<div class="active-buff-strip">${e.activeBuffs.map(e=>`<span class="active-buff-chip" title="${e.type}">${e.name} <b>${W(e.value)}</b> · ${Math.max(0,e.durationRemaining).toFixed(0)}s</span>`).join(``)}</div>`:``}
    <span id="combat-section-loadout" class="combat-anchor"></span>
    ${hy(`WEAPON BATTERY · 3 SLOTS`,K.credits,`+`+W(ne)+` ATK`,function(e,t){return[`Rifle`,`Blade`,`Sidearm`].map(n=>{let r=e[n],i=r&&t.toLowerCase()===n.toLowerCase();return`
        <div class="equip-row ${r?`equipped`:``} ${i?`active`:``}" data-combat-weapon="${n}" role="button" tabindex="0">
          <span class="equip-slot-label">${n}${i?` ◀ ACTIVE`:``}</span>
          ${r?`
            <span class="equip-item-name">${r.name}</span>
            <span class="equip-item-tier tier-${r.tier}">T${r.tier}</span>
            <span class="equip-item-stats">${r.statDesc}</span>
          `:`<span class="equip-empty">EMPTY</span>`}
        </div>
      `}).join(``)}(te,e.player.activeWeaponSlot),my)}
    ${hy(`ARMOR & SUPPORT · `+function(e){return Object.keys(e).length}(te)+` SLOTS`,K.shield,`+`+W(re)+` DEF · +`+W(ie)+` VIT`,function(e){return[`Vest`,`Visor`,`Grips`,`Node I`,`Node II`].map(t=>{let n=e[t];return`
        <div class="equip-row ${n?`equipped`:``}">
          <span class="equip-slot-label">${t}</span>
          ${n?`
            <span class="equip-item-name">${n.name}</span>
            <span class="equip-item-tier tier-${n.tier}">T${n.tier}</span>
            <span class="equip-item-stats">${n.statDesc}</span>
          `:`<span class="equip-empty">EMPTY</span>`}
        </div>
      `}).join(``)}(te),my)}
    ${hy(`POTION QUICK-USE`,K.mana,`AUTO-USE`,function(e,t){let n=e.inventory.filter(e=>e.category===`Potion`),r=e.potionSettings,i=r.selectedHpPotion,a=r.selectedMpPotion,o=`
    <div class="potion-quick">
      <button class="btn" data-combat-potion-use="hp">USE HP · ${i} (x${t[i]??0})</button>
      <button class="btn" data-combat-potion-use="mp">USE MP · ${a} (x${t[a]??0})</button>
    </div>
    <div class="potion-thresholds">
      <span class="potion-threshold-label">HP AUTO @ ${r.hpAutoThresholdPct}%</span>
      ${[0,25,50,75].map(e=>`<button class="btn tiny ${r.hpAutoThresholdPct===e?`primary`:``}" data-combat-threshold="hp:${e}">${e===0?`OFF`:e+`%`}</button>`).join(``)}
      <span class="potion-threshold-label">MP AUTO @ ${r.mpAutoThresholdPct}%</span>
      ${[0,25,50,75].map(e=>`<button class="btn tiny ${r.mpAutoThresholdPct===e?`primary`:``}" data-combat-threshold="mp:${e}">${e===0?`OFF`:e+`%`}</button>`).join(``)}
    </div>
  `;return n.length===0?`${o}<div class="support-empty">NO POTIONS EQUIPPED.</div>`:`
    ${o}
    <div class="potion-list">
      ${n.map(e=>{let n=t[e.name]??0;return`
            <div class="potion-row">
              <span class="potion-name">${e.name}</span>
              <span class="potion-count">x${n}</span>
              <span class="potion-effect">${e.statDesc}</span>
              <span class="potion-actions">
                <button class="btn tiny ${i===e.name?`primary`:``}" data-combat-potion-select="hp" data-potion-name="${e.name}">HP</button>
                <button class="btn tiny ${a===e.name?`primary`:``}" data-combat-potion-select="mp" data-potion-name="${e.name}">MP</button>
              </span>
            </div>
          `}).join(``)}
    </div>
  `}(e,ae),my)}
    ${ue}
    <span id="combat-section-squad" class="combat-anchor"></span>
    ${function(e,t,n,r,i){if(e.count===0)return`<div class="support-module"><div class="support-empty">${e.emptyText}</div></div>`;let a=e.top.map(e=>`<div class="support-row"><span class="support-name">${e.name}</span><span class="support-meta">${e.meta}</span><span class="support-dps">${e.dpsText}</span></div>`).join(``);return`
    <div class="support-module">
      <div class="support-header">${e.count}/${e.cap} · ${e.totalDps}</div>
      ${a}
    </div>
  `}(w,T,`beast`,`MANAGE SQUAD`,`beast`)}
    ${de}
    <span id="combat-section-telemetry" class="combat-anchor"></span>
    ${fe}
    ${pe}
    <div class="combat-controls">
      <button class="btn primary" data-combat-nav="1" ${e.player.stageIndex>=e.player.maxStageIndex?`disabled`:``}>▲ ADVANCE</button>
      <button class="btn" data-combat-nav="-1" ${e.player.stageIndex<=1?`disabled`:``}>▼ RETREAT</button>
      <button class="btn ${e.player.autoAdvance?`primary`:``}" data-combat-auto>${e.player.autoAdvance?`AUTO ON`:`AUTO OFF`}</button>
      <div class="combat-speed-selector">
        <span class="speed-label">COMBAT SPEED:</span>
        <button class="speed-btn ${e.player.combatSpeed===1?`active`:``}" data-speed="1">1x</button>
        <button class="speed-btn ${e.player.combatSpeed===2?`active`:``}" data-speed="2" ${e.player.lvl<15?`disabled`:``}>2x</button>
        <button class="speed-btn ${e.player.combatSpeed===4?`active`:``}" data-speed="4" ${e.player.lvl<50?`disabled`:``}>4x</button>
      </div>
    </div>
  `}var _2={Credit:{d:`M12 2L21 7L21 17L12 22L3 17L3 7Z M12 5.5L5.5 9.2L5.5 14.8L12 18.5L18.5 14.8L18.5 9.2Z M10 9L14 9L14 11L11 11L11 13L14 13L14 15L10 15Z`},Diamond:{d:`M6 3L18 3L22 9L12 22L2 9Z M7.5 8.5L12 19.2L16.5 8.5Z`},Essence:{fillRule:`evenodd`,d:`M12 2C7 2 3.5 5.6 3.5 10.2C3.5 13.2 5 15.4 7 16.6L7 20C7 20.6 7.4 21 8 21L16 21C16.6 21 17 20.6 17 20L17 16.6C19 15.4 20.5 13.2 20.5 10.2C20.5 5.6 17 2 12 2Z M6.4 10.8A2.2 2.2 0 1 0 10.8 10.8A2.2 2.2 0 1 0 6.4 10.8Z M13.2 10.8A2.2 2.2 0 1 0 17.6 10.8A2.2 2.2 0 1 0 13.2 10.8Z M12 13L13 15.4L11 15.4Z M9.7 17.8L10.3 17.8L10.3 20.4L9.7 20.4Z M11.7 17.8L12.3 17.8L12.3 20.4L11.7 20.4Z M13.7 17.8L14.3 17.8L14.3 20.4L13.7 20.4Z`},Weapon:{d:`M6.92 5L5 6.92L8.08 10L3 15.08L3 17L4.92 17L10 11.92L13.08 15L15 13.08L11.92 10L17 4.92L17 3L15.08 3L10 8.08Z M18.08 16.08L21 19L19 21L16.08 18.08Z`},Shield:{d:`M12 2L21 5L21 12L17 18L12 22L7 18L3 12L3 5Z M12 5L18 7.5L18 11.5L15 16L12 19L9 16L6 11.5L6 7.5Z`},Combat:{d:`M6.92 5L5 6.92L8.08 10L3 15.08L3 17L4.92 17L10 11.92L13.08 15L15 13.08L11.92 10L17 4.92L17 3L15.08 3L10 8.08Z M18.08 16.08L21 19L19 21L16.08 18.08Z`},SkillsMatrix:{d:`M12 2L15 5L13 5L13 9L11 9L11 5L9 5Z M12 22L9 19L11 19L11 15L13 15L13 19L15 19Z M2 12L5 9L5 11L9 11L9 13L5 13L5 15Z M22 12L19 15L19 13L15 13L15 11L19 11L19 9Z M10 10L14 10L14 14L10 14Z`},Stats:{d:`M2 20L22 20L22 22L2 22Z M4 14L8 14L8 19L4 19Z M10 6L14 6L14 19L10 19Z M16 10L20 10L20 19L16 19Z`},Forge:{d:`M3 9L21 9L19 12L15 12L15 16L19 19L5 19L9 16L9 12L5 12Z M12 3L14 6L12 8L10 6Z`},Alchemy:{d:`M10 3L14 3L14 7L19 17C19.5 18 19 21 17 21L7 21C5 21 4.5 18 5 17L10 7Z M8.5 15L15.5 15L17 18.5L7 18.5Z`},Harvest:{d:`M20 4C13 4 6 8 5 16C4.5 19.5 7.5 20.5 10 20C17 18.5 20 11 20 4Z M8.5 16.5L15 10Z`},Genesis:{d:`M12 12C8.5 12 7 15 7 18C7 21 10 22 12 22C14 22 17 21 17 18C17 15 15.5 12 12 12Z M5 10C4 10 3.5 8 5 7C6.5 6 7.5 8 6.5 10Z M9.5 6C8.5 6 8 4 9.5 3C11 2 12 4 11 6Z M14.5 6C13.5 6 13 4 14.5 3C16 2 17 4 16 6Z M19 10C18 10 17.5 8 19 7C20.5 6 21.5 8 20.5 10Z`},Training:{d:`M8 11L16 11L16 13L8 13Z M6 7L8 7L8 17L6 17Z M16 7L18 7L18 17L16 17Z M3 9L5 9L5 15L3 15Z M19 9L21 9L21 15L19 15Z`},Slayer:{d:`M11 2L13 2L13 6L11 6Z M11 18L13 18L13 22L11 22Z M2 11L6 11L6 13L2 13Z M18 11L22 11L22 13L18 13Z M12 8L16 12L12 16L8 12Z`},Talents:{d:`M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5Z`},Overview:{d:`M12 3L20 8L20 16L12 21L4 16L4 8Z M12 8L16 12L12 16L8 12Z`},Armour:{d:`M5 4L19 4L21 11L12 21L3 11Z M8 7L16 7L17 11L12 17L7 11Z`}},e4={Combat:`Weapon`};function t4(e,t={}){let n=_2[e4[e]??e]??_2.Weapon,r=t.size??14,i=t.color??`currentColor`,a=n.fillRule?` fill-rule="${n.fillRule}"`:``,o=t.title===null?` aria-hidden="true" focusable="false"`:` role="img" aria-label="${J(t.title??e)}" focusable="false"`;return`<svg class="sui-icon${t.className?` ${J(t.className)}`:``}" xmlns="http://www.w3.org/2000/svg" width="${r}" height="${r}" viewBox="0 0 24 24" fill="${J(i)}"${a}${o}${gy({testid:t.testId})}><path d="${J(n.d)}"${a?` fill-rule="${n.fillRule}"`:``}/></svg>`}function n4(e,t={}){return t4(e===`CREDIT`?`Credit`:e===`DIAMOND`?`Diamond`:e===`ESSENCE`?`Essence`:e===`WEAPON`?`Weapon`:`Shield`,{size:t.size,color:t.tint??function(e){switch(e){case`CREDIT`:return K.credits;case`DIAMOND`:return K.chrome;case`ESSENCE`:return K.mana;case`WEAPON`:return K.hp;case`SHIELD`:return K.shield}}(e),className:t.className,title:t.label===void 0?e:t.label,testId:t.testId})}var r4=`sui-panel sui-root`,i4=`sui-panel-header`,a4=`sui-panel-title sui-title`,o4=`sui-panel-tag`,s4=`sui-panel-body`;function c4(e){let t=e.accent??K.chrome,n=e.containerColor??K.card,r=e.borderColor??K.border,i=e.className?` ${e.className}`:``,a=e.tag?`<span class="${o4}" style="color:${J(t)}">${q(e.tag)}</span>`:``;return`
    <section class="${r4}${i}"
             style="${_y()};background:${J(n)};border:1px solid ${J(r)};--panel-accent:${J(t)}"
             ${gy({testid:e.testId})}>
      <header class="${i4}">
        <span class="sui-panel-accent" aria-hidden="true"></span>
        <h3 class="${a4}">${q(e.title)}</h3>
        ${a}
      </header>
      <div class="${s4}">${e.body??``}</div>
    </section>`}var l4=`scifi-gauge sui-root`,u4=`scifi-gauge-label`,d4=`scifi-gauge-value`,f4=`scifi-gauge-track`,p4=`scifi-gauge-fill`,m4=`xp-progress sui-root`,h4=`xp-progress-head`,g4=`xp-progress-label`,_4=`xp-progress-level`,e3=`xp-progress-readout`,t3=`xp-progress-track`,n3=`xp-progress-fill`,r3=`xp-progress-remaining`,i3=`Boss Trophy`,a3=8,o3=`offline-loot-wrap sui-root`,s3=`offline-loot`,c3=`offline-loot-scroll`,l3=`offline-loot-row`,u3=`offline-loot-tile`;function d3(e,t,n){return`
    <div class="${l3}" style="--row-color:${q(n)}">
      <span class="offline-loot-row-label">${q(e)}</span>
      <span class="offline-loot-row-value">${q(t)}</span>
    </div>`}function f3(e){let t=e.icon?function(e){let t=e.textColor??function(e){switch(e){case`CREDIT`:return K.credits;case`DIAMOND`:return K.chrome;case`ESSENCE`:return K.mana;case`WEAPON`:return K.credits;case`SHIELD`:return K.shield}}(e.type);return`<span class="sui-badge sui-root${e.className?` ${e.className}`:``}" style="color:${J(t)}"${gy({testid:e.testId})}>${n4(e.type,{size:e.iconSize??12,tint:e.iconTint??t,label:null})}<span class="sui-tag" style="color:${J(t)}">${q(e.label)}</span></span>`}({type:e.icon,label:e.value,textColor:e.color,iconSize:12}):`<span class="offline-loot-tile-value">${q(e.value)}</span>`;return`
    <div class="${u3}" style="--tile-color:${q(e.color)}">
      <span class="offline-loot-tile-label">${q(e.label)}</span>
      ${t}
      <span class="offline-loot-tile-sub">${q(e.sub)}</span>
    </div>`}function p3(e,t,n,r){let i=function(e,t,n){if(n)return``;let r=Math.min(t*.07,.42),i=Math.max(0,Math.min(1,(e-r)/Math.max(1-r,.25)));return`opacity:${i.toFixed(3)};transform:translateY(${((1-i)*14).toFixed(2)}px)`}(t,e,n);return`<div class="offline-loot-stagger"${i?` style="${i}"`:``}>${r}</div>`}var m3=`craft-celebration-wrap sui-root`,h3=`craft-celebration`,g3=function(e){return e.SYSTEM=`SYSTEM`,e.DAILY=`DAILY`,e.QUESTS=`QUESTS`,e.ACHIEVEMENTS=`ACHIEVEMENTS`,e}({}),_3=[{name:`SYSTEM`,label:`SYSTEM`,color:`#F5C542`},{name:`DAILY`,label:`DAILY`,color:`#F5C542`},{name:`QUESTS`,label:`QUESTS`,color:`#38BDF8`},{name:`ACHIEVEMENTS`,label:`AWARDS`,color:`#34D399`}],Y={base:K.base,surface:K.raised,variant:K.card,border:K.border,text:K.textPrimary,muted:K.textSecondary,primary:K.chrome,gold:K.credits,teal:K.mana,green:K.success,red:K.hp,warn:K.warn,rank:K.rank,purple:`#A78BFA`};function X(e){return String(e).replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`).replace(/'/g,`&#39;`)}function Z(e,t){let n=t===void 0?``:` data-settings-value="${X(t)}"`;return` data-settings-action="${X(e)}"${n}`}function e6(e){return`
    <div class="section-banner" style="--accent:${X(e.accent)};">
      <div class="section-banner-accent"></div>
      <div class="section-banner-text">
        <div class="section-banner-code">${X(e.code)}</div>
        <div class="section-banner-title">${X(e.title)}</div>
        <div class="section-banner-sub">${X(e.subtitle)}</div>
        <div class="section-banner-readout">${X(e.readout)}</div>
      </div>
    </div>
  `}function t6(){return`<div class="settings-row-divider"></div>`}function n6(e){let t=e.action?Z(e.action,e.value):` data-settings-action="noop"`;return`
    <button
      class="settings-console-chip ${e.selected?`selected`:``}"
      style="--chip-accent:${X(e.accent)};"
      ${t}
      ${e.disabled?`disabled`:``}
      aria-pressed="${e.selected?`true`:`false`}"
    >${X(e.label)}</button>
  `}function r6(e,t,n,r=``){return`
    <div class="settings-console-card ${t?`lit`:``} ${r}" style="--card-accent:${X(e)};">
      ${n}
    </div>
  `}function i6(e,t,n){return`
    <div class="settings-console-headline">
      <div class="settings-console-headline-title">${X(e)}</div>
      <div class="settings-console-headline-value" style="color:${X(n)};">${X(t)}</div>
    </div>
  `}function a6(e,t,n){return`
    <div class="settings-board-stat">
      <div class="settings-board-stat-label">${X(e)}</div>
      <div class="settings-board-stat-value" style="color:${X(n)};">${X(t)}</div>
    </div>
  `}function o6(e,t,n,r=5){let i=Number.isFinite(e)?Math.max(0,Math.min(1,e)):0,a=Math.round(i*n);return`
    <div class="settings-segmented-meter" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(i*100)}" style="--meter-accent:${X(t)};--meter-height:${r}px;">
      ${Array.from({length:n},(e,t)=>`<span class="${t<a?`lit`:``}"></span>`).join(``)}
    </div>
  `}function s6(e,t){return`
    <span class="settings-status-chip" style="--status-color:${X(t)};">
      ${X(e)}
    </span>
  `}function c6(e,t){return`<span class="settings-mini-chip" style="--mini-accent:${X(t)};">${X(e)}</span>`}function l6(e){let t=e.expanded!==!1,n=e.toggleKey?`<button class="module-head settings-module-toggle"${Z(`toggle-module`,e.toggleKey)} aria-expanded="${t?`true`:`false`}">`:`<div class="module-head">`,r=e.toggleKey?`</button>`:`</div>`;return`
    <div class="settings-module ${t?`expanded`:`collapsed`}" style="--module-accent:${X(e.accent)};">
      ${n}
        <div class="module-index">${X(e.index)}</div>
        <div class="module-bar"></div>
        <div class="module-code">${X(e.code)}</div>
        <div class="module-title">${X(e.title)}</div>
        ${e.tag?`<div class="module-tag">${X(e.tag)}</div>`:``}
        ${e.toggleKey?`<div class="settings-module-chevron">${t?`▼`:`▶`}</div>`:``}
      ${r}
      <div class="settings-module-rule"></div>
      ${t?`<div class="module-body">${e.content}</div>`:``}
    </div>
  `}function u6(e){return`
    <button
      class="switch-row settings-switch-row"
      ${Z(e.action,e.tag)}
      aria-pressed="${e.checked?`true`:`false`}"
    >
      <span class="switch-row-info">
        <span class="switch-row-title">${X(e.title)}</span>
        <span class="switch-row-sub">${X(e.subtitle)}</span>
      </span>
      <span class="switch-rocker ${e.checked?`on`:``}" style="--rocker-color:${X(e.accent)};" aria-hidden="true">
        <span class="switch-state">${e.checked?`ON`:`OFF`}</span>
      </span>
    </button>
  `}function d6(e){let t=e.valueLabel??String(e.value);return`
    <div class="settings-step-gauge">
      <div class="settings-step-gauge-head">
        <div class="settings-step-gauge-label">${X(e.label)}</div>
        <div class="settings-step-gauge-value" style="color:${X(e.accent)};">${X(t)}</div>
      </div>
      <div class="settings-step-gauge-steps">
        ${e.steps.map(t=>{let n=t===e.value,r=t<=e.value,i=e.stepLabel?e.stepLabel(t):String(t);return`
            <button
              class="settings-step-cell ${n?`selected`:``} ${r?`lit`:``}"
              style="--step-accent:${X(e.accent)};"
              ${Z(e.action,t)}
              aria-pressed="${n?`true`:`false`}"
            >${X(i)}</button>
          `}).join(``)}
      </div>
      ${e.caption?`<div class="settings-step-gauge-caption">${X(e.caption)}</div>`:``}
    </div>
  `}function f6(e){return`
    <div class="settings-filter-strip">
      ${[[`ALL`,`ALL`,e.counts.all],[`READY`,`READY`,e.counts.ready],[`IN PROGRESS`,`OPEN`,e.counts.open],[e.doneLabel,`DONE`,e.counts.done]].map(([t,n,r])=>`
        ${n6({label:`${t} (${r})`,selected:e.selected===n,accent:n===`READY`&&e.counts.ready>0?Y.gold:e.accent,action:e.action,value:n})}
      `).join(``)}
    </div>
  `}function p6(e){if(e.targets.length===0)return``;let t=e.action?Z(e.action,`OPEN`):``;return`
    <div class="settings-next-up-radar" style="--radar-accent:${X(e.accent)};">
      <button class="settings-next-up-head" ${t||`type="button"`}>
        <span>${X(e.heading)}</span>
        ${e.action?`<span class="settings-next-up-jump">SHOW OPEN ›</span>`:``}
      </button>
      ${e.targets.map(t=>`
        <div class="settings-next-up-item">
          <div class="settings-next-up-row">
            <span class="settings-next-up-title">${X(t.title)}</span>
            <span class="settings-next-up-progress" style="color:${X(e.accent)};">${Math.floor(t.fraction*100)}% · ${X(t.progressText)}</span>
          </div>
          ${o6(t.fraction,e.accent,16,4)}
          <div class="settings-next-up-reward">${X(t.rewardText)}</div>
        </div>
      `).join(``)}
    </div>
  `}var m6={[g3.SYSTEM]:`SYSTEM`,[g3.DAILY]:`DAILY`,[g3.QUESTS]:`BOUNTIES`,[g3.ACHIEVEMENTS]:`AWARDS`},h6={[g3.SYSTEM]:Y.primary,[g3.DAILY]:Y.gold,[g3.QUESTS]:Y.teal,[g3.ACHIEVEMENTS]:Y.green},g6=Y.gold;function _6(e,t){return`<span class="settings-reward-chip" style="--reward-accent:${X(t)};" title="${X(e)}">${X(e)}</span>`}function eb(e,t){let n=[];return e.gold>0&&n.push(_6(`+${W(e.gold)} CR`,g6)),e.diamonds>0&&n.push(_6(`+${W(e.diamonds)} DIA`,Y.primary)),t||(e.faith>0&&n.push(_6(`+${W(e.faith)} FAITH`,Y.rank)),e.bones>0&&n.push(_6(`+${W(e.bones)} BONES`,Y.teal)),e.potionName.trim()&&e.potionCount>0&&n.push(_6(`${e.potionCount}x ${e.potionName}`,Y.green))),`<div class="settings-reward-chips">${n.join(``)}</div>`}var tb=[`DAILY`,`WEEKLY`,`MONTHLY`,`REPEATED`],nb=Y.teal;function rb(e,t){let n=gd(t);switch(e){case`DAILY`:return[`SUN`,`MON`,`TUE`,`WED`,`THU`,`FRI`,`SAT`][new Date(t).getDay()];case`WEEKLY`:return`WEEK ${Math.floor(n/7)+1}`;case`MONTHLY`:{let e=[`JANUARY`,`FEBRUARY`,`MARCH`,`APRIL`,`MAY`,`JUNE`,`JULY`,`AUGUST`,`SEPTEMBER`,`OCTOBER`,`NOVEMBER`,`DECEMBER`],n=new Date(t);return`${e[n.getMonth()]} ${n.getFullYear()}`}case`REPEATED`:return`ALWAYS ACTIVE`}}var ib=Y.gold,ab=[{id:`afk`,title:`AFK GRIND`,tag:`PASSIVE`,summary:`Auto-equip · full ore forge · calm motion`,accent:Y.primary,powerProfile:`BALANCED`,batterySaverEnabled:!1,reducedMotion:!0,screenShake:!1,particles:!1,scanlines:!1,adaptiveQuality:!0,animationSpeedPct:100,autosaveIntervalSec:60,autoEquipBestGear:!0,craftMaterialUsagePct:100,celebrationSoundsEnabled:!1},{id:`active`,title:`ACTIVE`,tag:`MAX FX`,summary:`Max FX · haptics · full chimes`,accent:Y.red,powerProfile:`PERFORMANCE`,batterySaverEnabled:!1,reducedMotion:!1,screenShake:!0,particles:!0,scanlines:!0,adaptiveQuality:!1,animationSpeedPct:150,autosaveIntervalSec:30,autoEquipBestGear:!0,hapticsEnabled:!0,soundEnabled:!0,celebrationSoundsEnabled:!0},{id:`eco`,title:`ECO`,tag:`SAVER`,summary:`Battery saver · slow loop · calm motion`,accent:Y.green,powerProfile:`ECO`,batterySaverEnabled:!0,batterySaverAuto:!0,reducedMotion:!0,screenShake:!1,particles:!1,scanlines:!1,adaptiveQuality:!0,animationSpeedPct:75,autosaveIntervalSec:60,hapticsEnabled:!1},{id:`focus`,title:`FOCUS`,tag:`SILENT`,summary:`No shake, particles or chimes`,accent:Y.teal,powerProfile:`BALANCED`,batterySaverEnabled:!1,reducedMotion:!0,screenShake:!1,particles:!1,scanlines:!1,adaptiveQuality:!0,animationSpeedPct:100,autosaveIntervalSec:30,hapticsEnabled:!1,celebrationSoundsEnabled:!1}];function ob(e,t){let n=e;return e.batterySaverProfile.toLowerCase()!==t.powerProfile.toLowerCase()&&(n=t.powerProfile===`ECO`?{...n,batterySaverProfile:`ECO`,batterySaverEnabled:!0,reducedMotion:!0,screenShakeEnabled:!1,particleEffectsEnabled:!1,scanlineEffectsEnabled:!1,animationSpeedPct:75,autosaveIntervalSec:60}:t.powerProfile===`PERFORMANCE`?{...n,batterySaverProfile:`PERFORMANCE`,batterySaverEnabled:!1,reducedMotion:!1,screenShakeEnabled:!0,particleEffectsEnabled:!0,scanlineEffectsEnabled:!0,animationSpeedPct:100,autosaveIntervalSec:30}:{...n,batterySaverProfile:`BALANCED`,batterySaverEnabled:!1,reducedMotion:!1,screenShakeEnabled:!0,particleEffectsEnabled:!0,scanlineEffectsEnabled:!0,animationSpeedPct:100,autosaveIntervalSec:30}),n={...n,batterySaverEnabled:t.batterySaverEnabled,...t.batterySaverAuto===void 0?{}:{batterySaverAuto:t.batterySaverAuto},reducedMotion:t.reducedMotion,screenShakeEnabled:t.screenShake,particleEffectsEnabled:t.particles,scanlineEffectsEnabled:t.scanlines,adaptiveQualityEnabled:t.adaptiveQuality,animationSpeedPct:t.animationSpeedPct,autosaveIntervalSec:t.autosaveIntervalSec,...t.autoEquipBestGear===void 0?{}:{autoEquipBestGear:t.autoEquipBestGear},...t.craftMaterialUsagePct===void 0?{}:{craftMaterialUsagePct:t.craftMaterialUsagePct},...t.hapticsEnabled===void 0?{}:{hapticsEnabled:t.hapticsEnabled},...t.soundEnabled===void 0?{}:{soundEnabled:t.soundEnabled},...t.celebrationSoundsEnabled===void 0?{}:{celebrationSoundsEnabled:t.celebrationSoundsEnabled}}}var sb={percent:-1,charging:!1},cb=[{id:`calm`,label:`CALM`,reducedMotion:!0,particles:!1,scanlines:!1,shake:!1,adaptive:!0},{id:`balanced`,label:`BALANCED`,reducedMotion:!1,particles:!0,scanlines:!0,shake:!1,adaptive:!0},{id:`cinematic`,label:`CINEMATIC`,reducedMotion:!1,particles:!0,scanlines:!0,shake:!0,adaptive:!1}];function lb(e,t=!0){return l6({index:`04`,code:`MIXER`,title:`AUDIO ENGINE`,accent:Y.primary,tag:e.soundEnabled?`${e.masterVolumePct}% MASTER`:`MUTED`,expanded:t,toggleKey:`audio`,content:`
      ${d6({label:`MASTER OUTPUT`,value:e.masterVolumePct,steps:Array.from({length:11},(e,t)=>t*10),accent:Y.primary,action:`set-master-volume`,valueLabel:`${e.masterVolumePct}%`,caption:`Tap a step to set the exact output.`,tag:`master_volume`})}
      ${d6({label:`EFFECT LEVEL`,value:e.sfxVolumePct,steps:Array.from({length:11},(e,t)=>t*10),accent:Y.teal,action:`set-sfx-volume`,valueLabel:`${e.sfxVolumePct}%`,caption:`Tap a step to set the exact output.`,tag:`sfx_volume`})}
      ${t6()}
      ${u6({title:`CELEBRATION STINGS`,subtitle:`Milestone and reward chimes on top of UI taps.`,checked:e.celebrationSoundsEnabled,accent:Y.gold,action:`toggle-celebrations`,tag:`setting_celebrations`})}
    `})}function ub(e,t=!0){let n=function(e){return cb.find(t=>t.reducedMotion===e.reducedMotion&&t.particles===e.particleEffectsEnabled&&t.scanlines===e.scanlineEffectsEnabled&&t.shake===e.screenShakeEnabled&&t.adaptive===e.adaptiveQualityEnabled)??null}(e);return l6({index:`02`,code:`FRAME BUDGET`,title:`PERFORMANCE`,accent:Y.teal,tag:n?.label??`CUSTOM MIX`,expanded:t,toggleKey:`performance`,content:`
      <div class="settings-field-label">ANIMATION SPEED</div>
      <div class="settings-chip-row">
        ${[50,75,100,150,200].map(t=>n6({label:`${(t/100).toFixed(2).replace(/0$/,``)}x`,selected:e.animationSpeedPct===t,accent:Y.teal,action:`set-animation-speed`,value:t})).join(``)}
      </div>
      ${t6()}
      ${u6({title:`DAMAGE SHAKE`,subtitle:`Gauge shake and impact impulses on heavy hits.`,checked:e.screenShakeEnabled,accent:Y.red,action:`toggle-shake`,tag:`setting_shake`})}
      ${t6()}
      ${u6({title:`PARTICLES`,subtitle:`Sparks, slashes and shock rings on actions.`,checked:e.particleEffectsEnabled,accent:Y.primary,action:`toggle-particles`,tag:`setting_particles`})}
      ${t6()}
      ${u6({title:`SCANLINE SWEEPS`,subtitle:`The animated scan across cards and headers.`,checked:e.scanlineEffectsEnabled,accent:Y.primary,action:`toggle-scanlines`,tag:`setting_scanlines`})}
      ${t6()}
      ${u6({title:`REDUCED MOTION`,subtitle:`One switch for all decoration; state changes still animate instantly.`,checked:e.reducedMotion,accent:Y.primary,action:`toggle-reduced-motion`,tag:`setting_reduced_motion_advanced`})}
      ${t6()}
      ${u6({title:`COMBAT HAPTICS`,subtitle:`A tactile tick on every landed hit, heavier on kills and crits.`,checked:e.hapticsEnabled,accent:Y.teal,action:`toggle-haptics`,tag:`setting_haptics`})}
      ${t6()}
      ${u6({title:`ADAPTIVE QUALITY`,subtitle:`Lets measured frame time drop the effect tier on a slow device.`,checked:e.adaptiveQualityEnabled,accent:Y.teal,action:`toggle-adaptive-quality`,tag:`setting_adaptive_quality`})}
    `})}function db(e,t=sb,n=!0){let r=t.percent>=0,i=e.batterySaverAuto&&r&&t.percent<=e.batterySaverThresholdPct,a=e.batterySaverEnabled||i,o=a&&e.batterySaverProfile.toLowerCase()===`eco`,s=r&&t.percent<=e.batterySaverThresholdPct?Y.red:r&&t.percent<=50?Y.warn:r?Y.green:Y.muted,c=r&&t.percent<=e.batterySaverThresholdPct?Y.red:r&&t.percent<=50?Y.warn:Y.green;return l6({index:`03`,code:`POWER CORE`,title:`POWER & BATTERY`,accent:a?Y.green:Y.primary,tag:a?`SAVER ACTIVE`:`FULL POWER`,expanded:n,toggleKey:`power`,content:`
      <div class="settings-battery-plate">
        <div>
          <div class="settings-battery-label">DEVICE BATTERY</div>
          <div class="settings-battery-value" style="color:${s};">${r?`${t.percent}%`:`UNAVAILABLE`}</div>
        </div>
        <div class="settings-battery-state">
          <div style="color:${a?Y.green:Y.primary};">${a?`SAVING`:`NORMAL`}</div>
          <div>${t.charging?`CHARGING · ${X(e.batterySaverProfile)}`:X(e.batterySaverProfile)}</div>
        </div>
      </div>
      ${r?o6(t.percent/100,c,20,6):``}
      ${u6({title:`BATTERY SAVER`,subtitle:`Stops particles and scans, slows effects, and saves less often.`,checked:a,accent:Y.green,action:`toggle-battery-saver`,tag:`setting_battery_saver`})}
      ${t6()}
      ${u6({title:`AUTO-ENABLE WHEN LOW`,subtitle:`Switches on at or below the threshold and off again when charging recovers.`,checked:e.batterySaverAuto,accent:Y.primary,action:`toggle-battery-auto`,tag:`setting_battery_auto`})}
      ${d6({label:`LOW-BATTERY THRESHOLD`,value:e.batterySaverThresholdPct,steps:Array.from({length:10},(e,t)=>(t+1)*5),accent:Y.warn,action:`set-battery-threshold`,valueLabel:`${e.batterySaverThresholdPct}%`,caption:`The saver starts at or below this level.`,tag:`battery_threshold`})}
      <div class="settings-field-label">POWER PROFILE</div>
      <div class="settings-chip-row">
        ${[`ECO`,`BALANCED`,`PERFORMANCE`].map(t=>n6({label:t,selected:e.batterySaverProfile.toLowerCase()===t.toLowerCase()&&a,accent:Y.green,action:`apply-power-profile`,value:t})).join(``)}
      </div>
      ${d6({label:`AUTOSAVE INTERVAL`,value:e.autosaveIntervalSec,steps:[15,30,60,120,300],accent:Y.primary,action:`set-autosave`,valueLabel:a?`${e.autosaveIntervalSec*2}s (SAVER)`:`${e.autosaveIntervalSec}s`,caption:`Battery saver doubles the effective interval.`,tag:`autosave`,stepLabel:e=>e>=60?`${e/60}m`:`${e}s`})}
      <div class="settings-reductions">
        <div class="settings-reductions-title">ACTIVE REDUCTIONS</div>
        ${fb(`AMBIENT CLOCK`,a?`LEAN · 15 Hz`:`DEVICE TIER`)}
        ${fb(`PARTICLES / SCANS`,a?`OFF`:`ON`)}
        ${fb(`HUD DERIVED REFRESH`,a?`500 ms`:`250 ms`)}
        ${fb(`CELEBRATION AUDIO`,o?`MUTED`:`ON`)}
        ${fb(`AUTOSAVE`,a?`${e.autosaveIntervalSec*2}s`:`${e.autosaveIntervalSec}s`)}
      </div>
      ${i?`<div class="settings-auto-note">Auto-switched on because the battery is at or below ${e.batterySaverThresholdPct}%.</div>`:``}
    `})}function fb(e,t){return`
    <div class="settings-power-line">
      <span>${X(e)}</span>
      <strong>${X(t)}</strong>
    </div>
  `}var pb={id:`PHOSPHOR`,displayName:`OBSIDIAN FORGE`,tagline:`WARM FORGE`,swatches:[Y.base,Y.surface,Y.primary,Y.rank,Y.text]};function mb(e=!1){return l6({index:`05`,code:`INTERFACE`,title:`DISPLAY THEME`,accent:Y.primary,tag:pb.displayName,expanded:e,toggleKey:`theme`,content:`
      <div class="settings-theme-copy">Active palette for every screen.</div>
      <button
        class="settings-theme-plate"
        ${Z(`select-theme`,pb.id)}
        aria-pressed="true"
      >
        <div class="settings-theme-plate-head">
          <span>${X(pb.displayName)}</span>
          <span>ACTIVE</span>
        </div>
        <div class="settings-theme-swatches" aria-hidden="true">
          ${pb.swatches.map(e=>`<span style="background:${X(e)};"></span>`).join(``)}
        </div>
      </button>
    `})}var hb={automation:!0,performance:!1,power:!1,audio:!1,theme:!1,data:!1,sandbox:!1};function gb(e,t,n){return`
    <div class="settings-dossier-stat">
      <span>${X(e)}</span>
      <strong style="color:${n};">${X(t)}</strong>
    </div>
  `}function _b(e,t,n,r){let i=r?Y.green:Y.gold,a=n<=0?1:t/n;return`
    <div class="settings-requirement-row">
      <div class="settings-requirement-head">
        <span>${X(e)}</span>
        <strong style="color:${i};">${t} / ${n}</strong>
      </div>
      ${o6(a,i,20,4)}
    </div>
  `}function e8(e){let{state:t,activeSubTab:n}=e,r=e.dailyNowMs??Date.now(),i=tf(t.dailyLogin,r)||nf(t.dailyLogin,r),a=[...t.quests.daily.quests,...t.quests.weekly.quests,...t.quests.monthly.quests,...t.quests.repeated].filter(e=>e.isMet&&!e.isClaimed).length,o=t.achievements.filter(e=>e.isUnlocked&&!e.isClaimed).length,s=n===g3.SYSTEM?function(e){let{state:t}=e,n=t.automation,r=t.promotion,i=e.gearScore??Math.round(tc(t).gearScore),a=[n.autoEquipBestGear,n.runInBackground,n.soundEnabled].filter(Boolean).length,o={...hb,...e.expanded??{}},s=n.craftMaterialUsagePct>=100?`Forge may consume a whole ore stack when a recipe needs it.`:`Forge keeps ${100-n.craftMaterialUsagePct}% of each ore stack in reserve.`,c=l6({index:`01`,code:`GAMEPLAY`,title:`AUTOMATION PROTOCOLS`,accent:Y.primary,tag:`${a} OF 3 ARMED`,expanded:o.automation,toggleKey:`automation`,content:`
      ${u6({title:`AUTO-EQUIP BEST GEAR`,subtitle:`Equips gear with a higher Gear Score as it drops.`,checked:n.autoEquipBestGear,accent:Y.primary,action:`toggle-auto-equip`,tag:`setting_auto_equip`})}
      ${u6({title:`RUN IN BACKGROUND`,subtitle:`Keeps simulating while other apps are in front.`,checked:n.runInBackground,accent:Y.warn,action:`request-background-toggle`,tag:`setting_background_run`})}
      ${u6({title:`SOUND EFFECTS`,subtitle:`UI taps and celebration chimes.`,checked:n.soundEnabled,accent:Y.primary,action:`toggle-sound`,tag:`setting_sound`})}
      ${d6({label:`CRAFT MATERIAL CAP`,value:n.craftMaterialUsagePct,steps:Array.from({length:11},(e,t)=>t*10),accent:Y.primary,action:`set-craft-usage`,valueLabel:`${n.craftMaterialUsagePct}%`,caption:s,tag:`craft_cap`})}
    `}),l=l6({index:`06`,code:`ARCHIVE`,title:`DATA & STORAGE`,accent:Y.primary,tag:`LOCAL SAVE`,expanded:o.data,toggleKey:`data`,content:`
      <div class="settings-archive-copy">Back up the run as a file you can share to another phone, or copy the text code. Nothing leaves the device unless you share it.</div>
      <div class="settings-archive-actions">
        <button class="forgery-btn" ${Z(`export-save`)}>EXPORT SAVE</button>
        <button class="forgery-btn" ${Z(`import-save`)}>IMPORT SAVE</button>
      </div>
      <button class="forgery-btn" ${Z(`copy-telemetry`)}>COPY TELEMETRY LOG</button>
      <div class="settings-danger-zone">
        <div class="settings-danger-title">WIPE LOCAL SAVE</div>
        <div class="settings-danger-copy">Erases this run, every unlock and the offline clock. A fresh operator starts at level 1 with the starter kit.</div>
        <button class="forgery-btn danger" ${Z(`reset-save`)}>RESET PROTOCOL: START FRESH</button>
      </div>
    `});return`
    <div class="settings-system-tab">
      ${function(e){let t=e.floor>=e.requiredFloor,n=e.gearScore>=e.requiredGearScore,r=t&&n,i=e.xpNeeded<=0?1:e.xpInto/e.xpNeeded,a=Math.max(0,e.requiredFloor-e.floor),o=Math.max(0,e.requiredGearScore-e.gearScore),s=r?`CHALLENGE WARLORD`:!t&&!n?`${a} FLOORS · ${o} GS TO GO`:t?`${o} GEAR SCORE TO GO`:`${a} FLOORS TO GO`;return`
    <div class="settings-rank-bay">
      <div class="settings-rank-head">
        <span>RANK PROGRESSION // ${X(e.tierName.toUpperCase())}</span>
        <span>TIER ${e.tier} / ${e.maxTier}</span>
      </div>
      <div class="settings-rank-main">
        <div class="settings-rank-insignia">T${e.tier}</div>
        <div class="settings-rank-xp">
          <div class="settings-rank-xp-head">
            <strong style="color:${Y.rank};">+${e.bonusPercent}% ALL STATS</strong>
            <span style="color:${Y.primary};">${Math.floor(Math.max(0,Math.min(1,i))*100)}% TO LV ${e.level+1}</span>
          </div>
          ${o6(i,Y.primary,16,6)}
          <div class="settings-rank-xp-text">${X(W(e.xpInto))} / ${X(W(e.xpNeeded))} XP</div>
        </div>
      </div>
      <div class="settings-rank-stats">
        ${gb(`PLAY`,function(e){if(!Number.isFinite(e)||e<0)return`0s`;let t=Math.floor(e),n=Math.floor(t/86400),r=Math.floor(t%86400/3600),i=Math.floor(t%3600/60),a=t%60;return n>0?`${n}d ${String(r).padStart(2,`0`)}h`:r>0?`${r}h ${String(i).padStart(2,`0`)}m`:i>0?`${i}m ${String(a).padStart(2,`0`)}s`:`${a}s`}(e.playSeconds),Y.text)}
        ${gb(`KILLS`,W(e.kills),Y.primary)}
        ${gb(`ORES`,W(e.ores),Y.teal)}
        ${gb(`HERBS`,W(e.herbs),Y.green)}
      </div>
      <div class="settings-promotion-gate">
        <div class="settings-field-label" style="color:${Y.rank};">PROMOTION GATE</div>
        ${_b(`SECTOR FLOOR`,e.floor,e.requiredFloor,t)}
        ${_b(`GEAR SCORE`,e.gearScore,e.requiredGearScore,n)}
        <button
          class="forgery-btn ${r?`primary`:``}"
          ${Z(`fight-promotion`)}
          ${r?``:`disabled`}
        >${X(s)}</button>
      </div>
    </div>
  `}({level:t.player.lvl,xpInto:t.player.xp,xpNeeded:os(t.player.lvl),tier:r.tier,maxTier:r.maxTier,tierName:r.tierName,bonusPercent:r.bonusPercent,floor:t.player.currentFloor,gearScore:i,playSeconds:t.lifetime.playTimeSeconds,kills:t.lifetime.totalKills,ores:t.lifetime.oresMined,herbs:t.lifetime.herbsHarvested,requiredFloor:r.requiredFloor,requiredGearScore:r.requiredGearScore})}

      ${function(e){let t=function(e){return ab.find(t=>e.batterySaverProfile.toLowerCase()===t.powerProfile.toLowerCase()&&e.batterySaverEnabled===t.batterySaverEnabled&&(t.batterySaverAuto===void 0||e.batterySaverAuto===t.batterySaverAuto)&&e.reducedMotion===t.reducedMotion&&e.screenShakeEnabled===t.screenShake&&e.particleEffectsEnabled===t.particles&&e.scanlineEffectsEnabled===t.scanlines&&e.adaptiveQualityEnabled===t.adaptiveQuality&&e.animationSpeedPct===t.animationSpeedPct&&e.autosaveIntervalSec===t.autosaveIntervalSec&&(t.autoEquipBestGear===void 0||e.autoEquipBestGear===t.autoEquipBestGear)&&(t.craftMaterialUsagePct===void 0||e.craftMaterialUsagePct===t.craftMaterialUsagePct)&&(t.hapticsEnabled===void 0||e.hapticsEnabled===t.hapticsEnabled)&&(t.soundEnabled===void 0||e.soundEnabled===t.soundEnabled)&&(t.celebrationSoundsEnabled===void 0||e.celebrationSoundsEnabled===t.celebrationSoundsEnabled))??null}(e);return`
    <div class="settings-playstyle-hub" style="--playstyle-accent:${t?.accent??Y.primary};">
      <div class="settings-playstyle-head">
        <div class="settings-playstyle-title">PLAYSTYLE PRESETS</div>
        <div class="settings-playstyle-active">${t?`ACTIVE: ${X(t.title)}`:`CUSTOM MIX`}</div>
      </div>
      <div class="settings-playstyle-grid">
        ${ab.map(e=>{let n=t?.id===e.id;return`
            <button
              class="settings-playstyle-card ${n?`selected`:``}"
              ${Z(`select-playstyle`,e.id)}
              aria-pressed="${n?`true`:`false`}"
              style="--preset-accent:${X(e.accent)};"
            >
              <span class="settings-playstyle-card-top">
                <span class="settings-playstyle-card-title">${X(e.title)}</span>
                ${c6(e.tag,e.accent)}
              </span>
              <span class="settings-playstyle-card-summary">${X(e.summary)}</span>
              <span class="settings-playstyle-card-profile">${X(e.powerProfile)} · ${e.animationSpeedPct}% · ${e.autosaveIntervalSec}s</span>
              ${n?`<span class="settings-playstyle-card-active">ACTIVE</span>`:``}
            </button>
          `}).join(``)}
      </div>
      ${t?.id===`afk`&&!e.runInBackground?`
        <button class="settings-background-cta" ${Z(`request-background-toggle`)}>
          <span>
            <span class="settings-background-cta-title">BACKGROUND LOOP OFF</span>
            <span class="settings-background-cta-sub">Tap to keep AFK grinding behind other apps</span>
          </span>
          <span class="settings-background-cta-arm">ARM LOOP ›</span>
        </button>
      `:``}
    </div>
  `}(n)}

      ${c}
      ${ub(n,o.performance)}
      ${db(n,e.battery,o.power)}
      ${lb(n,o.audio)}
      ${mb(o.theme)}
      ${l}
      ${function(e){let{active:t,exists:n,summary:r,expanded:i=!1,dialog:a=``}=e,o=t?Y.warn:Y.teal,s=t?`ACTIVE · SEPARATE SAVE`:n?`SAVE READY`:`SEPARATE SAVE`,c=`<div class="settings-sandbox-copy">${X(t?`Sandbox is active. Progress, rewards, achievements and quests in this slot are separate from your normal save. Exit to return to your normal save exactly where you left it.`:n?`A sandbox save is ready. Resume it to keep testing, or delete it to start a fresh sandbox later. Your normal save is never touched.`:`Open a separate test save with the old developer controls. Your normal save, rewards, achievements and quests stay untouched. Tap the gold DEV button inside the sandbox for cheats.`)}</div>`;return r.trim()&&(c+=`<div class="settings-sandbox-summary">${X(r)}</div>`),c+=t?`
      <div class="settings-sandbox-active">SANDBOX MODE · DEV CONTROLS ENABLED</div>
      <button class="forgery-btn" ${Z(`sandbox-save-now`)}>SAVE SANDBOX NOW</button>
      <button class="forgery-btn" ${Z(`sandbox-open-dialog`,`exit`)} style="--btn-accent:${Y.warn};">EXIT SANDBOX · BACK TO NORMAL SAVE</button>
    `:n?`
      <button class="forgery-btn primary" ${Z(`sandbox-enter`,`COPY_SAVE`)}>RESUME SANDBOX</button>
      <button class="forgery-btn" ${Z(`sandbox-open-dialog`,`copy`)} style="--btn-accent:${Y.gold};">COPY NORMAL SAVE INTO SANDBOX</button>
      <button class="forgery-btn" ${Z(`sandbox-open-dialog`,`delete`)} style="--btn-accent:${Y.red};">DELETE SANDBOX SAVE</button>
    `:`
      <button class="forgery-btn" ${Z(`sandbox-open-dialog`,`create`)} style="--btn-accent:${Y.teal};">ENTER SANDBOX</button>
    `,`
    ${l6({index:`07`,code:`SANDBOX`,title:`SANDBOX SLOT`,accent:o,tag:s,expanded:i,toggleKey:`sandbox`,content:c})}
    ${function(e,t,n){return e?e===`create`&&!t&&!n?`
      <div class="settings-dialog" role="dialog" aria-modal="true" aria-label="Start sandbox?">
        <div class="settings-dialog-title" style="color:${Y.teal};">START SANDBOX?</div>
        <div class="settings-dialog-body">Choose how the new sandbox save starts. The normal save is written first, so nothing here can change it.</div>
        <button class="forgery-btn primary" ${Z(`sandbox-enter`,`COPY_SAVE`)}>COPY MY SAVE</button>
        <button class="forgery-btn" ${Z(`sandbox-enter`,`BOOSTED`)} style="--btn-accent:${Y.gold};">BOOSTED START</button>
        <div class="settings-dialog-note">BOOSTED START unlocks content and sets levels and currencies high. You can change anything with the DEV panel once inside.</div>
        <button class="forgery-btn" ${Z(`sandbox-dismiss`)}>CANCEL</button>
      </div>
    `:e===`exit`&&t?`
      <div class="settings-dialog" role="dialog" aria-modal="true" aria-label="Leave sandbox?">
        <div class="settings-dialog-title" style="color:${Y.warn};">LEAVE SANDBOX?</div>
        <div class="settings-dialog-body">The sandbox is saved first. Your normal save then loads exactly where you left it. You can resume the sandbox later from this card.</div>
        <button class="forgery-btn" ${Z(`sandbox-exit`)} style="--btn-accent:${Y.warn};">EXIT</button>
        <button class="forgery-btn" ${Z(`sandbox-dismiss`)}>CANCEL</button>
      </div>
    `:e===`copy`&&n?`
      <div class="settings-dialog" role="dialog" aria-modal="true" aria-label="Copy normal save?">
        <div class="settings-dialog-title" style="color:${Y.gold};">COPY NORMAL SAVE?</div>
        <div class="settings-dialog-body">This replaces the sandbox save with your current normal save. The normal save is not changed. Use this to test your latest progress in the sandbox.</div>
        <button class="forgery-btn" ${Z(`sandbox-copy-normal`)} style="--btn-accent:${Y.gold};">COPY</button>
        <button class="forgery-btn" ${Z(`sandbox-dismiss`)}>CANCEL</button>
      </div>
    `:e===`delete`&&n?`
      <div class="settings-dialog" role="dialog" aria-modal="true" aria-label="Delete sandbox save?">
        <div class="settings-dialog-title" style="color:${Y.red};">DELETE SANDBOX SAVE?</div>
        <div class="settings-dialog-body">This removes the sandbox save and its backup. The normal save is not touched. This cannot be undone.</div>
        <button class="forgery-btn" ${Z(`sandbox-delete`)} style="--btn-accent:${Y.red};">DELETE</button>
        <button class="forgery-btn" ${Z(`sandbox-dismiss`)}>CANCEL</button>
      </div>
    `:``:``}(a,t,n)}
  `}({active:e.sandbox?.active??!1,exists:e.sandbox?.exists??!1,summary:e.sandbox?.summary??``,expanded:o.sandbox,dialog:e.sandbox?.dialog??``})}
    </div>
  `}({state:t,expanded:e.systemExpanded,battery:e.battery,sandbox:e.sandbox}):n===g3.DAILY?function(e){let t=e.state.dailyLogin,n=e.nowMs??Date.now(),r=e.selectedTrack??`SPRINT`,i=r===`SPRINT`,a=tf(t,n),o=nf(t,n),s=md(t),c=hd(t),l=fd[s-1]??fd[0],u=pd[c-1]??pd[0],d=i?fd:pd,f=i?t.sprint7ClaimedDays:t.calendar30ClaimedDays,p=i?s:c,m=i?a:o,h=d[p-1]??d[0],g=Math.min(Math.max(1,e.inspectedDay??p),d.length),_=d[g-1]??h,v=_.day!==p,y=+!!a+ +!!o,b={day:s,gold:(a?l.gold:0)+(o?u.gold:0),diamonds:(a?l.diamonds:0)+(o?u.diamonds:0),faith:o?u.faith:0,bones:o?u.bones:0,potionName:o?u.potionName:``,potionCount:o?u.potionCount:0,title:`Combined Supply Drop`},x=i?[7]:[7,14,21,30],S=x.find(e=>e>f)??x[0],C=d[S-1]??d[d.length-1],w=S>f?S-f:d.length-f+S,T=i?7:(()=>{let e=[...x].reverse().find(e=>e<=f)??0;return S>e?S-e:7})(),ee=Math.max(0,Math.min(T,T-w)),te=T<=0?1:ee/T,ne=p===S?`READY NOW`:w===1?`IN 1 DAY`:`IN ${w} DAYS`,re=y===2?`CLAIM ALL READY (2 TRACKS)`:y===1?`CLAIM READY REWARD (1 TRACK)`:`ALL SUPPLIES CLAIMED TODAY`;return`
    <div class="settings-daily-view">
      ${e6({code:`DAILY // SUPPLY DROP`,title:`LOGIN REWARDS`,subtitle:`LOGIN #${t.totalLogins} · SPRINT ${t.sprint7ClaimedDays}/7 · CALENDAR ${t.calendar30ClaimedDays}/30`,accent:g6,readout:y>0?`${y} READY`:`CYCLE ACTIVE`})}

      ${function(e,t,n){let r=_d(e),i=Math.max(0,Math.min(1,(864e5-r)/864e5));return`
    <div class="settings-reset-banner ${t||n?`ready`:``}">
      <div class="settings-reset-head">
        <span>NEXT SUPPLY RESET</span>
        <strong style="color:${g6};">${X(ef(r))}</strong>
      </div>
      ${o6(i,g6,24,5)}
      <div class="settings-reset-chips">
        ${s6(t?`SPRINT READY`:`SPRINT PAID`,t?g6:Y.green)}
        ${s6(n?`MONTHLY READY`:`MONTHLY PAID`,n?g6:Y.green)}
      </div>
    </div>
  `}(n,a,o)}

      ${r6(y>0?g6:Y.green,y>0,`
          ${i6(`DAILY SUPPLY BUNDLE`,y>0?`${y} / 2 TRACKS READY`:`ALL CLAIMED TODAY`,y>0?g6:Y.green)}
          ${y>0?eb(b,!o):`<div class="settings-daily-note">Sprint D${s} &amp; Monthly D${c} queued for next midnight reset.</div>`}
          <button
            class="forgery-btn ${y>0?`primary`:``}"
            ${Z(`claim-all-daily`)}
            ${y>0?``:`disabled`}
          >${X(re)}</button>
        `)}

      ${r6(g6,m,`
          ${i6(`SUPPLY CONTROL`,`DAY ${p} · ${i?`SPRINT`:`CALENDAR`}`,g6)}
          ${o6(d.length===0?0:f/d.length,g6,i?7:15,6)}
          <div class="settings-daily-streak-head">
            <div class="settings-field-label" style="color:${g6};">CONSECUTIVE LOGIN STREAK</div>
            ${e.allowSimulateNextDay?`<button class="forgery-btn" ${Z(`simulate-next-day`)}>SIMULATE NEXT DAY</button>`:``}
          </div>
          <div class="settings-daily-track-row">
            ${n6({label:`7-DAY SPRINT`,selected:i,accent:g6,action:`select-daily-track`,value:`SPRINT`})}
            ${n6({label:`30-DAY MONTHLY`,selected:!i,accent:g6,action:`select-daily-track`,value:`CALENDAR`})}
          </div>
          ${t6()}
          <div class="settings-daily-preview ${v?`other`:``}">
            <div class="settings-daily-preview-head">
              <span style="color:${v?Y.primary:g6};">
                ${v?`PREVIEW · DAY ${_.day}`:`ACTIVE DROP · DAY ${_.day}`}
              </span>
              ${v?`<button class="settings-inline-button" ${Z(`inspect-daily-day`,p)}>JUMP TO DAY ${p} ›</button>`:``}
            </div>
            <div class="settings-daily-preview-title" style="color:${v?Y.primary:g6};">
              ${X(_.title.toUpperCase())}
            </div>
            ${eb(_,i)}
          </div>
          <button
            class="forgery-btn ${m?`primary`:``}"
            ${Z(`claim-daily`,r)}
            ${m?``:`disabled`}
          >${m?`CLAIM DAY ${p}`:`CLAIMED TODAY`}</button>
        `)}

      <div class="settings-daily-milestone">
        <div class="settings-daily-milestone-head">
          <span>UPCOMING MILESTONE · DAY ${S}</span>
          ${c6(ne,p===S?Y.green:g6)}
        </div>
        <div class="settings-daily-milestone-tabs">
          ${x.map(e=>{let t=e<=f,n=e===S,r=e===g;return`
              <button
                class="settings-daily-milestone-day ${r?`selected`:``} ${n?`next`:``}"
                ${Z(`inspect-daily-day`,e)}
                aria-pressed="${r?`true`:`false`}"
              >
                <span>${t?`D${e} ✓`:`D${e} ★`}</span>
                <span>${t?`CLAIMED`:n?`NEXT`:`CHEST`}</span>
              </button>
            `}).join(``)}
        </div>
        ${o6(te,g6,Math.max(7,Math.min(14,T)),5)}
        ${eb(C,i)}
      </div>

      <div class="settings-daily-grid-head">
        <span>${i?`7-DAY SPRINT GRID`:`30-DAY SUPPLY CALENDAR`}</span>
        <span style="color:${Y.green};">${f} / ${d.length} CLAIMED · TAP TO INSPECT</span>
      </div>
      <div class="settings-daily-grid ${i?`sprint`:`calendar`}">
        ${function(e,t){let n=[];for(let r=0;r<e.length;r+=t)n.push(e.slice(r,r+t));return n}(d,i?4:5).map(e=>`
          <div class="settings-daily-grid-row">
            ${e.map(e=>function(e){let t=e.claimed?`DONE`:e.ready?`NOW`:e.current?`TODAY`:e.milestone?`CACHE`:`LOCK`,n=e.claimed?Y.green:e.ready||e.current||e.milestone?g6:Y.muted;return`
    <button
      class="settings-calendar-tile ${e.claimed?`claimed`:``} ${e.current?`current`:``} ${e.ready?`ready`:``} ${e.milestone?`milestone`:``} ${e.selected?`selected`:``}"
      ${Z(`inspect-daily-day`,e.reward.day)}
      aria-pressed="${e.selected?`true`:`false`}"
    >
      <span class="settings-calendar-tile-top">
        <span>D${e.reward.day}</span>${e.milestone?`<span>★</span>`:``}
      </span>
      <span class="settings-calendar-tile-currency">${e.isSprint?`CR · DIA`:`DROP`}</span>
      <span class="settings-calendar-tile-gold">${X(W(e.reward.gold))} CR</span>
      <span class="settings-calendar-tile-status" style="color:${n};">${t}</span>
    </button>
  `}({reward:e,isSprint:i,claimed:e.day<=f,current:e.day===p,ready:e.day===p&&m,milestone:i?e.day===7:[7,14,21,30].includes(e.day),selected:_.day===e.day})).join(``)}
            ${i&&e.length<4?`
    <button
      class="settings-calendar-tile rollover"
      ${Z(`inspect-daily-day`,1)}
    >
      <span class="settings-calendar-tile-top"><span>NEXT D1</span><span>↻</span></span>
      <span class="settings-calendar-tile-currency">CR · DIA</span>
      <span class="settings-calendar-tile-gold">+${X(W(fd[0].gold))}</span>
      <span class="settings-calendar-tile-status" style="color:${Y.primary};">ROLLOVER</span>
    </button>
  `:``}
          </div>
        `).join(``)}
      </div>
    </div>
  `}({state:t,selectedTrack:e.dailySelectedTrack,inspectedDay:e.dailyInspectedDay,nowMs:r,allowSimulateNextDay:e.dailyAllowSimulateNextDay}):n===g3.QUESTS?function(e){let t=e.selectedPeriod??`DAILY`,n=e.statusFilter??`ALL`,r=e.nowMs??Date.now(),i=nd(t),a=function(e,t){switch(t){case`DAILY`:return e.quests.daily;case`WEEKLY`:return e.quests.weekly;case`MONTHLY`:return e.quests.monthly;case`REPEATED`:return{periodKey:`R`,baseline:e.quests.daily.baseline,quests:e.quests.repeated}}}(e.state,t).quests,o=new Map(a.map(e=>[e.id,e])),s=i.map(e=>{let n=o.get(e.id)??{id:e.id,title:e.title,progress:0,baselineValue:0,isClaimed:!1,isMet:!1,goldReward:e.rewardGold,diamondReward:e.rewardDiamonds,faithReward:0,talentPointReward:0,metric:e.metric,target:e.target};return{definition:e,entry:n,isReady:n.progress>=e.target,claimed:n.isClaimed&&t!==`REPEATED`,ratio:e.target<=0?1:Math.max(0,Math.min(1,n.progress/e.target))}}),c=s.filter(e=>e.isReady&&!e.claimed).length,l=s.filter(e=>e.claimed).length,u=s.filter(e=>!e.isReady&&!e.claimed).length,d=i.length===0?0:l/i.length,f=s.filter(e=>!e.isReady&&!e.claimed).sort((e,t)=>t.ratio-e.ratio||e.definition.target-e.entry.progress-(t.definition.target-t.entry.progress)).slice(0,2).map(e=>({id:e.definition.id,title:e.definition.title.toUpperCase(),progressText:`${e.entry.progress}/${e.definition.target}`,rewardText:`+${W(e.definition.rewardGold)} CR`+(e.definition.rewardDiamonds>0?` · +${W(e.definition.rewardDiamonds)} DIA`:``),fraction:e.ratio})),p=s.filter(e=>{switch(n){case`ALL`:return!0;case`READY`:return e.isReady&&!e.claimed;case`OPEN`:return!e.isReady&&!e.claimed;case`DONE`:return e.claimed}}).sort((e,t)=>{let n=e=>e.isReady&&!e.claimed?0:e.claimed?2:1;return n(e)-n(t)||(n(e)===1&&n(t)===1?t.ratio-e.ratio:0)});return`
    <div class="settings-quests-view">
      ${e6({code:`QUESTS // DIRECTIVE BOARD`,title:`MISSION BOARDS`,subtitle:`${i.length} ${t.toLowerCase()} directives · ${rb(t,r)}`,accent:nb,readout:c>0?`${c} READY`:`IN PROGRESS`})}

      ${r6(nb,c>0,`
          ${i6(`${t} BOARD`,`${l} / ${i.length} PAID`,c>0?Y.green:nb)}
          <div class="settings-chip-row">
            ${tb.map(e=>n6({label:e,selected:e===t,accent:nb,action:`select-quest-period`,value:e})).join(``)}
          </div>
          ${o6(d,nb,20,6)}
          <div class="settings-board-stats">
            ${a6(`READY`,String(c),c>0?Y.green:Y.muted)}
            ${a6(`PAID`,String(l),nb)}
            ${a6(`OPEN`,String(u),Y.muted)}
          </div>
          ${f6({selected:n,counts:{all:s.length,ready:c,open:u,done:l},accent:nb,action:`set-quest-filter`,doneLabel:`PAID`})}
          <button
            class="forgery-btn ${c>0?`primary`:``}"
            ${Z(`claim-all-quests`,t)}
            ${c>0?``:`disabled`}
          >${c>0?`CLAIM ALL ${c} READY`:`NOTHING TO CLAIM`}</button>
        `)}

      ${t===`REPEATED`?`
          <div class="settings-quest-repeat-note">
            <span style="color:${nb};">REPEATABLE DIRECTIVES</span>
            <span>NEVER RESETS · CLAIM TO RESTART</span>
          </div>
        `:`
    <div class="settings-quest-reset">
      <span>${X(t)} RESET</span>
      <strong style="color:${nb};">${X(ef(function(e,t){if(e===`REPEATED`)return 0;if(e===`DAILY`)return _d(t);let n=gd(t),r=1;if(e===`WEEKLY`){let e=(Math.floor(n/7)+1)*7;r=Math.max(1,e-n)}else{let e=new Date(t),i=new Date(e.getFullYear(),e.getMonth()+1,1),a=Math.floor((i.getTime()-i.getTimezoneOffset()*6e4)/864e5);r=Math.max(1,a-n)}return _d(t)+r*864e5}(t,r)))}</strong>
      <span>${X(rb(t,r))}</span>
    </div>
  `}

      ${p6({heading:`NEXT UP RADAR`,targets:f,accent:nb,action:`set-quest-filter`})}

      ${p.length===0?r6(nb,!1,`<div class="settings-empty-note">NO DIRECTIVES MATCH ${X(n.toUpperCase())}. SWITCH FILTER TO ALL TO VIEW FULL BOARD.</div>`):p.map(e=>function(e){let{definition:t,entry:n,isReady:r,claimed:i,ratio:a}=e,o=i?Y.green:r?nb:Y.muted,s=i?`PAID`:r?`READY`:`${n.progress} / ${t.target}`;return`
    <div class="settings-quest-card" style="--quest-accent:${o};">
      ${r6(o,r&&!i,`
          <div class="settings-quest-title-row">
            <div class="settings-quest-title">${X(t.title.toUpperCase())}</div>
            ${s6(s,o)}
          </div>
          <div class="settings-quest-desc">${X(t.desc)}</div>
          ${o6(a,r?Y.green:nb,20,5)}
          <div class="settings-quest-reward-row">
            <span class="settings-quest-reward">+${X(W(t.rewardGold))} CR${t.rewardDiamonds>0?` · +${X(W(t.rewardDiamonds))} DIA`:``}</span>
            <button
              class="forgery-btn ${r&&!i?`primary`:``}"
              ${Z(`claim-quest`,t.id)}
              ${r&&!i?``:`disabled`}
            >${i?`PAID`:r?`CLAIM`:`${n.progress}/${t.target}`}</button>
          </div>
        `)}
    </div>
  `}(e)).join(``)}
    </div>
  `}({state:t,selectedPeriod:e.questSelectedPeriod,statusFilter:e.questStatusFilter,nowMs:r}):function(e){let t=e.state.achievements,n=e.statusFilter??`ALL`,r=[`ALL`,...Array.from(new Set(t.map(e=>e.category)))],i=e.categoryFilter&&r.includes(e.categoryFilter)?e.categoryFilter:`ALL`,a=i===`ALL`?t:t.filter(e=>e.category===i),o=t.filter(e=>e.isClaimed).length,s=t.filter(e=>e.isUnlocked).length,c=t.filter(e=>e.isUnlocked&&!e.isClaimed).length;t.filter(e=>!e.isUnlocked&&!e.isClaimed).length;let l=a.filter(e=>!e.isUnlocked&&!e.isClaimed).map(e=>({ach:e,fraction:e.target<=0?0:Math.max(0,Math.min(1,e.progress/e.target))})).sort((e,t)=>t.fraction-e.fraction||Math.max(0,e.ach.target-e.ach.progress)-Math.max(0,t.ach.target-t.ach.progress)).slice(0,2).map(({ach:e,fraction:t})=>({id:e.id,title:e.title.toUpperCase(),progressText:`${W(e.progress)}/${W(e.target)}`,rewardText:`+${W(e.rewardGold)} CR`+(e.rewardDiamonds>0?` · +${W(e.rewardDiamonds)} DIA`:``),fraction:t})),u=a.filter(e=>{switch(n){case`ALL`:return!0;case`READY`:return e.isUnlocked&&!e.isClaimed;case`OPEN`:return!e.isUnlocked&&!e.isClaimed;case`DONE`:return e.isClaimed}}).sort((e,t)=>{let n=e=>e.isUnlocked&&!e.isClaimed?0:e.isClaimed?2:1,r=e=>!e.isUnlocked&&!e.isClaimed&&e.target>0?e.progress/e.target:0;return n(e)-n(t)||r(t)-r(e)});return`
    <div class="settings-achievements-view">
      ${e6({code:`AWARDS // SERVICE RECORD`,title:`ACHIEVEMENTS`,subtitle:`${o} of ${t.length} claimed · ${s} unlocked`,accent:ib,readout:c>0?`${c} READY`:`TALLYING`})}

      ${r6(ib,c>0,`
          ${i6(`OVERALL COMPLETION`,t.length===0?`0%`:`${Math.floor(o*100/t.length)}%`,ib)}
          ${o6(t.length===0?0:o/t.length,ib,20,6)}
          <button
            class="forgery-btn ${c>0?`primary`:``}"
            ${Z(`claim-all-achievements`)}
            ${c>0?``:`disabled`}
          >${c>0?`CLAIM ALL ${c} READY`:`NOTHING TO CLAIM`}</button>
          ${f6({selected:n,counts:{all:a.length,ready:a.filter(e=>e.isUnlocked&&!e.isClaimed).length,open:a.filter(e=>!e.isUnlocked&&!e.isClaimed).length,done:a.filter(e=>e.isClaimed).length},accent:ib,action:`set-achievement-filter`,doneLabel:`CLAIMED`})}
          <div class="settings-chip-row">
            ${r.map(e=>n6({label:e,selected:i===e,accent:ib,action:`select-achievement-category`,value:e})).join(``)}
          </div>
        `)}

      ${p6({heading:`NEXT UP TROPHY RADAR`,targets:l,accent:ib,action:`set-achievement-filter`})}

      ${u.length===0?r6(ib,!1,`<div class="settings-empty-note">NO ACHIEVEMENTS MATCH ${X(n.toUpperCase())} IN ${X(i.toUpperCase())}</div>`):u.map(e=>function(e){let t=e.isUnlocked&&!e.isClaimed,n=e.target<=0?1:Math.max(0,Math.min(1,e.progress/e.target)),r=function(e){switch(e){case`COMBAT`:return Y.red;case`EXPLORATION`:return Y.primary;case`GENESIS`:return Y.green;case`NECROMANCY`:return Y.purple;case`MINING`:case`FORGING`:return ib;case`ASCENSION`:return Y.teal;case`SLAYER`:return Y.red;case`AUTOMATION`:return Y.teal;case`TRAINING`:return Y.green;case`ALCHEMY`:return Y.purple;case`DEDICATION`:return Y.primary;default:return ib}}(e.category);return`
    <div class="settings-achievement-wrap">
      ${r6(e.isClaimed?Y.green:ib,t,`
          <div class="settings-achievement-head">
            <div>
              <div class="settings-achievement-category" style="color:${r};">${X(e.category)}</div>
              <div class="settings-achievement-title" style="color:${e.isClaimed?Y.green:Y.text};">${X(e.title.toUpperCase())}</div>
            </div>
            ${e.isClaimed?s6(`CLAIMED`,Y.green):t?`<button class="forgery-btn primary" ${Z(`claim-achievement`,e.id)}>CLAIM</button>`:s6(`${W(e.progress)} / ${W(e.target)}`,Y.muted)}
          </div>
          <div class="settings-achievement-desc">${X(e.desc)}</div>
          ${o6(n,e.isClaimed?Y.green:t?ib:r,20,5)}
          <div class="settings-achievement-footer">
            <span>${X(W(e.progress))} / ${X(W(e.target))} · ${Math.floor(n*100)}%</span>
            <span style="color:${ib};">+${X(W(e.rewardGold))} CR${e.rewardDiamonds>0?` · +${X(W(e.rewardDiamonds))} DIA`:``}</span>
          </div>
        `)}
    </div>
  `}(e)).join(``)}
    </div>
  `}({state:t,categoryFilter:e.achievementCategoryFilter,statusFilter:e.achievementStatusFilter});return`
    <div class="settings-shell">
      ${function(e){return`
    <div class="settings-chapter-bar" role="tablist" aria-label="Settings chapters">
      ${_3.map(t=>{let n=t.name,r=n===g3.SYSTEM?0:n===g3.DAILY?+!!e.dailyReady:n===g3.QUESTS?e.questsReady:e.awardsReady,i=n===e.active,a=h6[n];return`
          <button
            class="settings-chapter-tab ${i?`selected`:``}"
            role="tab"
            aria-selected="${i?`true`:`false`}"
            data-settings-tab="${X(n)}"
            style="--tab-accent:${a};"
          >
            <span class="settings-chapter-tab-label">${X(m6[n])}</span>
            ${r>0?`<span class="settings-chapter-badge">${r>9?`9+`:r}</span>`:``}
          </button>
        `}).join(``)}
    </div>
  `}({active:n,dailyReady:i,questsReady:a,awardsReady:o})}
      <div class="settings-body">${s}</div>
    </div>
  `}var t8={Blade:`BLADE`,Rifle:`RIFLE`,Sidearm:`SIDEARM`,Duster:`DUSTER`,"Node I":`NODE 1`,"Node II":`NODE 2`,"Node III":`NODE 3`,Visor:`HEAD`,Vest:`BODY`,Grips:`ARMS`,Pants:`LEGS`,Rig:`SUPPORT`};function n8(e,t){return t.category===`Equipment`||e===`GEAR`?!1:e===`BREWS`?t.category===`Potion`:e!==`MATS`||t.category===`Resource`||t.category===`Trophy`}function r8(e,t){return e===`ALL`?!0:{ALL:[],RIFLE:[`Rifle`],SIDEARM:[`Sidearm`],BLADE:[`Blade`],HEAD:[`Visor`],BODY:[`Vest`],ARMS:[`Grips`],LEGS:[`Pants`],SUPPORT:[`Rig`]}[e]?.some(e=>e===t)??!1}function i8(e){if(e.length<=5)return e;let t=e.endsWith(` EX`)?` EX`:e.endsWith(`+++`)?`+++`:e.endsWith(`++`)?`++`:e.endsWith(`+`)?`+`:``,n=t?e.slice(0,-t.length):e;return({Transcendent:`TRN`,Ethereal:`ETH`,Cosmic:`CSM`,Omni:`OMN`,Singularity:`SNG`,Continuum:`CNT`,Paradox:`PRX`,Reality:`RLT`,Eternal:`ETR`,Absolute:`ABS`,Omega:`OMG`,Zenith:`ZNT`,Apotheosis:`APT`,Infinite:`INF`}[n]||n.slice(0,3).toUpperCase())+t}function a8(e,t,n){return`
    <div class="arsenal-tab ${t?`active`:``}" data-tab="${e}">
      <button class="arsenal-tab-btn" data-tab="${e}">${e}</button>
    </div>
  `}var o8={Rifle:`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 9h15v2H3V9zm0 4h15v2H3V13zm0 4h10v2H3V17z"/></svg>`,Sidearm:`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 10h14v4H3z"/></svg>`,Blade:`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L22 20H16V14H8V20H2L12 2z"/></svg>`,Visor:`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 9h16v6H4z"/></svg>`,Vest:`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 4h14v16H5z"/></svg>`,Grips:`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h12v4H6zM6 16h12v2H6z"/></svg>`,Pants:`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 8h14v10H5z"/></svg>`,Rig:`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 4h8v16H8z"/></svg>`,Duster:`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 8h14v12H5z"/></svg>`};function s8(e,t,n,r){return`<span class="sprite-icon">${o8[e]??o8.Rifle}</span>`}var c8=rt(`S-`)+1,l8=.5;function u8(e){return e>=c8}function d8(e,t){let n=e.inventory.find(e=>e.slot===t);if(!n)return`<div class='inspect-empty'>No item in this slot</div>`;let r=function(e,t){if(!e)return null;let n=gr(e);return n!==`Rifle`&&n!==`Sidearm`?null:function(e,t){if(!e)return!1;let n=gr(e);return n===`Sidearm`||n===`Rifle`&&u8(t)}(e,t)?`UNLIMITED AMMO`:`${function(e,t){if(!e||gr(e)!==`Rifle`||u8(t))return 2**53-1;let n=Math.max(1,c8-1);return 24+Math.floor((Math.max(1,Math.min(n,t))-1)/3)*2}(e,t)}-RD MAG · ${l8.toFixed(2)}s RELOAD`}(n.slot,n.tier);return`
    <div class="inspect-dialog">
      <div class="inspect-header">${n.name}</div>
      <div class="inspect-tier">T${n.tier}</div>
      ${r?`<div class="inspect-ammo">${r}</div>`:``}
      <div class="inspect-stats">
        <div>ATK: ${n.statDesc??`N/A`}</div>
        <div>DEF: N/A</div>
        <div>HP: N/A</div>
        <div>SPD: N/A</div>
      </div>
      <div class="inspect-actions">
        <button class="inspect-btn unequip" data-arsenal-inspect-action="unequip">UNEQUIP</button>
        <button class="inspect-btn sell" data-arsenal-inspect-action="sell">SELL</button>
        <button class="inspect-btn use" data-arsenal-inspect-action="use">USE</button>
        <button class="inspect-btn" data-arsenal-inspect-action="close">CLOSE</button>
      </div>
    </div>
  `}function f8(e){return{id:e.id,name:e.name,slot:e.slot,tier:e.tier,stars:e.stars,count:e.count,statDesc:e.statDesc,sellValue:e.sellValue,canMerge:e.category===`Equipment`&&e.count>=3&&!e.isEquipped,isBest:!1,isUpgrade:!1}}var p8=[`Skeleton`,`Bone Mage`,`Dread Knight`,`Bone Lich`,`Bone Wyrm`,`Soul Reaper`,`Void Herald`];function m8(e){for(let t of p8)if(t.toLowerCase()===e.toLowerCase())return t;return`Skeleton`}var h8=[{label:`Common`,hue:210,saturation:.1,lightness:.66},{label:`Uncommon`,hue:146,saturation:.52,lightness:.62},{label:`Rare`,hue:199,saturation:.68,lightness:.64},{label:`Epic`,hue:270,saturation:.6,lightness:.68},{label:`Legendary`,hue:40,saturation:.86,lightness:.62},{label:`Mythical`,hue:344,saturation:.72,lightness:.66},{label:`Divine`,hue:214,saturation:.2,lightness:.9}],g8=h8.map(e=>function(e,t,n){let r=e/360,i=n<.5?n*(1+t):n+t-n*t,a=2*n-i;function o(e,t,n){let r=n;return r<0&&(r+=1),r>1&&--r,r<1/6?e+(t-e)*6*r:r<.5?t:r<2/3?e+(t-e)*(2/3-r)*6:e}return`#`+[Math.round(o(a,i,r+1/3)*255),Math.round(o(a,i,r)*255),Math.round(o(a,i,r-1/3)*255)].map(e=>e.toString(16).padStart(2,`0`)).join(``)}(e.hue,e.saturation,e.lightness));function _8(e){return function(e){return h8[tx(e)]}(e).label}function ex(e){return g8[tx(e)]}function tx(e){return e>=1&&e<=7?e-1:h8.length-1}var nx=30;function rx(e){let t=Math.max(0,Math.min(nx,e.stars-1));return(5+3*Math.max(1,e.rank))*2**t}function ix(e,t){return e>=2**53-1-t?2**53-1:e+t}var ax=100;function ox(e,t,n){return`
    <div class="sort-chip ${t?`active`:``}" data-sort-chip="${e}">
      <button class="sort-chip-btn" data-sort-chip="${e}">${e}</button>
    </div>
  `}function sx(e,t){return`rgba(${parseInt(e.slice(1,3),16)},${parseInt(e.slice(3,5),16)},${parseInt(e.slice(5,7),16)},${t})`}var cx=500,lx=1.5;function ux(e,t,n=lx){return Math.floor(e*n**+Math.max(0,t))}function dx(e,t,n,r,i,a){let o=ux(e.baseCost,e.rank,e.costMultiplier),s=t>=o,c=e.rank>=e.maxRank;return`
    <div class="upg-card" data-upg-id="${e.id}" style="--accent:${r}">
      <div class="upg-card-left">
        <div class="upg-name">${e.name.toUpperCase()}</div>
        <div class="upg-desc" style="color:${r}">${e.description}</div>
        <div class="upg-rank-badge" style="color:${c?K.rank:r}">
          ${c?`[MAX RANK: ${e.rank}/${e.maxRank}]`:`[RANK ${e.rank}/${e.maxRank}]`}
        </div>
      </div>
      <button class="btn-enhance" data-category="${a}" data-upg-id="${e.id}" ${s&&!c?``:`disabled`}>
        ${c?`MAX RANK`:`ENHANCE ${W(o)}`}
      </button>
    </div>
  `}var fx=[`Skeleton`,`Bone Mage`,`Dread Knight`,`Bone Lich`,`Bone Wyrm`,`Soul Reaper`,`Void Herald`];function px(e){return Math.floor(50*1.25**(e-1))}var mx=[[`OVERVIEW`,`OVERVIEW`,`COMMAND HUB · ALL SYSTEMS`,K.chrome],[`HARVEST`,`HARVEST`,`FARMING & MINING`,K.success],[`FORGERY`,`FORGERY`,`SMITHING & GEAR CRAFT`,K.credits],[`ALCHEMY`,`ALCHEMY`,`HERBLORE & POTIONS`,K.success],[`GENESIS`,`GENESIS`,`BEASTS & REANIMATION`,K.mana],[`SLAYER`,`SLAYER`,`BOUNTY CONTRACTS`,K.hp],[`TALENTS`,`TALENTS`,`ACTIVE POWERS & PASSIVES`,K.credits]];function hx(e,t){return t===`OVERVIEW`?null:t===`HARVEST`?`LV `+Math.max(e.harvest.farmingLvl,e.harvest.miningLvl)+`/`+h2.MAX_LEVEL:t===`FORGERY`?`LV `+e.armory.smithingLvl+`/`+h2.MAX_LEVEL:t===`ALCHEMY`?`LV `+e.armory.herbloreLvl+`/`+h2.MAX_LEVEL:t===`GENESIS`?`LV `+Math.max(e.beasts.lvl,e.necro.lvl)+`/`+h2.MAX_LEVEL:t===`SLAYER`?`LV `+e.slayer.lvl+`/`+h2.MAX_LEVEL:t===`TALENTS`?e.talent.talentPoints+` TP`:null}function gx(e){for(let[t,,,n]of mx)if(t===e)return n;return K.chrome}function _x(e,t,n,r,i,a,o,s,c,l,u){let d=c>0?Math.min(1,s/c):0,f=e.match(/·\s*(HARVEST|FORGERY|ALCHEMY|GENESIS|SLAYER|TALENTS)\b/)?.[1]??``;return`
    <div class="category-card" style="--accent:${n};">
      <div class="category-card-header">
        <div class="category-card-icon" style="border-color:${n};">
          ${t}
        </div>
        <div class="category-card-title">${e}</div>
        <div class="category-card-status" style="--status-color:${n};">
          <span class="status-dot"></span>
          <span class="status-label">${l}</span>
        </div>
      </div>
      <div class="category-card-summary">${r}</div>
      <div class="category-card-xp">
        ${u?`
          <div class="xp-bar-track">
            <div class="xp-bar-fill" style="width:${d*100}%;background:${n};"></div>
          </div>
          <div class="xp-bar-label">${e.split(`·`)[0].trim()} ${o} · ${W(s)} / ${W(c)}</div>
        `:``}
      </div>
      ${u}
      ${i?`
        <button class="category-card-action" data-class-nav="${f}" style="--btn-color:${n};">
          OPEN ${i}
        </button>
      `:``}
    </div>
  `}function e5(e,t,n,r,i,a){return a?``:`
    <div class="xp-bar">
      <div class="xp-bar-label">${e}</div>
      <div class="xp-bar-track">
        <div class="xp-bar-fill" style="width:${(r>0?Math.min(1,n/r):0)*100}%;background:${i};"></div>
      </div>
      <div class="xp-bar-text">${W(n)} / ${W(r)}</div>
    </div>
  `}var t5=[[`SMELTING`,`SMELTING`],[`MERGING`,`BAR MERGING`],[`EQUIPMENT`,`EQUIPMENT`]];function n5(e){let t=[[`MORTAL`,1,18],[`HEROIC`,19,27],[`ASCENDANT`,28,34],[`TRANSCENDENT`,35,49],[`UNIVERSAL`,50,70],[`INFINITY`,71,D()]].find(([t])=>t===e);return t?{name:t[0],startOrdinal:t[1],endOrdinal:t[2]}:null}function r5(e){return{ALL:`Rifle`,RIFLE:`Rifle`,SIDEARM:`Sidearm`,BLADE:`Blade`,HEAD:`Visor`,BODY:`Vest`,ARMS:`Grips`,LEGS:`Pants`,SUPPORT:`Rig`}[e]??`Rifle`}function i5(e){let t={};for(let n of e.inventory)t[n.name]=(t[n.name]??0)+(n.count??1);return t}function a5(e,t,n,r){let i=t===`ALL`?pr:[r5(t)],a=n?n5(n):null,[o,s]=r>0?[r,r]:a?[a.startOrdinal,a.endOrdinal]:[1,D()],c=0;for(let e of i){let t=so[e]??[];for(let e of t)e.tier>=o&&e.tier<=s&&c++}return c}function o5(e,t,n,r){let i=t===`ALL`?pr:[r5(t)],a=n?n5(n):null,[o,s]=r>0?[r,r]:a?[a.startOrdinal,a.endOrdinal]:[1,D()],c=i5(e),l=0;for(let e of i){let t=so[e]??[];for(let e of t)e.tier>=o&&e.tier<=s&&(c[e.reqBar]??0)>=e.reqQty&&l++}return l}function s5(e){let t=e<=3?`F`:e<=6?`E`:e<=9?`D`:e<=12?`C`:e<=15?`B`:e<=18?`A`:e<=21?`S`:e<=24?`SS`:e<=26?`SSS`:e===27?`SSR`:e===28||e===29?`UR`:e===30?`URR`:e===31||e===32?`EX`:e>=33&&e<=37?`Transcendent`:e>=38&&e<=42?`Ethereal`:e>=43&&e<=47?`Cosmic`:e>=48&&e<=52?`Omni`:e>=53&&e<=57?`Singularity`:e>=58&&e<=62?`Continuum`:e>=63&&e<=67?`Paradox`:e>=68&&e<=72?`Reality`:e>=73&&e<=77?`Chronos`:e>=78&&e<=82?`Eternal`:e>=83&&e<=87?`Absolute`:e>=88&&e<=92?`Omega`:e>=93&&e<=97?`Zenith`:e>=98&&e<=102?`Apotheosis`:e>=103?`Infinite`:`F`;return{F:K.textDisabled,E:`#5a7a8a`,D:`#6a8a9a`,C:`#7a9aaa`,B:`#8aaaba`,A:`#9abaca`,S:K.success,SS:`#4ade80`,SSS:`#34d399`,SSR:K.mana,UR:`#38bdf8`,URR:`#2dd4bf`,EX:`#22d3ee`,Transcendent:`#f472b6`,Ethereal:`#d946ef`,Cosmic:`#a855f7`,Omni:`#ef4444`,Singularity:`#ec4899`,Continuum:`#f43f5e`,Paradox:`#fb7185`,Reality:K.rank,Chronos:`#f59e0b`,Eternal:`#d97706`,Absolute:`#92400e`,Omega:`#78716c`,Zenith:`#a8a29e`,Apotheosis:`#d4d4d8`,Infinite:`#fef08a`}[t]??K.chrome}function c5(e){let t=v.find(t=>t.barTier===e);return t?t.bar:null}function l5(e,t,n){let r=u5(e.baseCost,e.rank,e.costMultiplier),i=t>=r,a=e.rank>=e.maxRank;return`

    <div class="forge-upg-row" data-upg-id="${e.id}" style="--accent:${K.credits};">

      <div class="upg-row-left">

        <div class="upg-name">${e.name.toUpperCase()}</div>

        <div class="upg-desc" style="color:${K.credits};">${e.description}</div>

        <div class="upg-rank-badge" style="color:${a?K.credits:K.chrome};">${a?`[MAX RANK: ${e.rank}/${e.maxRank}]`:`[RANK ${e.rank}/${e.maxRank}]`}</div>

      </div>

      <button class="forgery-btn ${i&&!a?`primary`:`default`}" data-buy-forge-upgrade="${e.id}" ${i&&!a?``:`disabled`}>

        ${a?`MAX RANK`:`ENHANCE ${W(r)}`}

      </button>

    </div>

  `}function u5(e,t,n){return Math.floor(e*n**+Math.max(0,t))}function d5(e,t,n){return`

    <div class="usage-chips">

      ${[25,50,75,100].map(n=>`

        <button class="usage-chip ${e===n?`active`:``}" data-${t}="${n}">${n}%</button>

      `).join(``)}

    </div>

  `}function f5(e){return`<span class="bar-icon">${m5[e]??m5[`Stone Bar`]}</span>`}var p5={Stone:`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L14 9L22 10L18 16L12 14L6 16L2 10L10 9Z"/></svg>`,Coal:`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3L4 12L8 18L16 18L20 12L12 3Z"/></svg>`,"Copper Ore":`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 3h14v18H5V3zm2 2v14h10V7H7zm3 3h4v4H10V10zm0 6h4v2H10v-2z"/></svg>`,"Iron Ore":`<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="3"/></svg>`,"Tin Ore":`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 18h18v3H3v-3zm1-4h16v2H4V14zm2-4h12v2H6V10zm2-4h8v2H8V6z"/></svg>`,"Silver Ore":`<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/></svg>`,"Gold Ore":`<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="2"/></svg>`,Quartz:`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L2 22h20L12 2zm0 4l6 12H6l6-12z"/></svg>`,Diamond:`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L3 13l9 7 9-7-9-11z"/></svg>`,Emerald:`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L4 12h16L12 2zm0 4l5 9h-10l5-9z"/></svg>`,Ruby:`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L4 10v10l8-5 8 5V10L12 2zm0 4v10l6-3 6 3V6l-6 3-6-3z"/></svg>`,Sapphire:`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L4 11h16L12 2zm0 4l4 8h-8l4-8z"/></svg>`,"Lapis Lazuli":`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L2 14h8v6h8v-6h8L12 2zm0 4l4 6h-4v4h-4V10z"/></svg>`,Redstone:`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 4l8 8H8z"/></svg>`,Obsidian:`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 3l16 18H4z"/></svg>`,"Platinum Ore":`<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3"/></svg>`,"Titanium Ore":`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L4 10v10l8-5 8 5V10L12 2zm0 4v10l6-3 6 3V10l-6 3-6-3z"/></svg>`,"Cobalt Ore":`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L4 10h16L12 2zm0 4l3 7h-6l3-7z"/></svg>`,"Uranium Ore":`<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="9"/><path d="M12 7v8M9 11h6"/></svg>`,"Mithril Ore":`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L4 10h16L12 2zm0 4l5 9h-10l5-9z"/><circle cx="12" cy="13" r="3"/></svg>`},m5={"Stone Bar":`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 5h14v4H5V5zm2 2v10h10V9H7zm2 2h6v6H9V9z"/></svg>`,"Copper Bar":`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 3h14v18H5V3zm2 2v14h10V7H7zm3 3h4v4H10V10zm0 6h4v2H10v-2z"/></svg>`,"Iron Bar":`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 3h8v18H8V3zm2 2v14h6V7h-6zm2 2h2v10h-2V9z"/></svg>`,"Coal Bar":`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3L4 12L8 18L16 18L20 12L12 3Z"/></svg>`,"Tin Bar":`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 18h18v3H3v-3zm1-4h16v2H4V14zm2-4h12v2H6V10zm2-4h8v2H8V6z"/></svg>`,"Silver Bar":`<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/></svg>`,"Gold Bar":`<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="8" width="12" height="8" rx="2"/></svg>`,"Quartz Bar":`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L2 22h20L12 2zm0 4l6 12H6l6-12z"/></svg>`,"Diamond Bar":`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L3 13l9 7 9-7-9-11z"/></svg>`,"Emerald Bar":`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L4 12h16L12 2zm0 4l5 9h-10l5-9z"/></svg>`,"Ruby Bar":`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L4 10v10l8-5 8 5V10L12 2zm0 4v10l6-3 6 3V6l-6 3-6-3z"/></svg>`,"Sapphire Bar":`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L4 11h16L12 2zm0 4l4 8h-8l4-8z"/></svg>`,"Lapis Lazuli Bar":`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L2 14h8v6h8v-6h8L12 2zm0 4l4 6h-4v4h-4V10z"/></svg>`,"Redstone Bar":`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 4l8 8H8z"/></svg>`,"Obsidian Bar":`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 3l16 18H4z"/></svg>`,"Platinum Bar":`<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3"/></svg>`,"Titanium Bar":`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L4 10v10l8-5 8 5V10L12 2zm0 4v10l6-3 6 3V10l-6 3-6-3z"/></svg>`,"Cobalt Bar":`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L4 10h16L12 2zm0 4l3 7h-6l3-7z"/></svg>`,"Uranium Bar":`<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="9"/><path d="M12 7v8M9 11h6"/></svg>`,"Mithril Bar":`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L4 10h16L12 2zm0 4l5 9h-10l5-9z"/><circle cx="12" cy="13" r="3"/></svg>`};function h5(e,t,n){let r=e.harvest.upgrades.filter(e=>t===`FARM`&&e.id.startsWith(`harvest_`)||t===`MINE`&&e.id.startsWith(`mining_`));return r.length===0?``:`
    <div class="harvest-upgrades-card">
      <div class="panel-title">${t===`FARM`?`FARMING UPGRADES`:`MINING UPGRADES`}</div>
      <div class="upgrades-list">
        ${r.map(e=>`<div class="harvest-upgrade-row">
                <div class="upg-name">${e.name.toUpperCase()}</div>
                <div class="upg-rank">[${e.rank}/${e.maxRank}]</div>
                <button
                  class="forgery-btn ${e.rank<e.maxRank?`primary`:`default`}"
                  data-upgrade-discipline="${e.id}"
                  ${e.rank>=e.maxRank?`disabled`:``}
                >
                  ${e.rank>=e.maxRank?`MAX`:`ENHANCE ${W(e.baseCost)}`}
                </button>
              </div>`).join(``)}
      </div>
    </div>
  `}var g5=[200,250,500,750,1e3,1500,2e3,3e3,5e3],_5=[0,5,10,25,50,100,250,500,1e3,5e3];function e7(e){switch(e){case`OFF`:return`Stopped`;case`RUNNING`:return`Running`;case`TARGET_SECURED`:return`Target found`;case`NO_TARGET`:return`Choose a target`;case`NOTHING_ENABLED`:return`No rules enabled`;case`BLOCKED_GOLD`:return`Gold limit reached`;case`BLOCKED_DIAMONDS`:return`Diamond limit reached`}}function t7(e){switch(e){case`QUICK_HUNT`:return`QUICK HUNT`;case`MAINTAIN_BOARD`:return`MAINTAIN BOARD`;case`MAXIMUM_RANK`:return`MAXIMUM RANK`;case`CUSTOM`:return`CUSTOM`}}function n7(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`)}function r7(e,t){let n=ht(t);return`<span class="slayer-tier-badge" style="border-color:${n};color:${n};">${n7(t)}</span>`}function i7(e,t,n){return`
    <div class="slayer-command-stat">
      <span class="slayer-command-label">${n7(e)}</span>
      <span class="slayer-command-value" style="color:${n};">${n7(t)}</span>
    </div>`}function a7(e,t){let n=e===t.selected,r=n?K.chrome:K.textSecondary;return`
    <button type="button" class="slayer-strategy-btn${n?` active`:``}"
      data-slayer-strategy="${e}" style="--slayer-accent:${r};">
      <span class="slayer-strategy-label">${n7(t.label)}</span>
      <span class="slayer-strategy-sub">${n7(t.sublabel)}</span>
    </button>`}function o7(e,t,n,r){let i=function(e){return it(e)??`?`}(e);return`
    <div class="slayer-tier-stepper">
      <button type="button" class="slayer-step-btn" data-slayer-tier-step="${r}:down"
        style="--slayer-accent:${n};">−</button>
      <div class="slayer-tier-center">
        <span class="slayer-meta">TARGET TIER</span>
        <span class="slayer-tier-line">
          ${r7(e+1,i)}
          <span class="slayer-tier-count" style="color:${n};">${e+1}/${t+1}</span>
        </span>
      </div>
      <button type="button" class="slayer-step-btn" data-slayer-tier-step="${r}:up"
        style="--slayer-accent:${n};">+</button>
    </div>`}function s7(e,t,n,r,i,a=!0){return`
    <div class="slayer-toggle-row">
      <div class="slayer-toggle-copy">
        <span class="slayer-toggle-label" style="color:${a?K.textPrimary:K.textSecondary};">${n7(e)}</span>
        <span class="slayer-toggle-detail" style="color:${n?r:K.textSecondary};">${n7(t)}</span>
      </div>
      <button type="button" class="slayer-switch${n?` on`:``}" ${a?``:`disabled`}
        data-slayer-toggle="${i}" aria-pressed="${n}"
        style="--slayer-accent:${r};">
        <span class="slayer-switch-knob"></span>
      </button>
    </div>`}function c7(e,t,n,r,i){let a=l7(n,t);return`
    <div class="slayer-stepper-row">
      <div class="slayer-stepper-copy">
        <span class="slayer-meta">${n7(e)}</span>
        <span class="slayer-stepper-value" style="color:${r};">${t<=0?`NO CAP`:n7(W(t))}</span>
      </div>
      <div class="slayer-stepper-actions">
        <button type="button" class="slayer-step-btn small" data-slayer-budget="${i}:down"
          ${a>0?``:`disabled`} style="--slayer-accent:${r};">−</button>
        <button type="button" class="slayer-step-btn small" data-slayer-budget="${i}:up"
          ${a<n.length-1?``:`disabled`} style="--slayer-accent:${r};">+</button>
      </div>
    </div>`}function l7(e,t){let n=e.findIndex(e=>e>=t);return n<0?e.length-1:n}function u7(e,t,n,r){return`
    <section class="slayer-card" style="--slayer-card-accent:${t};">
      <header class="slayer-card-head">
        <span class="slayer-card-bar" style="background:${t};"></span>
        <h3 class="slayer-card-title">${n7(e)}</h3>
        <span class="slayer-card-tag" style="color:${t};">${n7(n)}</span>
      </header>
      <div class="slayer-card-body">${r}</div>
    </section>`}function d7(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`)}function f7(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`)}function p7(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`)}var m7=[`1`,`10`,`100`,`1000`,`MAX`],h7=1e3,g7=[`alchemy_potency`,`herb_yield`,`herb_conservation`,`elixir_longevity`,`botanical_transmutation`],_7=new Map([`Healing Herb`,`Lesser Healing Herb`,`Mana Herb`,`Antidote Herb`,`Vitality Herb`,`Spirit Grass`,`Moonshade Herb`,`Sunroot Herb`,`Silverleaf Herb`,`Windwhisper Grass`,`Bloodroot`,`Frostbloom`,`Emberleaf`,`Dreamer's Sage`,`Golden Ginseng`,`Moonlight Blossom`,`Sacred Lotus`,`Mandrake Root`,`Spiritbloom`,`Worldtree Leaf`].map((e,t)=>[e.toLowerCase(),t+1])),e9={felweed:`healing herb`,moonflower:`moonlight blossom`,starbloom:`spiritbloom`,voidcap:`worldtree leaf`};function t9(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`).replace(/'/g,`&#39;`)}function n9(e){return e===`MAX`?`MAX`:`${e}x`}function r9(e){let t=e*100,n=Math.trunc(t);return Math.abs(t-n)<1e-6?`${n}%`:`${t.toFixed(1)}%`}var i9={selectedQtyMode:`1`,lastBrewedPotion:null},a9=K.success,o9={berserk:`BSK`,nanite_heal:`NAN`,support_overclock:`OVR`,mana_rampage:`TMP`,aegis_bastion:`AEG`,arcane_enchant:`ARC`,phoenix_protocol:`PHX`,void_pulse:`VOD`,struggle_hp:`HP+`,struggle_def:`DEF`,struggle_mana:`MP+`,struggle_atk:`ATK`,struggle_shield:`SHD`},s9={berserk:`var(--talent-red)`,nanite_heal:`var(--talent-green)`,support_overclock:`var(--talent-gold)`,mana_rampage:`var(--talent-mana)`,aegis_bastion:`var(--talent-shield)`,arcane_enchant:`var(--talent-neon)`,phoenix_protocol:`var(--talent-gold)`,void_pulse:`var(--talent-diamond)`,struggle_hp:`var(--talent-red)`,struggle_def:`var(--talent-neon)`,struggle_mana:`var(--talent-mana)`,struggle_atk:`var(--talent-gold)`,struggle_shield:`var(--talent-shield)`};function c9(e){return e.trim().toLowerCase()}function l9(e){let t=c9(e);return o9[t]??t.slice(0,3).toUpperCase()}function u9(e){return s9[c9(e)]??`var(--talent-neon)`}function d9(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`)}function f9(e){return Math.trunc(Number.isFinite(e)?e:0)}function p9(e){let t=ms(e,e.rank),n=Math.max(0,e.cooldownRemaining),r=e.isActive,i=!r&&n>0,a=!r&&!i,o=i&&t>0?(t-n)/t:1,s=Math.max(0,Math.min(1,o)),c=r?`var(--talent-green)`:i?`var(--talent-gold)`:u9(e.id),l=r?`is-active`:i?`is-cooling`:`is-ready`,u=r?`${f9(e.durationRemaining)}s`:i?`${f9(n)}s`:`READY`;return`
    <div class="talent-dial ${l}" data-talent-dial="${d9(e.id)}"
      style="--talent-accent:${u9(e.id)};--talent-ring:${c};--talent-progress:${(s*360).toFixed(2)}deg;">
      <div class="talent-dial-face">
        <span class="talent-dial-halo" aria-hidden="true"></span>
        <span class="talent-dial-ring" aria-hidden="true"></span>
        ${a?`<span class="talent-dial-glint" aria-hidden="true"></span>`:``}
        <span class="talent-dial-glyph ${i?`is-cooling`:``}" aria-hidden="true">${d9(l9(e.id))}</span>
        <span class="talent-dial-timer">${d9(u)}</span>
      </div>
      <span class="talent-dial-name">${d9(e.name.toUpperCase())}</span>
      <span class="talent-dial-total">of ${f9(t)}s</span>
    </div>`}var m9=`var(--talent-gold)`,h9=`var(--talent-neon)`,g9=`var(--talent-green)`,_9=`var(--talent-red)`,eS=`var(--talent-gold)`;function Q(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`)}function tS(e){return Math.trunc(Number.isFinite(e)?e:0)}function nS(e,t,n,r){return`
    <section class="talent-card">
      <header class="talent-card-head">
        <div class="talent-card-titles">
          <h3 class="talent-card-title">${Q(e)}</h3>
          ${n===null?``:`<span class="talent-card-tag" style="color:${t};">${Q(n)}</span>`}
        </div>
        <span class="talent-card-rail" style="background:${t};" aria-hidden="true"></span>
      </header>
      <div class="talent-card-rule" style="background:${t};opacity:.3;" aria-hidden="true"></div>
      <div class="talent-card-body">${r}</div>
    </section>`}function rS(e,t,n){let r=e.id===`luck_bonus`?100:1e6,i=e.rank*r+e.level,a=e.maxLevel>0?e.maxLevel:_n(e.id),o=a>0?i/a:1,s=e.maxed||i>=(e.id===`str_bonus`||e.id===`vit_bonus`||e.id===`int_bonus`?tn*un.length:e.id===`luck_bonus`?nn:e.maxLevel),c=Math.max(0,Math.min(1,o)),l=s?`#ffaa00`:`#00f0ff`,u=c1(e.costGold);return`
    <div class="training-card">
      <div class="training-card-head">
        <div class="training-card-title">
          <span class="training-card-name">${e.name}</span>
          <span class="training-card-stat">${e.stat}</span>
        </div>
        <div class="training-card-level">
          <span class="lvl-label">LEVEL ${i}</span>
          <div class="progress-bar small">
            <div class="progress-fill" style="width:${c*100}%;background:${l};"></div>
          </div>
          <span class="lvl-cost">${u} CR / level</span>
        </div>
      </div>
      <button
        class="btn primary train-btn"
        data-node="${e.id}"
        ${s?`disabled`:``}
      >
        ${s?`MAXED`:`+1 (${u} CR)`}
      </button>
    </div>
  `}var iS=function(e){return e.ARMORY=`ARMORY`,e.HERBLORE=`HERBLORE`,e.HARVEST=`HARVEST`,e.NECROMANCY=`NECROMANCY`,e.BEASTS=`BEASTS`,e.ESSENCE=`ESSENCE`,e.SLAYER=`SLAYER`,e.TRAINING=`TRAINING`,e}({}),aS=rf,$=null,oS=`OVERVIEW`,sS={activeSection:`SMELTING`,activeCategory:`ALL`,selectedBracket:``,selectedTierOrdinal:0},cS=`FARMING`,lS=g3.SYSTEM,uS={},dS=`SPRINT`,fS,pS=`DAILY`,mS=`ALL`,hS=`ALL`,gS=`ALL`,_S,eC={...i9},tC=`GEAR`,nC=`ALL`,rC=null,iC=!1,aC=`stage`,oC=`all`,sC=``,cC=``,lC={quickHuntDraft:null,globalTargetDraft:null,advancedOpen:!1},uC=class{container;engine;activeTab=`combat`;celebrationSignature=null;celebrationTimer=null;constructor(e){this.engine=e,this.container=document.createElement(`div`),this.container.className=`game-container`;let t=document.getElementById(`app`);t&&t.appendChild(this.container),this.render(e.getState()),document.addEventListener(`keydown`,e=>{e.key===`h`||e.key})}render(e){let t=this.shellFrameHTML(e);if(e.meta.hasCompletedBootSequence){if(e.pendingOfflineLoot)t+=function(e){let{loot:t,state:n}=e,r=e.reducedMotion===!0,i=e.revealProgress,a=r?1:Math.max(0,Math.min(1,typeof i==`number`&&Number.isFinite(i)?i:1)),o=function(e,t,n){let r=Math.max(1,Math.min(h2.MAX_LEVEL,Math.trunc(e))),i=r>=h2.MAX_LEVEL?0:t+n,a=0;for(;r<h2.MAX_LEVEL&&i>=os(r);)i-=os(r),r++,a++;return r>=h2.MAX_LEVEL&&(i=0),{level:r,xp:i,levels:a}}(n.player.lvl,n.player.xp,t.xpEarned),s=t.rawAwaySeconds>0?t.rawAwaySeconds:t.timeAwaySeconds,c=t.effectiveSeconds>0?t.effectiveSeconds:Math.trunc(t.timeAwaySeconds*t.efficiency),l=t.finalFloor-t.startFloor,u=l>0?K.success:l<0?K.warn:K.chrome,d=l>0?`+${l} ADVANCED`:l<0?`${-l} RETREATED`:`DEFENDED`,f=o.levels+t.talentPointsGained,p=t.faithEarned-t.faithDrained,m=n.slayer.currentTask,h=Math.round(t.kills*a),g=Math.round(t.goldEarned*a),_=Math.round(t.xpEarned*a),v=Math.round(t.bonesEarned*a),y=Math.round(p*a),b=Math.round(f*a),x=Math.round(t.aegisCoveragePct*a),S=o.levels>0?Math.round(o.xp*a):n.player.xp+Math.round(Math.max(0,o.xp-n.player.xp)*a),C=t.capApplied?K.warn:K.chrome,w=t.capApplied&&s>t.timeAwaySeconds?`<div class="offline-loot-note" style="color:${K.warn}">${t2(s-t.timeAwaySeconds)} beyond the ${a3}H cap earned nothing.</div>`:``,T=c4({title:`TIME ACCOUNTING`,accent:C,tag:`${e2(t.efficiency)} EFFICIENCY`,body:d3(`TIME AWAY`,t2(s),K.textPrimary)+d3(`COUNTED (CAP ${a3}H)`,t2(t.timeAwaySeconds),t.capApplied?K.warn:K.textPrimary)+d3(`EFFECTIVE COMBAT TIME`,t2(c),K.chrome)+w}),ee=c4({title:`SECTOR TRAVERSAL`,accent:u,tag:d,body:d3(`START ➔ FINAL`,`SECTOR ${t.startFloor} ➔ ${t.finalFloor}`,u)+d3(`SECTORS CLEARED`,`${t.floorsGained}`,t.floorsGained>0?K.success:K.textPrimary)+(t.floorsLost>0?d3(`FELL BACK (UNSURVIVABLE)`,`-${t.floorsLost}`,K.warn):``)+d3(`ENCOUNTERS CLEARED`,`${t.stagesGained}`,K.textPrimary)+(t.dps>0?d3(`SIMULATED OUTPUT`,`${W(t.dps)} DPS`,K.credits):``)}),te=c4({title:`RECOVERED REWARDS`,accent:K.credits,tag:`${W(h)} KILLS`,body:`<div class="offline-loot-tiles">`+f3({label:`HOSTILES ELIMINATED`,value:W(h),sub:`${W(t.killsPerHour)}/HR · ${t.bossKills} BOSS`,color:K.hp})+f3({label:`CREDITS RECOVERED`,value:`+${W(g)}`,sub:`${W(t.goldPerHour)}/HR`,color:K.credits,icon:`CREDIT`})+`</div><div class="offline-loot-tiles">`+f3({label:`COMBAT EXPERIENCE`,value:`+${W(_)} XP`,sub:`${W(t.xpPerHour)}/HR · x${n2(t.xpMultiplier,2)}`,color:K.chrome})+f3({label:`BONE ESSENCE`,value:`+${W(v)}`,sub:`TOTAL ${W(n.necro.boneEssence+t.bonesEarned)}`,color:K.mana,icon:`ESSENCE`})+`</div><div class="offline-loot-tiles">`+f3({label:`FAITH`,value:`${y>=0?`+`:``}${W(y)}`,sub:`+${W(t.faithEarned)} EARNED · -${W(t.faithDrained)} DRAINED`,color:K.mana})+f3({label:`TALENT POINTS`,value:`+${b} TP`,sub:`${o.levels} LEVELS · ${t.talentPointsGained} BOSS`,color:K.chrome})+`</div>`+d3(`CREDITS AFTER CLAIM`,`${W(n.player.gold)} ➔ ${W(n.player.gold+g)}`,K.credits)}),ne=c4({title:`HERO PROGRESSION`,accent:K.chrome,tag:o.levels>0?`LVL ${n.player.lvl} ➔ ${o.level}`:`LVL ${n.player.lvl}`,body:function(e){let t=e.barColor??K.success,n=e.isMaxLevel===!0||e.level>=h2.MAX_LEVEL,r=e.requiredXp,i;if(n)i=1;else if(!Number.isFinite(r)||r<=0)i=0;else{let t=e.currentXp;(!Number.isFinite(t)||t<=0)&&(t=0),i=Math.max(0,Math.min(1,t/r))}let a=`◈ ${(e.className&&e.className.length>0?e.className:e.skillName??``).toUpperCase()}`,o=n?`MAX`:`LVL ${e.level}`,s=n?`MAX LEVEL`:`${W(e.currentXp)} / ${W(r)} (${Math.trunc(i*100)}%)`,c=``;if(e.showRemaining&&!n){let t=Number.isFinite(e.currentXp)?e.currentXp:0;c=`${W(Number.isFinite(r)?Math.max(0,r-t):0)} XP TO LEVEL ${e.level+1}`}let l=e.cssClass?` ${e.cssClass}`:``,u=i>=.02&&i<=.99?`<span class="xp-progress-tip"></span>`:``;return`
    <div class="${m4}${e.levelUp?` is-level-up`:``}${l}"
         style="${_y()};--xp-color:${J(t)}"
         ${gy({testid:e.testId})}
         data-xp-progress data-level="${e.level}" data-progress="${i.toFixed(4)}"
         role="progressbar" aria-label="${J(a)}"
         aria-valuemin="0" aria-valuemax="1" aria-valuenow="${i.toFixed(4)}">
      <div class="${h4}">
        <span class="${g4}">${q(a)}</span>
        <span class="${_4}">${q(o)}</span>
        <span class="${e3}">${q(s)}</span>
      </div>
      <div class="${t3}">
        <div class="${n3}" style="width:${(i*100).toFixed(2)}%">${u}</div>
      </div>
      ${c?`<span class="${r3}">${q(c)}</span>`:``}
    </div>`}({skillName:`HERO EXPERIENCE (AFTER CLAIM)`,level:o.level,currentXp:S,requiredXp:os(o.level),barColor:K.success})+d3(`LEVELS GAINED`,`+${o.levels}`,o.levels>0?K.success:K.textSecondary)+(o.levels>0?`<div class="offline-loot-note">Level-ups fully restore HP, shield and mana on claim.</div>`:``)}),re=``;if(t.aegisCoveragePct>0||t.faithDrained>0){let e=!n.essence.aegisActive&&t.faithDrained>0?`<div class="offline-loot-note" style="color:${K.warn}">Faith depleted: Aegis shut down. Re-engage it on the Essence screen.</div>`:``;re=c4({title:`AEGIS BARRIER`,accent:K.mana,tag:n.essence.aegisActive?`ONLINE`:`OFFLINE`,body:function(e){let t=Number.isFinite(e.ratio)?e.ratio:0,n=Math.max(0,Math.min(1,t));return`
    <div class="${l4}${e.className?` ${e.className}`:``}" style="${_y()}"
         ${gy({testid:e.testId})}
         role="progressbar" aria-label="${J(`${e.label} ${e.valueText}`)}"
         aria-valuemin="0" aria-valuemax="1" aria-valuenow="${n.toFixed(3)}">
      <div class="scifi-gauge-head">
        <span class="${u4}">${q(e.label)}</span>
        <span class="${d4}">${q(e.valueText)}</span>
      </div>
      <div class="${f4}">
        <div class="${p4}"
             style="width:${(n*100).toFixed(2)}%;background:${J(e.color)}"></div>
      </div>
    </div>`}({label:`BARRIER COVERAGE`,valueText:`${x}%`,ratio:t.aegisCoveragePct/100*a,color:K.mana})+d3(`FAITH DRAINED`,`-${W(t.faithDrained)}`,K.warn)+d3(`FAITH REMAINING`,W(n.essence.faith),K.mana)+e})}let ie=t.items.length>0||t.beastsTamed>0||t.slayerKills>0,ae=t.items.map(e=>{if(e.isEquipment){let t=at(e.tier).id;return d3(`◈ [${t}] ${e.name.toUpperCase()} (${e.slot.toUpperCase()})`,`+${W(e.count)}`,ht(t))}return e.name===i3?d3(`◈ ${e.name.toUpperCase()}`,`+${W(e.count)}`,K.credits):d3(`◈ ${e.name.toUpperCase()}`,`+${W(e.count)}`,K.success)}).join(``),oe=t.beastsTamed>0?d3(`◈ COMPANION BEASTS TAMED`,`+${t.beastsTamed}`,K.success):``,se=t.slayerKills>0?d3(`◈ SLAYER: ${m.targetName.toUpperCase()}`,`+${t.slayerKills} (${Math.min(m.currentKills+t.slayerKills,m.requiredKills)}/${m.requiredKills})`,K.hp):``,E=c4({title:`SALVAGED RESOURCES`,accent:K.success,tag:`${t.items.length+ +(t.beastsTamed>0)} TYPES`,body:(ie?``:`<div class="offline-loot-note">NO SALVAGE RECOVERED.</div>`)+ae+oe+se}),ce=``;t.timelineLog.length>0&&(ce=c4({title:`ACTIVITY LOG`,accent:K.textPrimary,tag:`${t.timelineLog.length} ENTRIES`,body:t.timelineLog.map(e=>`<div class="offline-loot-log-row">› ${function(e){return`<span class="offline-loot-log-text">${q(e)}</span>`}(e)}</div>`).join(``)}));let le=`SECTOR ${t.finalFloor} · ${W(h)} KILLS BANKED`,ue=i2({label:`CLAIM SALVAGE & RESUME MISSION`,color:K.chrome,filled:!0,soundEffect:`REWARD_CLAIM`,dataAction:`offline-claim`,extraAttrs:{"offline-claim":!0},testId:`claim_offline_btn`,className:`sui-btn--block`});return`
    <div class="${o3}${e.className?` ${e.className}`:``}" style="${_y()}"
         data-offline-loot-dialog data-dismissible="false" role="presentation">
      <section class="${s3}" role="dialog" aria-modal="true"
               aria-labelledby="offline-loot-title"
               ${gy(e.testId?{testid:e.testId}:{testid:`offline_loot_dialog`})}>
        <header class="offline-loot-head">
          <div class="offline-loot-head-bar" aria-hidden="true"></div>
          <div class="offline-loot-head-info">
            <span class="offline-loot-kicker">STASIS // SALVAGE REPORT</span>
            <h2 class="offline-loot-title" id="offline-loot-title">OFFLINE RECON REPORT</h2>
            <span class="offline-loot-sub">AUTONOMOUS STASIS · ${e2(t.efficiency)} SYNC</span>
          </div>
          <span class="offline-loot-cap" style="--cap-color:${t.capApplied?K.warn:K.chrome}">
            ${t.capApplied?`${a3}H CAP`:t2(t.timeAwaySeconds)}
          </span>
        </header>
        <div class="offline-loot-rule" aria-hidden="true"></div>
        <div class="${c3}">
          ${p3(0,a,r,T)}
          ${p3(1,a,r,ee)}
          ${p3(2,a,r,te)}
          ${p3(3,a,r,ne)}
          ${re?p3(4,a,r,re):``}
          ${p3(5,a,r,E)}
          ${ce?p3(6,a,r,ce):``}
        </div>
        <footer class="offline-loot-foot">
          <div class="offline-loot-foot-row">
            <span class="offline-loot-foot-label">${le}</span>
            <span class="offline-loot-foot-credit">+${W(g)} CR</span>
          </div>
          <div class="offline-loot-claim">${ue}</div>
        </footer>
      </section>
    </div>`}({state:e,loot:e.pendingOfflineLoot,reducedMotion:e.automation.reducedMotion});else if(e.pendingCraftCelebration){t+=function(e){let{celebration:t}=e,n=at(t.tier),r=ht(n.id),i=e.secondsLeft??5,a=e.progress,o=typeof a==`number`&&Number.isFinite(a)?Math.max(0,Math.min(1,a)):1,s=e.className?` ${e.className}`:``,c=t.statDesc&&t.statDesc.trim().length>0?`<div class="craft-celebration-stat">${q(t.statDesc)}</div>`:``,l=t4(function(e){let t=e.toLowerCase();return t.includes(`weapon`)||t.includes(`main`)||t.includes(`offhand`)?`Weapon`:t.includes(`shield`)?`Shield`:t.includes(`ring`)||t.includes(`amulet`)||t.includes(`neck`)?`Talents`:`Armour`}(t.slot),{size:44,color:r,title:null}),u=i2({label:`CONFIRM & EQUIP`,color:K.chrome,filled:!0,soundEffect:`EQUIP_GEAR`,dataAction:`craft-confirm`,extraAttrs:{"craft-confirm":!0},testId:`craft_confirm_btn`});return`
    <div class="${m3}${s}" style="${_y()}"
         data-craft-celebration-scrim data-craft-dismiss data-dismiss-kind="backdrop"
         role="presentation">
      <section class="${h3}${e.reducedMotion?` sui-reduced-motion`:``}"
               style="--tier-color:${J(r)}"
               role="dialog" aria-modal="true" aria-labelledby="craft-celebration-hero"
               data-craft-celebration data-craft-dismiss data-dismiss-kind="dialog"
               data-testid="${J(e.testId??`craft_celebration_dialog`)}">
        <header class="craft-celebration-head">
          <span class="craft-celebration-kicker">◈ NEW SCHEMATIC CRAFTED!</span>
          <button type="button" class="craft-celebration-close" aria-label="Close celebration"
                  data-action="craft-dismiss" data-craft-dismiss data-dismiss-kind="button"
                  data-sound-effect="MODAL_DISMISS">✕</button>
        </header>
        <h2 class="craft-celebration-hero" id="craft-celebration-hero">CONGRATULATIONS!</h2>
        <div class="craft-celebration-sub">You forged a new piece of equipment for the first time.</div>
        <div class="craft-celebration-showcase">
          <div class="craft-celebration-sprite" role="img" aria-label="${J(t.itemName)}">${l}</div>
          <div class="craft-celebration-name-row">
            <span class="craft-celebration-name">${q(t.itemName.toUpperCase())}</span>
            <span class="craft-celebration-tier">${q(n.id)}</span>
          </div>
          <span class="craft-celebration-slot">SLOT: ${q(t.slot.toUpperCase())}</span>
          ${c}
        </div>
        ${u}
        <div class="craft-celebration-progress">
          <div class="craft-celebration-progress-track" role="progressbar" aria-label="Auto-close countdown"
               aria-valuemin="0" aria-valuemax="1" aria-valuenow="${o.toFixed(3)}">
            <div class="craft-celebration-progress-fill" style="width:${(o*100).toFixed(2)}%"></div>
          </div>
          <div class="craft-celebration-timer">Auto-closing in ${i}s...</div>
        </div>
      </section>
    </div>`}({celebration:e.pendingCraftCelebration,reducedMotion:e.automation.reducedMotion});let n=JSON.stringify(e.pendingCraftCelebration);n!==this.celebrationSignature&&(this.celebrationSignature=n,this.celebrationTimer!==null&&window.clearTimeout(this.celebrationTimer),this.celebrationTimer=window.setTimeout(()=>{this.engine.dismissCraftCelebration(),this.render(this.engine.getState())},5e3))}}e.pendingCraftCelebration||(this.celebrationTimer!==null&&window.clearTimeout(this.celebrationTimer),this.celebrationTimer=null,this.celebrationSignature=null),this.container.innerHTML=t,this.bindShellTabs(e),this.bindEvents(e)}shellFrameHTML(e){return e.meta.hasCompletedBootSequence?function(e){var t;let{state:n,activeTab:r,children:i}=e,a=W(n.player.gold),o=W(n.player.diamonds),s=String(n.player.lvl),c=String(pc(n.player.stageIndex)),l=(t=n).dailyLogin!=null&&typeof t.dailyLogin==`object`&&`pendingClaimCount`in t.dailyLogin&&t.dailyLogin.pendingClaimCount>0;return`
    <div class="shell">
      ${ov.render({playerName:n.meta.playerName??void 0,gold:a,diamonds:o,level:s,floor:c,hasBootCompleted:n.meta.hasCompletedBootSequence,dailyRewardReady:l,soundEnabled:n.automation.soundEnabled,scanlinesEnabled:n.automation.scanlineEffectsEnabled,onOpenSettings:()=>{},onToggleSound:()=>{},onToggleScanline:()=>{}})}
      <div class="shell-main">
        ${i}
      </div>
      ${sv.render({activeTab:r,onSelectTab:e.onSelectTab})}
    </div>
  `}({state:e,activeTab:this.activeTab,onSelectTab:e=>this.setActiveTab(e),children:this.tabBodyHTML(e)}):function(e){let{state:t,onSelectTab:n,children:r}=e;return`
    <div class="shell boot-frame">
      <div class="shell-main">
        ${r}
      </div>
    </div>
  `}({state:e,activeTab:`combat`,onSelectTab:e=>this.setActiveTab(e),children:this.bootScreenHTML(e)})}bootScreenHTML(e){return function(e){!e.hasCompletedBootSequence&&G.completed&&(G.stage=`diagnostics`,G.playerName=``,G.error=``,G.revealedLogs=0,G.progress=0,G.completed=!1);let t=G.stage,n=e.soundEnabled,r=t===`identify`?``:` hidden`,i=t===`diagnostics`?``:` hidden`,a=G.error?`<div class="boot-name-error" data-boot-name-error role="alert">${gv(G.error)}</div>`:`<div class="boot-name-error" data-boot-name-error role="alert" hidden></div>`;return`
    <div
      class="boot-login${e.scanlinesEnabled?` boot-scanlines`:``}${e.particlesEnabled?` boot-particles`:``}"
      data-boot-root
      data-boot-stage="${t}"
      data-boot-sound-enabled="${n?`true`:`false`}"
    >
      <div class="boot-backdrop" aria-hidden="true">
        <div class="boot-sky"></div>
        <div class="boot-horizon"></div>
        <div class="boot-grid"></div>
        ${e.particlesEnabled?`<div class="boot-particle-field">${[[6,9,0,2],[15,13,3,1],[23,11,6,2],[31,16,1,1],[42,10,7,2],[51,14,4,1],[60,12,9,2],[69,17,2,1],[78,11,5,2],[86,15,8,1],[93,13,3,2],[37,18,10,1]].map(([e,t,n,r])=>`<span class="boot-particle" style="--boot-x:${e}%;--boot-duration:${t}s;--boot-delay:-${n}s;--boot-size:${r}px"></span>`).join(``)}</div>`:``}
        <div class="boot-vignette"></div>
      </div>

      <div class="boot-frame">
        <header class="boot-top">
          <div class="boot-crest">
            <div class="boot-crest-emblem" aria-hidden="true">
              <span class="boot-crest-diamond"></span>
            </div>
            <div class="boot-crest-copy">
              <div class="boot-crest-tag">
                <span class="boot-dot" aria-hidden="true"></span>
                <span>SEC-01 // APEX PROTOCOL</span>
              </div>
              <div class="boot-crest-title">TRUE IDLE</div>
              <div class="boot-crest-subtitle">SPEC-OPS IDLE RPG</div>
            </div>
          </div>
          <div class="boot-top-actions">
            <button
              type="button"
              class="boot-sound${n?` is-on`:``}"
              data-boot-sound
              data-boot-sound-enabled="${n?`true`:`false`}"
              aria-pressed="${n?`true`:`false`}"
              aria-label="Toggle sound effects"
              title="Toggle sound effects"
            >
              <span class="boot-eq" aria-hidden="true"><i></i><i></i><i></i></span>
              <span data-boot-sound-label>${n?`SFX`:`MUTE`}</span>
            </button>
            <div class="boot-uplink">
              <span class="boot-dot" aria-hidden="true"></span>
              <span>UPLINK LIVE</span>
            </div>
          </div>
        </header>

        <div class="boot-top-notch" aria-hidden="true"></div>

        <main class="boot-card">
          <div class="boot-card-rail" aria-hidden="true"></div>

          <section class="boot-panel boot-panel-diagnostics is-accent-neon" data-boot-panel="diagnostics"${i}>
            ${ey(`SEC-01 // SYSTEM BOOT`,`SECTOR DIAGNOSTICS`,`SYNC`)}
            <div class="boot-logs" data-boot-logs>
              ${function(e){return mv.map((t,n)=>{let r=n<e;return`
      <div class="boot-log${n===e-1?` is-highlight`:``}" data-boot-log="${n}"${r?``:` hidden`}>
        <span class="boot-log-mark" aria-hidden="true"></span>
        <span class="boot-log-msg">${gv(t.message)}</span>
        <span class="boot-log-state">${gv(t.state)}</span>
      </div>`}).join(``)}(G.revealedLogs)}
            </div>
            <div class="boot-progress-row">
              <div class="boot-caret-line">
                <span>CALIBRATING SECTOR-01</span>
                <span class="boot-caret" aria-hidden="true">▌</span>
              </div>
              <span class="boot-percent" data-boot-percent>${Math.round(G.progress*100)}%</span>
            </div>
            <div class="boot-segbar" data-boot-segbar aria-hidden="true">${function(){let e=``;for(let t=0;t<24;t++)e+=`<span class="boot-seg" data-boot-seg="${t}"></span>`;return e}()}</div>
            <div class="boot-panel-actions">
              <button type="button" class="boot-skip" data-boot-skip>SKIP &gt;&gt;</button>
            </div>
          </section>

          <section class="boot-panel boot-panel-identify is-accent-gold" data-boot-panel="identify"${r}>
            ${ey(`SEC-01 // OPERATIVE AUTH`,`IDENTIFY YOURSELF`,`AUTH`)}
            <p class="boot-identify-desc">Enter the name your player will be known by in the sector.</p>
            <div class="boot-name-field">
              <span class="boot-prompt" aria-hidden="true">&gt;</span>
              <input
                class="boot-name-input"
                data-boot-name
                type="text"
                value="${gv(G.playerName)}"
                placeholder="${gv(lv.toUpperCase())}"
                maxlength="${cv}"
                autocomplete="off"
                autocapitalize="characters"
                spellcheck="false"
                aria-label="Operative callsign"
                aria-describedby="bootNameCount"
              />
              <span class="boot-count" id="bootNameCount" data-boot-name-count>${G.playerName.length}/${cv}</span>
            </div>
            ${a}
            <div class="boot-meta-row">
              <span>NODE: LOCAL SAVE</span>
              <span class="boot-meta-neon">HANDSHAKE ENCRYPTED</span>
            </div>
            <button type="button" class="boot-button boot-button-primary" data-boot-enter>LOGIN</button>
            <div class="boot-or" aria-hidden="true">
              <span></span><em>OR</em><span></span>
            </div>
            <button type="button" class="boot-button boot-button-gold" data-boot-guest>GUEST QUICK START · ${lv.toUpperCase()}</button>
          </section>
        </main>

        <div class="boot-foot">
          <span>SEC-01 // APEX PROTOCOL</span>
          <span aria-hidden="true">TRUE IDLE</span>
        </div>
      </div>
    </div>`}({scanlinesEnabled:e.automation.scanlineEffectsEnabled,particlesEnabled:e.automation.particleEffectsEnabled,soundEnabled:e.automation.soundEnabled,hasCompletedBootSequence:e.meta.hasCompletedBootSequence})}tabBodyHTML(e){return`
      <div class="tab-content" id="tabContent">
        <div class="tab-panel" data-tab-panel="combat">${this.combatTabHTML(e)}</div>
        <div class="tab-panel" data-tab-panel="training">${this.trainingTabHTML(e)}</div>
        <div class="tab-panel" data-tab-panel="class">${this.classTabHTML(e)}</div>
        <div class="tab-panel" data-tab-panel="stats">${this.statsTabHTML(e)}</div>
        <div class="tab-panel" data-tab-panel="inventory">${this.inventoryTabHTML(e)}</div>
        <div class="tab-panel" data-tab-panel="settings">${this.settingsTabHTML(e)}</div>
      </div>
    `}genesisTabHTML(e){return function(e){let t=e.state,n=t.beasts,r=t.necro,i=function(e){let t=1+.15*(e.upgrades.find(e=>e.id===`beast_ferocity`)?.rank??0);return e.beasts.reduce((e,t)=>e+a(t),0)*t}(n),o=i+c(r),s=r.army.reduce((e,t)=>e+t.count,0),l=Math.max(0,500-s),u=e.selectedRankFilter,d=function(e,t,n){return function(e,t,n){let r=[t,...iv.filter(e=>e!==t)].map(e=>{let t=function(e){switch(e){case`DPS`:return(e,t)=>a(e)-a(t);case`RANK`:return(e,t)=>e.rank-t.rank;case`STARS`:return(e,t)=>e.stars-t.stars;case`LEVEL`:return(e,t)=>e.lvl-t.lvl;case`HP`:return(e,t)=>e.hp-t.hp;case`NAME`:return(e,t)=>e.name.toLowerCase().localeCompare(t.name.toLowerCase())}}(e);return n?t:((e,n)=>t(n,e))});return[...e].sort((e,t)=>{for(let n of r){let r=n(e,t);if(r!==0)return r}return 0})}(t>=1&&t<=7?e.filter(e=>e.rank===t):e,n.key,n.ascending)}(n.beasts,u,e.beastSort),f=n.beasts.filter(t=>e.salvageIds.has(t.id)),p=fx.map(e=>[e,function(e){return function(e){switch(e){case`Bone Mage`:return 25;case`Dread Knight`:return 50;case`Bone Lich`:return 100;case`Bone Wyrm`:return 150;case`Soul Reaper`:return 220;case`Void Herald`:return 320;default:return 10}}(m8(e))}(e),function(e){let t=m8(e);return`${Math.round(function(e){switch(e){case`Bone Mage`:return 8;case`Dread Knight`:return 16;case`Bone Lich`:return 35;case`Bone Wyrm`:return 55;case`Soul Reaper`:return 85;case`Void Herald`:return 130;default:return 4}}(t))} DPS · ${function(e){switch(e){case`Bone Mage`:return`ranged arcane support`;case`Dread Knight`:return`frontline bruiser`;case`Bone Lich`:return`apex reanimation`;case`Bone Wyrm`:return`burrowing siege beast`;case`Soul Reaper`:return`soul-harvesting executioner`;case`Void Herald`:return`abyssal apex summon`;default:return`cheap frontline fodder`}}(t)}`}(e)]),m=function(e){let t=new Map;for(let n of e){let e=t.get(n.type)??[];e.push(n),t.set(n.type,e)}let n=[];for(let[e,r]of t){let t=r.reduce((e,t)=>e+t.count,0),i=r.reduce((e,t)=>Math.max(e,t.lvl),0),a=r[0]?.dps??4,o=r[0]?.soak??15;t>0&&n.push({id:`army_${e}`,type:e,count:t,lvl:i,xp:0,dps:a,soak:o})}return n}(r.army),h=[[`BEASTS`,`[B]`,`BEASTS`],[`UNDEAD`,`[N]`,`UNDEAD`],[`UPGRADES`,`[U]`,`UPGRADES`]].map(([t,n,r])=>function(e,t){return`
    <div class="genesis-sub-tab ${t?`active`:``}" data-sub-tab="${e}">
      <button class="genesis-sub-tab-btn" data-sub-tab="${e}">${e}</button>
    </div>
  `}(r,e.activeSubTab===r)).join(``);return`
    <div class="genesis-shell">
      <div class="genesis-header">
        <div class="genesis-section-banner">
          <div class="section-banner-code">GENESIS // BESTIARY</div>
          <div class="section-banner-title">COMPANION PROGRAM</div>
          <div class="section-banner-sub">
            ${n.beasts.length}/100 COMPANIONS · ${s}/500 REANIMATED · 7-TIER RARITY LADDER
          </div>
          <div class="section-banner-readout">${W(o)} DPS</div>
        </div>
      </div>

      <div class="genesis-command-card">
        <div class="sci-fi-panel-title">GENESIS REANIMATION CORPS</div>
        <div class="sci-fi-panel-tag">TOTAL DPS: ${W(o)}</div>
        <div class="genesis-xp-bar">
          <div class="xp-bar-label">BEAST TAMING</div>
          <div class="xp-bar-track">
            <div class="xp-bar-fill" style="width:${n.xp/Math.max(1,px(n.lvl))*100}%"></div>
          </div>
          <div class="xp-bar-text">${W(n.xp)} / ${W(px(n.lvl))}</div>
        </div>
        <div class="genesis-xp-bar">
          <div class="xp-bar-label">NECROMANCY REANIMATION</div>
          <div class="xp-bar-track">
            <div class="xp-bar-fill" style="width:${r.xp/Math.max(1,px(r.lvl))*100}%"></div>
          </div>
          <div class="xp-bar-text">${W(r.xp)} / ${W(px(r.lvl))}</div>
        </div>
      </div>

      <div class="genesis-sub-tabs">
        ${h}
      </div>

      <div class="genesis-body">
        ${e.activeSubTab===`BEASTS`?function(e){let{beasts:t,filteredBeasts:n,totalBeastDps:r,selectedRankFilter:i,beastSort:o,selectedBeast1:s,selectedBeast2:c,salvageMode:l,salvageIds:u,salvageTargets:d,onSelectRankFilter:f,onSetBeastSort:p,onSelectBeast:m,onToggleSalvageMode:h,onSelectAllSalvage:g,onConfirmSalvage:_,onMergeBeasts:v,onAutoFuseBeasts:y}=e,b=function(e,t){let n=[[`ALL`,0,K.success]];for(let e=1;e<=7;e++)n.push([_8(e).toUpperCase(),e,ex(e)]);return n.map(([t,n,r])=>`
      <div class="rank-filter-chip ${e===n?`active`:``}" data-rank-filter="${n}" style="--chip-color:${r}">
        <button class="rank-filter-btn" data-rank-filter="${n}">${t}</button>
      </div>
    `).join(``)}(i,f),x=function(e,t){return[rv.DPS,rv.RANK,rv.STARS,rv.LEVEL,rv.HP,rv.NAME].map(n=>ox(n,e.key===n,()=>t({...e,key:n}))).join(``)+[[!0,`▲`],[!1,`▼`]].map(([n,r])=>ox(r,e.ascending===n,()=>t({...e,ascending:n}))).join(``)}(o,p),S=n.length===0?function(e){return`
    <div class="beasts-empty">
      <div class="beasts-empty-text">${e?`NO BEASTS MATCH CURRENT FILTER.`:`NO COMPANIONS TAMED YET. ENGAGE HIGHER SECTORS TO TAME MONSTERS.`}</div>
    </div>
  `}(t.beasts.length===0):n.map(e=>function(e,t,n,r,i){let o=t&&n.has(e.id),s=!t&&r===e.id,c=!t&&i===e.id,l=a(e),u=ex(e.rank),d=_8(e.rank),f=e.stars>=5,p=f&&e.rank>=7,m=f&&e.rank<7,h=o?K.danger:s||c?K.success:u,g=s||c||o,_=o?sx(K.danger,.15):s||c?sx(K.success,.15):K.card,v=f?u:sx(u,.55),y=f?function(e,t,n){let r=n?_8(e.rank):`5★ TIER REACHED`;return`
    <div class="five-star-cue" style="--cue-bg:${n?sx(t,.22):sx(K.rank,.2)};--cue-border:${n?t:K.rank};--cue-color:${n?t:K.rank}">
      ${r}
    </div>
  `}(e,u,p):function(e,t,n){return`<div class="star-socket-row">${Array.from({length:5},(e,r)=>`<span class="star-socket ${r<t?`filled`:`empty`}" style="--star-color:${n}">★</span>`).join(``)}</div>`}(e.rank,e.stars,u),b=m?function(e,t){return`
    <div class="ascension-cue" style="color:${t}">ASCEND TO ${_8(Math.max(1,e+1)).toUpperCase()}</div>
  `}(e.rank,u):``;return`
    <div class="beast-card ${g?`glow-border`:``}" data-beast-id="${e.id}" style="--border-color:${h};--card-bg:${_};--top-accent:${v};--rank-color:${u}">
      <div class="beast-card-top-accent"></div>
      <div class="beast-card-body">
        <div class="beast-card-left">
          <div class="beast-card-name-row">
            <div class="beast-name">${e.name.toUpperCase()}</div>
            <div class="beast-rank-badge" style="--rank-color:${u}">${d}</div>
            <div class="beast-level-badge">LVL ${e.lvl}</div>
          </div>
          <div class="beast-trait-row" style="--rank-color:${u}">${e.trait.toUpperCase()} · ${e.element.toUpperCase()}</div>
          <div class="beast-stars-row">
            ${y}
            <div class="beast-xp-text">XP: ${W(e.xp)}/${W(function(e){return Math.floor(50*1.25**(e-1))}(e.lvl))}</div>
          </div>
          ${b}
        </div>
        <div class="beast-card-right">
          <div class="beast-dps" style="color:${f?u:K.success}">${W(l)} DPS</div>
          <div class="beast-hp">HP ${W(e.hp)}/${W(e.maxHp)}</div>
          ${t?`
            <div class="beast-salvage-value" style="color:${o?K.danger:K.textDisabled}">
              +${W(rx(e))} BONE · +${W(50*Math.max(1,e.stars)*Math.max(1,e.rank))} CR
            </div>
          `:``}
        </div>
      </div>
    </div>
  `}(e,l,u,s,c)).join(``),C=function(e){let{beasts:t,salvageMode:n,salvageIds:r,salvageTargets:i,selectedBeast1:a,selectedBeast2:o,onToggleSalvageMode:s,onSelectAllSalvage:c,onConfirmSalvage:l,onMergeBeasts:u,onAutoFuseBeasts:d}=e,f=t.find(e=>e.id===a),p=t.find(e=>e.id===o),m=!n&&f!=null&&p!=null&&f.name===p.name&&f.rank===p.rank&&f.stars===p.stars&&!(f.rank>=7&&f.stars>=5),h=i.length>0,g=r.size===t.length?`CLEAR`:`SELECT ALL`;return`
    <div class="beast-actions">
      <button class="btn-salvage-mode" data-action="toggle-salvage">${n?`CANCEL SALVAGE MODE`:`SALVAGE BEASTS`}</button>
      ${n?`
        <div class="salvage-mode-actions">
          <button class="btn-salvage-select-all" data-action="select-all-salvage">${g}</button>
          <button class="btn-salvage-confirm" data-action="confirm-salvage" ${h?``:`disabled`}>
            ${h?`SALVAGE ${i.length} (+${W(function(e){let t=0;for(let n of e)t=ix(t,rx(n));return t}(i))} BONE)`:`SELECT BEASTS TO SALVAGE`}
          </button>
        </div>
      `:``}
      <button class="btn-merge-beasts" data-action="merge-beasts" ${m?``:`disabled`}>
        ${m?f.stars>=5?`MERGING (EVOLVES TO ${_8(f.rank+1).toUpperCase()}!)`:`MERGING (+★)`:`MERGING`}
      </button>
    </div>
  `}({beasts:t.beasts,salvageMode:l,salvageIds:u,salvageTargets:d,selectedBeast1:s,selectedBeast2:c,onToggleSalvageMode:h,onSelectAllSalvage:g,onConfirmSalvage:_,onMergeBeasts:v,onAutoFuseBeasts:y});return`
    <div class="beasts-tab">
      <div class="beasts-header-info">
        <div class="beasts-header-row">
          <div class="beasts-header-title">COMPANION BEAST ROSTER</div>
          <div class="beasts-header-sub">${t.beasts.length}/${ax} ACTIVE · ${W(r)} DPS</div>
        </div>
        <div class="beasts-rank-filters">
          ${b}
        </div>
        <div class="beasts-sort-row">
          <div class="beasts-sort-chips">
            ${x}
          </div>
          <button class="btn-auto-fuse" data-action="auto-fuse">FUSE DUPLICATES</button>
        </div>
      </div>
      ${S}
      ${C}
    </div>
  `}({beasts:n,filteredBeasts:d,totalBeastDps:i,selectedRankFilter:u,beastSort:e.beastSort,selectedBeast1:e.selectedBeast1,selectedBeast2:e.selectedBeast2,salvageMode:e.salvageMode,salvageIds:e.salvageIds,salvageTargets:f,onSelectRankFilter:e.onSelectRankFilter,onSetBeastSort:e.onSetBeastSort,onSelectBeast:e.onSelectBeast,onToggleSalvageMode:e.onToggleSalvageMode,onSelectAllSalvage:e.onSelectAllSalvage,onConfirmSalvage:e.onConfirmSalvage,onMergeBeasts:e.onMergeBeasts,onAutoFuseBeasts:e.onAutoFuseBeasts}):``}
        ${e.activeSubTab===`UNDEAD`?function(e){let{necro:t,aggregatedArmy:n,minionTypes:r,totalMinions:i,roomRemaining:a,onSummonMinion:o,onBatchSummonMinion:s}=e;return`
    <div class="necro-tab">
      
    <div class="necro-roster-header">
      <div class="necro-title">UNDEAD REANIMATION CORPS</div>
      <div class="necro-readouts">
        <div class="necro-readout">${i}/${cx} MINIONS ACTIVE</div>
        <div class="necro-readout">${W(t.boneEssence)} BONE ESSENCE</div>
      </div>
    </div>
  
      ${n.length===0?`
      <div class="necro-roster-empty">
        <div class="necro-empty-card">
          <div class="necro-empty-text">NO UNDEAD MINIONS ACTIVE · PERFORM REANIMATION RITUALS BELOW</div>
        </div>
      </div>
    `:n.map(e=>function(e){let t=1+Math.max(0,e.lvl-1)*.2,n=e.dps*e.count*t;return`
    <div class="necro-minion-card">
      <div class="necro-minion-left">
        <div class="necro-minion-name">${e.type.toUpperCase()} (x${e.count})</div>
        <div class="necro-minion-meta">LVL ${e.lvl} · Absorption: +${W(e.soak*e.count)} DEF</div>
      </div>
      <div class="necro-minion-dps">+${W(n)} DPS</div>
    </div>
  `}(e)).join(``)}
      
    <div class="necro-rituals-panel">
      <div class="sci-fi-panel-title">REANIMATION RITUALS (BATCH SPAWN)</div>
      <div class="sci-fi-panel-tag">Bone Essence: ${W(t.boneEssence)}</div>
      <div class="necro-rituals-list">
        ${r.map(([e,n,r])=>function(e,t,n,r,i,a,o){let s=t>0?Math.min(Math.floor(r/t),i):0,c=[1,10,50].map(n=>`
      <button class="btn-necro-summon" data-type="${e}" data-qty="${n}" ${r>=t*n&&i>=n?``:`disabled`}>
        +${n}
      </button>
    `).join(``),l=s>0,u=l?`MAX (${s})`:`MAX`;return`
    <div class="necro-minion-ritual">
      <div class="necro-ritual-card">
        <div class="necro-ritual-header">
          <div class="necro-ritual-left">
            <div class="necro-ritual-name">${e.toUpperCase()}</div>
            <div class="necro-ritual-desc">${n}</div>
          </div>
          <div class="necro-ritual-cost">${W(t)} ea</div>
        </div>
        <div class="necro-batch-buttons">
          ${c}
          <button class="btn-necro-max" data-type="${e}" data-qty="${s}" ${l?``:`disabled`}>
            ${u}
          </button>
        </div>
      </div>
    </div>
  `}(e,n,r,t.boneEssence,a,o,s)).join(``)}
      </div>
    </div>
  
    </div>
  `}({necro:r,aggregatedArmy:m,minionTypes:p,totalMinions:s,roomRemaining:l,onSummonMinion:e.onSummonMinion,onBatchSummonMinion:e.onBatchSummonMinion}):``}
        ${e.activeSubTab===`UPGRADES`?function(e){let{state:t,beasts:n,necro:r,onUpgradeDiscipline:i}=e;return`
    <div class="upgrades-tab">
      
    <div class="genesis-upg-section">
      <div class="sci-fi-panel-title">COMPANION BEAST ENHANCEMENTS</div>
      <div class="sci-fi-panel-tag">Credits: ${W(t.player.gold)}</div>
      <div class="upg-list">
        ${n.upgrades.map(e=>dx(e,t.player.gold,`GOLD`,K.success,i,`BEAST`)).join(``)}
      </div>
    </div>
  
      
    <div class="genesis-upg-section">
      <div class="sci-fi-panel-title">NECROMANTIC SOUL UPGRADES</div>
      <div class="sci-fi-panel-tag">Bone Essence: ${W(r.boneEssence)}</div>
      <div class="upg-list">
        ${r.upgrades.map(e=>dx(e,r.boneEssence,`BONE`,K.diamonds,i,`NECRO`)).join(``)}
      </div>
    </div>
  
    </div>
  `}({state:t,beasts:n,necro:r,onUpgradeDiscipline:e.onUpgradeDiscipline}):``}
      </div>
    </div>
  `}({state:e,activeSubTab:$?.activeSubTab??`BEASTS`,selectedRankFilter:$?.selectedRankFilter??0,beastSort:$?.beastSort??{key:rv.DPS,ascending:!1},selectedBeast1:$?.selectedBeast1??null,selectedBeast2:$?.selectedBeast2??null,salvageMode:$?.salvageMode??!1,salvageIds:$?.salvageIds??new Set,onSelectSubTab:e=>this.onGenesisSubTab(e),onSelectRankFilter:e=>this.onGenesisRankFilter(e),onSetBeastSort:e=>this.onGenesisBeastSort(e),onSelectBeast:e=>this.onGenesisSelectBeast(e),onToggleSalvageMode:()=>this.onGenesisToggleSalvage(),onSelectAllSalvage:()=>this.onGenesisSelectAllSalvage(),onConfirmSalvage:()=>this.onGenesisConfirmSalvage(),onMergeBeasts:(e,t)=>this.onGenesisMerge(e,t),onAutoFuseBeasts:()=>this.onGenesisAutoFuse(),onSummonMinion:e=>this.onGenesisSummon(e),onBatchSummonMinion:(e,t)=>this.onGenesisBatchSummon(e,t),onUpgradeDiscipline:(e,t)=>this.onGenesisUpgrade(e,t)})}onGenesisSubTab(e){$||={},$.activeSubTab=e,this.render(this.engine.getState())}onGenesisRankFilter(e){$||={},$.selectedRankFilter=e,this.render(this.engine.getState())}onGenesisBeastSort(e){$||={},$.beastSort=e,this.render(this.engine.getState())}onGenesisSelectBeast(e){$||={};let t=$.selectedBeast1,n=$.selectedBeast2;t==null?$.selectedBeast1=e:n==null&&e!==t?$.selectedBeast2=e:($.selectedBeast1=null,$.selectedBeast2=null),this.render(this.engine.getState())}onGenesisToggleSalvage(){$||={},$.salvageMode=!$.salvageMode,$.salvageIds=new Set,$.selectedBeast1=null,$.selectedBeast2=null,this.render(this.engine.getState())}onGenesisSelectAllSalvage(){$||={};let e=this.engine.getState(),t=new Set(e.beasts.beasts.map(e=>e.id));$.salvageIds.size===t.size?$.salvageIds=new Set:$.salvageIds=t,this.render(this.engine.getState())}onGenesisConfirmSalvage(){$||={};let e=this.engine.getState(),t=Array.from($.salvageIds);for(let n of t){let t=e.beasts.beasts.find(e=>e.id===n);t&&(e.player.gold=e.player.gold+this.goldFor(t),e.necro.boneEssence=e.necro.boneEssence+this.bonesFor(t),e.beasts.beasts=e.beasts.beasts.filter(e=>e.id!==n))}$.salvageIds=new Set,this.render(this.engine.getState())}bonesFor(e){return Math.max(1,+e.stars),(5+3*Math.max(1,e.rank))*2**Math.max(0,Math.min(30,e.stars-1))}goldFor(e){return 50*Math.max(1,e.stars)*Math.max(1,e.rank)}onGenesisMerge(e,t){$||={};let n=this.engine.getState(),r=n.beasts.beasts.find(t=>t.id===e),i=n.beasts.beasts.find(e=>e.id===t);if(r&&i&&r.name===i.name&&r.rank===i.rank&&r.stars===i.stars){let a=r.stars>=5,o=Math.min(5,r.stars+1),s=a?Math.min(7,r.rank+1):r.rank,c={...r,id:r.id,stars:o,rank:s,lvl:Math.min(100,r.lvl+i.lvl),xp:Math.min(1e12,r.xp+i.xp),dps:r.dps+i.dps,hp:r.hp+i.hp,maxHp:r.maxHp+i.maxHp};n.beasts.beasts=n.beasts.beasts.filter(n=>n.id!==e&&n.id!==t),n.beasts.beasts.push(c)}$.selectedBeast1=null,$.selectedBeast2=null,this.render(this.engine.getState())}onGenesisAutoFuse(){let e=this.engine.getState().beasts.beasts,t=new Map;for(let n of e){let e=`${n.name}|${n.rank}|${n.stars}`,r=t.get(e)??[];r.push(n),t.set(e,r)}let n=[];for(let[,e]of t)for(let t=0;t+1<e.length;t+=2)n.push([e[t].id,e[t+1].id]);for(let[e,t]of n)this.onGenesisMerge(e,t);this.render(this.engine.getState())}onGenesisSummon(e){let t=this.engine.getState();t.necro.boneEssence>=10&&t.necro.army.length<500&&(t.necro.boneEssence-=10,t.necro.army.push({id:`minion_${e}_${Date.now()}`,type:e,count:1,lvl:1,dps:4,soak:15})),this.render(this.engine.getState())}onGenesisBatchSummon(e,t){let n=this.engine.getState(),r=10*t;n.necro.boneEssence>=r&&n.necro.army.length+t<=500&&(n.necro.boneEssence-=r,n.necro.army.push({id:`minion_${e}_${Date.now()}`,type:e,count:t,lvl:1,dps:4,soak:15})),this.render(this.engine.getState())}onGenesisUpgrade(e,t){let n=this.engine.getState(),r=(e===`BEAST`?n.beasts:n.necro).upgrades.find(e=>e.id===t);r&&(e===`BEAST`?n.player.gold:n.necro.boneEssence)>=r.baseCost&&r.rank<r.maxRank&&(e===`BEAST`?n.player.gold-=r.baseCost:n.necro.boneEssence-=r.baseCost,r.rank+=1),this.render(this.engine.getState())}bindShellTabs(e){(function(e,t,n,r,i){e&&(sv.bind(e,t),uy(e,{scanlinesEnabled:!0,particlesEnabled:!0,soundEnabled:!0,onToggleSound:()=>{},onBootComplete:e=>{}}),ov.bind(e,{onOpenSettings:n??(()=>{}),onToggleSound:r??(()=>{}),onToggleScanline:i??(()=>{})}))})(this.container,e=>this.setActiveTab(e),()=>{this.settingsDialog&&this.settingsDialog.open()},()=>{let e=this.engine.getState();e.automation.soundEnabled=!e.automation.soundEnabled,this.render(e)},()=>{let e=this.engine.getState();e.automation.scanlineEffectsEnabled=!e.automation.scanlineEffectsEnabled,this.render(e)});let t=()=>this.engine.getState();uy(this.container,{scanlinesEnabled:e.automation.scanlineEffectsEnabled,particlesEnabled:e.automation.particleEffectsEnabled,soundEnabled:e.automation.soundEnabled,onToggleSound:()=>{let e=t();e.automation.soundEnabled=!e.automation.soundEnabled,this.render(e)},onBootComplete:e=>{let n=t();n.meta.hasCompletedBootSequence=!0,n.meta.playerName=e,this.render(n)}})}settingsDialog=null;onForgeUpgradeDiscipline(e,t){this.onHarvestUpgradeDiscipline(e,t)}onHarvestUpgradeDiscipline(e,t){let n=this.engine.getState(),r=iS.ARMORY,i=e===iS.ARMORY?e:r;if(i===iS.ARMORY){let e=n.armory.upgrades.find(e=>e.id===t);if(!e||e.rank>=e.maxRank)return;let r=Math.floor(e.baseCost*e.costMultiplier**+Math.max(0,e.rank));if(n.player.gold<r)return;n.player.gold-=r,e.rank+=1,this.render(n)}else if(i===iS.HARVEST){let e=n.harvest.upgrades.find(e=>e.id===t);if(!e||e.rank>=e.maxRank)return;let r=Math.floor(e.baseCost*e.costMultiplier**+Math.max(0,e.rank));if(n.player.gold<r)return;n.player.gold-=r,e.rank+=1,this.render(n)}else if(i===iS.HERBLORE){let e=n.armory.upgrades.find(e=>e.id===t);if(!e||e.rank>=e.maxRank)return;let r=Math.floor(e.baseCost*e.costMultiplier**+Math.max(0,e.rank));if(n.player.gold<r)return;n.player.gold-=r,e.rank+=1,this.render(n)}}onForgeCraftEquipment(e,t,n,r,i,a){let o=(so[t]??[]).find(e=>e.tier===n&&e.reqBar===r&&e.reqQty===a);o&&(this.engine.craftEquipment(o),this.render(this.engine.getState()))}bindEvents(e){let t=this.engine,n=()=>t.getState(),r=()=>this.render(n());this.container.querySelectorAll(`#tabContent > [data-tab-panel]`).forEach(e=>{e.classList.toggle(`active`,e.dataset.tabPanel===this.activeTab)}),this.container.querySelectorAll(`[data-class-section]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.classSection;t&&t!==oS&&(oS=t,r())})}),this.container.querySelectorAll(`[data-class-nav]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.classNav;t&&t!==oS&&(oS=t,r())})}),this.container.querySelectorAll(`[data-combat-nav]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=parseInt(e.dataset.combatNav??`0`,10);t!==0&&this.engine.navStage(t),r()})}),this.container.querySelectorAll(`[data-action='log-filter']`).forEach(e=>{e.addEventListener(`click`,()=>{oC=e.dataset.logFilter??`all`,r()})});let i=this.container.querySelector(`[data-log-search]`);i&&(i.value=sC,i.addEventListener(`input`,()=>{let e=i.selectionStart??i.value.length;sC=i.value,r();let t=this.container.querySelector(`[data-log-search]`);t&&(t.focus(),t.setSelectionRange(e,e))})),this.container.querySelectorAll(`[data-action='log-search-clear']`).forEach(e=>{e.addEventListener(`click`,()=>{sC=``,r()})}),this.container.querySelectorAll(`[data-action='log-clear']`).forEach(e=>{e.addEventListener(`click`,()=>{this.engine.clearLogs(),r()})}),this.container.querySelectorAll(`[data-action='log-copy']`).forEach(e=>{e.addEventListener(`click`,()=>{let e=u2(n().logs,oC,sC).map(e=>`#${e.id} [${e.type}] ${e.text}`);navigator.clipboard?.writeText(e.join(`
`)),cC=`COPIED`,r(),window.setTimeout(()=>{cC===`COPIED`&&(cC=``,r())},1600)})}),this.container.querySelectorAll(`[data-combat-jump]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.combatJump??``;aC=t,r(),document.getElementById(`combat-section-`+t)?.scrollIntoView({behavior:`smooth`,block:`start`})})}),this.container.querySelectorAll(`[data-combat-open-map]`).forEach(e=>{e.addEventListener(`click`,()=>{iC=!0,r()})}),this.container.querySelectorAll(`[data-combat-close-map]`).forEach(e=>{e.addEventListener(`click`,()=>{iC=!1,r()})}),this.container.querySelectorAll(`[data-combat-jump-to]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=parseInt(e.dataset.combatJumpTo??`0`,10);t>0&&this.engine.setStage(t),iC=!1,r()})}),this.container.querySelectorAll(`[data-combat-auto]`).forEach(e=>{e.addEventListener(`click`,()=>{this.engine.toggleAutoAdvance(),r()})}),this.container.querySelectorAll(`[data-combat-weapon]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.combatWeapon;t&&this.engine.selectActiveWeapon(t),r()})}),this.container.querySelectorAll(`[data-combat-talent]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.combatTalent;t&&this.engine.activateTalent(t),r()})}),this.container.querySelectorAll(`[data-combat-potion-use]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=n(),i=(e.dataset.combatPotionUse===`mp`?`mp`:`hp`)==`mp`?t.potionSettings.selectedMpPotion:t.potionSettings.selectedHpPotion;this.engine.usePotionByName(i),r()})}),this.container.querySelectorAll(`[data-combat-potion-select]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.combatPotionSelect===`mp`?`mp`:`hp`,n=e.dataset.potionName;n&&(t===`mp`?this.engine.selectMpPotion(n):this.engine.selectHpPotion(n),r())})}),this.container.querySelectorAll(`[data-combat-threshold]`).forEach(e=>{e.addEventListener(`click`,()=>{let[t,n]=(e.dataset.combatThreshold??``).split(`:`),i=parseInt(n??`0`,10);t===`mp`?this.engine.setMpAutoThreshold(i):this.engine.setHpAutoThreshold(i),r()})}),this.container.querySelectorAll(`[data-combat-open-slayer]`).forEach(e=>{e.addEventListener(`click`,()=>{oS=`SLAYER`,this.activeTab=`class`,r()})}),this.container.querySelectorAll(`button[data-sub-tab]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.subTab;t&&this.onGenesisSubTab(t)})}),this.container.querySelectorAll(`button[data-rank-filter]`).forEach(e=>{e.addEventListener(`click`,()=>{this.onGenesisRankFilter(parseInt(e.dataset.rankFilter??`0`,10))})}),this.container.querySelectorAll(`button[data-sort-chip]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.sortChip??``,n=$&&$.beastSort||{key:`DPS`,ascending:!1};t===`▲`?this.onGenesisBeastSort({...n,ascending:!0}):t===`▼`?this.onGenesisBeastSort({...n,ascending:!1}):this.onGenesisBeastSort({...n,key:t})})}),this.container.querySelectorAll(`[data-beast-id]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.beastId;if(t){if($?.salvageMode){let e=new Set($.salvageIds??[]);e.has(t)?e.delete(t):e.add(t),$.salvageIds=e,r()}else this.onGenesisSelectBeast(t)}})}),this.container.querySelectorAll(`button[data-action]`).forEach(e=>{let t=e.dataset.action;t&&[`auto-fuse`,`toggle-salvage`,`select-all-salvage`,`confirm-salvage`,`merge-beasts`].includes(t)&&e.addEventListener(`click`,()=>{switch(t){case`auto-fuse`:this.onGenesisAutoFuse();break;case`toggle-salvage`:this.onGenesisToggleSalvage();break;case`select-all-salvage`:this.onGenesisSelectAllSalvage();break;case`confirm-salvage`:this.onGenesisConfirmSalvage();break;case`merge-beasts`:$?.selectedBeast1&&$?.selectedBeast2&&this.onGenesisMerge($.selectedBeast1,$.selectedBeast2)}})}),this.container.querySelectorAll(`button[data-type][data-qty]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.type??``,n=parseInt(e.dataset.qty??`1`,10);!t||n<=0||(n===1?this.onGenesisSummon(t):this.onGenesisBatchSummon(t,n))})}),this.container.querySelectorAll(`button[data-category][data-upg-id]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.category??``,n=e.dataset.upgId??``;t&&n&&this.onGenesisUpgrade(t,n)})}),this.container.querySelectorAll(`.arsenal-tab-btn`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.tab??``;t&&(e.closest(`.arsenal-gear-sub-tabs`)?nC=t:(tC=t,nC=`ALL`),rC=null,r())})}),this.container.querySelectorAll(`[data-arsenal-panel] .tile-btn-inspect`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.slot;t&&(rC=t,r())})}),this.container.querySelectorAll(`[data-arsenal-panel] .tile-btn-unequip`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.id;t&&(this.engine.unequipItem(t),r())})}),this.container.querySelectorAll(`[data-arsenal-panel] .tile-btn-sell`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.id;t&&(this.engine.sellItem(t,1),r())})}),this.container.querySelectorAll(`[data-arsenal-panel] .tile-btn-merge`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.id;t&&(this.engine.mergeEquipment(t),r())})}),this.container.querySelectorAll(`[data-arsenal-panel] .tile-btn-use`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.id;t&&(this.engine.usePotion(t),r())})}),this.container.querySelectorAll(`[data-arsenal-panel] .tile-btn-test`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.slot;t&&(this.engine.selectActiveWeapon(t),r())})}),this.container.querySelectorAll(`[data-arsenal-inspect-action]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.arsenalInspectAction,n=rC;if(t===`close`||!n){rC=null,r();return}let i=this.engine.getState().inventory.find(e=>e.slot===n);i&&(t===`unequip`?this.engine.unequipItem(i.id):t===`sell`?this.engine.sellItem(i.id,1):t===`use`&&this.engine.usePotion(i.id)),rC=null,r()})});let a=document.getElementById(`navForward`),o=document.getElementById(`navBack`),s=document.getElementById(`toggleAuto`);if(a&&(a.onclick=()=>{this.engine.navStage(1),r()}),o&&(o.onclick=()=>{this.engine.navStage(-1),r()}),s&&s.addEventListener(`click`,()=>{this.engine.toggleAutoAdvance(),r()}),document.querySelectorAll(`[data-speed]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=parseInt(e.dataset.speed??`1`,10);this.engine.setCombatSpeed(t),r()})}),document.querySelectorAll(`[data-talent]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.talent??``;this.engine.activateTalent(t),r()})}),document.querySelectorAll(`[data-node]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=n(),i=e.dataset.node??``,a=t.training.nodes.find(e=>e.id===i);a&&!a.maxed&&t.player.gold>=a.costGold&&(this.engine.trainNode(i),r())})}),document.querySelectorAll(`[data-bulk-train]`).forEach(e=>{e.addEventListener(`click`,()=>{n();let t=e.dataset.bulkTrain??``,i=parseInt(e.dataset.bulkCount??`1`,10);this.engine.trainNodeBulk(t,i),r()})}),document.querySelectorAll(`[data-smelt-ore]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.smeltOre??``;this.engine.selectSmeltingOre(t),r()})}),document.querySelectorAll(`[data-start-smelt]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=parseInt(e.dataset.startSmelt??`1`,10),i=n();this.engine.startSmelting(t,i.automation.autoBarUsagePct),r()})}),document.querySelectorAll(`[data-merge-tier]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=parseInt(e.dataset.mergeTier??`1`,10),i=parseInt(e.dataset.mergeQty??`1`,10),a=n();this.engine.mergeBars(t,i,a.automation.autoBarUsagePct),r()})}),document.querySelectorAll(`[data-buy-forge-upgrade]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.buyForgeUpgrade??``;this.engine.buyForgeUpgrade(t),r()})}),document.querySelectorAll(`[data-upgrade-discipline]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.upgradeDiscipline??``;this.onForgeUpgradeDiscipline(iS.ARMORY,t)})}),document.querySelectorAll(`[data-auto-smelt]`).forEach(e=>{e.addEventListener(`click`,()=>{let e=n();this.engine.setAutoSmelt(!e.forge.autoSmelt),r()})}),document.querySelectorAll(`[data-auto-merge]`).forEach(e=>{e.addEventListener(`click`,()=>{let e=n();this.engine.setAutoMerge(!e.forge.autoMerge),r()})}),document.querySelectorAll(`[data-auto-craft]`).forEach(e=>{e.addEventListener(`click`,()=>{let e=n();this.engine.setAutoCraft(!e.forge.autoCraft),r()})}),document.querySelectorAll(`[data-set-auto-craft-tier]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=parseInt(e.dataset.setAutoCraftTier??`1`,10),i=n();this.engine.setAutoCraftTier(i.forge.autoCraftTier+t),r()})}),document.querySelectorAll(`[data-auto_bar_usage]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=parseInt(e.dataset.autoBarUsage??`100`,10);this.engine.setAutoBarUsage(t),r()})}),document.querySelectorAll(`[data-merge_bar_usage]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=parseInt(e.dataset.mergeBarUsage??`100`,10);this.engine.setAutoBarUsage(t),r()})}),document.querySelectorAll(`[data-forge-section]`).forEach(e=>{e.addEventListener(`click`,()=>{sS.activeSection=e.dataset.forgeSection??`SMELTING`,this.render(this.engine.getState())})}),document.querySelectorAll(`[data-forge-category]`).forEach(e=>{e.addEventListener(`click`,()=>{sS.activeCategory=e.dataset.forgeCategory??`ALL`,this.render(this.engine.getState())})}),document.querySelectorAll(`[data-tier-ordinal]`).forEach(e=>{e.addEventListener(`click`,()=>{sS.selectedTierOrdinal=parseInt(e.dataset.tierOrdinal??`1`,10),this.render(this.engine.getState())})}),document.querySelectorAll(`[data-bracket]`).forEach(e=>{e.addEventListener(`click`,()=>{sS.selectedBracket=e.dataset.bracket??``,this.render(this.engine.getState())})}),document.querySelectorAll(`[data-craft-equipment]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=(e.dataset.craftEquipment??``).split(`|`);if(t.length!==5)return;let n=t[0],r=parseInt(t[1],10),i=t[2],a=t[3],o=parseInt(t[4],10);this.onForgeCraftEquipment(void 0,n,r,i,a,o)})}),document.querySelectorAll(`[data-craft-highest]`).forEach(e=>{e.addEventListener(`click`,()=>{this.engine.craftHighestPossible(),this.render(this.engine.getState())})}),document.querySelectorAll(`[data-auto-forge-tier]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=parseInt(e.dataset.autoForgeTier??`1`,10);this.engine.setAutoCraftTier(t),this.render(this.engine.getState())})}),document.querySelectorAll(`[data-harvest-activity]`).forEach(e=>{e.addEventListener(`click`,()=>{cS=e.dataset.harvestActivity??`FARMING`,this.render(this.engine.getState())})}),document.querySelectorAll(`[data-harvest-auto-collect]`).forEach(e=>{e.addEventListener(`click`,()=>{this.engine.toggleAutoCollect(),this.render(this.engine.getState())})}),document.querySelectorAll(`[data-harvest-plot]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=parseInt(e.dataset.harvestPlot??`0`,10);this.engine.harvestPlot(t),this.render(this.engine.getState())})}),document.querySelectorAll(`[data-harvest-plot-queue]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=parseInt(e.dataset.harvestPlotQueue??`0`,10);this.engine.togglePlotAutoQueue(t),this.render(this.engine.getState())})}),document.querySelectorAll(`[data-mine-vein]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=parseInt(e.dataset.mineVein??`0`,10);this.engine.mineVein(t),this.render(this.engine.getState())})}),document.querySelectorAll(`[data-mine-vein-queue]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=parseInt(e.dataset.mineVeinQueue??`0`,10);this.engine.toggleVeinAutoQueue(t),this.render(this.engine.getState())})}),document.querySelectorAll(`[data-settings-tab]`).forEach(e=>{e.addEventListener(`click`,()=>{lS=e.dataset.settingsTab??`SYSTEM`,this.render(this.engine.getState())})}),document.querySelectorAll(`[data-settings-action]`).forEach(e=>{e.addEventListener(`click`,()=>{if(e.disabled)return;let t=e.dataset.settingsAction??``,n=e.dataset.settingsValue??``,r=this.engine.getState(),i=!0;switch(t){case`open-priority-tab`:{let e=Date.now(),t=tf(r.dailyLogin,e)||nf(r.dailyLogin,e),n=r.achievements.filter(e=>e.isUnlocked&&!e.isClaimed).length,i=[...r.quests.daily.quests,...r.quests.weekly.quests,...r.quests.monthly.quests,...r.quests.repeated].filter(e=>e.isMet&&!e.isClaimed).length;lS=t?g3.DAILY:i>0?g3.QUESTS:n>0?g3.ACHIEVEMENTS:g3.SYSTEM;break}case`toggle-module`:{let e=uS[n]??n===`automation`;uS={...uS,[n]:!e};break}case`select-theme`:window.alert(`Theme switching is not ported yet; the current palette is locked.`),i=!1;break;case`select-playstyle`:{let e=ab.find(e=>e.id===n.toLowerCase());e&&(r.automation=ob(r.automation,e));break}case`request-background-toggle`:r.automation.runInBackground=!r.automation.runInBackground;break;case`toggle-auto-equip`:this.engine.toggleAutoEquipBestGear();break;case`toggle-sound`:r.automation.soundEnabled=!r.automation.soundEnabled;break;case`set-craft-usage`:r.automation.craftMaterialUsagePct=Math.max(0,Math.min(100,Number(n)));break;case`set-master-volume`:r.automation.masterVolumePct=Math.max(0,Math.min(100,Number(n)));break;case`set-sfx-volume`:r.automation.sfxVolumePct=Math.max(0,Math.min(100,Number(n)));break;case`toggle-celebrations`:r.automation.celebrationSoundsEnabled=!r.automation.celebrationSoundsEnabled;break;case`set-animation-speed`:r.automation.animationSpeedPct=Math.max(0,Math.min(200,Number(n)));break;case`toggle-shake`:r.automation.screenShakeEnabled=!r.automation.screenShakeEnabled;break;case`toggle-particles`:r.automation.particleEffectsEnabled=!r.automation.particleEffectsEnabled;break;case`toggle-scanlines`:r.automation.scanlineEffectsEnabled=!r.automation.scanlineEffectsEnabled;break;case`toggle-reduced-motion`:r.automation.reducedMotion=!r.automation.reducedMotion;break;case`toggle-haptics`:r.automation.hapticsEnabled=!r.automation.hapticsEnabled;break;case`toggle-adaptive-quality`:r.automation.adaptiveQualityEnabled=!r.automation.adaptiveQualityEnabled;break;case`toggle-battery-saver`:r.automation.batterySaverEnabled=!r.automation.batterySaverEnabled;break;case`toggle-battery-auto`:r.automation.batterySaverAuto=!r.automation.batterySaverAuto;break;case`set-battery-threshold`:r.automation.batterySaverThresholdPct=Math.max(0,Math.min(100,Number(n)));break;case`apply-power-profile`:r.automation.batterySaverProfile=n;break;case`set-autosave`:r.automation.autosaveIntervalSec=Math.max(1,Number(n));break;case`fight-promotion`:r.player.currentFloor>=r.promotion.requiredFloor&&r.player.currentFloor++;break;case`export-save`:this.onSettingsExportSave(),i=!1;break;case`import-save`:this.onSettingsImportSave();break;case`reset-save`:this.onSettingsResetGame();break;case`copy-telemetry`:{let e=JSON.stringify({copiedAt:new Date().toISOString(),player:r.player,automation:r.automation,promotion:r.promotion,lifetime:r.lifetime},null,2);navigator.clipboard?.writeText(e),window.alert(`Telemetry snapshot copied to the clipboard.`);break}case`select-daily-track`:dS=n===`CALENDAR`?`CALENDAR`:`SPRINT`;break;case`inspect-daily-day`:fS=Math.max(1,Number(n));break;case`claim-daily`:this.engine.claimDailyLogin(n===`SPRINT`);break;case`claim-all-daily`:this.engine.claimAllDailyLogin();break;case`simulate-next-day`:this.engine.simulateNextDay();break;case`select-quest-period`:pS=n,mS=`ALL`;break;case`set-quest-filter`:mS=n;break;case`claim-quest`:this.engine.claimQuest(n);break;case`claim-all-quests`:this.engine.claimAllQuests(n);break;case`select-achievement-category`:hS=n||`ALL`;break;case`set-achievement-filter`:gS=n;break;case`claim-achievement`:this.onSettingsClaimAchievement(n);break;case`claim-all-achievements`:this.onSettingsClaimAllAchievements();break;case`sandbox-open-dialog`:_S=n||`create`;break;case`sandbox-dismiss`:_S=void 0;break;case`sandbox-enter`:case`sandbox-save-now`:case`sandbox-exit`:case`sandbox-copy-normal`:case`sandbox-delete`:window.alert(`Sandbox save-slot operations are not ported yet.`),i=!1;break;default:window.alert(`Unhandled settings action: ${t}`),i=!1}i&&this.render(this.engine.getState())})}),document.querySelectorAll(`[data-fight-promotion]`).forEach(e=>{e.addEventListener(`click`,()=>{let e=n();e.player.currentFloor>=e.promotion.requiredFloor&&(e.player.currentFloor++,this.render(e))})}),document.querySelectorAll(`[data-playstyle]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.playstyle??`ARMED`,r=n();t===`SILENT`&&(r.automation.runInBackground=!r.automation.runInBackground),t===`ARMED`&&(r.automation.autoEquipBestGear=!r.automation.autoEquipBestGear),t===`AUDIBLE`&&(r.automation.soundEnabled=!r.automation.soundEnabled),t===`REDUCED`&&(r.automation.reducedMotion=!r.automation.reducedMotion),this.render(r)})}),document.querySelectorAll(`[data-set-craft-usage]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=parseInt(e.dataset.setCraftUsage??`100`,10),r=n();r.automation.craftMaterialUsagePct=Math.max(0,Math.min(100,t)),this.render(r)})}),document.querySelectorAll(`[data-set-animation-speed]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=parseInt(e.dataset.setAnimationSpeed??`100`,10),r=n();r.automation.animationSpeedPct=Math.max(0,Math.min(100,t)),this.render(r)})}),document.querySelectorAll(`[data-set-master-volume]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=parseInt(e.dataset.setMasterVolume??`100`,10),r=n();r.automation.masterVolumePct=Math.max(0,Math.min(100,t)),this.render(r)})}),document.querySelectorAll(`[data-set-sfx-volume]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=parseInt(e.dataset.setSfxVolume??`100`,10),r=n();r.automation.sfxVolumePct=Math.max(0,Math.min(100,t)),this.render(r)})}),document.querySelectorAll(`[data-set-battery-threshold]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=parseInt(e.dataset.setBatteryThreshold??`20`,10),r=n();r.automation.batterySaverThresholdPct=Math.max(0,Math.min(100,t)),this.render(r)})}),document.querySelectorAll(`[data-apply-power-profile]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.applyPowerProfile??`BALANCED`,r=n();r.automation.batterySaverProfile=t,this.render(r)})}),document.querySelectorAll(`[data-set-autosave-interval]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=parseInt(e.dataset.setAutosaveInterval??`30`,10),r=n();r.automation.autosaveIntervalSec=Math.max(1,t),this.render(r)})}),document.querySelectorAll(`[data-export-save]`).forEach(e=>{e.addEventListener(`click`,()=>{this.onSettingsExportSave()})}),document.querySelectorAll(`[data-import-save]`).forEach(e=>{e.addEventListener(`click`,()=>{this.onSettingsImportSave()})}),document.querySelectorAll(`[data-reset-game]`).forEach(e=>{e.addEventListener(`click`,()=>{this.onSettingsResetGame()})}),document.querySelectorAll(`[data-claim-daily-sprint]`).forEach(e=>{e.addEventListener(`click`,()=>{this.engine.claimDailyLogin(!0),this.render(this.engine.getState())})}),document.querySelectorAll(`[data-claim-daily-calendar]`).forEach(e=>{e.addEventListener(`click`,()=>{this.engine.claimDailyLogin(!1),this.render(this.engine.getState())})}),document.querySelectorAll(`[data-claim-all-daily]`).forEach(e=>{e.addEventListener(`click`,()=>{this.engine.claimAllDailyLogin(),this.render(this.engine.getState())})}),document.querySelectorAll(`[data-simulate-next-day]`).forEach(e=>{e.addEventListener(`click`,()=>{this.engine.simulateNextDay(),this.render(this.engine.getState())})}),document.querySelectorAll(`[data-quest-period]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.questPeriod??`DAILY`;this.onSettingsQuestPeriodChange(t)})}),document.querySelectorAll(`[data-claim-quest]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.claimQuest??``;this.engine.claimQuest(t),this.render(this.engine.getState())})}),document.querySelectorAll(`[data-claim-all-quests]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.claimAllQuests??`DAILY`;this.engine.claimAllQuests(t),this.render(this.engine.getState())})}),document.querySelectorAll(`[data-claim-achievement]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.claimAchievement??``;this.onSettingsClaimAchievement(t)})}),document.querySelectorAll(`[data-claim-all-achievements]`).forEach(e=>{e.addEventListener(`click`,()=>{this.onSettingsClaimAllAchievements()})}),document.querySelectorAll(`[data-upgrade-discipline]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.upgradeDiscipline??``,n=e.dataset.upgradeCategory??iS.ARMORY;this.onHarvestUpgradeDiscipline(n,t)})}),document.querySelectorAll(`[data-train-node]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=n(),i=e.dataset.node??``,a=t.training.nodes.find(e=>e.id===i);a&&!a.maxed&&t.player.gold>=a.costGold&&(t.player.gold-=a.costGold,a.id===`luck_bonus`?a.level=Math.min(100,a.level+1):a.id===`speed_bonus`||a.id===`crit_bonus`||a.id===`xp_bonus`?a.level=Math.min(a.maxLevel,a.level+1):a.rank*1e6+a.level>=1e7?(a.rank=Math.min(10,a.rank+1),a.level=0):a.level++,r())})}),n().pendingCraftCelebration&&this.container.querySelectorAll(`[data-dismiss-kind='backdrop'], [data-action='dismiss-celebration'], [data-action='craft-dismiss'], [data-action='craft-confirm']`).forEach(e=>{e.onclick=()=>{this.engine.dismissCraftCelebration(),this.celebrationTimer!==null&&window.clearTimeout(this.celebrationTimer),this.celebrationTimer=null,this.celebrationSignature=null,r()}}),n().pendingOfflineLoot){let e=this.container.querySelector(`[data-action='claim-loot'], [data-action='offline-claim']`),i=this.container.querySelector(`[data-action='dismiss-loot']`);e&&(e.onclick=()=>{n().pendingOfflineLoot&&(t.claimOfflineLoot(),r())}),i&&(i.onclick=()=>{n(),t.dismissOfflineLoot(),r()})}let c=this.container.querySelector(`[data-settings-panel]`);c&&(c.innerHTML=e8({state:n(),activeSubTab:lS,onSelectSubTab:e=>{lS=e,this.render(this.engine.getState())},onExportSave:()=>this.onSettingsExportSave(),onImportSave:()=>this.onSettingsImportSave(),onResetGame:()=>this.onSettingsResetGame(),onClaimDailyLogin:e=>this.engine.claimDailyLogin(e),onClaimAllDailyLogin:()=>this.engine.claimAllDailyLogin(),onSimulateNextDay:()=>this.engine.simulateNextDay(),onClaimQuest:e=>this.engine.claimQuest(e),onClaimAllQuests:e=>this.engine.claimAllQuests(e),onClaimAchievement:e=>this.onSettingsClaimAchievement(e),onClaimAllAchievements:()=>this.onSettingsClaimAllAchievements(),onToggleAutoEquip:()=>{this.engine.toggleAutoEquipBestGear(),this.render(this.engine.getState())},onToggleRunInBackground:()=>{let e=this.engine.getState();e.automation.runInBackground=!e.automation.runInBackground,this.render(this.engine.getState())},onToggleSound:()=>{let e=this.engine.getState();e.automation.soundEnabled=!e.automation.soundEnabled,this.render(this.engine.getState())},onToggleReducedMotion:()=>{let e=this.engine.getState();e.automation.reducedMotion=!e.automation.reducedMotion,this.render(this.engine.getState())},onToggleHaptics:()=>{let e=this.engine.getState();e.automation.hapticsEnabled=!e.automation.hapticsEnabled,this.render(this.engine.getState())},onToggleAdaptiveQuality:()=>{},onSetCraftUsage:e=>{let t=this.engine.getState();t.automation.craftMaterialUsagePct=Math.max(0,Math.min(100,e)),this.render(this.engine.getState())},onSetMasterVolume:e=>{let t=this.engine.getState();t.automation.masterVolumePct=Math.max(0,Math.min(100,e)),this.render(this.engine.getState())},onSetSfxVolume:e=>{let t=this.engine.getState();t.automation.sfxVolumePct=Math.max(0,Math.min(100,e)),this.render(this.engine.getState())},onToggleCelebrationSounds:()=>{let e=this.engine.getState();e.automation.celebrationSoundsEnabled=!e.automation.celebrationSoundsEnabled,this.render(this.engine.getState())},onToggleScreenShake:()=>{let e=this.engine.getState();e.automation.screenShakeEnabled=!e.automation.screenShakeEnabled,this.render(this.engine.getState())},onToggleParticleEffects:()=>{let e=this.engine.getState();e.automation.particleEffectsEnabled=!e.automation.particleEffectsEnabled,this.render(this.engine.getState())},onToggleScanlineEffects:()=>{let e=this.engine.getState();e.automation.scanlineEffectsEnabled=!e.automation.scanlineEffectsEnabled,this.render(this.engine.getState())},onSetAnimationSpeed:e=>{let t=this.engine.getState();t.automation.animationSpeedPct=Math.max(0,Math.min(100,e)),this.render(this.engine.getState())},onToggleBatterySaver:()=>{let e=this.engine.getState();e.automation.batterySaverEnabled=!e.automation.batterySaverEnabled,this.render(this.engine.getState())},onToggleBatterySaverAuto:()=>{let e=this.engine.getState();e.automation.batterySaverAuto=!e.automation.batterySaverAuto,this.render(this.engine.getState())},onSetBatteryThreshold:e=>{let t=this.engine.getState();t.automation.batterySaverThresholdPct=Math.max(0,Math.min(100,e)),this.render(this.engine.getState())},onApplyPowerProfile:e=>{let t=this.engine.getState();t.automation.batterySaverProfile=e,this.render(this.engine.getState())},onSetAutosaveInterval:e=>{let t=this.engine.getState();t.automation.autosaveIntervalSec=Math.max(1,e),this.render(this.engine.getState())},systemExpanded:uS,dailySelectedTrack:dS,dailyInspectedDay:fS,dailyAllowSimulateNextDay:!0,questSelectedPeriod:pS,questStatusFilter:mS,achievementCategoryFilter:hS,achievementStatusFilter:gS,sandbox:{active:!1,exists:!1,summary:`SANDBOX BACKEND NOT PORTED`,dialog:_S}}));let l=this.container.querySelector(`[data-arsenal-panel]`);l&&(l.innerHTML=function(e){let t=e.state,n=tc(t),r=e.vaultTab??`GEAR`,i=e.gearSubTab??`ALL`,a=hy(`ARSENAL // OPERATIVE LOADOUT VAULT`,K.chrome,``,`
      <div class="arsenal-header-body">
        <div class="arsenal-vitals">
          ${py(`HEALTH (HP)`,c1(t.player.hp)+` / `+c1(n.maxHp),t.player.hp/Math.max(1,n.maxHp),K.hp)}
          ${py(`ENERGY SHIELD`,c1(t.player.shield)+` / `+c1(n.maxShield),t.player.shield/Math.max(1,n.maxShield),K.shield)}
          ${py(`MANA RESERVES`,c1(t.player.mana)+` / `+c1(n.maxMana),t.player.mana/Math.max(1,n.maxMana),K.mana)}
        </div>
        <div class="arsenal-meta">
          <span class="arsenal-meta-line">LV ${t.player.lvl} · FLOOR ${t.player.stageIndex+1} · ${W(u(t,n))} TRUE DPS</span>
          <span class="arsenal-meta-line">GEAR SCORE ${n.gearScore}</span>
        </div>
      </div>
    `,my),o=function(e,t,n,r){return`
    <div class="arsenal-tab-row">
      <div class="arsenal-vault-tabs">${[`GEAR`,`BREWS`,`MATS`,`ALL`].map(t=>a8(t,e===t,n)).join(``)}</div>
      <div class="arsenal-gear-sub-tabs">${[`ALL`,`RIFLE`,`SIDEARM`,`BLADE`,`HEAD`,`BODY`,`ARMS`,`LEGS`,`SUPPORT`].map(e=>a8(e,t===e,r)).join(``)}</div>
    </div>
  `}(r,i,t=>e.onSelectVaultTab?.(t),t=>e.onSelectGearSubTab?.(t)),s=function(e,t,n){let r=[],i=e.inventory;for(let e of i)n8(t,e)&&r8(n,e.slot)&&(t===`ALL`&&e.category===`Equipment`?r.push({kind:`stack`,stack:f8(e)}):t===`ALL`?r.push({kind:`item`,item:e}):t===`GEAR`&&e.category===`Equipment`?r.push({kind:`stack`,stack:f8(e)}):(t===`BREWS`&&e.category===`Potion`||t===`MATS`&&(e.category===`Resource`||e.category===`Trophy`))&&r.push({kind:`item`,item:e}));for(let t of[`Rifle`,`Sidearm`,`Blade`,`Visor`,`Vest`,`Grips`,`Pants`,`Rig`]){let n=e.inventory.find(e=>e.category===`Equipment`&&e.slot===t);r.push({kind:`worn`,slot:t,item:n??void 0})}return r}(t,r,i),c=s.filter(e=>e.kind===`stack`),l=new Set,d=new Set;for(let e of c){let t=e.stack??void 0;t&&(t.tier>=15&&l.add(t.id),t.count>=2&&d.add(t.id))}let f=function(e){return e.entries.length===0?`
      <div class="arsenal-grid-empty">
        <div class="arsenal-empty-card">
          <div class="arsenal-empty-text">${e.emptyMessage}</div>
        </div>
      </div>
    `:`<div class="arsenal-grid">${e.entries.map(t=>t.kind===`stack`?function(e,t,n){var r;if(!e)return``;let i=i8(`T${e.tier}`),a=e.canMerge?`tile-merge`:e.isBest?`tile-best`:`tile-tier`,o=e.isBest?`★`:e.isUpgrade?`▲`:e.stars>0?`${e.stars}★`:``,s=isNaN(e.count)?``:`${e.count}/3`;return`
    <div class="tile stack ${a}" data-key="${e.id}" data-tier="${e.tier}">
      <div class="tile-top-row">
        ${o?`<span class="tile-top-left-badge">${o}</span>`:``}
        <span class="tile-tier-badge">${i}</span>
      </div>
      <div class="tile-sprite-well">
        <span class="tile-sprite">${s8(e.slot,e.name,e.tier,e.stars)}</span>
      </div>
      <div class="tile-slot-label">${r=e.slot,t8[r]??r.toUpperCase()}</div>
      <div class="tile-progress">
        <span class="tile-progress-fill" style="width:${Math.min(100,e.count/3*100)}%"></span>
        <span class="tile-progress-label">${s}</span>
      </div>
      <div class="tile-actions">
        <button class="tile-btn tile-btn-inspect" data-slot="${e.slot}">INSPECT</button>
        ${e.canMerge?`<button class="tile-btn tile-btn-merge" data-id="${e.id}">MERGE</button>`:``}
        <button class="tile-btn tile-btn-unequip" data-id="${e.id}">UNEQUIP</button>
        <button class="tile-btn tile-btn-sell" data-id="${e.id}">SELL (${W(e.sellValue)} CR)</button>
      </div>
    </div>
  `}(t.stack,e.bestKeys,e.upgradeKeys):t.kind===`item`?function(e){let t=e.tier>0?`T${e.tier}`:``;return`
    <div class="tile item" data-id="${e.id}" data-tier="${e.tier}">
      <div class="tile-top-row">
        ${t?`<span class="tile-tier-badge">${t}</span>`:``}
      </div>
      <div class="tile-sprite-well">
        <span class="tile-sprite">${s8(e.slot,e.name,e.tier,e.stars)}</span>
      </div>
      <div class="tile-name">${e.name.toUpperCase()}</div>
      <div class="tile-progress">
        <span class="tile-progress-label">×${W(e.count)}</span>
      </div>
      <div class="tile-actions">
        <button class="tile-btn tile-btn-inspect" data-slot="${e.slot}">INSPECT</button>
        <button class="tile-btn tile-btn-sell" data-id="${e.id}">SELL (${W(e.sellValue)} CR)</button>
        ${e.category===`Potion`?`<button class="tile-btn tile-btn-use" data-id="${e.id}">USE</button>`:``}
      </div>
    </div>
  `}(t.item):t.kind===`worn`?function(e,t,n,r,i){let a=t!=null&&e===n,o=t?i8(`T${t.tier}`):``;return`
    <div class="tile worn ${t?a?`tile-held`:`tile-tier`:`tile-empty`}" data-slot="${e}">
      <div class="tile-top-row">
        ${t?`<span class="tile-tier-badge">${o}</span>`:``}
        ${a?`<span class="tile-held-badge">HELD</span>`:``}
      </div>
      <div class="tile-sprite-well">
        <span class="tile-sprite">${t?s8(t.slot,t.name,t.tier,t.stars):``}</span>
      </div>
      <div class="tile-slot-label">${t8[e]??e.toUpperCase()}</div>
      <div class="tile-actions">
        <button class="tile-btn tile-btn-inspect" data-slot="${e}">INSPECT</button>
        ${t?`<button class="tile-btn tile-btn-unequip" data-id="${t.id}">UNEQUIP</button>`:``}
        ${a?`<button class="tile-btn tile-btn-test" data-slot="${e}">TEST</button>`:``}
      </div>
    </div>
  `}(t.slot,t.item,e.activeWeaponSlot,e.onInspectSlot,e.onUnequipItem):``).filter(Boolean).join(``)}</div>`}({entries:s,bestKeys:l,upgradeKeys:d,activeWeaponSlot:t.player.activeWeaponSlot,emptyMessage:`NO ITEMS MATCH THIS VAULT FILTER.`,onTapStack:t=>{e.onEquipItem&&t&&e.onEquipItem(t.id)},onTapItem:t=>{e.onUseItem&&t&&e.onUseItem(t.id)},onInspectSlot:n=>{e.onInspectSlot&&e.onInspectSlot(n),d8(t,n)},onUnequipItem:t=>{e.onUnequipItem&&t&&e.onUnequipItem(t)}});return`
    <div class="arsenal-shell">
      ${a}
      <div class="arsenal-body">
        ${o}
        <div class="arsenal-section-title">${r===`GEAR`?`GEAR · ${i}`:r}</div>
        ${function(e){let t=e.inventory.filter(e=>e.category===`Equipment`&&!e.isEquipped);return t.length===0?`<div class='compare-empty'>No items to compare</div>`:`<div class="compare-section">${t.map(e=>{let t=`T${e.tier}`;return`
      <div class="compare-item">
        <div class="item-info">
          <span class="item-name">${e.name}</span>
          <span class="item-tier">${t}</span>
        </div>
        <div class="item-stats">
          <div>ATK: ${e.statDesc??`N/A`}</div>
          <div>Category: ${e.category}</div>
        </div>
      </div>
    `}).join(``)}</div>`}(t)}
        ${function(e){let t=e.inventory.filter(e=>e.isEquipped);return t.length===0?`<div class='empty-equipped'>No equipment equipped</div>`:`<div class="equipped-section">${t.map(e=>{let t=`T${e.tier}`;return`
      <div class="equipped-item">
        <div class="item-slot">${e.slot}</div>
        <div class="item-name">${e.name}</div>
        <div class="item-tier">${t}</div>
        <div class="item-stats">${e.statDesc??`N/A`}</div>
      </div>
    `}).join(``)}</div>`}(t)}
        ${f}
        ${function(e){return`<div class="worn-cards">${[`Rifle`,`Sidearm`,`Blade`,`Visor`,`Vest`,`Grips`,`Pants`,`Rig`].map(t=>e.inventory.find(e=>e.category===`Equipment`&&e.slot===t)).map(e=>{if(!e)return``;let t=`T${e.tier}`;return`
      <div class="worn-card ${e.isEquipped?`equipped`:``}" data-slot="${e.slot}">
        <div class="card-header">
          <span class="slot-label">${e.slot}</span>
          <span class="tier-badge">${t}</span>
        </div>
        <div class="card-body">
          <span class="item-name">${e.name}</span>
        </div>
      </div>
    `}).filter(e=>e!==``).join(``)}</div>`}(t)}
      </div>
      ${e.focusedSlot?d8(t,e.focusedSlot):``}
    </div>
  `}({state:n(),vaultTab:tC,gearSubTab:nC,focusedSlot:rC,onSelectVaultTab:e=>{tC=e,r()},onSelectGearSubTab:e=>{nC=e,r()},onInspectSlot:e=>{rC=e,r()},onUnequipItem:e=>{let t=n().inventory.find(t=>t.id===e);t&&(t.isEquipped=!1),r()},onEquipItem:e=>{let t=n().inventory.find(t=>t.id===e);t&&(t.isEquipped=!0),r()},onSellItem:e=>{let t=n(),i=t.inventory.find(t=>t.id===e);i&&(t.player.gold=t.player.gold+i.sellValue,t.inventory=t.inventory.filter(t=>t.id!==e)),r()},onUseItem:e=>{let t=n().inventory.find(t=>t.id===e);t&&(t.count=Math.max(0,t.count-1)),r()},onMergeItem:e=>{let t=n().inventory.find(t=>t.id===e);t&&t.count>=3&&!t.isEquipped&&(t.count-=3,r())}})),this.container.querySelectorAll(`.train-btn`).forEach(e=>{e.onclick=()=>{let n=e.dataset.node;n&&(t.trainNode(n),r())}});let d=this.container.querySelector(`.stats-shell`);if(d){let e=e=>{d.querySelectorAll(`[data-stat-tab]`).forEach(t=>{t.style.display=t.dataset.statTab===e?``:`none`}),d.querySelectorAll(`[data-seg-tab]`).forEach(t=>{t.classList.toggle(`selected`,t.dataset.segTab===e)})};(function(e,t){e&&e.querySelectorAll(`[data-seg-tab]`).forEach(e=>{e.addEventListener(`click`,()=>{t(e.dataset.segTab??``)})})})(d,e),e(`stat`)}this.bindSlayerEvents(),this.bindAlchemyEvents(),this.bindTalentEvents()}bindTalentEvents(){let e=this.engine;this.container.querySelectorAll(`[data-talent-activate]`).forEach(t=>{t.onclick=()=>{let n=t.dataset.talentActivate;n&&(e.activateTalent(n),this.render(e.getState()))}}),this.container.querySelectorAll(`[data-talent-upgrade]`).forEach(t=>{t.onclick=()=>{let n=t.dataset.talentUpgrade;n&&(e.upgradeTalent(n),this.render(e.getState()))}})}bindAlchemyEvents(){let e=this.engine;this.container.querySelectorAll(`[data-alchemy-qty]`).forEach(t=>{t.onclick=()=>{eC.selectedQtyMode=t.dataset.alchemyQty??`1`,this.render(e.getState())}}),this.container.querySelectorAll(`[data-alchemy-brew]`).forEach(t=>{t.onclick=()=>{let[n,r]=(t.dataset.alchemyBrew??``).split(`|`),i=Number(t.dataset.alchemyBrewQty??`1`);!n||!r||!Number.isFinite(i)||i<=0||(e.brewPotion(n,r,i)&&(eC.lastBrewedPotion=`${W(i)}x ${n}`),this.render(e.getState()))}}),this.container.querySelectorAll(`[data-alchemy-upgrade]`).forEach(t=>{t.onclick=()=>{let n=t.dataset.alchemyUpgrade;n&&(e.upgradeDiscipline(iS.ARMORY,n),this.render(e.getState()))}})}bindSlayerEvents(){let e=this.engine,t=()=>e.getState(),n=()=>this.render(t()),r=()=>aS.maxTierRankForLevel(t().slayer.lvl);document.querySelectorAll(`[data-slayer-strategy]`).forEach(t=>{t.onclick=()=>{e.setSlayerAutomationStrategy(t.dataset.slayerStrategy??``),n()}}),document.querySelectorAll(`[data-slayer-tier-step]`).forEach(e=>{e.onclick=()=>{let[i,a]=(e.dataset.slayerTierStep??``).split(`:`),o=t(),s=r();if(i===`slayer_quick_hunt`){let e=lC.quickHuntDraft??(o.slayer.automation.quickHuntTargetRank>=0?o.slayer.automation.quickHuntTargetRank:s);lC={...lC,quickHuntDraft:Math.max(0,Math.min(s,e+(a===`up`?1:-1)))}}else{let e=lC.globalTargetDraft??(o.slayer.automation.globalTargetRank>=0?o.slayer.automation.globalTargetRank:s);lC={...lC,globalTargetDraft:Math.max(0,Math.min(s,e+(a===`up`?1:-1)))}}n()}}),document.querySelectorAll(`[data-slayer-set-quick]`).forEach(t=>{t.onclick=()=>{e.setSlayerQuickHuntTarget(Number(t.dataset.slayerSetQuick)),n()}}),document.querySelectorAll(`[data-slayer-set-global]`).forEach(t=>{t.onclick=()=>{e.setSlayerGlobalTarget(Number(t.dataset.slayerSetGlobal)),n()}}),document.querySelectorAll(`[data-slayer-clear-global]`).forEach(t=>{t.onclick=()=>{e.setSlayerGlobalTarget(-1),n()}}),document.querySelectorAll(`[data-slayer-apply-all]`).forEach(t=>{t.onclick=()=>{e.setAllSlayerSlotTargets(Number(t.dataset.slayerApplyAll)),n()}}),document.querySelectorAll(`[data-slayer-clear-slots]`).forEach(t=>{t.onclick=()=>{e.clearSlayerSlotTargets(),n()}}),document.querySelectorAll(`[data-slayer-slot]`).forEach(i=>{i.onclick=()=>{let[a,o]=(i.dataset.slayerSlot??``).split(`:`),s=Number(a);if(!Number.isFinite(s))return;if(o===`reset`){e.setSlayerSlotTarget(s,-1),n();return}let c=t().slayer.automation,l=r(),u=c.slotTargetRanks[s]??-1,d=u>=0?u:c.globalTargetRank>=0?c.globalTargetRank:l;e.setSlayerSlotTarget(s,Math.max(0,Math.min(l,d+(o===`up`?1:-1)))),n()}}),document.querySelectorAll(`[data-slayer-toggle]`).forEach(r=>{r.onclick=()=>{let i=r.dataset.slayerToggle;if(i===`autoReroll`)e.updateSlayerAutomation(e=>({...e,autoReroll:!e.autoReroll}));else if(i===`allowGoldSpending`)e.updateSlayerAutomation(e=>({...e,allowGoldSpending:!e.allowGoldSpending}));else if(i===`autoCompleteWithDiamonds`){if(!t().slayer.automation.autoCompleteWithDiamonds&&!window.confirm(`ENABLE DIAMOND COMPLETION

Automation will spend diamonds to complete open contracts and pay their bounty. The diamond reserve, per-contract cap and session cap you set are hard limits: no action may cross them. This is off by default.`))return;e.updateSlayerAutomation(e=>({...e,autoCompleteWithDiamonds:!e.autoCompleteWithDiamonds}))}else return;n()}}),document.querySelectorAll(`[data-slayer-advanced-toggle]`).forEach(e=>{e.onclick=()=>{lC={...lC,advancedOpen:!lC.advancedOpen},n()}}),document.querySelectorAll(`[data-slayer-budget]`).forEach(r=>{r.onclick=()=>{let[i,a]=(r.dataset.slayerBudget??``).split(`:`),o=l7(_5,Number(t().slayer.automation[i]??0)),s=_5[Math.max(0,Math.min(_5.length-1,o+(a===`up`?1:-1)))];e.updateSlayerAutomation(e=>({...e,[i]:s})),n()}}),document.querySelectorAll(`[data-slayer-interval]`).forEach(r=>{r.onclick=()=>{let i=r.dataset.slayerInterval,a=l7(g5,t().slayer.automation.intervalMs),o=g5[Math.max(0,Math.min(g5.length-1,a+(i===`up`?1:-1)))];e.updateSlayerAutomation(e=>({...e,intervalMs:o})),n()}}),document.querySelectorAll(`[data-slayer-start]`).forEach(t=>{t.onclick=()=>{e.setSlayerAutomationEnabled(!0),n()}}),document.querySelectorAll(`[data-slayer-stop]`).forEach(t=>{t.onclick=()=>{e.stopSlayerAutomation(),n()}}),document.querySelectorAll(`[data-slayer-reroll]`).forEach(t=>{t.onclick=()=>{t.dataset.slayerReroll&&e.rerollSlayerTask(t.dataset.slayerReroll),n()}}),document.querySelectorAll(`[data-slayer-complete]`).forEach(t=>{t.onclick=()=>{t.dataset.slayerComplete&&e.completeSlayerTaskByDiamonds(t.dataset.slayerComplete),n()}})}setActiveTab(e){this.activeTab!==e&&(this.activeTab=e,this.render(this.engine.getState()))}engineReplaceState(e){Object.assign(this.engine.getState(),e),this.render(this.engine.getState())}combatTabHTML(e){return g2(e,{jumpSection:aC,logFilter:oC,logSearch:sC,logCopyFeedback:cC})+(iC?function(e){let t=Math.max(1,pc(Math.max(1,e.player.maxStageIndex))),n=e.player.currentFloor,r=[];for(let e=1;e<=t;e++){let t=dc(e);r.push(`
      <button class="combat-map-floor ${e===n?`active`:``}" data-combat-jump-to="${t}">
        <span class="combat-map-floor-num">FLOOR ${String(e).padStart(2,`0`)}</span>
        <span class="combat-map-floor-name">${_c(e)}</span>
      </button>
    `)}return`
    <div class="combat-map-overlay" role="dialog" aria-label="Floor map">
      <div class="combat-map-panel">
        <div class="combat-map-head">
          <span class="combat-map-title">FLOOR MAP</span>
          <span class="combat-map-meta">UNLOCKED THROUGH FLOOR ${String(t).padStart(2,`0`)}</span>
          <button class="btn" data-combat-close-map>CLOSE</button>
        </div>
        <div class="combat-map-grid">${r.join(``)}</div>
      </div>
    </div>
  `}(e):``)}trainingTabHTML(e){return function(e){let t=e.training,n=e.player.gold,r=nr(t),i=fn.length,a=hy(`TRAINING // DOJO DECK`,K.chrome,r+`/`+i+` MAXED · MASTERY LV `+t.lvl,`
      <div class="training-header-body">
        <div class="training-purse-row">
          <span class="stat-pill" style="background:${K.card};border-color:${K.credits};">
            CR ${W(n)}
          </span>
        </div>
        <div class="training-mastery-row">
          ${function(e,t,n,r,i){let a=r>0?n/r:0;return py(`TRAINING MASTERY`,`LV `+t+` · `+W(n)+` / `+W(r),a,i)}(`TRAINING MASTERY`,t.lvl,t.xp,function(e){return es(e)}(t.lvl),K.success)}
        </div>
      </div>
    `,my),o=t.nodes.filter(e=>[`str_bonus`,`vit_bonus`,`int_bonus`,`luck_bonus`].includes(e.id)),s=t.nodes.filter(e=>![`str_bonus`,`vit_bonus`,`int_bonus`,`luck_bonus`].includes(e.id));return`
    ${a}
    <div class="training-dojo">
      ${o.map(e=>rS(e,n,!0)).join(``)}
      ${s.map(e=>rS(e,n,!1)).join(``)}
    </div>
  `}(e)}classTabHTML(e){let t=oS===`SLAYER`?function(e){let{state:t,ui:n,status:r,nextAction:i,plans:a,nextRerollCost:o}=e,s=t.slayer,c=s.automation,l=is(s.lvl),u=s.tasks.length>0?s.tasks:[s.currentTask],d=np(s.lvl),f=ep(s.lvl),p=tp(s.lvl),m=p==null?`All 10 mission slots are unlocked. Every active mission takes full credit from every kill.`:`You hold ${f} active mission ${f===1?`slot`:`slots`}. Slayer LV ${p} unlocks another slot (max 10). Every active mission takes full credit from every kill.`,h=s.rerollCharges>0||t.player.gold>=o,g=s.rerollCharges>0?`REROLL (${s.rerollCharges} FREE)`:`REROLL ${W(o)} CR`,_=Math.max(0,Math.min(1,s.bonusPity/3)),v=n.quickHuntDraft??(c.quickHuntTargetRank>=0?c.quickHuntTargetRank:d),y=n.globalTargetDraft??(c.globalTargetRank>=0?c.globalTargetRank:d),b=`
    <header class="slayer-banner">
      <div class="slayer-banner-copy">
        <span class="slayer-banner-code">SLAYER</span>
        <h2 class="slayer-banner-title">Contracts</h2>
        <span class="slayer-banner-sub">
          ${u.length} active · ${p7(t7(c.strategy))}
        </span>
      </div>
      <span class="slayer-banner-readout">${s.slayerPoints} PTS</span>
    </header>`,x=u7(`Experience`,K.hp,`LVL ${s.lvl}`,`
      <span class="slayer-meta">SLAYER EXPERIENCE</span>
      <div class="slayer-xp-row">
        <span class="slayer-xp-level">LV ${s.lvl}</span>
        <span class="slayer-xp-value">${p7(W(s.xp))} / ${p7(W(l))}</span>
      </div>
      <div class="slayer-progress-track">
        <div class="slayer-progress-fill"
          style="width:${l>0?Math.max(0,Math.min(100,s.xp/l*100)):0}%;background:${K.success};"></div>
      </div>`),S=function(e){let{slayer:t,automation:n,status:r,nextAction:i,quickHuntDraft:a,globalTargetDraft:o,unlockedRank:s}=e,c=function(e){switch(e){case`RUNNING`:return K.success;case`TARGET_SECURED`:return K.credits;case`OFF`:case`NO_TARGET`:case`NOTHING_ENABLED`:return K.textSecondary;case`BLOCKED_GOLD`:case`BLOCKED_DIAMONDS`:return K.hp}}(r),l=function(e,t){if(e==null)return`No action needed`;if(e.kind===`quick`)return`Target found · stopping`;let n=t.findIndex(t=>t.id===e.taskId);return e.kind===`reroll`?`SLOT ${String(n+1).padStart(2,`0`)} · REROLL`:`Slot ${n+1} · Complete for ${e.cost} diamonds`}(i,t.tasks),u=u7(`Automation`,K.chrome,e7(r),`
      <div class="slayer-command-box">
        <div class="slayer-command-copy">
          <span class="slayer-meta">AUTOMATION</span>
          <span class="slayer-command-value" style="color:${c};">
            ${n.enabled?`RUNNING`:`STANDBY`}
          </span>
          <span class="slayer-command-strategy">${d7(t7(n.strategy))}</span>
        </div>
        <span class="slayer-badge" style="color:${c};">${d7(e7(r))}</span>
      </div>

      <div class="slayer-command-stats">
        ${i7(`FREE REROLLS`,`${t.rerollCharges}`,K.credits)}
        ${i7(`ACTIONS`,`${n.actionsThisSession}`,K.chrome)}
        ${i7(`DIAMONDS SPENT`,`${n.diamondsSpentThisSession}`,K.mana)}
      </div>

      <div class="slayer-next-action">
        <div class="slayer-next-copy">
          <span class="slayer-meta">NEXT ACTION</span>
          <span class="slayer-next-text" style="color:${i==null?K.textSecondary:K.textPrimary};">
            ${d7(l)}
          </span>
        </div>
        <span class="slayer-next-interval">${n.intervalMs} MS</span>
      </div>

      ${n.enabled?`<button type="button" class="slayer-command-btn stop" data-slayer-stop
             style="--slayer-accent:${K.hp};">STOP AUTOMATION</button>`:`<button type="button" class="slayer-command-btn" data-slayer-start
             ${r===`NO_TARGET`?`disabled`:``}
             style="--slayer-accent:${K.chrome};">START AUTOMATION</button>`}
      ${r===`NO_TARGET`?`<span class="slayer-warning">SET A TARGET BELOW BEFORE STARTING AUTOMATION.</span>`:``}
    `),d=u7(`Strategy`,K.credits,t7(n.strategy),`
      <span class="slayer-body-text">${d7(function(e){switch(e){case`QUICK_HUNT`:return`Reroll until one contract reaches your chosen tier, then stop.`;case`MAINTAIN_BOARD`:return`Keep every contract at or above one shared target tier.`;case`MAXIMUM_RANK`:return`Keep every contract at the highest tier currently available to your level.`;case`CUSTOM`:return`Choose a different minimum tier for each contract slot.`}}(n.strategy))}</span>
      <div class="slayer-strategy-list">
        ${a7(`QUICK_HUNT`,{selected:n.strategy,label:`QUICK HUNT`,sublabel:`Find one target`})}
        ${a7(`MAINTAIN_BOARD`,{selected:n.strategy,label:`MAINTAIN BOARD`,sublabel:`Hold all slots`})}
        ${a7(`MAXIMUM_RANK`,{selected:n.strategy,label:`MAXIMUM RANK`,sublabel:`Highest unlocked tier`})}
        ${a7(`CUSTOM`,{selected:n.strategy,label:`CUSTOM`,sublabel:`Per-slot targets`})}
      </div>
    `),f=function(e,t,n,r,i){if(e===`QUICK_HUNT`){let e=Math.max(0,Math.min(i,n)),r=it(e)??`?`,a=t.quickHuntTargetRank===e;return`
      <span class="slayer-body-text">
        The run stops as soon as one slot holds this tier or better.
      </span>
      ${o7(e,i,K.credits,`slayer_quick_hunt`)}
      <button type="button" class="slayer-commit-btn" data-slayer-set-quick="${e}"
        style="--slayer-accent:${K.credits};">
        ${a?`TARGET SET · ${d7(r)}`:`SET TARGET ${d7(r)}`}
      </button>`}if(e===`MAINTAIN_BOARD`){let e=Math.max(0,Math.min(i,r));return`
      <span class="slayer-body-text">
        Every slot is held at this tier. Individual overrides apply only to Custom.
      </span>
      ${o7(e,i,K.mana,`slayer_global_target`)}
      <div class="slayer-btn-row">
        <button type="button" class="slayer-commit-btn" data-slayer-set-global="${e}"
          style="--slayer-accent:${K.mana};">SET GLOBAL</button>
        <button type="button" class="slayer-commit-btn" data-slayer-clear-global
          ${t.globalTargetRank>=0?``:`disabled`}
          style="--slayer-accent:${K.textSecondary};">CLEAR</button>
      </div>`}if(e===`MAXIMUM_RANK`)return`
      <span class="slayer-body-text">
        Targets are not set by hand. Every slot is held at the highest tier your Slayer level
        can roll, and the target rises automatically on level up.
      </span>
      <div class="slayer-ceiling-row">
        <span class="slayer-meta">CURRENT CEILING</span>
        ${r7(i+1,it(i)??`?`)}
      </div>`;let a=Math.max(0,Math.min(i,r));return`
    <span class="slayer-body-text">
      Each slot can hold its own tier. Slots without an override use the global target.
    </span>
    ${o7(a,i,K.mana,`slayer_global_target`)}
    <div class="slayer-btn-row">
      <button type="button" class="slayer-commit-btn" data-slayer-set-global="${a}"
        style="--slayer-accent:${K.mana};">SET GLOBAL</button>
      <button type="button" class="slayer-commit-btn" data-slayer-apply-all="${a}"
        style="--slayer-accent:${K.credits};">APPLY TO ALL</button>
    </div>
    <button type="button" class="slayer-commit-btn muted" data-slayer-clear-slots
      ${t.slotTargetRanks.some(e=>e>=0)?``:`disabled`}
      style="--slayer-accent:${K.textSecondary};">
      CLEAR INDIVIDUAL OVERRIDES
    </button>`}(n.strategy,n,a,o,s);return`<div class="slayer-automation-section">${u}${d}${u7(`Targets`,K.mana,`CEILING ${it(s)??`?`}`,f)}</div>`}({slayer:s,automation:c,status:r,nextAction:i,quickHuntDraft:v,globalTargetDraft:y,unlockedRank:d}),C=function(e){let{automation:t,advancedOpen:n}=e,r=t.allowGoldSpending||t.autoCompleteWithDiamonds?`SPENDING ENABLED`:`FREE ONLY`,i=n?`
      <div class="slayer-advanced-limits">
        ${c7(`GOLD RESERVE`,t.goldReserve,_5,K.credits,`goldReserve`)}
        ${c7(`GOLD PER ACTION`,t.goldBudgetPerAction,_5,K.credits,`goldBudgetPerAction`)}
        ${c7(`DIAMOND RESERVE`,t.diamondReserve,_5,K.chrome,`diamondReserve`)}
        ${c7(`DIAMONDS PER CONTRACT`,t.diamondBudgetPerContract,_5,K.chrome,`diamondBudgetPerContract`)}
        ${c7(`DIAMONDS PER SESSION`,t.diamondSessionBudget,_5,K.chrome,`diamondSessionBudget`)}
        ${function(e){let t=l7(g5,e);return`
    <div class="slayer-stepper-row">
      <div class="slayer-stepper-copy">
        <span class="slayer-meta">ACTION INTERVAL</span>
        <span class="slayer-stepper-value" style="color:${K.mana};">${e} MS</span>
      </div>
      <div class="slayer-stepper-actions">
        <button type="button" class="slayer-step-btn small" data-slayer-interval="down"
          ${t>0?``:`disabled`} style="--slayer-accent:${K.mana};">−</button>
        <button type="button" class="slayer-step-btn small" data-slayer-interval="up"
          ${t<g5.length-1?``:`disabled`} style="--slayer-accent:${K.mana};">+</button>
      </div>
    </div>`}(t.intervalMs)}
        <span class="slayer-meta">
          A budget of 0 means no cap. The engine takes at most one action per interval,
          so a speed multiplier cannot drain a purse in one frame.
        </span>
      </div>`:``,a=`
    <span class="slayer-body-text">
      Free reroll charges are always spent first. Credits and diamonds are only spent after
      you enable them, and the reserves and budgets below are hard limits.
    </span>
    <div class="slayer-toggle-list">
      ${s7(`AUTO REROLL`,`Reroll contracts below their target.`,t.autoReroll,K.credits,`autoReroll`)}
      ${s7(`FREE CHARGES FIRST`,`Always on. Banked charges are spent before any currency.`,!0,K.success,`freeChargesFirst`,!1)}
      ${s7(`SPEND GOLD`,`Pay the escalating credit price when no free charge is banked.`,t.allowGoldSpending,K.credits,`allowGoldSpending`)}
      ${s7(`AUTO-COMPLETE WITH DIAMONDS`,`Buy open contracts out and pay their bounty automatically.`,t.autoCompleteWithDiamonds,K.chrome,`autoCompleteWithDiamonds`)}
    </div>
    <div class="slayer-advanced-head">
      <span class="slayer-label">ADVANCED LIMITS</span>
      <button type="button" class="slayer-commit-btn narrow" data-slayer-advanced-toggle
        style="--slayer-accent:${K.mana};">${n?`HIDE`:`SHOW`}</button>
    </div>
    ${i}`;return`<div class="slayer-spending-section">
    ${u7(`Spending limits`,K.chrome,r,a)}
  </div>`}({automation:c,advancedOpen:n.advancedOpen}),w=s.bonusPity+1>=3,T=u7(`Reroll`,K.credits,s.rerollCharges>0?`${s.rerollCharges} FREE ROLLS`:`${W(o)} CR / ROLL`,`
      <span class="slayer-body-text">
        Every completed contract banks one free reroll (max 5).
        A reroll rolls from the replaced contract's tier upward, so it can never hand back a
        cheaper bounty, and a special-spoils contract is guaranteed after
        3 rolls without one.
      </span>
      <div class="slayer-reroll-stats">
        <div class="slayer-reward-col">
          <span class="slayer-meta">FREE CHARGES</span>
          <span class="slayer-reroll-value" style="color:${s.rerollCharges>0?K.success:K.textSecondary};">
            ${s.rerollCharges} / 5
          </span>
        </div>
        <div class="slayer-reward-col end">
          <span class="slayer-meta">NEXT ROLL</span>
          <span class="slayer-reroll-value" style="color:${K.credits};">
            ${s.rerollCharges>0?`FREE`:`${p7(W(o))} CR`}
          </span>
        </div>
      </div>
      <span class="slayer-meta">
        PAID STREAK ×${s.rerollStreak} · each paid roll doubles the price until a contract completes
      </span>
      <div class="slayer-pity-head">
        <span class="slayer-pity-label">SPOILS PITY</span>
        <span class="slayer-meta">${s.bonusPity} / 3</span>
      </div>
      <div class="slayer-progress-track thin">
        <div class="slayer-progress-fill"
          style="width:${_*100}%;background:${K.chrome};"></div>
      </div>
      <span class="slayer-meta" style="color:${w?K.success:K.textSecondary};">
        ${w?`THE NEXT REROLL IS GUARANTEED TO CARRY DIAMONDS, FAITH AND BONE ESSENCE (D+ AND ABOVE).`:`A D+ CONTRACT WITH SPECIAL SPOILS RESETS THIS COUNTER.`}
      </span>`),ee=u.map((e,n)=>{let r=a[n],i=r?r.targetRank:-1,o=mf(Math.max(0,rt(e.tier)),e.requiredKills);return function(e){let{task:t,slotIndex:n,effectiveTarget:r,strategy:i,unlockedRank:a,canReroll:o,rerollLabel:s,diamondCost:c,canBuy:l}=e,u=ht(t.tier),d=t.requiredKills>0?Math.max(0,Math.min(1,t.currentKills/t.requiredKills)):0,f=Math.floor(d*100),p=t.rewardDiamonds>0||t.rewardFaith>0||t.rewardBones>0?`
      <div class="slayer-reward-col end">
        <span class="slayer-meta">Bonus</span>
        <span class="slayer-badge-row">
          ${t.rewardDiamonds>0?`<span class="slayer-badge" style="color:${K.diamonds};">+${t.rewardDiamonds}</span>`:``}
          ${t.rewardFaith>0?`<span class="slayer-badge" style="color:${K.mana};">+${t.rewardFaith}</span>`:``}
          ${t.rewardBones>0?`<span class="slayer-badge" style="color:#B085F5;">+${t.rewardBones}</span>`:``}
        </span>
      </div>`:``,m=i===`CUSTOM`?`
      <div class="slayer-slot-target-row">
        <div class="slayer-reward-col">
          <span class="slayer-meta">Minimum tier</span>
          <span class="slayer-slot-target" style="color:${r<0?K.textSecondary:K.mana};">
            ${r<0?`Not set`:f7(it(r)??`?`)}
          </span>
        </div>
        <div class="slayer-slot-buttons">
          <button type="button" class="slayer-step-btn small" data-slayer-slot="${n}:down"
            style="--slayer-accent:${K.mana};">−</button>
          <button type="button" class="slayer-step-btn small" data-slayer-slot="${n}:up"
            style="--slayer-accent:${K.mana};">+</button>
          <button type="button" class="slayer-step-btn reset" data-slayer-slot="${n}:reset"
            style="--slayer-accent:${K.textSecondary};">Reset</button>
        </div>
      </div>`:r>=0?`<span class="slayer-meta">Automation target: ${f7(it(r)??`?`)}</span>`:``,h=t.isCompleted?`Completed`:l?`Complete · ${c} dia`:`${c} dia needed`;return`
    <article class="slayer-task-card" data-slayer-task-card="${f7(t.id)}"
      style="border-color:${u}66;">
      <div class="slayer-task-head">
        <div class="slayer-task-title">
          <span class="slayer-tier-badge" style="border-color:${u};color:${u};">
            ${f7(t.tier)}
          </span>
          <span class="slayer-task-name">${f7(t.targetName)}</span>
        </div>
        <span class="slayer-meta">Floor ${t.targetFloor}</span>
      </div>

      <span class="slayer-task-detail">Defeat any ${t.requiredKills} enemies</span>

      <div class="slayer-progress-track">
        <div class="slayer-progress-fill" style="width:${f}%;background:${u};"></div>
      </div>
      <div class="slayer-progress-row">
        <span class="slayer-progress-label">
          ${f7(W(t.currentKills))} / ${f7(W(t.requiredKills))} defeated
        </span>
        <span class="slayer-progress-pct" style="color:${u};">${f}%</span>
      </div>

      <div class="slayer-reward-row">
        <div class="slayer-reward-col">
          <span class="slayer-meta">Rewards</span>
          <span class="slayer-badge-row">
            <span class="slayer-badge" style="color:${K.credits};">+${f7(W(t.rewardGold))}</span>
            <span class="slayer-badge" style="color:${K.hp};">+${t.rewardPoints} pts</span>
          </span>
        </div>
        ${p}
      </div>

      ${m}

      <div class="slayer-task-actions">
        <button type="button" class="slayer-action-btn" data-slayer-reroll="${f7(t.id)}"
          ${o?``:`disabled`} style="--slayer-accent:${K.credits};">
          ${f7(s)}
        </button>
        <button type="button" class="slayer-action-btn" data-slayer-complete="${f7(t.id)}"
          ${l?``:`disabled`} style="--slayer-accent:${K.chrome};">
          ${f7(h)}
        </button>
      </div>
    </article>`}({task:e,slotIndex:n,effectiveTarget:i,strategy:c.strategy,unlockedRank:d,canReroll:h,rerollLabel:g,diamondCost:o,canBuy:t.player.diamonds>=o&&!e.isCompleted})}).join(``);return`
    <div class="slayer-screen">
      ${b}
      ${x}
      ${S}
      ${C}
      ${T}
      ${p==null?`<div class="slayer-list-head">
        <h3 class="slayer-list-title">Contracts (${u.length} / ${f})</h3>
      </div>`:`<div class="slayer-list-head">
        <h3 class="slayer-list-title">Contracts (${u.length} / ${f})</h3>
        <span class="slayer-meta">SLAYER LV ${p} UNLOCKS THE NEXT MISSION SLOT</span>
      </div>`}
      <div class="slayer-contracts">${ee}</div>
      ${u7(`Slayer mastery`,K.chrome,`LV ${s.lvl}`,`
      <span class="slayer-body-text">
        Each level above 1 adds +2% credits to a new contract, and every
        10 levels adds +1 bounty point. Contracts ranked
        D+ or higher can also pay Diamonds, Faith, and Bone Essence.
      </span>
      <div class="slayer-reroll-stats">
        <div class="slayer-reward-col">
          <span class="slayer-meta">POINT BONUS</span>
          <span class="slayer-reroll-value" style="color:${K.chrome};">
            +${lf(s.lvl)} PTS
          </span>
        </div>
        <div class="slayer-reward-col end">
          <span class="slayer-meta">CREDIT BONUS</span>
          <span class="slayer-reroll-value" style="color:${K.credits};">
            +${uf(s.lvl)}%
          </span>
        </div>
      </div>
      <span class="slayer-label-muted">
        NEXT POINT BONUS AT SLAYER LV ${_f(s.lvl)}
      </span>`)}
      ${u7(`Slayer points`,K.credits,`${s.slayerPoints} POINTS`,`
      <span class="slayer-body-text">
        Kill-count directives issued by the Tactical Command. Every directive names a
        randomized hostile total and accepts kills of any species in any sector, so a contract
        never forces backtracking. ${p7(m)} Automatic claims pay out the moment a
        mission completes.
      </span>
      <div class="slayer-points-row">
        <span class="slayer-label-muted">ACCREDITED SLAYER POINTS:</span>
        <span class="slayer-badge" style="color:${K.credits};">${s.slayerPoints} PTS</span>
      </div>`)}
    </div>`}({state:e,ui:lC,status:this.engine.slayerAutomationStatus(),nextAction:this.engine.nextSlayerAutomationAction(0),plans:this.engine.slotPlans(),nextRerollCost:this.engine.rerollCostNow()}):void 0;return function(e){let{state:t,activeSection:n,onSelectSection:r}=e,i=function(e,t,n){let r=``;for(let[n,i,a,o]of mx){let s=hx(e,n),c=t===n;r+=`
      <div class="class-index-row ${c?`selected`:``}" data-class-section="${n}">
        <span class="class-index-rail" style="background:${o};"></span>
        <span class="class-index-icon" style="border-color:${o};">
          ${av.skills}
        </span>
        <div class="class-index-text-block">
          <div class="class-index-label" style="color:${c?o:K.textPrimary};">${i}</div>
          <div class="class-index-blurb">${a}</div>
        </div>
        ${s?`<span class="class-index-level" style="border-color:${o};color:${o};">${s}</span>`:``}
        <span class="class-index-arrow" style="color:${c?o:K.textDisabled};">›</span>
      </div>
    `}return r}(t,n,r),a={HARVEST:e.harvestHTML,FORGERY:e.forgeHTML,ALCHEMY:e.alchemyHTML,GENESIS:e.genesisHTML,SLAYER:e.slayerHTML,TALENTS:e.talentHTML},o=n===`OVERVIEW`?function(e,t){tc(e);let n=e.player.lvl+e.harvest.farmingLvl+e.harvest.miningLvl+e.armory.smithingLvl+e.armory.herbloreLvl+e.beasts.lvl+e.necro.lvl+e.training.lvl+e.slayer.lvl,r=[e.harvest.plots.length>0||e.harvest.veins.length>0,e.armory.smithingLvl>1,e.armory.herbloreLvl>1,e.beasts.beasts.length>0||e.necro.army.length>0,e.slayer.tasks.length>0,e.talent.activeTalents.length>0].filter(Boolean).length,i=function(e){let t=1+.15*(e.upgrades.find(e=>e.id===`beast_ferocity`)?.rank??0);return e.beasts.reduce((e,t)=>e+t.dps*t.rank*(1+(t.stars-1)*.25),0)*t}(e.beasts),a=c(e.necro),o=e.inventory.filter(e=>e.category===`Potion`).reduce((e,t)=>e+t.count,0),s=e.training.nodes.reduce((e,t)=>e+(t.totalLevel??t.level),0),l=e.harvest.plots.filter(e=>!e.isReady).length,u=e.harvest.veins.filter(e=>!e.isReady).length,d=[_x(`01 · COMBAT`,av.combat,K.chrome,`FLOOR ${e.player.stageIndex} · SECTOR 01 · ${e.lifetime.totalKills} ELIMINATIONS`,null,null,e.player.lvl,e.player.xp,es(e.player.lvl),`COMBAT PROTOCOL`,e5(`COMBAT LEVEL`,e.player.lvl,e.player.xp,es(e.player.lvl),K.success,!0)),_x(`02 · HARVEST`,av.training,K.success,`${l} PLOTS · ${u} VEINS ACTIVE`,`OPEN`,()=>t(`HARVEST`),Math.max(e.harvest.farmingLvl,e.harvest.miningLvl),Math.max(e.harvest.farmingXp,e.harvest.miningXp),Math.max(ns(e.harvest.farmingLvl),rs(e.harvest.miningLvl)),`GATHERING`,e5(`FARMING`,e.harvest.farmingLvl,e.harvest.farmingXp,ns(e.harvest.farmingLvl),K.success,e.harvest.farmingLvl>=h2.MAX_LEVEL)+e5(`MINING`,e.harvest.miningLvl,e.harvest.miningXp,rs(e.harvest.miningLvl),K.success,e.harvest.miningLvl>=h2.MAX_LEVEL)),_x(`03 · FORGERY`,av.armour,K.credits,`8 EQUIPMENT GROUPS · 109 TIERS`,`OPEN`,()=>t(`FORGERY`),e.armory.smithingLvl,e.armory.smithingXp,es(e.armory.smithingLvl),`FABRICATION`,e5(`SMITHING FORGE`,e.armory.smithingLvl,e.armory.smithingXp,es(e.armory.smithingLvl),K.success,!1)),_x(`04 · ALCHEMY`,av.essence,K.success,`20 POTION TYPES · ${W(o)} IN STOCK`,`OPEN`,()=>t(`ALCHEMY`),e.armory.herbloreLvl,e.armory.herbloreXp,es(e.armory.herbloreLvl),`BOTANICAL SYNTHESIS`,e5(`HERBLORE SYNTHESIS`,e.armory.herbloreLvl,e.armory.herbloreXp,es(e.armory.herbloreLvl),K.success,!1)),_x(`05 · GENESIS`,av.skills,K.mana,`${e.beasts.beasts.length}/${h2.BEAST} BEASTS · ${W(e.necro.boneEssence)} BONE ESSENCE · ${W(i+a)} TOTAL DPS`,`OPEN`,()=>t(`GENESIS`),Math.max(e.beasts.lvl,e.necro.lvl),Math.max(e.beasts.xp,e.necro.xp),es(Math.max(e.beasts.lvl,e.necro.lvl)),`COMPANIONS`,e5(`BEAST TAMING`,e.beasts.lvl,e.beasts.xp,es(e.beasts.lvl),K.success,!1)+e5(`REANIMATION CORPS`,e.necro.lvl,e.necro.xp,es(e.necro.lvl),K.success,!1)),_x(`06 · SLAYER`,av.skull,K.hp,`TARGET: ${e.slayer.currentTask.targetName.toUpperCase()} (${e.slayer.currentTask.currentKills}/${e.slayer.currentTask.requiredKills}) · ${W(e.slayer.slayerPoints)} PTS`,`OPEN`,()=>t(`SLAYER`),e.slayer.lvl,e.slayer.xp,es(e.slayer.lvl),`SLAYER CONTRACT`,e5(`SLAYER MASTERY`,e.slayer.lvl,e.slayer.xp,es(e.slayer.lvl),K.success,!1)),_x(`07 · TALENTS & PASSIVES`,av.diamond,K.credits,`${e.talent.talentPoints} TP AVAILABLE · ${W(e.talent.struggleDamageTaken)} DMG ENDURRED`,`OPEN`,()=>t(`TALENTS`),e.talent.activeTalents.reduce((e,t)=>e+t.rank,0),e.talent.struggleDamageTaken,es(Math.max(1,e.talent.activeTalents.reduce((e,t)=>e+t.rank,0))),e.training.nodes.every(e=>e.maxed)?`PASSIVES ONLINE`:`PASSIVES LOCKED`,``)].join(``);return`
    <div class="overview-panel">
      <div class="section-banner" style="--accent:${K.chrome};">
        <div class="section-banner-accent"></div>
        <div class="section-banner-text">
          <div class="section-banner-code">CLASS // COMMAND HUB</div>
          <div class="section-banner-title">DISCIPLINE MATRIX</div>
          <div class="section-banner-sub">${r}/6 DISCIPLINES ACTIVE · TOTAL LEVEL ${n} · ${s} TRAINING LEVELS</div>
          <div class="section-banner-readout">FLOOR ${String(e.player.stageIndex).padStart(2,`0`)} · SECTOR 01</div>
        </div>
      </div>
      <div class="overview-telemetry">
        <div class="metric-tile" style="--tile-color:${K.chrome};">
          <div class="metric-label">DISCIPLINES</div>
          <div class="metric-value">${r}/6 ACTIVE</div>
        </div>
        <div class="metric-tile" style="--tile-color:${K.credits};">
          <div class="metric-label">TOTAL LEVEL</div>
          <div class="metric-value">${n}</div>
        </div>
      </div>
      ${d}
    </div>
  `}(t,r):a[n]??function(e){let t=gx(e);return`
    <div class="section-banner" style="--accent:${t};">
      <div class="section-banner-accent"></div>
      <div class="section-banner-text">
        <div class="section-banner-code">CLASS // ${e}</div>
        <div class="section-banner-title">${e} SECTION</div>
        <div class="section-banner-sub">DISCIPLINE ROUTE · TAP A SECTION TO DEPLOY</div>
      </div>
    </div>
    <div class="section-empty" style="color:${t};">
      ${e} content panel — port in progress.
    </div>
  `}(n),s=gx(n);return`
    <div class="class-shell">
      <div class="class-menu-row">
        <button class="class-menu-btn" data-class-menu-toggle>
          ${av.skills}<span class="class-menu-label">${n===`OVERVIEW`?`✕ CLASS`:`☰ CLASS`}</span>
        </button>
        <div class="class-current-badge">
          <span class="class-current-dot" style="background:${s};"></span>
          <span class="class-current-label" style="color:${s};">${n}</span>
        </div>
      </div>
      <div class="class-index">
        <div class="class-index-banner">
          <span class="class-index-accent" style="background:${K.chrome};"></span>
          <div class="class-index-text">
            <div class="class-index-code">CLASS // DISCIPLINE INDEX</div>
            <div class="class-index-title">DISCIPLINES</div>
            <div class="class-index-meta">${mx.length} ROUTES · TAP TO DEPLOY</div>
          </div>
        </div>
        <div class="class-index-rows">
          ${i}
        </div>
      </div>
      <div class="class-content">
        ${o}
      </div>
    </div>
  `}({state:e,activeSection:oS,onSelectSection:e=>{oS=e,this.render(this.engine.getState())},slayerHTML:t,harvestHTML:oS===`HARVEST`?this.harvestTabHTML(e):void 0,forgeHTML:oS===`FORGERY`?this.forgeTabHTML(e):void 0,genesisHTML:oS===`GENESIS`?this.genesisTabHTML(e):void 0,alchemyHTML:oS===`ALCHEMY`?function(e){let{state:t,ui:n}=e,r=t.armory.upgrades.filter(e=>g7.includes(e.id)),i=function(e){let t=new Map;for(let n of e.inventory)t.set(n.name,(t.get(n.name)??0)+(n.count??0));return t}(t),a=`
    <div class="alchemy-list-head" data-testid="alchemy_list_head">
      <h2 class="alchemy-list-title">POTION SYNTHESIS LAB</h2>
      ${n.lastBrewedPotion?`<span class="alchemy-last-brewed">✓ SYNTHESIZED ${t9(n.lastBrewedPotion)}</span>`:``}
    </div>`,o=ld.map(e=>function(e,t,n){let r=function(e){let t=e.trim().toLowerCase();return _7.get(e9[t]??t)??0}(e.herb),i=r<=0?K.textSecondary:r<=4?K.success:r<=8?K.chrome:r<=12?K.mana:r<=16?K.credits:K.diamonds,a=function(e,t){return e===`MAX`?Math.min(Math.max(0,t),h7):e===`10`?10:e===`100`?100:e===`1000`?1e3:1}(t,Math.max(0,Math.floor(n/e.herbCost))),o=e.herbCost*a,s=n>=o&&a>0,c=function(e){let t=[];return e.directMissingHpPct>0&&t.push(`+${r9(e.directMissingHpPct)} HP`),e.directMissingManaPct>0&&t.push(`+${r9(e.directMissingManaPct)} MP`),e.cleanseNegatives&&t.push(`CLEANSE`),e.directMaxHpPct>0&&t.push(`+${r9(e.directMaxHpPct)} MAX HP`),e.regenHpPctPerSec>0&&t.push(`+${r9(e.regenHpPctPerSec)}/s REGEN`),e.regenManaPctPerSec>0&&t.push(`+${r9(e.regenManaPctPerSec)}/s MP`),e.shieldPctMaxHp>0&&t.push(`+${r9(e.shieldPctMaxHp)} SHIELD`),e.damageReductionPct>0&&t.push(`${r9(e.damageReductionPct)} DR`),e.lifestealPct>0&&t.push(`${r9(e.lifestealPct)} STEAL`),e.healBoostPct>0&&t.push(`+${r9(e.healBoostPct)} HEAL`),e.grantsPermanentMaxHpWhileCarried&&t.push(`+1% PERM HP`),t.join(` · `)}(e),l=e.name.replace(/ /g,`_`);return`
    <article class="alchemy-potion-card${s?` alchemy-ready`:``}"
      style="--alchemy-tier:${i};"
      data-testid="potion_card_${t9(l)}"
      data-alchemy-potion="${t9(e.name)}"
      data-alchemy-herb="${t9(e.herb)}"
      data-alchemy-potion-tier="${r}">
      <span class="alchemy-potion-art" aria-hidden="true"><svg viewBox="0 0 32 40" fill="none" stroke="currentColor" stroke-width="1.5"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <path d="M12 3h8M14 3v9L6.5 28a4 4 0 0 0 3.5 6h12a4 4 0 0 0 3.5-6L18 12V3"/>
    <path d="M9.5 27h13" opacity=".65"/>
    <circle cx="13" cy="31" r="1.4" fill="currentColor" stroke="none" opacity=".8"/>
    <circle cx="18" cy="29" r="1" fill="currentColor" stroke="none" opacity=".6"/>
    <circle cx="20" cy="33" r="1.2" fill="currentColor" stroke="none" opacity=".7"/>
  </svg></span>
      <div class="alchemy-potion-info">
        <div class="alchemy-potion-name-row">
          <span class="alchemy-tier-chip">T${r}</span>
          <h3 class="alchemy-potion-name">${t9(e.name)}</h3>
        </div>
        ${c?`<div class="alchemy-potion-effect">${t9(c)}</div>`:``}
        <p class="alchemy-potion-desc">${t9(e.effectDesc)}</p>
        <div class="alchemy-potion-req-row">
          <span class="alchemy-potion-req ${s?`alchemy-req-ok`:`alchemy-req-missing`}">Req: ${t9(W(o))}x T${r} ${t9(e.herb)}</span>
          <span class="alchemy-potion-have">(Have: ${t9(W(n))})</span>
        </div>
      </div>
      <button
        class="alchemy-btn alchemy-btn-brew${s?` alchemy-btn-filled`:``}"
        type="button"
        data-alchemy-brew="${t9(e.name)}|${t9(e.herb)}"
        data-alchemy-herb-cost="${e.herbCost}"
        data-alchemy-brew-qty="${a}"
        data-alchemy-qty-mode="${t}"
        data-testid="brew_btn_${t9(l)}"
        ${s?``:`disabled`}>
        ${a>1?`BREW ×${t9(W(a))}`:`BREW`}
      </button>
    </article>`}(e,n.selectedQtyMode,i.get(e.herb)??0)).join(``);return`
    <div class="alchemy-screen" data-testid="alchemy_screen">
      ${function(e,t){return`
    <header class="alchemy-banner" style="--alchemy-accent:${a9};" data-testid="alchemy_banner">
      <span class="alchemy-banner-rail" aria-hidden="true"></span>
      <div class="alchemy-banner-copy">
        <div class="alchemy-banner-code">ALCHEMY // SYNTHESIS LAB</div>
        <h1 class="alchemy-banner-title">POTION WORKBENCH</h1>
        <div class="alchemy-banner-sub">HERBLORE LV ${e.armory.herbloreLvl} · ${t} CRAFT PROTOCOLS · HERB STOCK READY</div>
      </div>
      <div class="alchemy-banner-readout">${t9(W(e.player.gold))} CR</div>
    </header>`}(t,r.length)}
      ${function(e){let t=e.armory;return`
    <section class="alchemy-card alchemy-card-growth alchemy-mastery" style="--alchemy-accent:${a9};" data-testid="alchemy_mastery_card">
      <header class="alchemy-card-head">
        <div class="alchemy-card-heading">
          <span class="alchemy-card-mark" aria-hidden="true"></span>
          <h2 class="alchemy-card-title">BOTANICAL ALCHEMY LAB</h2>
        </div>
        <span class="alchemy-card-tag">HERBLORE LV ${t.herbloreLvl}</span>
      </header>
      <div class="alchemy-card-body">
        <div class="alchemy-lab" role="img" aria-label="Botanical Alchemy Synthesis Workbench">
          <div class="alchemy-lab-glow" aria-hidden="true"></div>
          <svg class="alchemy-lab-svg" viewBox="0 0 200 90" aria-hidden="true" focusable="false">
    <g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M79 18h42M84 18v15l-21 35a14 14 0 0 0 12 21h50a14 14 0 0 0 12-21l-21-35V18"/>
      <path d="M69 55h62"/>
      <circle cx="83" cy="69" r="3"/><circle cx="100" cy="62" r="2"/><circle cx="116" cy="72" r="2.6"/>
      <path d="M83 66v8M97 59v8M113 68v8" opacity=".45"/>
    </g>
  </svg>
          <div class="alchemy-lab-foot">
            <span class="alchemy-lab-online">DISTILLATION RIG // ONLINE</span>
            <span class="alchemy-lab-formulas">${ld.length} FORMULAS</span>
          </div>
        </div>
        ${function(e,t,n){let r=e>=h2.MAX_LEVEL?100:n>0?Math.max(0,Math.min(100,t/n*100)):0;return`
    <div class="alchemy-xp" data-testid="alchemy_xp_bar">
      <div class="alchemy-xp-head">
        <span class="alchemy-xp-label">◈ HERBLORE SYNTHESIS</span>
        <span class="alchemy-xp-level">LVL ${e}</span>
        <span class="alchemy-xp-value">${t9(W(t))} / ${t9(W(n))} · ${Math.floor(r)}%</span>
      </div>
      <div class="alchemy-xp-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.floor(r)}" aria-label="Herblore synthesis progress">
        <div class="alchemy-xp-fill" style="width:${r.toFixed(2)}%;"></div>
      </div>
    </div>`}(t.herbloreLvl,t.herbloreXp,es(t.herbloreLvl))}
        ${function(e){let t=Math.max(.38,Math.min(.85,.38+Math.min(50,Math.max(0,e))/100)),n=Array.from({length:7},(e,t)=>`<span class="alchemy-bubble" style="--alchemy-bubble-index:${t};"></span>`).join(``);return`
    <div class="alchemy-reactor" data-testid="alchemy_synthesis_column">
      <div class="alchemy-reactor-fluid" style="width:${(t*100).toFixed(1)}%;">
        ${n}
      </div>
      <span class="alchemy-reactor-label">CATALYTIC REACTION CHAMBER · ACTIVE</span>
    </div>`}(t.herbloreLvl)}
      </div>
    </section>`}(t)}
      ${function(e,t){return`
    <section class="alchemy-card alchemy-card-growth" style="--alchemy-accent:${a9};" data-testid="alchemy_protocols_card">
      <header class="alchemy-card-head">
        <div class="alchemy-card-heading">
          <span class="alchemy-card-mark" aria-hidden="true"></span>
          <h2 class="alchemy-card-title">HERB CRAFTING PROTOCOLS</h2>
        </div>
        <span class="alchemy-card-tag">CREDIT: ${t9(W(e.player.gold))} CR</span>
      </header>
      <div class="alchemy-card-body alchemy-upgrade-list">
        ${t.map(t=>function(e,t){let n=ux(e.baseCost,e.rank,e.costMultiplier),r=t>=n,i=e.rank>=e.maxRank,a=r&&!i;return`
    <div class="alchemy-upgrade-card${a?` alchemy-upgrade-ready`:``}"
      style="--alchemy-accent:${a9};"
      data-testid="alchemy_upg_${t9(e.id)}"
      data-alchemy-upgrade-card="${t9(e.id)}">
      <span class="alchemy-protocol-icon${e.rank>0?` alchemy-protocol-icon-lit`:``}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3"/>
    <path d="M7.5 15h9"/>
    <circle cx="12" cy="18" r="1" fill="currentColor" stroke="none"/>
  </svg></span>
      <div class="alchemy-upgrade-info">
        <div class="alchemy-upgrade-name">${t9(e.name.toUpperCase())}</div>
        <div class="alchemy-upgrade-desc">${t9(e.description)}</div>
        <div class="alchemy-upgrade-rank${i?` alchemy-upgrade-rank-max`:``}">${i?`[MAX RANK: ${e.rank}/${e.maxRank}]`:`[RANK ${e.rank}/${e.maxRank}]`}</div>
      </div>
      <button
        class="alchemy-btn alchemy-btn-upgrade${a?` alchemy-btn-filled`:``}"
        type="button"
        data-alchemy-upgrade="${t9(e.id)}"
        data-testid="enhance_btn_${t9(e.id)}"
        ${a?``:`disabled`}>
        ${i?`MAX RANK`:`ENHANCE ${t9(W(n))}`}
      </button>
    </div>`}(t,e.player.gold)).join(``)}
      </div>
    </section>`}(t,r)}
      ${a}
      ${function(e){let t=m7.map(t=>{let n=t===e;return`<button
        class="alchemy-btn alchemy-qty-btn${n?` alchemy-btn-filled`:``}"
        type="button"
        data-alchemy-qty="${t}"
        data-testid="brew_mode_${t}"
        aria-pressed="${n?`true`:`false`}">
        ${n9(t)}
      </button>`}).join(``);return`
    <section class="alchemy-card alchemy-card-growth alchemy-bulk-card" style="--alchemy-accent:${a9};" data-testid="alchemy_bulk_card">
      <header class="alchemy-card-head">
        <div class="alchemy-card-heading">
          <span class="alchemy-card-mark" aria-hidden="true"></span>
          <h2 class="alchemy-card-title">BULK SYNTHESIS</h2>
        </div>
        <span class="alchemy-card-tag">${n9(e)} BATCH</span>
      </header>
      <div class="alchemy-card-body">
        <div class="alchemy-qty-row" role="group" aria-label="Brew quantity">
          ${t}
        </div>
      </div>
    </section>`}(n.selectedQtyMode)}
      <div class="alchemy-potion-list" data-testid="alchemy_potion_list">
        ${o}
      </div>
    </div>`}({state:e,ui:eC}):void 0,talentHTML:oS===`TALENTS`?function(e){let{state:t}=e;return`
    <div class="talent-screen" data-talent-screen>
      ${function(e){let t=e.talent;return`
    <header class="talent-banner" style="--talent-accent:${m9};">
      <span class="talent-banner-bar" aria-hidden="true"></span>
      <div class="talent-banner-copy">
        <span class="talent-banner-code">TALENTS // PASSIVE MATRIX</span>
        <h2 class="talent-banner-title">SURVIVAL DOCTRINE</h2>
        <span class="talent-banner-sub">${Q(`${t.activeTalents.filter(e=>e.rank>0).length}/${t.activeTalents.length} POWERS ONLINE · ${t.struggleTalents.length} SURVIVAL PASSIVES`)}</span>
      </div>
      <span class="talent-banner-readout">${Q(`${t.talentPoints} TP`)}</span>
    </header>`}(t)}
      ${function(e){return nS(`HERO TALENTS`,h9,`${e.talent.talentPoints} TP AVAILABLE`,`
    <p class="talent-body-text talent-body-text--muted">
      Earn Talent Points (TP) by leveling up and defeating dungeon bosses. Invest TP to augment
      active combat powers and survival passives.
    </p>`)}(t)}
      ${function(e){let t=e.talent,n=t.activeTalents.filter(e=>e.rank>0).length,r=t.activeTalents.filter(e=>e.rank>0),i=[];for(let e=0;e<r.length;e+=4){let t=r.slice(e,e+4),n=t.map(e=>p9(e)).join(``),a=Array.from({length:Math.max(0,4-t.length)},()=>`<span class="talent-dial-filler" aria-hidden="true"></span>`).join(``);i.push(`<div class="talent-dial-row">${n}${a}</div>`)}let a=`
    <p class="talent-meta-text">
      Unlocked powers fire on their own timers, so several can be active at once.
    </p>
    <div class="talent-dial-matrix">${i.join(``)}</div>`;return nS(`AUTO COMBAT TALENTS`,g9,`${n}/${t.activeTalents.length} POWERS ONLINE`,a)}(t)}
      ${function(e){let t=e.talent,n=tc(e),r=nr(e.training),i=fn.length,a=r>=i;return nS(`SURVIVAL PASSIVES`,a?_9:eS,a?`ONLINE · DMG: ${W(t.struggleDamageTaken)}`:`LOCKED · TRAINING ${r}/${i}`,`
    ${a?`<p class="talent-body-text">
         Every point of combat damage taken permanently augments your attributes, even while shields absorb damage.
       </p>`:`<div class="talent-locked" data-talent-survival-locked>
         <span>
           LOCKED: Max out every Training tab stat (${r}/${i} maxed) to activate
           Survival Passives. Damage endured (${Q(W(t.struggleDamageTaken))}) and battle
           proficiency still accumulate meanwhile.
         </span>
       </div>`}
    <div class="talent-passive-list">${t.struggleTalents.map(t=>function(e,t,n,r){let i=t.talent,a=u9(e.id),o=gs(e.rank),s=gs(Math.min(e.rank+1,e.maxRank)),c=function(e,t,n,r){let i=t.talent,a=i.struggleDamageTaken,o=gs(e.rank),s=e=>a/Math.max(1,e);switch(e.id){case`struggle_hp`:{let e=i.struggleHpThreshold;return{threshold:Math.max(1,e),bonusText:`+${W(5*o)} HP per ${e} DMG`,currentBonus:r?`+${W(n.struggleHpBonus)} MAX HP`:`LOCKED (POTENTIAL +${W(s(e)*5*o)})`}}case`struggle_def`:{let e=i.struggleArmorThreshold;return{threshold:Math.max(1,e),bonusText:`+${W(+o)} DEF per ${e} DMG`,currentBonus:r?`+${W(n.struggleDefBonus)} DEF`:`LOCKED (POTENTIAL +${W(+s(e)*o)})`}}case`struggle_mana`:{let e=i.struggleManaThreshold;return{threshold:Math.max(1,e),bonusText:`+${W(3*o)} MANA per ${e} DMG`,currentBonus:r?`+${W(n.struggleManaBonus)} MAX MANA`:`LOCKED (POTENTIAL +${W(s(e)*3*o)})`}}case`struggle_atk`:{let e=i.struggleAtkThreshold;return{threshold:Math.max(1,e),bonusText:`+${W(2*o)} ATK per ${e} DMG`,currentBonus:r?`+${W(n.struggleAtkBonus)} ATK`:`LOCKED (POTENTIAL +${W(s(e)*2*o)})`}}case`struggle_shield`:{let e=i.struggleShieldThreshold;return{threshold:Math.max(1,e),bonusText:`+${W(2*o)} SHIELD per ${e} DMG`,currentBonus:r?`+${W(n.struggleShieldBonus)} SHIELD`:`LOCKED (POTENTIAL +${W(s(e)*2*o)})`}}default:return{threshold:100,bonusText:``,currentBonus:``}}}(e,t,n,r),l=e.rank>=e.maxRank,u=_s(e.rank),d=((l?1:Math.max(0,Math.min(1,e.proficiencyXp/Math.max(1,u))))*100).toFixed(2),f=l?`[MAX RANK: ${e.rank}/${e.maxRank}] · POWER ×${W(o)}`:`[RANK ${e.rank}/${e.maxRank}] · POWER ×${W(o)} → ×${W(s)}`,p=l?`MAX LEVEL REACHED`:`${W(e.proficiencyXp)} / ${W(u)} XP`,m=l?`Auto-levels from battle combat experience. Damage threshold: ${W(i.struggleDamageTaken%c.threshold)} / ${c.threshold} DMG`:`Auto-levels from battle combat experience · ${W(function(e,t){return Math.max(0,_s(e)-t)}(e.rank,e.proficiencyXp))} XP to next rank · Damage threshold: ${W(i.struggleDamageTaken%c.threshold)} / ${c.threshold} DMG`;return`
    <article class="talent-passive-card" data-talent-card="passive:${Q(e.id)}"
      style="--talent-accent:${a};">
      <div class="talent-talent-head">
        <span class="talent-emblem" aria-hidden="true">
          <span class="talent-emblem-code">${Q(l9(e.id))}</span>
        </span>
        <div class="talent-talent-copy">
          <div class="talent-talent-title-row">
            <h4 class="talent-talent-name">${Q(e.name)}</h4>
            <span class="talent-talent-bonus" style="color:${r?a:eS};">
              ${Q(c.currentBonus)}
            </span>
          </div>
          <p class="talent-meta-text">${Q(e.description)} · ${Q(c.bonusText)}</p>
        </div>
      </div>

      <div class="talent-rank-line" style="color:${l?m9:a};">
        ${Q(f)}
      </div>

      <div class="talent-prof-head">
        <span class="talent-prof-label" style="color:${a};">BATTLE PROFICIENCY · +50% XP PER LEVEL</span>
        <span class="talent-prof-value">${Q(p)}</span>
      </div>
      <div class="talent-progress">
        <span class="talent-progress-fill" style="width:${d}%;background:${a};"></span>
      </div>

      <p class="talent-meta-text">${Q(m)}</p>
    </article>`}(t,e,n,a)).join(``)}</div>`)}(t)}
      ${function(e){let t=e.talent;return nS(`ACTIVE COMBAT TALENTS`,m9,`AUTOMATIC POWERS`,`<div class="talent-active-list">${t.activeTalents.map(e=>function(e,t){let n=u9(e.id),r=e.cooldownRemaining>0,i=e.isActive,a=hs(e.rank),o=t>=a&&e.rank<e.maxRank,s=ms(e,e.rank),c=e.rank<e.maxRank?ms(e,e.rank+1):s,l=s-c,u=fs(e.rank),d=fs(e.rank+1),f=ps(e,e.rank),p=ps(e,e.rank+1),m=i?`is-active`:r?`is-cooling`:`is-ready`,h=i?`ACTIVE (${tS(e.durationRemaining)}s)`:r?`CD: ${tS(e.cooldownRemaining)}s`:`READY`,g=e.rank<e.maxRank?`Power: ${tS(u*100)}% → ${tS(d*100)}% (+10%)`:`Power: ${tS(u*100)}% [MAX]`,_=e.durationSeconds>0?e.rank<e.maxRank?`Duration: ${tS(f)}s → ${tS(p)}s`:`Duration: ${tS(f)}s`:``,v=e.rank<e.maxRank&&l>.05?`Cooldown: ${s.toFixed(1)}s → ${c.toFixed(1)}s (saves ${l.toFixed(1)}s)`:`Cooldown: ${s.toFixed(1)}s`,y=r?`COOLDOWN...`:`TRIGGER NOW`,b=e.rank>=e.maxRank?`MAX`:`UPGRADE (${a} TP)`;return`
    <article class="talent-active-card ${m}" data-talent-card="active:${Q(e.id)}"
      style="--talent-accent:${n};">
      <div class="talent-talent-head">
        <span class="talent-emblem ${r&&!i?`is-cooling`:``}" aria-hidden="true">
          <span class="talent-emblem-code">${Q(l9(e.id))}</span>
        </span>
        <div class="talent-talent-copy">
          <div class="talent-talent-title-row">
            <h4 class="talent-talent-name">${Q(e.name)}</h4>
            <span class="talent-status ${m}">${Q(h)}</span>
          </div>
          <p class="talent-talent-desc">${Q(e.description)}</p>
        </div>
      </div>

      <div class="talent-rank-line" style="color:${n};">
        ${e.rank>=e.maxRank?`[MAX RANK: ${e.rank}/${e.maxRank}]`:`[RANK ${e.rank}/${e.maxRank}]`}
      </div>

      <div class="talent-stat-row">
        <span class="talent-power">${Q(g)}</span>
        ${_?`<span class="talent-duration">${Q(_)}</span>`:``}
      </div>
      <div class="talent-cooldown">${Q(v)}</div>

      <div class="talent-actions">
        <button type="button" class="talent-button ${r?``:`is-filled`}"
          data-talent-activate="${Q(e.id)}" ${r?`disabled`:``}
          style="--talent-button:${n};">${Q(y)}</button>
        <button type="button" class="talent-button"
          data-talent-upgrade="${Q(e.id)}" ${o?``:`disabled`}
          style="--talent-button:${h9};">${Q(b)}</button>
      </div>
    </article>`}(e,t.talentPoints)).join(``)}</div>`)}(t)}
    </div>`}({state:e}):void 0})}harvestTabHTML(e){return function(e){let{state:t,activeActivity:n,onSelectActivity:r,onHarvestPlot:i,onMineVein:a,onTogglePlotAutoQueue:o,onToggleVeinAutoQueue:s,onToggleAutoCollect:c,onUpgradeDiscipline:l}=e,u=t.harvest,d=u.farmingLvl>=10||u.miningLvl>=10,f=n===`FARMING`?u.plots.filter(e=>e.isReady).length:u.veins.filter(e=>e.isReady).length;return`
    <div class="harvest-shell">
      ${n===`FARMING`?function(e){let t=e.harvest;return`
    <div class="section-banner" style="--accent:${K.success};">
      <div class="section-banner-accent"></div>
      <div class="section-banner-text">
        <div class="section-banner-code">HARVEST // AGRI-DOME</div>
        <div class="section-banner-title">BIO-EXTRACTION</div>
        <div class="section-banner-sub">FARMING LV ${t.farmingLvl} · MINING LV ${t.miningLvl}</div>
        <div class="section-banner-readout">${t.plots.filter(e=>e.isReady).length}/${t.plots.length} PLOTS READY</div>
      </div>
    </div>
  `}(t):function(e){let t=e.harvest;return`
    <div class="section-banner" style="--accent:${K.credits};">
      <div class="section-banner-accent"></div>
      <div class="section-banner-text">
        <div class="section-banner-code">HARVEST // MINING DECK</div>
        <div class="section-banner-title">BIO-EXTRACTION</div>
        <div class="section-banner-sub">FARMING LV ${t.farmingLvl} · MINING LV ${t.miningLvl}</div>
        <div class="section-banner-readout">${t.veins.filter(e=>e.isReady).length}/${t.veins.length} VEINS READY</div>
      </div>
    </div>
  `}(t)}
      <div class="harvest-activity-selector">${function(e,t,n){let r=e===`FARMING`,i=e===`MINING`;return`
    <div class="harvest-activity-selector">
      <div class="harvest-activity-card ${r?`active`:``}" style="--card-color:${K.success};">
        <button class="harvest-activity-btn" data-harvest-activity="FARMING">
          <span class="harvest-activity-label">FARMING</span>
          ${t>0?`<span class="harvest-ready-badge">${t}</span>`:``}
        </button>
      </div>
      <div class="harvest-activity-card ${i?`active`:``}" style="--card-color:${K.credits};">
        <button class="harvest-activity-btn" data-harvest-activity="MINING">
          <span class="harvest-activity-label">MINING</span>
          ${t>0?`<span class="harvest-ready-badge">${t}</span>`:``}
        </button>
      </div>
    </div>
  `}(n,f,r)}</div>
      ${function(e,t,n){let r=e.harvest,i=t&&r.autoCollectEnabled;return`
    <div class="harvest-automation-card" style="--accent:${i?K.success:K.border};">
      <div class="harvest-auto-row">
        <div class="harvest-auto-info">
          <div class="harvest-auto-title">AUTO-HARVEST ALL</div>
          <div class="harvest-auto-desc">
            ${t?i?`Every plot and vein collects itself. Per-plot AUTO is not needed while this is on.`:`Turn on to collect every plot and vein. Leave off to automate only queued rows.`:`Unlocks at Farming or Mining level 10.`}
          </div>
        </div>
        <button
          class="harvest-auto-switch ${i?`on`:``}"
          data-harvest-auto-collect="${i?`off`:`on`}"
          ${t?``:`disabled`}
        >
          ${t?i?`ON`:`OFF`:`LVL 10`}
        </button>
      </div>
    </div>
  `}(t,d,c)}
      ${n===`FARMING`?function(e,t,n,r){let i=e.harvest,a=i.upgrades.find(e=>e.id===`harvest_speed`)?.rank??0,o=(i.upgrades.find(e=>e.id===`harvest_yield`)?.rank??0)+(e.armory.upgrades.find(e=>e.id===`herb_yield`)?.rank??0),s=Math.max(.2,.97**(i.farmingLvl-1)*.92**a),c=1+Math.floor(i.farmingLvl/10),l=i.plots.filter(e=>e.autoQueue).length,u=i.plots.map((e,r)=>function(e,t,n,r,i,a,o,s){let c=e.isReady,l=e.autoQueue,u=Math.max(0,Math.min(1,e.growthProgress));return`
    <div class="plot-row ${c?`ready`:``}">
      <div class="plot-info">
        <div class="plot-name">${e.herbName.toUpperCase()}</div>
        <div class="plot-meta">LV ${e.reqLvl} · ${e.durationSeconds.toFixed(1)}s · ${i} QUEUE</div>
        <div class="plot-progress">
          <div class="plot-progress-track">
            <div class="plot-progress-fill" style="width:${(u*100).toFixed(0)}%;background:${c?K.success:K.mana};"></div>
          </div>
          <div class="plot-progress-label">${(u*100).toFixed(0)}%</div>
        </div>
        <div class="plot-yield">+${n} YIELD</div>
      </div>
      <div class="plot-actions">
        <button
          class="forgery-btn ${c?`primary`:`default`}"
          data-harvest-plot="${t}"
          ${c?``:`disabled`}
        >
          ${c?`HARVEST`:`GROWING`}
        </button>
        <button
          class="forgery-btn default"
          data-harvest-plot-queue="${t}"
          ${l?`active`:``}
        >
          ${l?`AUTO ON`:`AUTO`}
        </button>
      </div>
    </div>
  `}(e,r,o,s,c,l,t,n)),d=h5(e,`FARM`,r);return`
    <div class="harvest-body">
      <div class="section-banner" style="--accent:${K.success};">
        <div class="section-banner-accent"></div>
        <div class="section-banner-text">
          <div class="section-banner-code">FARMING // BIO-FARMS</div>
          <div class="section-banner-title">BIO-FARMING</div>
          <div class="section-banner-sub">LV ${i.farmingLvl} · FRACTAL ${s.toFixed(2)} · +${o} YIELD · ${c} QUEUES · ${l} ACTIVE</div>
        </div>
      </div>
      <div class="plots-panel">
        <div class="panel-title">PLOTS</div>
        <div class="plots-list">${u.join(``)}</div>
      </div>
      ${d?`<div class="harvest-upgrades">${d}</div>`:``}
    </div>
  `}(t,i,o,l):function(e,t,n,r){let i=e.harvest,a=i.upgrades.find(e=>e.id===`mining_speed`)?.rank??0,o=i.upgrades.find(e=>e.id===`mining_yield`)?.rank??0,s=Math.max(.2,.97**(i.miningLvl-1)*.92**a),c=1+Math.floor(i.miningLvl/10),l=i.veins.filter(e=>e.autoQueue).length,u=i.veins.map((e,r)=>function(e,t,n,r,i,a,o,s){let c=e.isReady,l=e.autoQueue,u=Math.max(0,Math.min(1,e.miningProgress));return`
    <div class="plot-row ${c?`ready`:``}">
      <div class="plot-info">
        <div class="plot-name">${e.oreName.toUpperCase()}</div>
        <div class="plot-meta">LV ${e.reqLvl} · ${e.durationSeconds.toFixed(1)}s · ${i} QUEUE</div>
        <div class="plot-progress">
          <div class="plot-progress-track">
            <div class="plot-progress-fill" style="width:${(u*100).toFixed(0)}%;background:${c?K.credits:K.chrome};"></div>
          </div>
          <div class="plot-progress-label">${(u*100).toFixed(0)}%</div>
        </div>
        <div class="plot-yield">+${n} ORE</div>
      </div>
      <div class="plot-actions">
        <button
          class="forgery-btn ${c?`primary`:`default`}"
          data-mine-vein="${t}"
          ${c?``:`disabled`}
        >
          ${c?`MINE`:`DRILLING`}
        </button>
        <button
          class="forgery-btn default"
          data-mine-vein-queue="${t}"
          ${l?`active`:``}
        >
          ${l?`AUTO ON`:`AUTO`}
        </button>
      </div>
    </div>
  `}(e,r,o,s,c,l,t,n)),d=h5(e,`MINE`,r);return`
    <div class="harvest-body">
      <div class="section-banner" style="--accent:${K.credits};">
        <div class="section-banner-accent"></div>
        <div class="section-banner-text">
          <div class="section-banner-code">MINING // ORE DRILLS</div>
          <div class="section-banner-title">PLASMA EXCAVATION</div>
          <div class="section-banner-sub">LV ${i.miningLvl} · FRACTAL ${s.toFixed(2)} · +${o} ORE · ${c} QUEUES · ${l} ACTIVE</div>
        </div>
      </div>
      <div class="plots-panel">
        <div class="panel-title">VEINS</div>
        <div class="plots-list">${u.join(``)}</div>
      </div>
      ${d?`<div class="harvest-upgrades">${d}</div>`:``}
    </div>
  `}(t,a,s,l)}
    </div>
  `}({state:e,activeActivity:cS,onSelectActivity:e=>{cS=e,this.render(this.engine.getState())},onHarvestPlot:e=>{this.engine.harvestPlot(e),this.render(this.engine.getState())},onMineVein:e=>{this.engine.mineVein(e),this.render(this.engine.getState())},onTogglePlotAutoQueue:e=>{this.engine.togglePlotAutoQueue(e),this.render(this.engine.getState())},onToggleVeinAutoQueue:e=>{this.engine.toggleVeinAutoQueue(e),this.render(this.engine.getState())},onToggleAutoCollect:()=>{this.engine.toggleAutoCollect(),this.render(this.engine.getState())},onUpgradeDiscipline:(e,t)=>this.onHarvestUpgradeDiscipline(e,t)})}forgeTabHTML(e){return function(e){let{state:t,activeSection:n,activeCategory:r,selectedBracket:i,selectedTierOrdinal:a,autoBarUsagePct:o,onSelectSection:s,onSelectCategory:c,onSelectBracket:l,onSelectTierOrdinal:u,onStartSmelting:d,onSelectSmeltOre:f,onMergeBars:p,onBuyForgeUpgrade:m,onToggleAutoSmelt:g,onToggleAutoMerge:y,onToggleAutoCraft:b,onSetAutoCraftTier:x,onSetAutoBarUsage:S,onCraftEquipment:C,onUpgradeDiscipline:w,onCraftHighest:T}=e,ee=t5.map(([e,t])=>function(e,t){return`

    <div class="forge-section-tab ${t?`active`:``}" data-forge-section="${e}" style="--tab-color:${K.credits};">

      <button class="forge-section-tab-btn" data-forge-section="${e}">${e}</button>

    </div>

  `}(e,n===e)).join(``),ne=n===`SMELTING`?function(e,t,n,r,i,a,o,s,c,l){let u=e.forge,d=u.smeltingUpgrades,f=v.find(e=>e.ore.toLowerCase()===(u.selectedOre??``).toLowerCase())??v[0],p=de(d),m=fe(d),h=le(d),g=ue(d),y=pe(d),b=Math.max(0,y-u.batches.length),x=i5(e)[f.ore]??0,S=i5(e).Coal??0,C=Math.max(0,Math.min(Math.floor(x/p),Math.floor(S/m),b)),w=he(d),T=v.map(t=>{let n=t.ore===f.ore,r=i5(e)[t.ore]??0;return`

      <div class="smelt-ore-chip ${n?`selected`:``}" data-smelt-ore="${t.ore}" style="--chip-color:${K.credits};">

        <button class="smelt-ore-btn" data-smelt-ore="${t.ore}">${t.ore.toUpperCase()} (${W(r)})</button>

      </div>

    `}).join(``),ee=f.bar,te=u.batches.map((e,t)=>{let n=Math.max(.1,le(d)),r=Math.max(0,Math.min(1,1-e.remainingSeconds/n)),i=_(e.ore);return`

      <div class="smelt-bay" data-smelt-bay="${t}">

        <div class="smelt-bay-header">

          <span class="smelt-bay-label">BAY ${t+1} · ${i.toUpperCase()}</span>

          <span class="smelt-bay-time">${(r*100).toFixed(0)}% · ${Math.floor(e.remainingSeconds)}s</span>

        </div>

        <div class="smelt-bay-track">

          <div class="smelt-bay-fill" style="width:${r*100}%;background:${K.credits};"></div>

        </div>

      </div>

    `}).join(``)||`<div class="smelt-empty">NO BATCH LOADED. SELECT AN ORE AND PRESS SMELT.</div>`,ne=d.map(t=>l5(t,e.player.gold,r)).join(``);return`

    <div class="smelting-section">

      <div class="section-banner" style="--accent:${K.credits};">

        <div class="section-banner-accent"></div>

        <div class="section-banner-text">

          <div class="section-banner-code">FORGERY // SMELTING</div>

          <div class="section-banner-title">FURNACE BAY</div>

          <div class="section-banner-sub">${u.batches.length}/${y} BAYS RUNNING · ${W(p)} ORE + ${W(m)} COAL -> ${W(g)} BAR · ${h.toFixed(1)}s</div>

          <div class="section-banner-readout">${W(u.barsSmelted)} BARS</div>

        </div>

      </div>

      <div class="sci-fi-panel" style="--panel-accent:${K.credits};">

        <div class="sci-fi-panel-title">FURNACE FEED</div>

        <div class="sci-fi-panel-tag">${W(x)} ORE</div>

        <div class="panel-body">

          <div class="panel-micro-text">SELECT THE ORE THIS FURNACE LOADS</div>

          <div class="smelt-ore-chips">${T}</div>

        </div>

      </div>

      <div class="tech-card" style="--accent:${K.credits};">

        <div class="tech-card-title">${f.ore.toUpperCase()}</div>

        <div class="tech-card-tag">OUTPUT: ${ee.toUpperCase()}</div>

        <div class="tech-card-body">

          <div class="recipe-row">

            <span class="ore-sprite">${function(e){return`<span class="ore-icon">${p5[e]??p5.Stone}</span>`}(f.ore)}</span>

            <span class="recipe-arrow" style="color:${K.credits};">-></span>

            <span class="bar-sprite">${f5(ee)}</span>

            <span class="recipe-output">${ee.toUpperCase()}</span>

          </div>

          <div class="forge-readout"><span class="forge-readout-label">ORE PER BATCH</span><span class="forge-readout-value">${W(p)}x ${f.ore}</span></div>

          <div class="forge-readout"><span class="forge-readout-label">COAL PER BATCH</span><span class="forge-readout-value">${W(m)}x Coal</span></div>

          <div class="forge-readout"><span class="forge-readout-label">BARS PER BATCH</span><span class="forge-readout-value">${W(g)}x ${ee}</span></div>

          <div class="forge-readout"><span class="forge-readout-label">PRODUCTION TIME</span><span class="forge-readout-value">${h.toFixed(1)}s</span></div>

          <div class="forge-readout"><span class="forge-readout-label">FURNACE CAPACITY</span><span class="forge-readout-value">${u.batches.length}/${y} BAYS</span></div>

        </div>

      </div>

      <div class="sci-fi-panel" style="--panel-accent:${K.chrome};">

        <div class="sci-fi-panel-title">FURNACE BAYS</div>

        <div class="sci-fi-panel-tag">${b} FREE</div>

        <div class="panel-body">${te}</div>

      </div>

      <div class="smelt-actions">

        <button class="forgery-btn ${C>0?`primary`:`default`}" data-start-smelt="1" ${C>0?``:`disabled`}>SMELT 1 BATCH</button>

        <button class="forgery-btn ${C>0&&b>0?`primary`:`default`}" data-start-smelt="${b}" ${C>0&&b>0?``:`disabled`}>FILL ${b} BAYS</button>

      </div>

      <div class="forge-automation-row">

        <div class="automation-toggle">

          <span class="automation-label">AUTOMATED SMELTING</span>

          <span class="automation-hint">${w?`Refills free bays with `+f.ore+`.`:`Research Automated Smelting to unlock.`}</span>

          <button class="automation-switch ${u.autoSmelt?`on`:``}" data-auto-smelt="${u.autoSmelt?`off`:`on`}">${u.autoSmelt?`ON`:`OFF`}</button>

        </div>

      </div>

      <div class="forge-automation-row">

        <div class="automation-toggle">

          <span class="automation-label">MERGE AUTOMATION</span>

          <span class="automation-hint">${et(u.mergeUpgrades)?`Merges eligible bars every pass.`:`Research Merge Automation to unlock.`}</span>

          <button class="automation-switch ${u.autoMerge?`on`:``}" data-auto-merge="${u.autoMerge?`off`:`on`}">${u.autoMerge?`ON`:`OFF`}</button>

        </div>

      </div>

      <div class="forge-automation-row">

        <div class="automation-toggle">

          <span class="automation-label">EQUIPMENT AUTOMATION</span>

          <span class="automation-hint">Forges tier ${u.autoCraftTier} sets from the bar stock.</span>

          <button class="automation-switch ${u.autoCraft?`on`:``}" data-auto-craft="${u.autoCraft?`off`:`on`}">${u.autoCraft?`ON`:`OFF`}</button>

        </div>

      </div>

      <div class="auto-craft-tier-row">

        <span class="auto-craft-label">AUTO-FORGE TIER</span>

        <button class="auto-craft-btn" data-set-auto-craft-tier="${u.autoCraftTier-1}">-</button>

        <span class="auto-craft-value" style="color:${K.credits};">T${u.autoCraftTier}</span>

        <button class="auto-craft-btn" data-set-auto-craft-tier="${u.autoCraftTier+1}">+</button>

      </div>

      <div class="auto-bar-usage-row">

        <span class="auto-bar-label">SHARE OF EACH STACK AUTOMATION MAY SPEND</span>

        ${d5(c,`auto_bar_usage`,l)}

      </div>

      ${ne?`<div class="forge-upgrades-card">${ne}</div>`:``}

    </div>

  `}(t,f,d,m,g,y,b,x,o,S):n===`MERGING`?function(e,t,n,r,i,a){let o=e.forge,s=o.mergeUpgrades,c=_e(s),l=i5(e),u=function(e){let t=E(e,te),n=[1];return t>=1&&n.push(10),t>=2&&n.push(100),t>=3&&n.push(h),n}(s),d=et(s),f=[];for(let e=1;e<20;e++){let t=c5(e),n=c5(e+1);if(!t||!n)continue;let r=ge(e,s),i=l[t]??0,a=Math.floor(i/r),o=e+1>c,d=l[n]??0,p=u.map(t=>{let n=t===1e6?`MAX`:`x`+t;return`

        <button class="merge-btn ${t===1e6?`primary`:`default`}" data-merge-tier="${e}" data-merge-qty="${t}" ${o||a===0?`disabled`:``}>

          ${n}

        </button>

      `}).join(``);f.push(`

      <div class="merge-tier-row ${o?`locked`:a>0?`ready`:``}" data-merge-tier="${e}" style="--merge-color:${K.chrome};">

        <div class="merge-tier-header">

          <div class="merge-tier-bars">

            ${f5(t)}

            <span class="merge-arrow" style="color:${o?K.textDisabled:K.credits};">-></span>

            ${f5(n)}

          </div>

          <div class="merge-tier-info">

            <div class="merge-tier-name" style="color:${o?K.textDisabled:K.textPrimary};">${t} -> ${n}</div>

            <div class="merge-tier-meta" style="color:${o?K.hp:K.textDisabled};">${o?`TIER UNLOCK RESEARCH REQUIRED`:`RATIO ${r}:1 · AVAILABLE ${a}`}</div>

          </div>

          <div class="merge-tier-counts">

            <div class="merge-tier-have" style="color:${a>0?K.success:K.hp};">${W(i)} HELD</div>

            <div class="merge-tier-output">${W(d)} ${n}</div>

          </div>

        </div>

        <div class="merge-tier-buttons">${p}</div>

        ${a>0&&!o?`<div class="merge-preview" style="color:${K.credits};">PREVIEW: ${W(r*a)}x ${t} -> ${W(a)}x ${n}</div>`:``}

      </div>

    `)}return`

    <div class="merging-section">

      <div class="section-banner" style="--accent:${K.chrome};">

        <div class="section-banner-accent"></div>

        <div class="section-banner-text">

          <div class="section-banner-code">FORGERY // BAR MERGING</div>

          <div class="section-banner-title">TIER LADDER</div>

          <div class="section-banner-sub">ADJACENT-TIER CONVERSION · CEILING TIER ${c} · ${W(o.mergesDone)} MERGES</div>

          <div class="section-banner-readout">MAX TIER ${c}</div>

        </div>

      </div>

      <div class="forge-automation-row">

        <div class="automation-toggle">

          <span class="automation-label">AUTOMATIC MERGING</span>

          <span class="automation-hint">${d?`Runs from the lowest eligible tier upward.`:`Research Merge Automation to unlock.`}</span>

          <button class="automation-switch ${o.autoMerge?`on`:``}" data-auto-merge="${o.autoMerge?`off`:`on`}">${o.autoMerge?`ON`:`OFF`}</button>

        </div>

      </div>

      <div class="auto-bar-usage-row">

        <span class="auto-bar-label">SHARE OF EACH STACK AUTOMATION MAY SPEND</span>

        ${d5(i,`merge_bar_usage`,a)}

      </div>

      <div class="merge-tiers">${f.join(``)}</div>

      ${o.mergeUpgrades.map(t=>l5(t,e.player.gold,n)).join(``)?`<div class="forge-upgrades-card">${o.mergeUpgrades.map(t=>l5(t,e.player.gold,n)).join(``)}</div>`:``}

    </div>

  `}(t,p,m,y,o,S):function(e,t,n,r,i,a,o,s,c,l){let u=function(e,t){let n=e.armory.upgrades.filter(e=>[`forge_quality`,`resource_saving`,`nano_reinforce`].includes(e.id));return n.length===0?``:`

    <div class="sci-fi-panel" style="--panel-accent:${K.credits};">

      <div class="sci-fi-panel-title">SMITHING ENHANCEMENT PROTOCOLS</div>

      <div class="sci-fi-panel-tag">${W(e.player.gold)} CR</div>

      <div class="panel-body">

        ${n.map(n=>function(e,t,n){let r=u5(e.baseCost,e.rank,e.costMultiplier),i=t>=r,a=e.rank>=e.maxRank;return`

    <div class="smithing-upg-card" data-upg-id="${e.id}" style="--accent:${K.credits};">

      <div class="upg-card-left">

        <div class="upg-name">${e.name.toUpperCase()}</div>

        <div class="upg-desc" style="color:${K.credits};">${e.description}</div>

        <div class="upg-rank-badge" style="color:${a?K.credits:K.chrome};">${a?`[MAX RANK: ${e.rank}/${e.maxRank}]`:`[RANK ${e.rank}/${e.maxRank}]`}</div>

      </div>

      <button class="forgery-btn ${i&&!a?`primary`:`default`}" data-upgrade-discipline="${e.id}" ${i&&!a?``:`disabled`}>

        ${a?`MAX RANK`:`ENHANCE ${W(r)}`}

      </button>

    </div>

  `}(n,e.player.gold,t)).join(``)}

      </div>

    </div>

  `}(e,c),d=[[`ALL`,`ALL`,K.chrome],[`RIFLE`,`RIFLE`,K.hp],[`SIDEARM`,`SIDE`,K.hp],[`BLADE`,`BLADE`,K.hp],[`HEAD`,`HEAD`,K.shield],[`BODY`,`BODY`,K.shield],[`ARMS`,`ARMS`,K.shield],[`LEGS`,`LEGS`,K.shield],[`SUPPORT`,`SUPPORT`,K.shield]].map(([e,n,r])=>function(e,t,n){return`

    <div class="forge-category-tab ${t?`active`:``}" data-forge-category="${e}" style="--tab-color:${n};">

      <button class="forge-category-tab-btn" data-forge-category="${e}">${e===`ALL`?`ALL`:e}</button>

    </div>

  `}(e,t===e,r)).join(``),f=[{name:`MORTAL`,startOrdinal:1,endOrdinal:18},{name:`HEROIC`,startOrdinal:19,endOrdinal:27},{name:`ASCENDANT`,startOrdinal:28,endOrdinal:34},{name:`TRANSCENDENT`,startOrdinal:35,endOrdinal:49},{name:`UNIVERSAL`,startOrdinal:50,endOrdinal:70},{name:`INFINITY`,startOrdinal:71,endOrdinal:D()}].map(e=>`

      <div class="bracket-chip ${n===e.name?`selected`:``}" data-bracket="${e.name}" style="--chip-color:${K.credits};">

        <button class="bracket-chip-btn" data-bracket="${e.name}">${e.name}</button>

      </div>

    `).join(``),p=function(e,t,n){let r=e?n5(e)??null:null,i=[];for(let e=1;e<=D();e++){let n=at(e),a=!r||e>=r.startOrdinal&&e<=r.endOrdinal,o=t===e,s=s5(e);i.push(`

      <div class="tier-spectrum-cell ${o?`selected`:``}" data-tier-ordinal="${e}" style="--cell-color:${s};opacity:${a?1:.4};">

        <button class="tier-spectrum-btn" data-tier-ordinal="${e}">${n.id}</button>

      </div>

    `)}return`<div class="tier-spectrum">${i.join(``)}</div>`}(n,r,o),m=r>0?r:n5(n)?.startOrdinal??1,h=at(m),g=s5(m),_={total:a5(e,t,n,r),ready:o5(e,t,n,r)},v=function(e,t,n,r){let i=t===`ALL`?pr:[r5(t)],a=n?n5(n):null,[o,s]=r>0?[r,r]:a?[a.startOrdinal,a.endOrdinal]:[1,D()],c=[];for(let e of i){let t=so[e]??[];for(let e of t)e.tier>=o&&e.tier<=s&&c.push(e)}return c}(e,t,n,r).map(t=>function(e,t,n){var r;let i=i5(t)[e.reqBar]??0,a=i>=e.reqQty,o=s5(e.tier),s=(r=(e.tier,n5(`MORTAL`))?.name??`MORTAL`,[`TRANSCENDENT`,`UNIVERSAL`,`INFINITY`].includes(r)?`PREMIUM TIER`:[`HEROIC`,`ASCENDANT`].includes(r)?`ELITE TIER`:null);return`

    <div class="forge-recipe-card" data-recipe-slot="${e.slot}" data-recipe-tier="${e.tier}" style="--accent:${o};">

      <div class="recipe-card-left">

        <div class="recipe-name">${e.name.toUpperCase()}</div>

        <div class="recipe-meta">${e.slot.toUpperCase()} · ${e.tier}</div>

        <div class="recipe-stat" style="color:${o};">${e.statPreview}</div>

        ${s?`<div class="recipe-tier-cue" style="color:${o};">${s}</div>`:``}

      </div>

      <div class="recipe-card-right">

        <div class="recipe-cost">

          <span class="recipe-cost-label">${e.reqBar.toUpperCase()}</span>

          <span class="recipe-cost-qty">x${e.reqQty}</span>

          <span class="recipe-cost-have" style="color:${a?K.success:K.textDisabled};">${W(i)}</span>

        </div>

        <button class="forgery-btn ${a?`primary`:`default`}" data-craft-equipment="${e.slot}|${e.tier}|${e.reqBar}|${e.name}|${e.reqQty}" ${a?``:`disabled`}>

          ${a?`CRAFT`:`NEED `+e.reqBar.toUpperCase()}

        </button>

      </div>

    </div>

  `}(t,e,s)).join(``)||`<div class="forge-empty">NO RECIPES FOUND MATCHING FILTER SELECTION</div>`;return`

          <div class="equipment-section">

      <div class="forge-upgrades-card">${u}</div>

      <div class="section-banner" style="--accent:${K.credits};">

        <div class="section-banner-accent"></div>

        <div class="section-banner-text">

          <div class="section-banner-code">EQUIPMENT // CRAFTING</div>

          <div class="section-banner-title">EQUIPMENT // CRAFTING</div>

          <div class="section-banner-sub">SMITHING LV ${e.armory.smithingLvl}</div>

        </div>

      </div>

      <div class="forge-category-tabs">${d}</div>

      <div class="forge-bracket-selector">

        <div class="forge-bracket-label" style="color:${K.credits};">BRACKET</div>

        <div class="forge-bracket-chips">${f}</div>

      </div>

      <div class="forge-tier-spectrum">${p}</div>

      <div class="forge-fast-craft">

        <div class="forge-fast-craft-label" style="color:${K.credits};">FAST FABRICATION PROTOCOLS</div>

        <div class="forge-fast-craft-buttons">

          <button class="forgery-btn default" data-auto-forge-tier="${m}" style="--btn-color:${g};">AUTO-FORGE ${h.id} SET</button>

          <button class="forgery-btn default" data-craft-highest style="--btn-color:${K.mana};">HIGHEST POSSIBLE GEAR</button>

        </div>

      </div>

      <div class="forge-results-summary">

        <span class="forge-results-total">${_.total} FORGE RECIPES</span>

        ${_.ready>0?`<span class="forge-results-ready" style="color:${K.success};">${_.ready} CRAFTABLE</span>`:``}

      </div>

      <div class="forge-recipe-list">${v}</div>

    </div>

  `}(t,r,i,a,c,l,u,C,w,T);return`

    <div class="forge-shell">

      <div class="section-banner" style="--accent:${K.credits};">

        <div class="section-banner-accent"></div>

        <div class="section-banner-text">

          <div class="section-banner-code">FORGERY // FABRICATION BAY</div>

          <div class="section-banner-title">WORKSTATION</div>

          <div class="section-banner-sub">${a5(t,r,i,a)} RECIPES ARMED · ${o5(t,r,i,a)} READY TO PRESS · ${D()} TIER LADDER</div>

          <div class="section-banner-readout">SMITH ${t.armory.smithingLvl}</div>

        </div>

      </div>

      <div class="forge-section-tabs">${ee}</div>

      <div class="forge-body">${ne}</div>

    </div>

  `}({state:e,activeSection:sS.activeSection,activeCategory:sS.activeCategory,selectedBracket:sS.selectedBracket,selectedTierOrdinal:sS.selectedTierOrdinal,autoBarUsagePct:e.automation.autoBarUsagePct,onSelectSection:e=>{sS.activeSection=e,this.render(this.engine.getState())},onSelectCategory:e=>{sS.activeCategory=e,this.render(this.engine.getState())},onSelectBracket:e=>{sS.selectedBracket=e,this.render(this.engine.getState())},onSelectTierOrdinal:e=>{sS.selectedTierOrdinal=e,this.render(this.engine.getState())},onStartSmelting:t=>{this.engine.startSmelting(t,e.automation.autoBarUsagePct),this.render(this.engine.getState())},onSelectSmeltOre:e=>{this.engine.selectSmeltingOre(e),this.render(this.engine.getState())},onMergeBars:(t,n)=>{this.engine.mergeBars(t,n,e.automation.autoBarUsagePct),this.render(this.engine.getState())},onCraftHighest:()=>{this.engine.craftHighestPossible(),this.render(this.engine.getState())},onBuyForgeUpgrade:e=>{this.engine.buyForgeUpgrade(e),this.render(this.engine.getState())},onUpgradeDiscipline:(e,t)=>this.onForgeUpgradeDiscipline(e,t),onToggleAutoSmelt:()=>{this.engine.setAutoSmelt(!e.forge.autoSmelt),this.render(this.engine.getState())},onToggleAutoMerge:()=>{this.engine.setAutoMerge(!e.forge.autoMerge),this.render(this.engine.getState())},onToggleAutoCraft:()=>{this.engine.setAutoCraft(!e.forge.autoCraft),this.render(this.engine.getState())},onSetAutoCraftTier:e=>{this.engine.setAutoCraftTier(e),this.render(this.engine.getState())},onSetAutoBarUsage:e=>{this.engine.setAutoBarUsage(e),this.render(this.engine.getState())},onCraftEquipment:(e,t,n,r,i)=>this.onForgeCraftEquipment(void 0,e,t,n,r,i)})}statsTabHTML(e){return function(e){let t=tc(e),n=u(e,t),r=t.gearScore;return`
    <div class="stats-shell">
      ${hy(`ANALYSIS // HERO TELEMETRY`,K.chrome,r+` GS`,`
      <div class="stats-identity">
        <span class="stats-player-tag">${e.meta.playerName.toUpperCase()}</span>
        <span class="stats-identity-line">LV ${e.player.lvl} · ${W(n)} TRUE DPS</span>
      </div>
    `,my)}
      ${function(e,t,n){return`<div class="seg-tabs">${e.map(e=>`<button class="seg-tab ${e.id===t?`selected`:``}" data-seg-tab="${e.id}" style="--seg-accent:${n}">${e.label}</button>`).join(``)}</div>`}([{id:`stat`,label:`STAT`},{id:`armoury`,label:`ARMOURY`}],`stat`,K.chrome)}
      <div class="stats-sections">
        <div class="stats-section" data-stat-tab="stat">
          ${function(e,t,n){let r=[{label:`HERO DPS`,value:W(t.physicalDamage),color:K.hp},{label:`TOTAL DPS`,value:W(n),color:K.chrome},{label:`BEAST DPS`,value:W(o(e.beasts)),color:K.success},{label:`LEGION DPS`,value:W(c(e.necro)),color:K.mana},{label:`COMBAT POWER`,value:W(d(t,n)),color:K.credits},{label:`CRIT CHANCE`,value:W(t.critChance*100)+`%`,color:K.rank},{label:`CRIT DAMAGE`,value:W(t.critDamage)+`x`,color:K.rank},{label:`DROP CHANCE`,value:W(t.lootChance*100)+`%`,color:K.rank},{label:`GEAR SCORE`,value:String(t.gearScore),color:K.credits},{label:`TALENT POINTS`,value:String(e.talent.talentPoints),color:K.diamonds}].map(e=>`
    <div class="stat-card" style="border-color:${e.color};">
      <div class="stat-label">${e.label}</div>
      <div class="stat-value" style="color:${e.color};">${e.value}</div>
    </div>
  `).join(``);return hy(`STAT // PLAYER STAT OVERVIEW`,K.chrome,``,`<div class="stats-grid">${r}</div>`,my)}(e,t,n)}
        </div>
        <div class="stats-section" data-stat-tab="armoury">
          ${function(e,t){let n=[{label:`WEAPON DMG`,value:W(t.weaponDmg),color:K.credits},{label:`ARMOR DEF`,value:W(t.armorDef),color:K.shield},{label:`MAX HP`,value:W(t.maxHp),color:K.hp},{label:`MAX SHIELD`,value:W(t.maxShield),color:K.shield},{label:`MAX MANA`,value:W(t.maxMana),color:K.mana},{label:`HP REGEN`,value:W(t.healthRegen)+`/s`,color:K.success},{label:`MANA REGEN`,value:W(t.manaRegen)+`/s`,color:K.mana},{label:`LIFESTEAL`,value:W(t.lifesteal*100)+`%`,color:K.faith}].map(e=>`
    <div class="stat-card" style="border-color:${e.color};">
      <div class="stat-label">${e.label}</div>
      <div class="stat-value" style="color:${e.color};">${e.value}</div>
    </div>
  `).join(``);return hy(`ARMOURY // LOADOUT BREAKDOWN`,K.shield,``,`<div class="stats-grid">${n}</div>`,my)}(e,t)}
        </div>
      </div>
    </div>
  `}(e)}inventoryTabHTML(e){return`<div data-arsenal-panel></div>`}settingsTabHTML(e){return e8({state:e,activeSubTab:lS??g3.SYSTEM,onSelectSubTab:e=>{lS=e,this.render(this.engine.getState())},onExportSave:()=>this.onSettingsExportSave(),onImportSave:()=>this.onSettingsImportSave(),onResetGame:()=>this.onSettingsResetGame(),onClaimDailyLogin:e=>this.engine.claimDailyLogin(e),onClaimAllDailyLogin:()=>this.engine.claimAllDailyLogin(),onSimulateNextDay:()=>this.engine.simulateNextDay(),onClaimQuest:e=>this.engine.claimQuest(e),onClaimAllQuests:e=>this.engine.claimAllQuests(e),onClaimAchievement:e=>this.onSettingsClaimAchievement(e),onClaimAllAchievements:()=>this.onSettingsClaimAllAchievements(),onToggleAutoEquip:()=>{this.engine.toggleAutoEquipBestGear(),this.render(this.engine.getState())},onToggleRunInBackground:()=>{let e=this.engine.getState();e.automation.runInBackground=!e.automation.runInBackground,this.render(this.engine.getState())},onToggleSound:()=>{let e=this.engine.getState();e.automation.soundEnabled=!e.automation.soundEnabled,this.render(this.engine.getState())},onToggleReducedMotion:()=>{let e=this.engine.getState();e.automation.reducedMotion=!e.automation.reducedMotion,this.render(this.engine.getState())},onToggleHaptics:()=>{let e=this.engine.getState();e.automation.hapticsEnabled=!e.automation.hapticsEnabled,this.render(this.engine.getState())},onToggleAdaptiveQuality:()=>{},onSetCraftUsage:e=>{let t=this.engine.getState();t.automation.craftMaterialUsagePct=Math.max(0,Math.min(100,e)),this.render(this.engine.getState())},onSetMasterVolume:e=>{let t=this.engine.getState();t.automation.masterVolumePct=Math.max(0,Math.min(100,e)),this.render(this.engine.getState())},onSetSfxVolume:e=>{let t=this.engine.getState();t.automation.sfxVolumePct=Math.max(0,Math.min(100,e)),this.render(this.engine.getState())},onToggleCelebrationSounds:()=>{let e=this.engine.getState();e.automation.celebrationSoundsEnabled=!e.automation.celebrationSoundsEnabled,this.render(this.engine.getState())},onToggleScreenShake:()=>{let e=this.engine.getState();e.automation.screenShakeEnabled=!e.automation.screenShakeEnabled,this.render(this.engine.getState())},onToggleParticleEffects:()=>{let e=this.engine.getState();e.automation.particleEffectsEnabled=!e.automation.particleEffectsEnabled,this.render(this.engine.getState())},onToggleScanlineEffects:()=>{let e=this.engine.getState();e.automation.scanlineEffectsEnabled=!e.automation.scanlineEffectsEnabled,this.render(this.engine.getState())},onSetAnimationSpeed:e=>{let t=this.engine.getState();t.automation.animationSpeedPct=Math.max(0,Math.min(100,e)),this.render(this.engine.getState())},onToggleBatterySaver:()=>{let e=this.engine.getState();e.automation.batterySaverEnabled=!e.automation.batterySaverEnabled,this.render(this.engine.getState())},onToggleBatterySaverAuto:()=>{let e=this.engine.getState();e.automation.batterySaverAuto=!e.automation.batterySaverAuto,this.render(this.engine.getState())},onSetBatteryThreshold:e=>{let t=this.engine.getState();t.automation.batterySaverThresholdPct=Math.max(0,Math.min(100,e)),this.render(this.engine.getState())},onApplyPowerProfile:e=>{let t=this.engine.getState();t.automation.batterySaverProfile=e,this.render(this.engine.getState())},onSetAutosaveInterval:e=>{let t=this.engine.getState();t.automation.autosaveIntervalSec=Math.max(1,e),this.render(this.engine.getState())},systemExpanded:uS,dailySelectedTrack:dS,dailyInspectedDay:fS,dailyAllowSimulateNextDay:!0,questSelectedPeriod:pS,questStatusFilter:mS,achievementCategoryFilter:hS,achievementStatusFilter:gS,sandbox:{active:!1,exists:!1,summary:`SANDBOX BACKEND NOT PORTED`,dialog:_S}})}onSettingsExportSave(){let e=this.engine.exportSaveJson();try{let t=new Blob([e],{type:`application/json`}),n=URL.createObjectURL(t),r=document.createElement(`a`);r.href=n,r.download=`trueidle-save-${Date.now()}.json`,r.click(),URL.revokeObjectURL(n)}catch{}try{navigator.clipboard?.writeText(e)}catch{}window.prompt(`EXPORT SAVE — copy this archive code:`,e)}onSettingsImportSave(){let e=window.prompt(`IMPORT SAVE — paste an archive code:`);e&&(this.engine.importSaveJson(e)?(this.activeTab=`settings`,this.render(this.engine.getState())):window.alert(`IMPORT FAILED: the archive code is invalid or corrupt.`))}onSettingsResetGame(){window.confirm(`INITIATE PROTOCOL RESET?

WARNING: All sectors, hero ranks, companion beasts, mined resources and equipment will be wiped permanently. This cannot be undone.`)&&(this.engine.resetGame(),this.render(this.engine.getState()))}onSettingsQuestPeriodChange(e){}onSettingsClaimAchievement(e){this.engine.claimAchievement(e),this.render(this.engine.getState())}onSettingsClaimAllAchievements(){this.engine.devClaimAllAchievements(),this.render(this.engine.getState())}topBarHTML(e){let t=W(e.player.gold),n=W(e.player.diamonds),r=String(e.player.lvl),i=String(pc(e.player.stageIndex));return`
      <div class="shell-top">
        <div class="shell-brand">
          <span class="shell-logo">TRUE IDLE</span>
          ${e.meta.playerName?`<span class="shell-player-tag">${e.meta.playerName}</span>`:``}
        </div>
        <div class="shell-currency-row">
          <span class="currency-badge">
            <span class="icon">CR</span>
            <span class="value">${t}</span>
          </span>
          <span class="currency-badge">
            <span class="icon">DIA</span>
            <span class="value">${n}</span>
          </span>
        </div>
        <div class="shell-top-right">
          <span class="stat-pill">LV ${r}</span>
          <span class="stat-pill">FLOOR ${i}</span>
        </div>
      </div>
    `}},dC=new nv;{let e=function(){let e=th(lm);if(e!=null&&function(e){try{let t=JSON.parse(e);return!t||t.format!==cm||typeof t.schema!=`number`||t.schema<=1||typeof t.payload!=`string`||typeof t.crc32!=`string`?!1:t.crc32===mm(t.payload)}catch{return!1}}(e)){try{eh(dm,e)}catch{return{kind:`failed`,reason:`SAVE_NEWER_VERSION_BACKUP_FAILED`,raw:e}}return{kind:`failed`,reason:`SAVE_NEWER_VERSION`,raw:e}}let t=_m(e);if(t)return{kind:`ok`,state:t};let n=th(um),r=_m(n);if(r)return{kind:`recovered`,state:r,from:um};if(e==null&&n==null)return{kind:`empty`};let i=e??n;try{i!=null&&eh(dm,i)}catch{}return{kind:`failed`,reason:`SAVE_UNREADABLE`,raw:i}}();e.kind===`ok`||e.kind===`recovered`?(e.state=pp(e.state),ng(e.state),dC.loadState(e.state),dC.resume()):e.kind===`failed`&&console.warn(`Save load failed:`,e.reason)}var fC=new uC(dC);dC.start();function pC(){try{nh(dC.getState())}catch{}}var mC=performance.now(),hC=0,gC=Date.now();function _C(e){let t=Math.min(1e3,Math.max(0,e-mC));mC=e,dC.tick(t),e-gC>=function(){let e=dC.getState(),t=Math.max(10,Math.min(300,e.automation.autosaveIntervalSec||30));return e.automation.batterySaverEnabled&&(t*=2),t*1e3}()&&(gC=e,pC());let n=dC.getState();if(!n.meta.hasCompletedBootSequence){requestAnimationFrame(_C);return}let r=document.activeElement;!(r instanceof HTMLInputElement||r instanceof HTMLTextAreaElement||r instanceof HTMLSelectElement)&&e-hC>=50&&(hC=e,fC.render(n)),requestAnimationFrame(_C)}requestAnimationFrame(_C),window.addEventListener(`pagehide`,pC),document.addEventListener(`visibilitychange`,()=>{document.visibilityState===`hidden`?pC():(dC.resume(),mC=performance.now())});
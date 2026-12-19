var Tu=Object.defineProperty;var Eu=(i,e,t)=>e in i?Tu(i,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):i[e]=t;var K=(i,e,t)=>Eu(i,typeof e!="symbol"?e+"":e,t);(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const a of s)if(a.type==="childList")for(const r of a.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&n(r)}).observe(document,{childList:!0,subtree:!0});function t(s){const a={};return s.integrity&&(a.integrity=s.integrity),s.referrerPolicy&&(a.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?a.credentials="include":s.crossOrigin==="anonymous"?a.credentials="omit":a.credentials="same-origin",a}function n(s){if(s.ep)return;s.ep=!0;const a=t(s);fetch(s.href,a)}})();const Au={title:"./audio/bgm_title.wav",tavern:"./audio/bgm_tavern.wav",battle:"./audio/bgm_battle.wav",boss:"./audio/bgm_boss.wav"},$r=.34;class Ru{constructor(){K(this,"audio",null);K(this,"currentTrack",null);K(this,"muted",!1);K(this,"unlocked",!1);K(this,"fadeTimer",null)}unlock(){this.unlocked=!0,this.audio&&this.currentTrack&&!this.muted&&this.audio.paused&&this.audio.play().catch(()=>{})}setMuted(e){this.muted=e,this.audio&&(e?this.audio.pause():this.currentTrack&&this.unlocked&&(this.audio.volume=$r,this.audio.play().catch(()=>{})))}isMuted(){return this.muted}playForPhase(e,t){let n="title";e==="title"||e==="worldmap"||e==="dialogue"?n="title":e==="prep"?n="tavern":e==="battle"?n=t===4||t===6?"boss":"battle":n="title",this.playTrack(n)}playTrack(e){if(typeof Audio>"u")return;if(this.currentTrack===e&&this.audio){!this.muted&&this.unlocked&&this.audio.paused&&this.audio.play().catch(()=>{});return}this.currentTrack=e,this.fadeTimer!==null&&(window.clearInterval(this.fadeTimer),this.fadeTimer=null),this.audio&&(this.audio.pause(),this.audio.src="");const t=new Audio(Au[e]);t.loop=!0,t.volume=0,this.audio=t,!this.muted&&this.unlocked&&t.play().then(()=>{this.fadeIn(t)}).catch(()=>{})}fadeIn(e){let t=0;this.fadeTimer=window.setInterval(()=>{if(this.audio!==e||this.muted){this.fadeTimer!==null&&(window.clearInterval(this.fadeTimer),this.fadeTimer=null);return}t=Math.min($r,t+.04),e.volume=t,t>=$r&&this.fadeTimer!==null&&(window.clearInterval(this.fadeTimer),this.fadeTimer=null)},60)}}const kl=new Ru;class Cu{constructor(){K(this,"ctx",null);K(this,"muted",!1)}ensureContext(){if(this.muted)return null;if(!this.ctx&&typeof window<"u"){const e=window.AudioContext||window.webkitAudioContext;e&&(this.ctx=new e)}return this.ctx&&this.ctx.state==="suspended"&&this.ctx.resume().catch(()=>{}),this.ctx}setMuted(e){this.muted=e}isMuted(){return this.muted}playTone(e,t,n,s="sine",a=.14,r=0){const o=this.ensureContext();if(!o)return;const l=o.currentTime+r,c=o.createOscillator(),d=o.createGain();c.type=s,c.frequency.setValueAtTime(e,l),t!==e&&c.frequency.exponentialRampToValueAtTime(Math.max(20,t),l+n),d.gain.setValueAtTime(1e-4,l),d.gain.linearRampToValueAtTime(a,l+.012),d.gain.exponentialRampToValueAtTime(1e-4,l+n),c.connect(d),d.connect(o.destination),c.start(l),c.stop(l+n+.02)}playNoiseBurst(e,t=.08,n=0){const s=this.ensureContext();if(!s)return;const a=s.currentTime+n,r=Math.max(1,Math.floor(s.sampleRate*e)),o=s.createBuffer(1,r,s.sampleRate),l=o.getChannelData(0);for(let u=0;u<r;u++)l[u]=(Math.random()*2-1)*(1-u/r);const c=s.createBufferSource();c.buffer=o;const d=s.createBiquadFilter();d.type="bandpass",d.frequency.setValueAtTime(1400,a);const h=s.createGain();h.gain.setValueAtTime(t,a),h.gain.exponentialRampToValueAtTime(.001,a+e),c.connect(d),d.connect(h),h.connect(s.destination),c.start(a)}playUiClick(){this.playTone(620,820,.055,"triangle",.085)}playRotate(){this.playTone(320,480,.12,"sine",.08)}playMove(){this.playTone(210,280,.075,"triangle",.09),this.playTone(270,340,.075,"triangle",.07,.065)}playCast(){this.playTone(300,620,.24,"sine",.11),this.playTone(450,920,.22,"triangle",.07,.04)}playAttack(e){switch(e){case"bow":this.playTone(680,210,.14,"triangle",.14),this.playNoiseBurst(.11,.07,.02);break;case"staff":case"orb":case"harp":this.playTone(440,880,.2,"sine",.12),this.playTone(660,990,.18,"triangle",.08,.04);break;case"fist":this.playTone(190,60,.14,"sawtooth",.16),this.playNoiseBurst(.08,.09,.01);break;default:this.playTone(620,140,.12,"sawtooth",.12),this.playNoiseBurst(.09,.08,.01);break}}playHit(e=!1){this.playTone(e?115:95,28,e?.24:.16,"sine",e?.24:.18),this.playTone(e?240:175,48,e?.18:.12,"sawtooth",e?.16:.12),this.playNoiseBurst(e?.16:.09,e?.16:.1),e&&this.playCrit()}playCrit(){this.playTone(980,1480,.18,"triangle",.13,.015),this.playTone(1320,1980,.22,"sine",.09,.04)}playUltimateCutIn(){this.playTone(110,42,.55,"sawtooth",.2,0),this.playTone(220,660,.36,"triangle",.14,.03),this.playTone(440,1320,.42,"sine",.12,.08),this.playNoiseBurst(.24,.14,.02),this.playTone(880,1760,.3,"triangle",.11,.22)}playMagic(){this.playTone(220,72,.34,"sawtooth",.15),this.playTone(523,1046,.28,"sine",.14,.02),this.playTone(784,1568,.26,"triangle",.1,.06),this.playNoiseBurst(.24,.13,.03)}playHeal(){this.playTone(523,659,.16,"sine",.11),this.playTone(659,784,.18,"sine",.11,.08),this.playTone(784,1046,.26,"triangle",.1,.16)}playMastery(){[523.25,659.25,783.99,1046.5,1318.5].forEach((t,n)=>{this.playTone(t,t*1.02,.34,"triangle",.13,n*.065)})}playVictory(){[392,493.88,587.33,783.99].forEach((t,n)=>{this.playTone(t,t,.28,"triangle",.13,n*.11)})}playThunder(){this.playNoiseBurst(.28,.14,0),this.playTone(95,32,.65,"sawtooth",.14,.04),this.playNoiseBurst(.85,.11,.16),this.playTone(62,26,.9,"sine",.16,.22)}playDefeat(){[330,293.66,261.63,196].forEach((t,n)=>{this.playTone(t,t*.96,.32,"sawtooth",.09,n*.14)})}}const xe=new Cu,Wt={poison:{id:"poison",name:"中毒",shortName:"毒",category:"debuff",defaultTurns:3,colorHex:"#a855f7",description:"每回合開始損失 12% 最大 HP。機晶族免疫。"},bleed:{id:"bleed",name:"流血",shortName:"血",category:"debuff",defaultTurns:3,colorHex:"#ef4444",description:"每回合開始損失 10% 最大 HP，且物理防禦 -15%。機晶族免疫。"},sleep:{id:"sleep",name:"睡眠",shortName:"眠",category:"debuff",defaultTurns:2,colorHex:"#6366f1",description:"無法行動與移動；受到物理攻擊會驚醒並承受 +25% 傷害。機晶族免疫。"},silence:{id:"silence",name:"沉默",shortName:"默",category:"debuff",defaultTurns:3,colorHex:"#64748b",description:"無法施放任何消耗 MP 的技能，亦會中斷「演奏中」狀態。"},blind:{id:"blind",name:"致盲",shortName:"盲",category:"debuff",defaultTurns:3,colorHex:"#475569",description:"物理攻擊與物理技能有 50% 機率 MISS。精靈族免疫。"},slow:{id:"slow",name:"緩速",shortName:"緩",category:"debuff",defaultTurns:3,colorHex:"#3b82f6",description:"CT 累積速度降為 0.5 倍（與加速互斥）。"},immobilize:{id:"immobilize",name:"足止",shortName:"止",category:"debuff",defaultTurns:2,colorHex:"#d97706",description:"無法移動（Move 鎖定），但仍可就地攻擊或施法。獸人族免疫。"},disable:{id:"disable",name:"封動",shortName:"封",category:"debuff",defaultTurns:2,colorHex:"#dc2626",description:"無法執行攻擊、技能與道具，但仍可移動。中斷「演奏中」。"},petrify:{id:"petrify",name:"石化",shortName:"石",category:"debuff",defaultTurns:3,colorHex:"#78716c",description:"停止 CT 累積並跳過回合，承受傷害減半（×0.5）。"},charm:{id:"charm",name:"魅惑",shortName:"魅",category:"debuff",defaultTurns:2,colorHex:"#ec4899",description:"倒戈為敵方 AI 控制並攻擊原隊友；受到物理攻擊立即解除。機晶族免疫。"},haste:{id:"haste",name:"加速",shortName:"速",category:"buff",defaultTurns:3,colorHex:"#f59e0b",description:"CT 累積速度提升為 1.5 倍（與緩速互斥）。"},regen:{id:"regen",name:"再生",shortName:"再",category:"buff",defaultTurns:3,colorHex:"#10b981",description:"每回合開始恢復 12% 最大 HP（機晶族無效）。"},shield:{id:"shield",name:"護盾",shortName:"盾",category:"buff",defaultTurns:3,colorHex:"#06b6d4",description:"承受的所有物理與魔法傷害降低 25%（×0.75）。"},performing:{id:"performing",name:"演奏中",shortName:"奏",category:"special",defaultTurns:3,colorHex:"#eab308",description:"吟遊詩人持續演奏：每回合為 4 格內友軍恢復 10% HP 並賦予加速；遭睡眠/石化/沉默/魅惑/封動即中斷。"}},_n={human:{id:"human",name:"人類",description:"均衡的全能戰士，武器共鳴天賦出眾，習得永久技能所需次數減少。",masteryDiscount:.34,defaultFly:!1,immuneStatuses:[],statBonus:{hp:15,mp:5,atk:2,mag:2,def:1,mdef:1,spd:1,move:0,jump:0}},elf:{id:"elf",name:"精靈",description:"高魔力與敏捷的翼靈，展開光之羽翼可無視地形高低差與深淵飛行。免疫致盲。",masteryDiscount:0,defaultFly:!0,immuneStatuses:["blind"],statBonus:{hp:0,mp:20,atk:0,mag:5,def:0,mdef:3,spd:2,move:0,jump:1}},beastfolk:{id:"beastfolk",name:"獸人",description:"包含龍裔與鳥族等亞種。免疫足止。",masteryDiscount:0,defaultFly:!1,immuneStatuses:["immobilize"],statBonus:{hp:25,mp:0,atk:4,mag:0,def:3,mdef:0,spd:1,move:0,jump:1}},automaton:{id:"automaton",name:"機晶族",description:"古代星晶驅動的自律構裝體，免疫中毒/流血/睡眠/魅惑，但需使用「魔導修復核心」或修復術恢復耐久。",masteryDiscount:0,defaultFly:!1,immuneStatuses:["poison","bleed","sleep","charm"],statBonus:{hp:20,mp:10,atk:2,mag:3,def:4,mdef:3,spd:-1,move:0,jump:0}}},pt={swordsman:{id:"swordsman",name:"劍士",role:"前線攻防",description:"擅長近戰斬擊與破甲護衛的可靠前衛。",allowedWeapons:["sword","rapier"],baseStats:{hp:135,mp:25,atk:24,mag:8,def:14,mdef:8,spd:10,move:4,jump:2},innateSkillId:"skl_cross_slash",jobSkills:[{level:1,skillId:"skl_cross_slash"},{level:2,skillId:"skl_armor_break"},{level:3,skillId:"skl_disarm_strike"},{level:4,skillId:"skl_arcane_slash"},{level:5,skillId:"skl_holy_smite"}],tier:1,prereqJobs:[],prereqDesc:"基礎職業（預設開放）",treeCol:0,treeRow:0},mage:{id:"mage",name:"法師",role:"範圍魔導",description:"操縱元素魔力，擅長遠距離範圍魔法轟炸。",allowedWeapons:["staff","orb"],baseStats:{hp:90,mp:65,atk:8,mag:28,def:7,mdef:15,spd:9,move:3,jump:1},innateSkillId:"skl_fireball",jobSkills:[{level:1,skillId:"skl_fireball"},{level:2,skillId:"skl_chrono_gale"},{level:3,skillId:"skl_silence_veil"},{level:4,skillId:"skl_chrono_slow"},{level:5,skillId:"skl_astral_starfall"}],tier:1,prereqJobs:[],prereqDesc:"基礎職業（預設開放）",treeCol:0,treeRow:2},monk:{id:"monk",name:"僧侶",role:"治療與氣功",description:"兼修武道氣功與治癒術，既能近戰擊敵也能支援隊友。",allowedWeapons:["fist","staff"],baseStats:{hp:125,mp:45,atk:21,mag:18,def:12,mdef:13,spd:11,move:4,jump:2},innateSkillId:"skl_chakra_heal",jobSkills:[{level:1,skillId:"skl_chakra_heal"},{level:2,skillId:"skl_dragon_palm"},{level:3,skillId:"skl_esuna"},{level:4,skillId:"skl_holy_nova"},{level:5,skillId:"skl_berserk_cleave"}],tier:2,prereqJobs:[{jobId:"swordsman",level:2}],prereqDesc:"劍士 Lv.2",treeCol:1,treeRow:1},hunter:{id:"hunter",name:"獵人",role:"遠程狙擊",description:"善用高低差優勢進行超遠距離精準射擊。",allowedWeapons:["bow"],baseStats:{hp:105,mp:30,atk:22,mag:10,def:9,mdef:9,spd:13,move:4,jump:2},innateSkillId:"skl_snipe",jobSkills:[{level:1,skillId:"skl_snipe"},{level:2,skillId:"skl_pin_shot"},{level:3,skillId:"skl_star_bolt"},{level:4,skillId:"skl_sky_talon"},{level:5,skillId:"skl_aether_snipe"}],tier:2,prereqJobs:[{jobId:"swordsman",level:2}],prereqDesc:"劍士 Lv.2",treeCol:1,treeRow:0},thief:{id:"thief",name:"盜賊",role:"高機動背刺",description:"極高移動與跳躍力，繞至敵人背後發動致命背刺。",allowedWeapons:["dagger","sword","rapier"],baseStats:{hp:100,mp:25,atk:20,mag:10,def:8,mdef:8,spd:16,move:5,jump:3},innateSkillId:"skl_shadow_step",jobSkills:[{level:1,skillId:"skl_shadow_step"},{level:2,skillId:"skl_blind_dust"},{level:3,skillId:"skl_shadow_flurry"},{level:4,skillId:"skl_disarm_strike"},{level:5,skillId:"skl_sky_talon"}],tier:3,prereqJobs:[{jobId:"hunter",level:2}],prereqStage:0,prereqDesc:"獵人 Lv.2 ＋ 序章通關",treeCol:2,treeRow:0},bard:{id:"bard",name:"吟遊詩人",role:"戰場鼓舞",description:"以琴音為友軍施加加速與護盾，或以音波干擾敵陣。",allowedWeapons:["harp","dagger"],baseStats:{hp:98,mp:50,atk:12,mag:20,def:9,mdef:14,spd:13,move:4,jump:2},innateSkillId:"skl_haste_song",jobSkills:[{level:1,skillId:"skl_haste_song"},{level:2,skillId:"skl_resonance_chord"},{level:3,skillId:"skl_lullaby"},{level:4,skillId:"skl_esuna"},{level:5,skillId:"skl_tactician_order"}],tier:3,prereqJobs:[{jobId:"monk",level:2},{jobId:"illusionist",level:2}],prereqDesc:"僧侶 Lv.2 ＋ 幻術師 Lv.2",treeCol:2,treeRow:1},illusionist:{id:"illusionist",name:"幻術師",role:"控場干擾",description:"施放幻象與星晶修復波，擅長削弱敵人並支援機晶族。",allowedWeapons:["rapier","orb","staff"],baseStats:{hp:95,mp:55,atk:14,mag:24,def:8,mdef:14,spd:12,move:4,jump:2},innateSkillId:"skl_mirage_pulse",jobSkills:[{level:1,skillId:"skl_mirage_pulse"},{level:2,skillId:"skl_lullaby"},{level:3,skillId:"skl_charm_gaze"},{level:4,skillId:"skl_silence_veil"},{level:5,skillId:"skl_stone_curse"}],tier:2,prereqJobs:[{jobId:"mage",level:2}],prereqDesc:"法師 Lv.2",treeCol:1,treeRow:2},summoner:{id:"summoner",name:"召喚師",role:"廣域星靈",description:"消耗大量 MP 召喚古代星靈，對大範圍敵軍降下裁決。",allowedWeapons:["orb","staff"],baseStats:{hp:88,mp:75,atk:7,mag:30,def:7,mdef:16,spd:8,move:3,jump:1},innateSkillId:"skl_astral_ramuh",jobSkills:[{level:1,skillId:"skl_astral_ramuh"},{level:2,skillId:"skl_holy_nova"},{level:3,skillId:"skl_chrono_slow"},{level:4,skillId:"skl_stone_curse"},{level:5,skillId:"skl_astral_starfall"}],tier:3,prereqJobs:[{jobId:"mage",level:2},{jobId:"illusionist",level:2}],prereqStage:0,prereqDesc:"法師 Lv.2 ＋ 幻術師 Lv.2 ＋ 序章通關",treeCol:2,treeRow:2},knight:{id:"knight",name:"重甲騎士",role:"鐵壁防禦",description:"高血量與極致防禦的重裝前衛，能以盾擊封鎖敵人行動。",allowedWeapons:["sword"],baseStats:{hp:165,mp:20,atk:23,mag:6,def:20,mdef:11,spd:8,move:3,jump:1},innateSkillId:"skl_knight_bash",jobSkills:[{level:1,skillId:"skl_knight_bash"},{level:2,skillId:"skl_armor_break"},{level:3,skillId:"skl_disarm_strike"},{level:4,skillId:"skl_runic_aegis"},{level:5,skillId:"skl_holy_smite"}],tier:2,prereqJobs:[{jobId:"swordsman",level:2}],prereqDesc:"劍士 Lv.2",treeCol:1,treeRow:3},alchemist:{id:"alchemist",name:"鍊金術師",role:"藥劑支援",description:"調配聖癒與淨化藥劑，為友軍解除異常並賦予再生。",allowedWeapons:["orb","staff","dagger"],baseStats:{hp:105,mp:55,atk:12,mag:22,def:10,mdef:14,spd:11,move:4,jump:2},innateSkillId:"skl_alchemist_tonic",jobSkills:[{level:1,skillId:"skl_alchemist_tonic"},{level:2,skillId:"skl_esuna"},{level:3,skillId:"skl_blind_dust"},{level:4,skillId:"skl_runic_aegis"},{level:5,skillId:"skl_tactician_order"}],tier:2,prereqJobs:[{jobId:"mage",level:2}],prereqDesc:"法師 Lv.2",treeCol:1,treeRow:4},paladin:{id:"paladin",name:"聖殿騎士",role:"神聖護衛",description:"【人類專屬】兼具聖光裁決與鐵壁防禦的王國聖騎士。",allowedWeapons:["sword","rapier"],baseStats:{hp:160,mp:45,atk:26,mag:18,def:19,mdef:16,spd:10,move:4,jump:2},innateSkillId:"skl_holy_smite",jobSkills:[{level:1,skillId:"skl_holy_smite"},{level:2,skillId:"skl_knight_bash"},{level:3,skillId:"skl_esuna"},{level:4,skillId:"skl_holy_nova"},{level:5,skillId:"skl_tactician_order"}],exclusiveRace:"human",tier:3,prereqJobs:[{jobId:"knight",level:2}],prereqDesc:"重甲騎士 Lv.2",treeCol:2,treeRow:3},spellblade:{id:"spellblade",name:"魔導劍士",role:"魔武雙修",description:"【人類專屬】將元素魔力灌注於劍刃，兼顧物魔雙重爆發。",allowedWeapons:["sword","rapier"],baseStats:{hp:130,mp:50,atk:25,mag:24,def:13,mdef:14,spd:12,move:4,jump:2},innateSkillId:"skl_spellblade_flare",jobSkills:[{level:1,skillId:"skl_spellblade_flare"},{level:2,skillId:"skl_arcane_slash"},{level:3,skillId:"skl_fireball"},{level:4,skillId:"skl_chrono_gale"},{level:5,skillId:"skl_holy_smite"}],exclusiveRace:"human",tier:3,prereqJobs:[{jobId:"swordsman",level:2},{jobId:"mage",level:2}],prereqDesc:"劍士 Lv.2 ＋ 法師 Lv.2",treeCol:2,treeRow:4},tactician:{id:"tactician",name:"戰略軍師",role:"指揮號令",description:"【人類專屬】以戰術號令為全體友軍附加加速與護盾。",allowedWeapons:["rapier","staff","orb"],baseStats:{hp:115,mp:55,atk:16,mag:23,def:12,mdef:15,spd:14,move:4,jump:2},innateSkillId:"skl_tactician_order",jobSkills:[{level:1,skillId:"skl_tactician_order"},{level:2,skillId:"skl_resonance_chord"},{level:3,skillId:"skl_silence_veil"},{level:4,skillId:"skl_chrono_slow"},{level:5,skillId:"skl_esuna"}],exclusiveRace:"human",tier:3,prereqJobs:[{jobId:"alchemist",level:2}],prereqStage:0,prereqDesc:"鍊金術師 Lv.2 ＋ 序章通關",treeCol:2,treeRow:4},wind_dancer:{id:"wind_dancer",name:"風之舞者",role:"空戰劍舞",description:"【精靈專屬】乘風起舞的翼靈劍士，高機動且擅長群體疾風斬。",allowedWeapons:["rapier","dagger","sword"],baseStats:{hp:112,mp:42,atk:24,mag:18,def:10,mdef:13,spd:17,move:5,jump:3},innateSkillId:"skl_gale_waltz",jobSkills:[{level:1,skillId:"skl_gale_waltz"},{level:2,skillId:"skl_shadow_flurry"},{level:3,skillId:"skl_arcane_slash"},{level:4,skillId:"skl_chrono_gale"},{level:5,skillId:"skl_sky_talon"}],exclusiveRace:"elf",tier:2,prereqJobs:[{jobId:"hunter",level:2}],prereqDesc:"獵人 Lv.2",treeCol:1,treeRow:3},druid:{id:"druid",name:"森林德魯伊",role:"自然治癒",description:"【精靈專屬】操縱古樹棘刺與自然再生之力的森靈賢者。",allowedWeapons:["staff","orb"],baseStats:{hp:108,mp:65,atk:10,mag:27,def:10,mdef:17,spd:11,move:4,jump:2},innateSkillId:"skl_druid_thorns",jobSkills:[{level:1,skillId:"skl_druid_thorns"},{level:2,skillId:"skl_chakra_heal"},{level:3,skillId:"skl_esuna"},{level:4,skillId:"skl_lullaby"},{level:5,skillId:"skl_astral_starfall"}],exclusiveRace:"elf",tier:2,prereqJobs:[{jobId:"mage",level:2}],prereqDesc:"法師 Lv.2",treeCol:1,treeRow:4},astral_sage:{id:"astral_sage",name:"星界賢者",role:"終極星術",description:"【精靈專屬】引動星辰隕落，兼具毀滅魔法與全隊淨化。",allowedWeapons:["orb","staff"],baseStats:{hp:96,mp:80,atk:8,mag:33,def:9,mdef:19,spd:11,move:4,jump:2},innateSkillId:"skl_astral_starfall",jobSkills:[{level:1,skillId:"skl_astral_starfall"},{level:2,skillId:"skl_holy_nova"},{level:3,skillId:"skl_esuna"},{level:4,skillId:"skl_stone_curse"},{level:5,skillId:"skl_astral_ramuh"}],exclusiveRace:"elf",tier:3,prereqJobs:[{jobId:"druid",level:2},{jobId:"illusionist",level:2}],prereqStage:0,prereqDesc:"德魯伊 Lv.2 ＋ 幻術師 Lv.2 ＋ 序章通關",treeCol:2,treeRow:4},berserker:{id:"berserker",name:"狂戰士",role:"狂暴斬擊",description:"【獸人專屬】以極高物理攻擊力粉碎一切防線的野性戰士。",allowedWeapons:["sword","fist"],baseStats:{hp:155,mp:20,atk:30,mag:5,def:13,mdef:7,spd:12,move:4,jump:2},innateSkillId:"skl_berserk_cleave",jobSkills:[{level:1,skillId:"skl_berserk_cleave"},{level:2,skillId:"skl_armor_break"},{level:3,skillId:"skl_dragon_palm"},{level:4,skillId:"skl_disarm_strike"},{level:5,skillId:"skl_dragon_dive"}],exclusiveRace:"beastfolk",tier:2,prereqJobs:[{jobId:"monk",level:2}],prereqDesc:"僧侶 Lv.2",treeCol:1,treeRow:3},dragon_lancer:{id:"dragon_lancer",name:"龍息槍騎士",role:"高空突刺",description:"【獸人專屬】躍空俯衝並釋放龍炎的龍裔精銳。",allowedWeapons:["sword","rapier"],baseStats:{hp:150,mp:35,atk:28,mag:16,def:16,mdef:12,spd:13,move:5,jump:3},innateSkillId:"skl_dragon_dive",jobSkills:[{level:1,skillId:"skl_dragon_dive"},{level:2,skillId:"skl_cross_slash"},{level:3,skillId:"skl_dragon_palm"},{level:4,skillId:"skl_berserk_cleave"},{level:5,skillId:"skl_spellblade_flare"}],exclusiveRace:"beastfolk",tier:3,prereqJobs:[{jobId:"berserker",level:2}],prereqStage:0,prereqDesc:"狂戰士 Lv.2 ＋ 序章通關",treeCol:2,treeRow:3},sky_raider:{id:"sky_raider",name:"掠空獵手",role:"空襲刺殺",description:"【獸人專屬】制霸高空的鳥族突擊手，遠近兼修且極高機動。",allowedWeapons:["bow","dagger"],baseStats:{hp:120,mp:32,atk:26,mag:10,def:11,mdef:10,spd:16,move:5,jump:3},innateSkillId:"skl_sky_talon",jobSkills:[{level:1,skillId:"skl_sky_talon"},{level:2,skillId:"skl_pin_shot"},{level:3,skillId:"skl_star_bolt"},{level:4,skillId:"skl_shadow_flurry"},{level:5,skillId:"skl_gale_waltz"}],exclusiveRace:"beastfolk",tier:3,prereqJobs:[{jobId:"hunter",level:2}],prereqDesc:"獵人 Lv.2",treeCol:2,treeRow:4},aether_gunner:{id:"aether_gunner",name:"星能砲手",role:"超距魔導砲",description:"【機晶族專屬】搭載星晶光束砲，遠程貫穿敵軍並附加緩速。",allowedWeapons:["bow","orb"],baseStats:{hp:115,mp:45,atk:24,mag:20,def:13,mdef:13,spd:11,move:4,jump:2},innateSkillId:"skl_aether_snipe",jobSkills:[{level:1,skillId:"skl_aether_snipe"},{level:2,skillId:"skl_snipe"},{level:3,skillId:"skl_pin_shot"},{level:4,skillId:"skl_star_bolt"},{level:5,skillId:"skl_chrono_overdrive"}],exclusiveRace:"automaton",tier:2,prereqJobs:[{jobId:"hunter",level:2}],prereqDesc:"獵人 Lv.2",treeCol:1,treeRow:3},runic_sentinel:{id:"runic_sentinel",name:"符文哨衛",role:"裝甲守護",description:"【機晶族專屬】展開高能護盾與自我修復力場的鋼鐵堡壘。",allowedWeapons:["fist","sword"],baseStats:{hp:175,mp:40,atk:22,mag:16,def:22,mdef:18,spd:8,move:3,jump:1},innateSkillId:"skl_runic_aegis",jobSkills:[{level:1,skillId:"skl_runic_aegis"},{level:2,skillId:"skl_knight_bash"},{level:3,skillId:"skl_dragon_palm"},{level:4,skillId:"skl_resonance_chord"},{level:5,skillId:"skl_chrono_overdrive"}],exclusiveRace:"automaton",tier:2,prereqJobs:[{jobId:"knight",level:2}],prereqDesc:"重甲騎士 Lv.2",treeCol:1,treeRow:4},chrono_core:{id:"chrono_core",name:"時空核心",role:"時間操縱",description:"【機晶族專屬】解放古代時空核心，同時加速我軍並凍結敵方時流。",allowedWeapons:["orb","staff"],baseStats:{hp:120,mp:75,atk:12,mag:31,def:15,mdef:18,spd:15,move:4,jump:2},innateSkillId:"skl_chrono_overdrive",jobSkills:[{level:1,skillId:"skl_chrono_overdrive"},{level:2,skillId:"skl_chrono_slow"},{level:3,skillId:"skl_chrono_gale"},{level:4,skillId:"skl_runic_aegis"},{level:5,skillId:"skl_astral_starfall"}],exclusiveRace:"automaton",tier:3,prereqJobs:[{jobId:"aether_gunner",level:2},{jobId:"runic_sentinel",level:2}],prereqStage:0,prereqDesc:"星能砲手 Lv.2 ＋ 符文哨衛 Lv.2 ＋ 序章通關",treeCol:2,treeRow:4}},zt={skl_cross_slash:{id:"skl_cross_slash",name:"十字斬",description:"對單體敵人造成 1.35 倍物理斬擊傷害（附帶擊退撞牆）。",mpCost:8,power:1.35,damageType:"physical",targetType:"enemy",rangeMin:1,rangeMax:1,vRange:1,aoeRadius:0,heightRangeBonus:!1,masteryBaseCasts:3,knockback:!0},skl_fireball:{id:"skl_fireball",name:"熾炎爆裂",description:"對目標及周圍 1 格造成範圍火焰魔法傷害。",mpCost:14,power:1.3,damageType:"magical",targetType:"enemy",rangeMin:1,rangeMax:4,vRange:4,aoeRadius:1,heightRangeBonus:!0,masteryBaseCasts:3},skl_chakra_heal:{id:"skl_chakra_heal",name:"氣功癒合",description:"凝聚魔力為友軍恢復生命值（對機晶族無效）。",mpCost:10,power:1.5,damageType:"heal",targetType:"ally",rangeMin:0,rangeMax:3,vRange:3,aoeRadius:0,heightRangeBonus:!1,masteryBaseCasts:3},skl_snipe:{id:"skl_snipe",name:"貫穿狙擊",description:"超遠距精準射擊，高地時射程進一步延伸。",mpCost:10,power:1.45,damageType:"physical",targetType:"enemy",rangeMin:2,rangeMax:5,vRange:5,aoeRadius:0,heightRangeBonus:!0,masteryBaseCasts:3},skl_shadow_step:{id:"skl_shadow_step",name:"毒刃突襲",description:"迅速斬擊敵人並附加中毒狀態。",mpCost:9,power:1.25,damageType:"physical",targetType:"enemy",rangeMin:1,rangeMax:1,vRange:2,aoeRadius:0,heightRangeBonus:!1,masteryBaseCasts:3,statusEffect:"poison"},skl_haste_song:{id:"skl_haste_song",name:"疾風戰歌（演奏）",description:"進入「演奏中」3回合：立即並每回合為 4 格內友軍恢復 10% HP 並賦予加速。",mpCost:12,power:0,damageType:"buff",targetType:"self",rangeMin:0,rangeMax:0,vRange:3,aoeRadius:0,heightRangeBonus:!1,masteryBaseCasts:3,statusEffect:"performing",statusChance:1},skl_mirage_pulse:{id:"skl_mirage_pulse",name:"幻象閃光",description:"釋放致盲幻光，對目標及周圍 1 格敵人造成傷害並附加致盲 (Blind)。",mpCost:12,power:1.15,damageType:"magical",targetType:"enemy",rangeMin:1,rangeMax:3,vRange:3,aoeRadius:1,heightRangeBonus:!1,masteryBaseCasts:3,statusEffect:"blind",statusChance:.85},skl_lullaby:{id:"skl_lullaby",name:"星夜搖籃曲",description:"對目標及周圍 1 格敵軍催眠，附加睡眠 (Sleep) 狀態。",mpCost:14,power:0,damageType:"debuff",targetType:"enemy",rangeMin:1,rangeMax:3,vRange:3,aoeRadius:1,heightRangeBonus:!1,masteryBaseCasts:3,statusEffect:"sleep",statusChance:.75},skl_charm_gaze:{id:"skl_charm_gaze",name:"魅惑凝視",description:"迷惑敵方心智，使其暫時倒戈為我方作戰 (Charm)。",mpCost:15,power:0,damageType:"debuff",targetType:"enemy",rangeMin:1,rangeMax:3,vRange:3,aoeRadius:0,heightRangeBonus:!1,masteryBaseCasts:3,statusEffect:"charm",statusChance:.7},skl_silence_veil:{id:"skl_silence_veil",name:"封魔帷幕",description:"以魔力封印目標喉舌，附加沉默 (Silence) 狀態。",mpCost:10,power:.8,damageType:"magical",targetType:"enemy",rangeMin:1,rangeMax:4,vRange:4,aoeRadius:0,heightRangeBonus:!1,masteryBaseCasts:3,statusEffect:"silence",statusChance:.8},skl_pin_shot:{id:"skl_pin_shot",name:"釘足箭",description:"精準射擊敵人下盤，造成傷害並附加足止 (Immobilize)。",mpCost:10,power:1.15,damageType:"physical",targetType:"enemy",rangeMin:2,rangeMax:5,vRange:4,aoeRadius:0,heightRangeBonus:!0,masteryBaseCasts:3,statusEffect:"immobilize",statusChance:.8},skl_disarm_strike:{id:"skl_disarm_strike",name:"繳械重擊",description:"猛擊敵方手腕，造成傷害並附加封動 (Disable)。",mpCost:11,power:1.2,damageType:"physical",targetType:"enemy",rangeMin:1,rangeMax:1,vRange:1,aoeRadius:0,heightRangeBonus:!1,masteryBaseCasts:3,statusEffect:"disable",statusChance:.75},skl_esuna:{id:"skl_esuna",name:"淨化聖癒",description:"解除友軍所有負面狀態，並附加再生 (Regen)。",mpCost:12,power:1,damageType:"heal",targetType:"ally",rangeMin:0,rangeMax:3,vRange:3,aoeRadius:1,heightRangeBonus:!1,masteryBaseCasts:3,statusEffect:"regen",statusChance:1,curesDebuffs:!0},skl_chrono_slow:{id:"skl_chrono_slow",name:"時滯力場",description:"扭曲時間流速，對範圍敵人附加緩速 (Slow)。",mpCost:12,power:.9,damageType:"magical",targetType:"enemy",rangeMin:1,rangeMax:4,vRange:4,aoeRadius:1,heightRangeBonus:!1,masteryBaseCasts:3,statusEffect:"slow",statusChance:.85},skl_stone_curse:{id:"skl_stone_curse",name:"石化魔咒",description:"將敵人轉化為石像，附加石化 (Petrify) 狀態。",mpCost:16,power:0,damageType:"debuff",targetType:"enemy",rangeMin:1,rangeMax:3,vRange:3,aoeRadius:0,heightRangeBonus:!1,masteryBaseCasts:3,statusEffect:"petrify",statusChance:.65},skl_blind_dust:{id:"skl_blind_dust",name:"盲目煙塵",description:"投擲致盲煙粉，使敵人陷入致盲 (Blind)。",mpCost:8,power:.9,damageType:"physical",targetType:"enemy",rangeMin:1,rangeMax:2,vRange:2,aoeRadius:0,heightRangeBonus:!1,masteryBaseCasts:3,statusEffect:"blind",statusChance:.85},skl_knight_bash:{id:"skl_knight_bash",name:"盾牌猛擊",description:"以重盾猛擊敵人，造成傷害並有機率附加封動 (Disable)。",mpCost:10,power:1.35,damageType:"physical",targetType:"enemy",rangeMin:1,rangeMax:1,vRange:1,aoeRadius:0,heightRangeBonus:!1,masteryBaseCasts:3,statusEffect:"disable",statusChance:.7},skl_alchemist_tonic:{id:"skl_alchemist_tonic",name:"萬靈鍊金藥",description:"投擲範圍鍊金藥劑，淨化友軍異常並恢復生命。",mpCost:12,power:1.25,damageType:"heal",targetType:"ally",rangeMin:0,rangeMax:3,vRange:3,aoeRadius:1,heightRangeBonus:!1,masteryBaseCasts:3,statusEffect:"regen",statusChance:1,curesDebuffs:!0},skl_holy_smite:{id:"skl_holy_smite",name:"聖光裁決斬",description:"【聖騎】聖光劍擊造成高傷，並淨化自身負面狀態。",mpCost:14,power:1.65,damageType:"physical",targetType:"enemy",rangeMin:1,rangeMax:2,vRange:2,aoeRadius:0,heightRangeBonus:!1,masteryBaseCasts:3},skl_spellblade_flare:{id:"skl_spellblade_flare",name:"烈焰魔劍閃",description:"【魔劍】將爆裂火魔力注入劍刃斬擊敵人。",mpCost:14,power:1.6,damageType:"magical",targetType:"enemy",rangeMin:1,rangeMax:2,vRange:2,aoeRadius:1,heightRangeBonus:!1,masteryBaseCasts:3},skl_tactician_order:{id:"skl_tactician_order",name:"全軍突擊令",description:"【軍師】為範圍內友軍同時賦予加速 (Haste) 與護盾。",mpCost:16,power:0,damageType:"buff",targetType:"ally",rangeMin:0,rangeMax:3,vRange:3,aoeRadius:2,heightRangeBonus:!1,masteryBaseCasts:3,statusEffect:"haste",statusChance:1},skl_gale_waltz:{id:"skl_gale_waltz",name:"疾風圓舞曲",description:"【風舞】於空中迴旋斬擊周圍敵軍。",mpCost:13,power:1.45,damageType:"physical",targetType:"enemy",rangeMin:1,rangeMax:2,vRange:3,aoeRadius:1,heightRangeBonus:!1,masteryBaseCasts:3},skl_druid_thorns:{id:"skl_druid_thorns",name:"森羅荊棘",description:"【德魯伊】召喚荊棘纏繞敵人並附加中毒 (Poison)。",mpCost:13,power:1.3,damageType:"magical",targetType:"enemy",rangeMin:1,rangeMax:4,vRange:4,aoeRadius:1,heightRangeBonus:!1,masteryBaseCasts:3,statusEffect:"poison",statusChance:.85},skl_astral_starfall:{id:"skl_astral_starfall",name:"星辰墜落",description:"【星賢】召喚雷霆星雨轟擊廣大區域（水中導電）。",mpCost:22,power:1.8,damageType:"magical",targetType:"enemy",rangeMin:1,rangeMax:4,vRange:6,aoeRadius:1,heightRangeBonus:!0,masteryBaseCasts:3,element:"lightning"},skl_berserk_cleave:{id:"skl_berserk_cleave",name:"狂怒碎甲劈",description:"【狂戰】不顧一切的毀滅重擊，附加流血與擊退。",mpCost:12,power:1.75,damageType:"physical",targetType:"enemy",rangeMin:1,rangeMax:1,vRange:1,aoeRadius:0,heightRangeBonus:!1,masteryBaseCasts:3,statusEffect:"bleed",statusChance:.85,knockback:!0},skl_dragon_dive:{id:"skl_dragon_dive",name:"龍炎俯衝",description:"【龍騎】從高空突襲範圍敵軍並噴吐龍炎（附帶擊退）。",mpCost:15,power:1.65,damageType:"physical",targetType:"enemy",rangeMin:1,rangeMax:3,vRange:5,aoeRadius:1,heightRangeBonus:!0,masteryBaseCasts:3,knockback:!0},skl_sky_talon:{id:"skl_sky_talon",name:"裂空迅爪",description:"【掠空】高速突擊並附加致盲 (Blind)。",mpCost:11,power:1.5,damageType:"physical",targetType:"enemy",rangeMin:1,rangeMax:3,vRange:4,aoeRadius:0,heightRangeBonus:!0,masteryBaseCasts:3,statusEffect:"blind",statusChance:.8},skl_aether_snipe:{id:"skl_aether_snipe",name:"星能貫穿砲",description:"【砲手】發射遠程星能雷射光束，附帶緩速與水中導電。",mpCost:14,power:1.55,damageType:"magical",targetType:"enemy",rangeMin:2,rangeMax:5,vRange:5,aoeRadius:0,heightRangeBonus:!0,masteryBaseCasts:3,statusEffect:"slow",statusChance:.85,element:"lightning"},skl_runic_aegis:{id:"skl_runic_aegis",name:"符文修復力場",description:"【哨衛】修復範圍內機晶族與友軍並附加護盾。",mpCost:14,power:1.4,damageType:"repair",targetType:"ally",rangeMin:0,rangeMax:2,vRange:3,aoeRadius:1,heightRangeBonus:!1,masteryBaseCasts:3,statusEffect:"shield",statusChance:1},skl_chrono_overdrive:{id:"skl_chrono_overdrive",name:"時空超頻衝擊",description:"【時核】釋放雷電時空衝擊，造成範圍傷害並緩速（水中導電）。",mpCost:20,power:1.7,damageType:"magical",targetType:"enemy",rangeMin:1,rangeMax:4,vRange:5,aoeRadius:1,heightRangeBonus:!0,masteryBaseCasts:3,statusEffect:"slow",statusChance:.9,element:"lightning"},skl_revive:{id:"skl_revive",name:"復甦之光",description:"喚醒倒數中的戰鬥不能友軍，恢復 50% 最大 HP。",mpCost:16,power:.5,damageType:"heal",targetType:"ally",rangeMin:1,rangeMax:3,vRange:3,aoeRadius:0,heightRangeBonus:!1,masteryBaseCasts:3,revivesKo:!0},skl_astral_ramuh:{id:"skl_astral_ramuh",name:"星靈裁決",description:"召喚雷霆星靈，對大範圍敵軍降下雷電裁決（水中導電連鎖）。",mpCost:22,power:1.65,damageType:"magical",targetType:"enemy",rangeMin:1,rangeMax:4,vRange:6,aoeRadius:1,heightRangeBonus:!0,masteryBaseCasts:3,element:"lightning"},skl_armor_break:{id:"skl_armor_break",name:"破甲重斬",description:"【劍技】全力劈砍目標並附加流血效果（附帶擊退撞牆）。",mpCost:10,power:1.55,damageType:"physical",targetType:"enemy",rangeMin:1,rangeMax:1,vRange:1,aoeRadius:0,heightRangeBonus:!1,masteryBaseCasts:3,statusEffect:"bleed",knockback:!0},skl_shadow_flurry:{id:"skl_shadow_flurry",name:"迅影連刺",description:"【盜技】以劍刃發動高速連擊，背刺時威力極大。",mpCost:11,power:1.6,damageType:"physical",targetType:"enemy",rangeMin:1,rangeMax:1,vRange:2,aoeRadius:0,heightRangeBonus:!1,masteryBaseCasts:3},skl_arcane_slash:{id:"skl_arcane_slash",name:"魔導劍氣",description:"【法/幻技】揮出遠距離魔力劍氣斬擊敵人。",mpCost:12,power:1.45,damageType:"magical",targetType:"enemy",rangeMin:1,rangeMax:3,vRange:3,aoeRadius:0,heightRangeBonus:!0,masteryBaseCasts:3},skl_star_bolt:{id:"skl_star_bolt",name:"星輝箭雨",description:"【獵技】向指定區域齊射星光箭矢。",mpCost:14,power:1.25,damageType:"physical",targetType:"enemy",rangeMin:2,rangeMax:5,vRange:5,aoeRadius:1,heightRangeBonus:!0,masteryBaseCasts:3},skl_holy_nova:{id:"skl_holy_nova",name:"聖光震盪",description:"【僧/召技】釋放神聖波動傷害周圍敵軍。",mpCost:15,power:1.4,damageType:"magical",targetType:"enemy",rangeMin:1,rangeMax:3,vRange:3,aoeRadius:1,heightRangeBonus:!1,masteryBaseCasts:3},skl_resonance_chord:{id:"skl_resonance_chord",name:"共鳴護盾曲",description:"【詩/幻技】為友軍附加減傷護盾 (Shield) 與再生。",mpCost:13,power:1,damageType:"buff",targetType:"ally",rangeMin:0,rangeMax:3,vRange:3,aoeRadius:1,heightRangeBonus:!1,masteryBaseCasts:3,statusEffect:"shield"},skl_dragon_palm:{id:"skl_dragon_palm",name:"龍牙破空拳",description:"【僧/劍技】打出貫穿防禦的霸道氣勁。",mpCost:11,power:1.6,damageType:"physical",targetType:"enemy",rangeMin:1,rangeMax:2,vRange:2,aoeRadius:0,heightRangeBonus:!1,masteryBaseCasts:3},skl_chrono_gale:{id:"skl_chrono_gale",name:"疾風魔彈",description:"【法/召技】高速風系魔彈，附帶自我加速。",mpCost:13,power:1.4,damageType:"magical",targetType:"enemy",rangeMin:1,rangeMax:4,vRange:4,aoeRadius:0,heightRangeBonus:!0,masteryBaseCasts:3},skl_arm_guard:{id:"skl_arm_guard",name:"輕裝閃避",description:"【皮甲技】調整身形為自身附加護盾 (Shield)。",mpCost:6,power:0,damageType:"buff",targetType:"self",rangeMin:0,rangeMax:0,vRange:1,aoeRadius:0,heightRangeBonus:!1,masteryBaseCasts:3,statusEffect:"shield",statusChance:1},skl_arm_iron_will:{id:"skl_arm_iron_will",name:"鋼鐵意志",description:"【胸甲技】激發重甲防護，為友軍附加減傷護盾。",mpCost:8,power:0,damageType:"buff",targetType:"ally",rangeMin:0,rangeMax:1,vRange:2,aoeRadius:0,heightRangeBonus:!1,masteryBaseCasts:3,statusEffect:"shield",statusChance:1},skl_arm_wind_step:{id:"skl_arm_wind_step",name:"疾風步法",description:"【輕甲技】催動風紋加速，為自身附加加速 (Haste)。",mpCost:9,power:0,damageType:"buff",targetType:"self",rangeMin:0,rangeMax:0,vRange:1,aoeRadius:0,heightRangeBonus:!1,masteryBaseCasts:3,statusEffect:"haste",statusChance:1},skl_arm_mana_barrier:{id:"skl_arm_mana_barrier",name:"魔導結界",description:"【法袍技】展開魔力結界，為範圍內友軍附加護盾。",mpCost:11,power:0,damageType:"buff",targetType:"ally",rangeMin:0,rangeMax:2,vRange:3,aoeRadius:1,heightRangeBonus:!1,masteryBaseCasts:3,statusEffect:"shield",statusChance:1},skl_arm_sky_leap:{id:"skl_arm_sky_leap",name:"羽翼突風",description:"【羽靴技】振翼捲起風壓，造成傷害並附加緩速 (Slow)。",mpCost:10,power:1.25,damageType:"magical",targetType:"enemy",rangeMin:1,rangeMax:3,vRange:4,aoeRadius:1,heightRangeBonus:!1,masteryBaseCasts:3,statusEffect:"slow",statusChance:.85},skl_arm_mithril_wall:{id:"skl_arm_mithril_wall",name:"秘銀壁壘",description:"【秘銀鎧技】淨化自身異常並附加堅固護盾。",mpCost:10,power:1,damageType:"heal",targetType:"self",rangeMin:0,rangeMax:0,vRange:1,aoeRadius:0,heightRangeBonus:!1,masteryBaseCasts:3,statusEffect:"shield",statusChance:1,curesDebuffs:!0},skl_arm_shadow_veil:{id:"skl_arm_shadow_veil",name:"影遁煙幕",description:"【影篷技】釋放暗影煙幕，使近距離敵軍致盲 (Blind)。",mpCost:9,power:.9,damageType:"debuff",targetType:"enemy",rangeMin:1,rangeMax:2,vRange:2,aoeRadius:1,heightRangeBonus:!1,masteryBaseCasts:3,statusEffect:"blind",statusChance:.9},skl_arm_dragon_breath:{id:"skl_arm_dragon_breath",name:"龍鱗吐息",description:"【龍鱗鎧技】噴吐熾熱龍息，傷害敵人並附加流血。",mpCost:13,power:1.45,damageType:"magical",targetType:"enemy",rangeMin:1,rangeMax:2,vRange:2,aoeRadius:1,heightRangeBonus:!1,masteryBaseCasts:3,statusEffect:"bleed",statusChance:.8},skl_arm_astral_pulse:{id:"skl_arm_astral_pulse",name:"星界再生光",description:"【星紋披風技】沐浴星光，為範圍友軍附加再生 (Regen)。",mpCost:12,power:1.1,damageType:"heal",targetType:"ally",rangeMin:0,rangeMax:3,vRange:3,aoeRadius:1,heightRangeBonus:!1,masteryBaseCasts:3,statusEffect:"regen",statusChance:1},skl_arm_aether_repair:{id:"skl_arm_aether_repair",name:"星核緊急修復",description:"【星核甲技】為機晶族與友軍執行修復並附加護盾。",mpCost:10,power:1.35,damageType:"repair",targetType:"ally",rangeMin:0,rangeMax:2,vRange:2,aoeRadius:0,heightRangeBonus:!1,masteryBaseCasts:3,statusEffect:"shield",statusChance:1}},st={wpn_iron_sword:{id:"wpn_iron_sword",name:"制式鐵劍",description:"輕便可靠的入門長劍。劍士可習得【破甲重斬】，盜賊可習得【迅影連刺】。",weaponType:"sword",atk:8,mag:2,rangeMin:1,rangeMax:1,vRange:1,allowedJobs:["swordsman","thief","knight","paladin","spellblade","wind_dancer","berserker","dragon_lancer","runic_sentinel"],jobSkillMap:{swordsman:"skl_armor_break",thief:"skl_shadow_flurry",knight:"skl_armor_break",paladin:"skl_holy_nova",spellblade:"skl_arcane_slash",berserker:"skl_armor_break",runic_sentinel:"skl_knight_bash"},defaultSkillId:"skl_armor_break",colorHex:13358561},wpn_ash_staff:{id:"wpn_ash_staff",name:"梣木法杖",description:"入門魔導法杖。法師可習得【疾風魔彈】，僧侶可習得【聖光震盪】。",weaponType:"staff",atk:2,mag:9,rangeMin:1,rangeMax:2,vRange:2,allowedJobs:["mage","monk","illusionist","summoner","alchemist","tactician","druid","astral_sage","chrono_core"],jobSkillMap:{mage:"skl_chrono_gale",monk:"skl_holy_nova",alchemist:"skl_esuna",druid:"skl_esuna",chrono_core:"skl_chrono_slow"},defaultSkillId:"skl_chrono_gale",colorHex:11006928},wpn_hunter_bow:{id:"wpn_hunter_bow",name:"獵人短弓",description:"輕巧的狩獵弓，獵人裝備可習得【星輝箭雨】。",weaponType:"bow",atk:8,mag:1,rangeMin:2,rangeMax:4,vRange:4,allowedJobs:["hunter","sky_raider","aether_gunner"],jobSkillMap:{hunter:"skl_star_bolt",sky_raider:"skl_pin_shot",aether_gunner:"skl_star_bolt"},defaultSkillId:"skl_star_bolt",colorHex:14251782},wpn_sunfire_sword:{id:"wpn_sunfire_sword",name:"炎陽魔劍",description:"蘊含火精的儀式劍，劍士與魔劍士可激發【魔導劍氣】。",weaponType:"sword",atk:17,mag:10,rangeMin:1,rangeMax:1,vRange:1,allowedJobs:["swordsman","thief","knight","paladin","spellblade","berserker","dragon_lancer","runic_sentinel"],jobSkillMap:{swordsman:"skl_arcane_slash",thief:"skl_armor_break",paladin:"skl_holy_nova",spellblade:"skl_arcane_slash",dragon_lancer:"skl_arcane_slash"},defaultSkillId:"skl_arcane_slash",colorHex:16166229},wpn_star_staff:{id:"wpn_star_staff",name:"星晶魔杖",description:"法師習得【疾風魔彈】，僧侶習得【聖光震盪】，幻術師習得【魔導劍氣】。",weaponType:"staff",atk:4,mag:16,rangeMin:1,rangeMax:2,vRange:2,allowedJobs:["mage","monk","illusionist","summoner","alchemist","tactician","druid","astral_sage","chrono_core"],jobSkillMap:{mage:"skl_chrono_gale",monk:"skl_holy_nova",illusionist:"skl_arcane_slash",summoner:"skl_holy_nova",alchemist:"skl_esuna",astral_sage:"skl_holy_nova"},defaultSkillId:"skl_holy_nova",colorHex:6534125},wpn_dragon_fist:{id:"wpn_dragon_fist",name:"龍牙拳套",description:"獸人鍛造的重拳套，僧侶與狂戰士可領悟【龍牙破空拳】。",weaponType:"fist",atk:15,mag:4,rangeMin:1,rangeMax:1,vRange:1,allowedJobs:["monk","berserker","runic_sentinel"],jobSkillMap:{monk:"skl_dragon_palm",berserker:"skl_dragon_palm",runic_sentinel:"skl_dragon_palm"},defaultSkillId:"skl_dragon_palm",colorHex:16548225},wpn_wind_bow:{id:"wpn_wind_bow",name:"風語長弓",description:"精靈木製成的長弓，獵人與砲手可習得【星輝箭雨】。",weaponType:"bow",atk:13,mag:3,rangeMin:2,rangeMax:4,vRange:4,allowedJobs:["hunter","sky_raider","aether_gunner"],jobSkillMap:{hunter:"skl_star_bolt",sky_raider:"skl_pin_shot",aether_gunner:"skl_star_bolt"},defaultSkillId:"skl_star_bolt",colorHex:6869905},wpn_shadow_dagger:{id:"wpn_shadow_dagger",name:"暗影短匕",description:"盜賊與風舞者可習得【迅影連刺】，吟遊詩人可習得【共鳴護盾曲】。",weaponType:"dagger",atk:12,mag:5,rangeMin:1,rangeMax:1,vRange:1,allowedJobs:["thief","bard","alchemist","wind_dancer","sky_raider"],jobSkillMap:{thief:"skl_shadow_flurry",bard:"skl_resonance_chord",wind_dancer:"skl_shadow_flurry",sky_raider:"skl_blind_dust"},defaultSkillId:"skl_shadow_flurry",colorHex:12031220},wpn_resonance_harp:{id:"wpn_resonance_harp",name:"共鳴豎琴",description:"吟遊詩人裝備可習得【共鳴護盾曲】。",weaponType:"harp",atk:5,mag:14,rangeMin:1,rangeMax:3,vRange:3,allowedJobs:["bard"],jobSkillMap:{bard:"skl_resonance_chord"},defaultSkillId:"skl_resonance_chord",colorHex:16179294},wpn_astral_orb:{id:"wpn_astral_orb",name:"星界寶珠",description:"召喚師習得【聖光震盪】，法師習得【疾風魔彈】，幻術師習得【共鳴護盾曲】。",weaponType:"orb",atk:4,mag:18,rangeMin:1,rangeMax:3,vRange:3,allowedJobs:["summoner","mage","illusionist","alchemist","tactician","druid","astral_sage","aether_gunner","chrono_core"],jobSkillMap:{summoner:"skl_holy_nova",mage:"skl_chrono_gale",illusionist:"skl_resonance_chord",tactician:"skl_resonance_chord",astral_sage:"skl_chrono_gale",chrono_core:"skl_resonance_chord"},defaultSkillId:"skl_holy_nova",colorHex:10451690}},Zt={arm_leather:{id:"arm_leather",name:"旅人皮甲",description:"輕便的入門皮甲，提供基礎防護與【輕裝閃避】。",def:3,mdef:2,hpBonus:10,mpBonus:0,moveBonus:0,jumpBonus:0,armorSkillId:"skl_arm_guard"},arm_iron_plate:{id:"arm_iron_plate",name:"鋼鐵胸甲",description:"提供堅實物理防禦與【鋼鐵意志】。",def:7,mdef:2,hpBonus:25,mpBonus:0,moveBonus:0,jumpBonus:0,armorSkillId:"skl_arm_iron_will"},arm_leather_vest:{id:"arm_leather_vest",name:"疾風輕甲",description:"提升移動力 +1，並賦予【疾風步法】。",def:4,mdef:4,hpBonus:12,mpBonus:5,moveBonus:1,jumpBonus:0,armorSkillId:"skl_arm_wind_step"},arm_mage_robe:{id:"arm_mage_robe",name:"星紋法袍",description:"大幅提升魔防與魔力上限，並賦予【魔導結界】。",def:2,mdef:8,hpBonus:8,mpBonus:20,moveBonus:0,jumpBonus:0,armorSkillId:"skl_arm_mana_barrier"},arm_wing_boots:{id:"arm_wing_boots",name:"羽翼長靴",description:"附魔飛行術式的戰靴，賦予「飛行移動」與【羽翼突風】！",def:3,mdef:5,hpBonus:10,mpBonus:10,moveBonus:0,jumpBonus:1,grantsFly:!0,armorSkillId:"skl_arm_sky_leap"},arm_mithril_mail:{id:"arm_mithril_mail",name:"秘銀鎖子甲",description:"輕量化秘銀鎧甲，兼顧雙防並賦予【秘銀壁壘】。",def:9,mdef:6,hpBonus:30,mpBonus:10,moveBonus:0,jumpBonus:0,armorSkillId:"skl_arm_mithril_wall"},arm_shadow_cloak:{id:"arm_shadow_cloak",name:"暗影斗篷",description:"刺客愛用披風，提升移動 +1、跳躍 +1 並賦予【影遁煙幕】。",def:5,mdef:6,hpBonus:15,mpBonus:10,moveBonus:1,jumpBonus:1,armorSkillId:"skl_arm_shadow_veil"},arm_dragon_scale:{id:"arm_dragon_scale",name:"龍鱗戰鎧",description:"龍裔鍛造的重鎧，大幅強化 HP 與物防並賦予【龍鱗吐息】。",def:11,mdef:7,hpBonus:45,mpBonus:5,moveBonus:0,jumpBonus:0,armorSkillId:"skl_arm_dragon_breath"},arm_astral_mantle:{id:"arm_astral_mantle",name:"星界披風",description:"星術師聖衣，極高魔防與 MP 加成並賦予【星界再生光】。",def:4,mdef:12,hpBonus:18,mpBonus:30,moveBonus:0,jumpBonus:0,armorSkillId:"skl_arm_astral_pulse"},arm_aether_plate:{id:"arm_aether_plate",name:"星核裝甲",description:"古代機晶裝甲，高防禦且賦予【星核緊急修復】。",def:10,mdef:10,hpBonus:35,mpBonus:15,moveBonus:0,jumpBonus:0,armorSkillId:"skl_arm_aether_repair"}},Kt={itm_hp_potion:{id:"itm_hp_potion",name:"治療藥水",description:"恢復單體生物 85 點 HP（對機晶族無效）。",effectType:"heal_hp",power:85,range:2},itm_mp_ether:{id:"itm_mp_ether",name:"乙太結晶",description:"恢復單體友軍 35 點 MP。",effectType:"heal_mp",power:35,range:2},itm_repair_core:{id:"itm_repair_core",name:"魔導修復核心",description:"機晶族專用（或一般緊急修復）！恢復機晶族 100 HP（其他種族恢復 35 HP）。",effectType:"repair_automaton",power:100,range:2},itm_panacea:{id:"itm_panacea",name:"萬能藥",description:"解除中毒與流血等負面狀態，並恢復 30 HP。",effectType:"cure_status",power:30,range:2},itm_phoenix_down:{id:"itm_phoenix_down",name:"鳳凰之羽",description:"復活倒數中的戰鬥不能友軍，並恢復 40% 最大 HP。",effectType:"revive",power:40,range:2}},Po={rx_counter:{id:"rx_counter",name:"受傷反擊",description:"受到近距離攻擊後若仍存活，立即對攻擊者發動 65% 威力的反擊。"},rx_auto_potion:{id:"rx_auto_potion",name:"自動喝水",description:"受到傷害後若 HP 低於 50%，自動消耗背包藥水（或修復核心）恢復 HP。"},rx_mp_shield:{id:"rx_mp_shield",name:"魔力護盾",description:"受到傷害時以 MP 吸收 35% 傷害（每點 MP 抵銷 2 點傷害）。"},rx_astral_pulse:{id:"rx_astral_pulse",name:"星紋回震",description:"受到攻擊後釋放星紋衝擊波，對周圍 1 格敵人造成 18 點固定反震傷害。"}},Lo={pas_move_plus:{id:"pas_move_plus",name:"疾行步法",description:"移動力 (Move) 永久 +1。"},pas_atk_up:{id:"pas_atk_up",name:"武勇鍛鍊",description:"物理攻擊力 (ATK) 提升 15%。"},pas_mp_saver:{id:"pas_mp_saver",name:"魔導節能",description:"所有技能 MP 消耗降低 25%。"},pas_exp_up:{id:"pas_exp_up",name:"博學悟道",description:"戰鬥中獲得的經驗值 (EXP) 提升 30%。"}},Pl=[{id:"rec_knight_aria",name:"艾莉亞",race:"human",startingJob:"knight",cost:160,bio:"前王國聖殿見習騎士，擅長鐵壁防禦與戰線推進。"},{id:"rec_wind_lyra",name:"萊拉",race:"elf",startingJob:"wind_dancer",cost:190,bio:"自由飛翔於高空的精靈劍舞者，機動性無人能敵。"},{id:"rec_berserk_garok",name:"加洛克",race:"beastfolk",subRace:"dragonkin",startingJob:"berserker",cost:185,bio:"龍裔狂戰士，揮舞重武器粉碎一切敵軍防線。"},{id:"rec_gunner_unit9",name:"九號機・蒼穹",race:"automaton",startingJob:"aether_gunner",cost:210,bio:"搭載遠程星能砲的自律哨兵，免疫多種異常狀態。"}];function Ti(i,e,t){const n=[];for(let s=0;s<e;s++)for(let a=0;a<i;a++){const r=t(a,s),o=r.terrain??"grass",l=o==="chasm",c=o==="wall";n.push({x:a,z:s,height:r.height??1,terrain:o,walkable:r.walkable??(!l&&!c),flyable:r.flyable??!c,moveCost:r.moveCost??(o==="water"?2:1),blocksLOS:r.blocksLOS??c})}return n}const Ki=[{id:"stage_01_bridge",name:"序章：雨夜的斷橋",subtitle:"跨越深淵與高地的初次遭遇戰",width:10,depth:10,statScale:{hp:.62,atk:.7,def:.75},victoryCondition:{type:"rout",label:"全滅所有敵軍"},tiles:Ti(10,10,(i,e)=>(e===4||e===5)&&i!==4&&i!==5?{height:0,terrain:"chasm",walkable:!1,flyable:!0}:(e===4||e===5)&&(i===4||i===5)?{height:2,terrain:"bridge"}:i<=1&&(e===1||e===2)?{height:4,terrain:"roof"}:e<=2&&i>=2&&i<=7?{height:e===0?4:3,terrain:"stone"}:i>=8&&(e===6||e===7)?{height:3,terrain:"roof"}:i===0&&e>=6||i===9&&e>=8?{height:1,terrain:"water",moveCost:2}:e===7&&(i===2||i===7)?{height:2,terrain:"stone"}:{height:1,terrain:"grass"}),deploymentTiles:[{x:3,z:8},{x:4,z:8},{x:5,z:8},{x:6,z:8}],defaultWeather:"sunny_breeze",mapObjects:[{id:"obj_s0_chest_roof",kind:"chest",x:9,z:6,goldReward:120,itemId:"itm_hp_potion",label:"守橋人屋頂寶箱"},{id:"obj_s0_barrel_bridge",kind:"barrel",x:5,z:2,label:"帝國火藥桶"}],enemies:[{id:"enm_1_guard",name:"帝國新兵",race:"human",job:"swordsman",x:4,z:2,facing:2,weaponId:"wpn_iron_sword",armorId:"arm_leather",extraSkills:["skl_disarm_strike"],enemyVisual:"imperial_knight",expReward:85,dropItems:[{itemId:"itm_hp_potion",qty:2}],dropWeaponId:"wpn_iron_sword",dropArmorId:"arm_leather"},{id:"enm_1_avian",name:"蒼翼斥候",race:"beastfolk",subRace:"avian",job:"hunter",x:7,z:2,facing:2,weaponId:"wpn_hunter_bow",armorId:"arm_leather",extraSkills:["skl_pin_shot"],enemyVisual:"imperial_archer",expReward:80,dropItems:[{itemId:"itm_panacea",qty:1}],dropWeaponId:"wpn_hunter_bow"},{id:"enm_1_mage",name:"星晶學徒",race:"elf",job:"mage",x:2,z:1,facing:2,weaponId:"wpn_ash_staff",armorId:"",extraSkills:["skl_silence_veil"],enemyVisual:"cult_mage",expReward:95,dropItems:[{itemId:"itm_mp_ether",qty:2},{itemId:"itm_repair_core",qty:2}],dropWeaponId:"wpn_ash_staff"}],introDialogue:[{speaker:"雷歐（人類・劍士）",race:"human",text:"前方的石橋被切斷了……但精靈族的莉莉絲可以飛越深淵，我們必須搶佔對岸高地！"},{speaker:"莉莉絲（精靈・法師）",race:"elf",text:"敵方有鳥族斥候守在高處，小心「高低差」與「背後偷襲」！善用武器專屬技能累積熟練度，永久掌握它們吧。"},{speaker:"零式-星核（機晶族・獵人）",race:"automaton",text:"戰術提醒：我的機體免疫流血與中毒，但一般藥水無效，請務必於備戰時攜帶「魔導修復核心」。"}],victoryDialogue:[{speaker:"卡爾（獸人龍裔・僧侶）",race:"beastfolk",text:"防線已突破！我們在敵軍營帳裡發現了「炎陽魔劍」與「羽翼長靴」。"}],rewardWeapons:["wpn_sunfire_sword","wpn_astral_orb","wpn_resonance_harp"],rewardItems:{itm_hp_potion:2,itm_mp_ether:2,itm_repair_core:2},goldReward:180},{id:"stage_02_canyon",name:"第一章：星晶峽谷",subtitle:"奪回古代共鳴核心之戰",width:11,depth:11,statScale:{hp:.76,atk:.8,def:.85},victoryCondition:{type:"defeat_boss",bossId:"enm_2_boss",label:"擊破執政官・瓦爾德"},tiles:Ti(11,11,(i,e)=>i>=4&&i<=6&&e>=4&&e<=6?{height:i===5&&e===5?4:3,terrain:"crystal"}:i===3&&e===5||i===7&&e===5?{height:5,terrain:"wall",walkable:!1,flyable:!1,blocksLOS:!0}:e===3&&(i<=2||i>=8)?{height:0,terrain:"chasm",walkable:!1,flyable:!0}:e===7||e===3?{height:2,terrain:"stone"}:{height:1,terrain:"grass"}),deploymentTiles:[{x:3,z:9},{x:4,z:9},{x:6,z:9},{x:7,z:9}],enemies:[{id:"enm_2_boss",name:"執政官・瓦爾德",race:"automaton",job:"summoner",x:5,z:1,facing:2,weaponId:"wpn_astral_orb",armorId:"arm_mage_robe",extraSkills:["skl_stone_curse","skl_chrono_slow"],enemyVisual:"crystal_golem",expReward:140,dropItems:[{itemId:"itm_repair_core",qty:2}],dropWeaponId:"wpn_astral_orb"},{id:"enm_2_thief",name:"影牙刺客",race:"beastfolk",subRace:"avian",job:"thief",x:8,z:4,facing:2,weaponId:"wpn_shadow_dagger",armorId:"arm_leather_vest",extraSkills:["skl_blind_dust"],enemyVisual:"shadow_rogue",expReward:100,dropItems:[{itemId:"itm_hp_potion",qty:2}]},{id:"enm_2_knight",name:"星晶護衛",race:"human",job:"swordsman",x:5,z:4,facing:2,weaponId:"wpn_sunfire_sword",armorId:"arm_iron_plate",extraSkills:["skl_disarm_strike"],enemyVisual:"imperial_knight",expReward:95,dropItems:[{itemId:"itm_panacea",qty:2}]},{id:"enm_2_illu",name:"鏡像幻術師",race:"elf",job:"illusionist",x:2,z:4,facing:2,weaponId:"wpn_astral_orb",armorId:"arm_mage_robe",extraSkills:["skl_charm_gaze","skl_lullaby"],enemyVisual:"void_illusionist",expReward:110,dropItems:[{itemId:"itm_mp_ether",qty:2}],dropWeaponId:"wpn_resonance_harp"}],introDialogue:[{speaker:"執政官・瓦爾德（機晶族・召喚師）",race:"automaton",text:"星晶的共鳴只屬於絕對秩序……擅闖峽谷的叛逆者，見識古代星靈的裁決吧！"},{speaker:"雷歐（人類・劍士）",race:"human",text:"中央祭壇高度極高！大家可以試著轉職成「盜賊」或「幻術師」，裝備剛入手的武器習得新技能再出戰！"}],victoryDialogue:[{speaker:"莉莉絲（精靈・法師）",race:"elf",text:"星晶核心重新穩定了！我們的旅程才正要開始……"}],midBattleDialogue:{triggerHpPct:.5,lines:[{speaker:"執政官・瓦爾德（機晶族・召喚師）",race:"automaton",text:"能源核心進入超頻……你們竟能將我逼至如此地步，那就見識星骸真正的憤怒吧！"}]},rewardWeapons:["wpn_shadow_dagger"],rewardItems:{itm_hp_potion:3,itm_repair_core:3},goldReward:260},{id:"stage_03_mist_bandits",name:"支線：迷霧林地的盜賊團",subtitle:"奪回商隊物資與銀秤金幣",width:10,depth:10,statScale:{hp:.78,atk:.82,def:.85},victoryCondition:{type:"rout",label:"全滅迷霧盜賊團"},tiles:Ti(10,10,(i,e)=>(i===2||i===3)&&(e===3||e===4)?{height:3,terrain:"roof"}:(i===4||i===5)&&e>=3&&e<=6?{height:2,terrain:"stone"}:(i<=1||i>=8)&&e>=2&&e<=7?{height:1,terrain:"water",moveCost:2}:{height:1,terrain:"grass"}),defaultWeather:"rain_storm",mapObjects:[{id:"obj_s3_chest",kind:"chest",x:2,z:3,goldReward:180,itemId:"itm_phoenix_down",label:"盜賊屋頂贓物箱"},{id:"obj_s3_barrel",kind:"barrel",x:4,z:3,label:"營地火藥桶"}],deploymentTiles:[{x:3,z:8},{x:4,z:8},{x:5,z:8},{x:6,z:8}],enemies:[{id:"enm_3_leader",name:"霧影盜賊頭目",race:"human",job:"thief",x:5,z:2,facing:2,weaponId:"wpn_shadow_dagger",armorId:"arm_leather_vest",extraSkills:["skl_blind_dust"],enemyVisual:"shadow_rogue",expReward:110,goldReward:85,dropItems:[{itemId:"itm_hp_potion",qty:2}],dropWeaponId:"wpn_sunfire_sword"},{id:"enm_3_archer",name:"林地狙擊手",race:"elf",job:"hunter",x:2,z:3,facing:2,weaponId:"wpn_wind_bow",armorId:"arm_leather",extraSkills:["skl_pin_shot"],enemyVisual:"imperial_archer",expReward:95,goldReward:55,dropItems:[{itemId:"itm_panacea",qty:2}]},{id:"enm_3_bruiser",name:"劫掠重兵",race:"beastfolk",subRace:"dragonkin",job:"knight",x:7,z:3,facing:2,weaponId:"wpn_iron_sword",armorId:"arm_iron_plate",extraSkills:["skl_knight_bash"],enemyVisual:"imperial_knight",expReward:100,goldReward:60,dropItems:[{itemId:"itm_mp_ether",qty:1}]}],introDialogue:[{speaker:"卡爾（獸人龍裔）",race:"beastfolk",text:"這批盜賊劫走了銀秤酒館的補給箱！擊敗他們就能獲得大量金幣與新武器。"}],victoryDialogue:[{speaker:"雷歐（人類）",race:"human",text:"商隊物資奪回來了！可以回酒館添購更好的裝備。"}],rewardWeapons:["wpn_dragon_fist"],rewardItems:{itm_hp_potion:2,itm_panacea:2},goldReward:220},{id:"stage_04_automaton_trial",name:"支線：古代機晶試煉場",subtitle:"喚醒自律兵器的星紋共鳴",width:10,depth:10,statScale:{hp:.85,atk:.88,def:.9},victoryCondition:{type:"survive",surviveTurns:6,label:"堅守試煉 6 回合（或全滅敵軍）"},tiles:Ti(10,10,(i,e)=>i>=3&&i<=6&&e>=2&&e<=5?{height:3,terrain:"crystal"}:e===6&&(i<=2||i>=7)?{height:0,terrain:"chasm",walkable:!1,flyable:!0}:{height:2,terrain:"stone"}),deploymentTiles:[{x:3,z:8},{x:4,z:8},{x:5,z:8},{x:6,z:8}],defaultWeather:"sunny_breeze",mapObjects:[{id:"obj_s0_chest_roof",kind:"chest",x:9,z:6,goldReward:120,itemId:"itm_hp_potion",label:"守橋人屋頂寶箱"},{id:"obj_s0_barrel_bridge",kind:"barrel",x:5,z:2,label:"帝國火藥桶"}],enemies:[{id:"enm_4_golem",name:"守護巨像 Alpha",race:"automaton",job:"runic_sentinel",x:4,z:3,facing:2,weaponId:"wpn_dragon_fist",armorId:"arm_iron_plate",extraSkills:["skl_runic_aegis"],enemyVisual:"crystal_golem",expReward:135,goldReward:95,dropItems:[{itemId:"itm_repair_core",qty:3}],dropArmorId:"arm_mage_robe"},{id:"enm_4_gunner",name:"星能自律砲台",race:"automaton",job:"aether_gunner",x:6,z:2,facing:2,weaponId:"wpn_wind_bow",armorId:"arm_iron_plate",extraSkills:["skl_aether_snipe"],enemyVisual:"void_illusionist",expReward:120,goldReward:75,dropItems:[{itemId:"itm_mp_ether",qty:2}]}],introDialogue:[{speaker:"零式-星核（機晶族）",race:"automaton",text:"偵測到古代機晶試煉核心！通過試煉將獲得大量修復核心與星晶資源。"}],victoryDialogue:[{speaker:"零式-星核（機晶族）",race:"automaton",text:"試煉完成，機體共鳴率大幅提升！"}],rewardWeapons:["wpn_star_staff"],rewardItems:{itm_repair_core:3,itm_mp_ether:2},goldReward:260},{id:"stage_05_citadel",name:"第二章：蒼白聖城外牆",subtitle:"突破聖殿騎士團的最終防線",width:11,depth:11,statScale:{hp:.9,atk:.92,def:.92},victoryCondition:{type:"defeat_boss",bossId:"enm_5_commander",label:"擊破聖城指揮官・亞瑟"},tiles:Ti(11,11,(i,e)=>(i<=1||i>=9)&&(e===3||e===4)?{height:4,terrain:"roof"}:e<=2?{height:4,terrain:"stone"}:e===3||e===4?{height:3,terrain:"stone"}:(i===2||i===8)&&e===5?{height:5,terrain:"wall",walkable:!1,flyable:!1,blocksLOS:!0}:e===6&&i>=4&&i<=6?{height:2,terrain:"bridge"}:e===6?{height:0,terrain:"chasm",walkable:!1,flyable:!0}:{height:1,terrain:"grass"}),defaultWeather:"sunny_breeze",mapObjects:[{id:"obj_s5_chest",kind:"chest",x:0,z:3,goldReward:240,itemId:"itm_mp_ether",label:"城樓補給箱"},{id:"obj_s5_barrel",kind:"barrel",x:5,z:4,label:"城門火藥桶"}],deploymentTiles:[{x:3,z:9},{x:4,z:9},{x:6,z:9},{x:7,z:9}],enemies:[{id:"enm_5_commander",name:"聖城指揮官・亞瑟",race:"human",job:"paladin",x:5,z:1,facing:2,weaponId:"wpn_sunfire_sword",armorId:"arm_iron_plate",extraSkills:["skl_holy_smite","skl_tactician_order"],enemyVisual:"imperial_knight",expReward:180,goldReward:140,dropItems:[{itemId:"itm_hp_potion",qty:3}]},{id:"enm_5_sage",name:"聖城星術師",race:"elf",job:"astral_sage",x:2,z:2,facing:2,weaponId:"wpn_astral_orb",armorId:"arm_mage_robe",extraSkills:["skl_astral_starfall","skl_silence_veil"],enemyVisual:"cult_mage",expReward:145,goldReward:95,dropItems:[{itemId:"itm_mp_ether",qty:3}]},{id:"enm_5_raider",name:"蒼穹衛兵",race:"beastfolk",subRace:"avian",job:"sky_raider",x:8,z:3,facing:2,weaponId:"wpn_wind_bow",armorId:"arm_wing_boots",extraSkills:["skl_sky_talon"],enemyVisual:"imperial_archer",expReward:130,goldReward:80,dropItems:[{itemId:"itm_panacea",qty:2}]}],introDialogue:[{speaker:"聖城指揮官・亞瑟",race:"human",text:"能一路突破至此，值得敬佩……但蒼白聖城的城牆絕不向叛軍敞開！"}],victoryDialogue:[{speaker:"雷歐（人類）",race:"human",text:"聖城外牆已被攻破！艾爾多利亞的新篇章即將揭曉。"}],midBattleDialogue:{triggerHpPct:.5,lines:[{speaker:"聖城指揮官・亞瑟",race:"human",text:"聖殿騎士團，重整陣型！只要我還站著，絕不退後一步！"}]},rewardWeapons:["wpn_wind_bow"],rewardItems:{itm_hp_potion:3,itm_mp_ether:3,itm_repair_core:3},goldReward:400},{id:"stage_06_cathedral",name:"第三章：蒼白大聖堂",subtitle:"揭開星紋教廷的禁忌真相",width:11,depth:11,statScale:{hp:.96,atk:.96,def:.96},victoryCondition:{type:"defeat_boss",bossId:"enm_6_archbishop",label:"擊破大主教・塞勒斯"},tiles:Ti(11,11,(i,e)=>(i===0||i===10)&&e>=4&&e<=6?{height:4,terrain:"roof"}:e<=2&&i>=3&&i<=7?{height:4,terrain:"crystal"}:(i===3||i===7)&&e>=4&&e<=6?{height:3,terrain:"stone"}:(i===1||i===9)&&e>=3&&e<=7?{height:1,terrain:"water",moveCost:2}:{height:2,terrain:"stone"}),defaultWeather:"sunny_breeze",mapObjects:[{id:"obj_s6_chest",kind:"chest",x:10,z:5,goldReward:300,itemId:"itm_phoenix_down",label:"聖堂秘寶箱"},{id:"obj_s6_barrel",kind:"barrel",x:5,z:4,label:"祭壇爆裂桶"}],deploymentTiles:[{x:3,z:9},{x:4,z:9},{x:6,z:9},{x:7,z:9}],enemies:[{id:"enm_6_archbishop",name:"大主教・塞勒斯",race:"human",job:"tactician",x:5,z:1,facing:2,weaponId:"wpn_astral_orb",armorId:"arm_astral_mantle",extraSkills:["skl_tactician_order","skl_astral_ramuh"],enemyVisual:"cult_mage",expReward:210,goldReward:160,dropItems:[{itemId:"itm_phoenix_down",qty:1}],dropArmorId:"arm_astral_mantle"},{id:"enm_6_templar",name:"聖堂龍騎兵",race:"beastfolk",subRace:"dragonkin",job:"dragon_lancer",x:3,z:4,facing:2,weaponId:"wpn_sunfire_sword",armorId:"arm_dragon_scale",extraSkills:["skl_dragon_dive"],enemyVisual:"imperial_knight",expReward:160,goldReward:110,dropArmorId:"arm_dragon_scale"},{id:"enm_6_wind",name:"聖堂風舞者",race:"elf",job:"wind_dancer",x:7,z:4,facing:2,weaponId:"wpn_shadow_dagger",armorId:"arm_shadow_cloak",extraSkills:["skl_gale_waltz"],enemyVisual:"void_illusionist",expReward:155,goldReward:105,dropArmorId:"arm_shadow_cloak"}],introDialogue:[{speaker:"大主教・塞勒斯",race:"human",text:"愚昧的凡人，你們以為星晶共鳴是自由？那只是神偶甦醒前的脈動！"}],midBattleDialogue:{triggerHpPct:.5,lines:[{speaker:"大主教・塞勒斯",race:"human",text:"不可能……星紋正在反噬聖堂！快啟動最終封印！"}]},victoryDialogue:[{speaker:"莉莉絲（精靈）",race:"elf",text:"大聖堂的封印解開了，前方就是「星骸神偶」沉睡的最終祭壇！"}],rewardWeapons:["wpn_astral_orb"],rewardItems:{itm_phoenix_down:2,itm_hp_potion:3},goldReward:500},{id:"stage_07_finale",name:"終章：星骸神偶決戰",subtitle:"決定艾爾多利亞命運的最終戰役",width:12,depth:12,statScale:{hp:1,atk:1,def:1},victoryCondition:{type:"defeat_boss",bossId:"enm_7_god_idol",label:"擊破星骸神偶・阿爾法"},tiles:Ti(12,12,(i,e)=>i>=4&&i<=7&&e>=2&&e<=5?{height:4,terrain:"crystal"}:e===7&&(i<=2||i>=9)?{height:0,terrain:"chasm",walkable:!1,flyable:!0}:(i===3||i===8)&&e>=4&&e<=8?{height:1,terrain:"water",moveCost:2}:{height:2,terrain:"stone"}),deploymentTiles:[{x:4,z:10},{x:5,z:10},{x:6,z:10},{x:7,z:10}],enemies:[{id:"enm_7_god_idol",name:"星骸神偶・阿爾法",race:"automaton",job:"chrono_core",x:5,z:2,facing:2,weaponId:"wpn_astral_orb",armorId:"arm_aether_plate",extraSkills:["skl_chrono_overdrive","skl_astral_starfall"],enemyVisual:"crystal_golem",expReward:320,goldReward:300,dropItems:[{itemId:"itm_phoenix_down",qty:2}],dropArmorId:"arm_aether_plate"},{id:"enm_7_sentinel",name:"神偶護衛機甲",race:"automaton",job:"runic_sentinel",x:3,z:4,facing:2,weaponId:"wpn_sunfire_sword",armorId:"arm_mithril_mail",extraSkills:["skl_runic_aegis"],enemyVisual:"imperial_knight",expReward:180,goldReward:120,dropArmorId:"arm_mithril_mail"},{id:"enm_7_gunner",name:"星骸砲擊機",race:"automaton",job:"aether_gunner",x:8,z:4,facing:2,weaponId:"wpn_wind_bow",armorId:"arm_aether_plate",extraSkills:["skl_aether_snipe"],enemyVisual:"void_illusionist",expReward:180,goldReward:120}],introDialogue:[{speaker:"星骸神偶・阿爾法",race:"automaton",text:"檢測到異端共鳴……執行艾爾多利亞全境重置程序。"},{speaker:"雷歐（人類）",race:"human",text:"所有夥伴並肩作戰！這就是我們的最後一戰！"}],midBattleDialogue:{triggerHpPct:.5,lines:[{speaker:"星骸神偶・阿爾法",race:"automaton",text:"裝甲破損 50%……解除時空限制，全力殲滅！"},{speaker:"零式-星核（機晶族）",race:"automaton",text:"它的時空核心已經外露了，趁現在集中火力擊破它！"}]},victoryDialogue:[{speaker:"雷歐（人類）",race:"human",text:"星骸神偶停止運作了……艾爾多利亞的黎明終於到來！感謝您的遊玩！"}],rewardWeapons:["wpn_sunfire_sword"],rewardItems:{itm_phoenix_down:3,itm_hp_potion:5},goldReward:1e3}],Iu={human:[{jobId:"swordsman",tier:1,prereqJobs:[],prereqDesc:"基礎職業",col:0,row:0},{jobId:"mage",tier:1,prereqJobs:[],prereqDesc:"基礎職業",col:0,row:2},{jobId:"hunter",tier:2,prereqJobs:[{jobId:"swordsman",level:2}],prereqDesc:"劍士 Lv.2",col:1,row:0},{jobId:"monk",tier:2,prereqJobs:[{jobId:"swordsman",level:2}],prereqDesc:"劍士 Lv.2",col:1,row:1},{jobId:"illusionist",tier:2,prereqJobs:[{jobId:"mage",level:2}],prereqDesc:"法師 Lv.2",col:1,row:2},{jobId:"knight",tier:2,prereqJobs:[{jobId:"swordsman",level:2}],prereqDesc:"劍士 Lv.2",col:1,row:3},{jobId:"alchemist",tier:2,prereqJobs:[{jobId:"mage",level:2}],prereqDesc:"法師 Lv.2",col:1,row:4},{jobId:"thief",tier:3,prereqJobs:[{jobId:"hunter",level:2}],prereqStage:0,prereqDesc:"獵人 Lv.2 ＋ 序章通關",col:2,row:0},{jobId:"bard",tier:3,prereqJobs:[{jobId:"monk",level:2},{jobId:"illusionist",level:2}],prereqDesc:"僧侶 Lv.2 ＋ 幻術師 Lv.2",col:2,row:1},{jobId:"summoner",tier:3,prereqJobs:[{jobId:"mage",level:2},{jobId:"illusionist",level:2}],prereqStage:0,prereqDesc:"法師 Lv.2 ＋ 幻術師 Lv.2 ＋ 序章",col:2,row:2},{jobId:"paladin",tier:3,prereqJobs:[{jobId:"knight",level:2}],prereqDesc:"重甲騎士 Lv.2",col:2,row:3},{jobId:"spellblade",tier:3,prereqJobs:[{jobId:"swordsman",level:2},{jobId:"mage",level:2}],prereqDesc:"劍士 Lv.2 ＋ 法師 Lv.2",col:2,row:4},{jobId:"tactician",tier:3,prereqJobs:[{jobId:"alchemist",level:2}],prereqStage:0,prereqDesc:"鍊金術師 Lv.2 ＋ 序章",col:3,row:4}],elf:[{jobId:"mage",tier:1,prereqJobs:[],prereqDesc:"基礎職業",col:0,row:1},{jobId:"hunter",tier:1,prereqJobs:[],prereqDesc:"精靈初始根職業",col:0,row:3},{jobId:"illusionist",tier:2,prereqJobs:[{jobId:"mage",level:2}],prereqDesc:"法師 Lv.2",col:1,row:0},{jobId:"alchemist",tier:2,prereqJobs:[{jobId:"mage",level:2}],prereqDesc:"法師 Lv.2",col:1,row:1},{jobId:"druid",tier:2,prereqJobs:[{jobId:"mage",level:2}],prereqDesc:"法師 Lv.2",col:1,row:2},{jobId:"swordsman",tier:2,prereqJobs:[{jobId:"hunter",level:2}],prereqDesc:"獵人 Lv.2",col:1,row:3},{jobId:"wind_dancer",tier:2,prereqJobs:[{jobId:"hunter",level:2}],prereqDesc:"獵人 Lv.2",col:1,row:4},{jobId:"summoner",tier:3,prereqJobs:[{jobId:"mage",level:2},{jobId:"illusionist",level:2}],prereqStage:0,prereqDesc:"法師 Lv.2 ＋ 幻術師 Lv.2 ＋ 序章",col:2,row:0},{jobId:"bard",tier:3,prereqJobs:[{jobId:"illusionist",level:2}],prereqDesc:"幻術師 Lv.2",col:2,row:1},{jobId:"astral_sage",tier:3,prereqJobs:[{jobId:"druid",level:2},{jobId:"illusionist",level:2}],prereqStage:0,prereqDesc:"德魯伊 Lv.2 ＋ 幻術師 Lv.2 ＋ 序章",col:2,row:2},{jobId:"monk",tier:3,prereqJobs:[{jobId:"swordsman",level:2}],prereqDesc:"劍士 Lv.2",col:2,row:3},{jobId:"knight",tier:3,prereqJobs:[{jobId:"swordsman",level:2}],prereqDesc:"劍士 Lv.2",col:2,row:4},{jobId:"thief",tier:3,prereqJobs:[{jobId:"wind_dancer",level:2}],prereqStage:0,prereqDesc:"風之舞者 Lv.2 ＋ 序章",col:3,row:4}],beastfolk:[{jobId:"monk",tier:1,prereqJobs:[],prereqDesc:"獸人初始根職業",col:0,row:1},{jobId:"swordsman",tier:1,prereqJobs:[],prereqDesc:"基礎職業",col:0,row:3},{jobId:"berserker",tier:2,prereqJobs:[{jobId:"monk",level:2}],prereqDesc:"僧侶 Lv.2",col:1,row:0},{jobId:"hunter",tier:2,prereqJobs:[{jobId:"monk",level:2}],prereqDesc:"僧侶 Lv.2",col:1,row:1},{jobId:"knight",tier:2,prereqJobs:[{jobId:"swordsman",level:2}],prereqDesc:"劍士 Lv.2",col:1,row:2},{jobId:"mage",tier:2,prereqJobs:[{jobId:"monk",level:2}],prereqDesc:"僧侶 Lv.2",col:1,row:3},{jobId:"alchemist",tier:2,prereqJobs:[{jobId:"mage",level:2}],prereqDesc:"法師 Lv.2",col:1,row:4},{jobId:"dragon_lancer",tier:3,prereqJobs:[{jobId:"berserker",level:2}],prereqStage:0,prereqDesc:"狂戰士 Lv.2 ＋ 序章",col:2,row:0},{jobId:"sky_raider",tier:3,prereqJobs:[{jobId:"hunter",level:2}],prereqDesc:"獵人 Lv.2",col:2,row:1},{jobId:"thief",tier:3,prereqJobs:[{jobId:"hunter",level:2}],prereqStage:0,prereqDesc:"獵人 Lv.2 ＋ 序章",col:2,row:2},{jobId:"illusionist",tier:3,prereqJobs:[{jobId:"mage",level:2}],prereqDesc:"法師 Lv.2",col:2,row:3},{jobId:"bard",tier:3,prereqJobs:[{jobId:"monk",level:2}],prereqDesc:"僧侶 Lv.2",col:2,row:4},{jobId:"summoner",tier:3,prereqJobs:[{jobId:"mage",level:2},{jobId:"illusionist",level:2}],prereqStage:0,prereqDesc:"法師 Lv.2 ＋ 幻術師 Lv.2 ＋ 序章",col:3,row:3}],automaton:[{jobId:"hunter",tier:1,prereqJobs:[],prereqDesc:"機晶族初始根職業",col:0,row:1},{jobId:"knight",tier:1,prereqJobs:[],prereqDesc:"機晶族基礎裝甲職",col:0,row:3},{jobId:"aether_gunner",tier:2,prereqJobs:[{jobId:"hunter",level:2}],prereqDesc:"獵人 Lv.2",col:1,row:0},{jobId:"mage",tier:2,prereqJobs:[{jobId:"hunter",level:2}],prereqDesc:"獵人 Lv.2",col:1,row:1},{jobId:"swordsman",tier:2,prereqJobs:[{jobId:"knight",level:2}],prereqDesc:"重甲騎士 Lv.2",col:1,row:2},{jobId:"runic_sentinel",tier:2,prereqJobs:[{jobId:"knight",level:2}],prereqDesc:"重甲騎士 Lv.2",col:1,row:3},{jobId:"alchemist",tier:2,prereqJobs:[{jobId:"mage",level:2}],prereqDesc:"法師 Lv.2",col:1,row:4},{jobId:"thief",tier:3,prereqJobs:[{jobId:"hunter",level:2}],prereqStage:0,prereqDesc:"獵人 Lv.2 ＋ 序章",col:2,row:0},{jobId:"illusionist",tier:3,prereqJobs:[{jobId:"mage",level:2}],prereqDesc:"法師 Lv.2",col:2,row:1},{jobId:"monk",tier:3,prereqJobs:[{jobId:"swordsman",level:2}],prereqDesc:"劍士 Lv.2",col:2,row:2},{jobId:"chrono_core",tier:3,prereqJobs:[{jobId:"aether_gunner",level:2},{jobId:"runic_sentinel",level:2}],prereqStage:0,prereqDesc:"星能砲手 Lv.2 ＋ 符文哨衛 Lv.2 ＋ 序章",col:2,row:3},{jobId:"summoner",tier:3,prereqJobs:[{jobId:"mage",level:2},{jobId:"illusionist",level:2}],prereqStage:0,prereqDesc:"法師 Lv.2 ＋ 幻術師 Lv.2 ＋ 序章",col:2,row:4},{jobId:"bard",tier:3,prereqJobs:[{jobId:"alchemist",level:2}],prereqDesc:"鍊金術師 Lv.2",col:3,row:4}]},Ts=[{id:"node_stage_0",name:"序章：雨夜的斷橋",subtitle:"主線起點・跨越深淵",kind:"main",stageIndex:0,xPct:10,yPct:52,requiresStages:[],connectedTo:["node_tavern","node_stage_1","node_stage_2"]},{id:"node_tavern",name:"銀秤星紋酒館",subtitle:"補給裝備・招募夥伴",kind:"tavern",xPct:28,yPct:22,requiresStages:[0],connectedTo:[]},{id:"node_stage_1",name:"第一章：星晶峽谷",subtitle:"主線・奪回古代核心",kind:"main",stageIndex:1,xPct:34,yPct:52,requiresStages:[0],connectedTo:["node_stage_3","node_stage_4"]},{id:"node_stage_2",name:"支線：迷霧林地盜賊團",subtitle:"支線・奪回銀秤金幣",kind:"side",stageIndex:2,xPct:30,yPct:80,requiresStages:[0],connectedTo:[]},{id:"node_stage_3",name:"支線：古代機晶試煉場",subtitle:"支線・高難度試煉",kind:"side",stageIndex:3,xPct:54,yPct:24,requiresStages:[1],connectedTo:[]},{id:"node_stage_4",name:"第二章：蒼白聖城外牆",subtitle:"主線・決戰聖殿騎士團",kind:"main",stageIndex:4,xPct:58,yPct:54,requiresStages:[1],connectedTo:["node_stage_5"]},{id:"node_stage_5",name:"第三章：蒼白大聖堂",subtitle:"主線・星紋教廷真相",kind:"main",stageIndex:5,xPct:75,yPct:52,requiresStages:[4],connectedTo:["node_stage_6"]},{id:"node_stage_6",name:"終章：星骸神偶決戰",subtitle:"最終戰役・黎明降臨",kind:"main",stageIndex:6,xPct:90,yPct:52,requiresStages:[5],connectedTo:[]},{id:"node_trial_tower",name:"🏛️ 星紋試煉塔",subtitle:"無限樓層・隨機天候與詞綴",kind:"trial",xPct:74,yPct:82,requiresStages:[],connectedTo:[]}];function ku(i){const e=Math.max(1,Math.floor(i)),t=[{idPrefix:"trial_bridge",title:"浮空石橋層",weather:"sunny_breeze"},{idPrefix:"trial_crystal",title:"星晶峽谷層",weather:"snowfall"},{idPrefix:"trial_cathedral",title:"大聖堂迴廊層",weather:"rain_storm"},{idPrefix:"trial_astral",title:"星骸神殿層",weather:"thunderstorm"}],n=t[(e-1)%t.length],s=e%3===0,a=.72+e*.12,r=.74+e*.1,o=.76+e*.08,l=Ti(10,10,(f,p)=>f<=1&&(p===2||p===3)||f>=8&&(p===6||p===7)?{height:3,terrain:"roof"}:f>=3&&f<=6&&p>=3&&p<=5?{height:2,terrain:e%2===0?"crystal":"stone"}:(f===0||f===9)&&(p===4||p===5)?{height:1,terrain:"water",moveCost:2}:{height:1,terrain:e%4===3?"stone":"grass"}),c=[{name:"試煉重甲騎士",race:"human",job:"knight",weaponId:"wpn_iron_sword",armorId:"arm_chainmail",enemyVisual:"imperial_knight"},{name:"試煉精銳弓手",race:"elf",job:"hunter",weaponId:"wpn_hunter_bow",armorId:"arm_leather",enemyVisual:"imperial_archer"},{name:"試煉暗黑魔導",race:"human",job:"mage",weaponId:"wpn_ash_staff",armorId:"arm_sage_robe",enemyVisual:"cult_mage"},{name:"試煉暗影刺客",race:"beastfolk",job:"thief",weaponId:"wpn_shadow_dagger",armorId:"arm_leather_vest",enemyVisual:"shadow_rogue"},{name:"試煉星晶魔像",race:"automaton",job:"runic_sentinel",weaponId:"wpn_iron_sword",armorId:"arm_knight_plate",enemyVisual:"crystal_golem"},{name:"試煉虛空幻術師",race:"elf",job:"illusionist",weaponId:"wpn_astral_orb",armorId:"arm_sage_robe",enemyVisual:"void_illusionist"}],d=[{x:4,z:2},{x:6,z:2},{x:2,z:3},{x:7,z:3}],h=Math.min(4,3+(e>=4?1:0)),u=[];for(let f=0;f<h;f++){const p=c[(e+f*2)%c.length],_=s&&f===0;u.push({id:_?`enm_trial_boss_f${e}`:`enm_trial_f${e}_${f}`,name:_?`第${e}層守護者・${p.name}`:p.name,race:p.race,job:p.job,x:d[f].x,z:d[f].z,facing:2,weaponId:p.weaponId,armorId:p.armorId,enemyVisual:p.enemyVisual,expReward:95+e*22,dropItems:[{itemId:f%2===0?"itm_hp_potion":"itm_mp_ether",qty:1}]})}return{id:`${n.idPrefix}_floor_${e}`,name:`星紋試煉塔・第 ${e} 層`,subtitle:`${n.title}${s?" · 頭目試煉":" · 無限征討"}`,width:10,depth:10,statScale:{hp:a,atk:r,def:o},victoryCondition:s?{type:"defeat_boss",bossId:`enm_trial_boss_f${e}`,label:`擊破第 ${e} 層守護者`}:{type:"rout",label:`清空第 ${e} 層敵軍`},tiles:l,deploymentTiles:[{x:3,z:8},{x:4,z:8},{x:5,z:8},{x:6,z:8}],defaultWeather:n.weather,mapObjects:[{id:`obj_trial_chest_f${e}`,kind:"chest",x:9,z:6,goldReward:100+e*45,itemId:e%2===0?"itm_phoenix_down":"itm_mp_ether",label:`試煉塔第${e}層寶箱`},{id:`obj_trial_barrel_f${e}`,kind:"barrel",x:5,z:3,label:"試煉爆裂桶"}],enemies:u,introDialogue:[],victoryDialogue:[],rewardWeapons:[],rewardItems:{itm_hp_potion:1,itm_mp_ether:1},goldReward:160+e*55}}const cc=[{kind:"weapon",id:"wpn_iron_sword",price:90},{kind:"weapon",id:"wpn_ash_staff",price:90},{kind:"weapon",id:"wpn_hunter_bow",price:95},{kind:"weapon",id:"wpn_sunfire_sword",price:240},{kind:"weapon",id:"wpn_star_staff",price:190},{kind:"weapon",id:"wpn_dragon_fist",price:185},{kind:"weapon",id:"wpn_wind_bow",price:185},{kind:"weapon",id:"wpn_shadow_dagger",price:175},{kind:"weapon",id:"wpn_resonance_harp",price:210},{kind:"weapon",id:"wpn_astral_orb",price:280},{kind:"armor",id:"arm_leather",price:80},{kind:"armor",id:"arm_iron_plate",price:160},{kind:"armor",id:"arm_leather_vest",price:170},{kind:"armor",id:"arm_mage_robe",price:170},{kind:"armor",id:"arm_wing_boots",price:280},{kind:"armor",id:"arm_mithril_mail",price:240},{kind:"armor",id:"arm_shadow_cloak",price:250},{kind:"armor",id:"arm_dragon_scale",price:310},{kind:"armor",id:"arm_astral_mantle",price:300},{kind:"armor",id:"arm_aether_plate",price:320},{kind:"item",id:"itm_hp_potion",price:40},{kind:"item",id:"itm_mp_ether",price:50},{kind:"item",id:"itm_repair_core",price:55},{kind:"item",id:"itm_panacea",price:45},{kind:"item",id:"itm_phoenix_down",price:85}],Pu=[{id:"hero_leo",name:"雷歐",race:"human",job:"swordsman",weaponId:"",armorId:""},{id:"hero_lilith",name:"莉莉絲",race:"elf",job:"mage",weaponId:"",armorId:""},{id:"hero_karl",name:"卡爾",race:"beastfolk",subRace:"dragonkin",job:"monk",weaponId:"",armorId:""},{id:"hero_zero",name:"零式-星核",race:"automaton",job:"hunter",weaponId:"",armorId:""}],Lu={},Du=[],Uu=[],xn={hp:300,mp:150,atk:60,mag:60,def:45,mdef:45,spd:25};function tn(i,e,t,n,s,a=1,r){const o=_n[i],l=pt[e],c=Zt[n],d=st[t],h=Math.max(0,a-1),u=l.baseStats.hp+o.statBonus.hp+((c==null?void 0:c.hpBonus)??0)+h*12,f=l.baseStats.mp+o.statBonus.mp+((c==null?void 0:c.mpBonus)??0)+h*4,p=l.baseStats.atk+o.statBonus.atk+((d==null?void 0:d.atk)??0)+h*2,_=r==="pas_atk_up"?Math.round(p*1.15):p,g=r==="pas_move_plus"?1:0;return{maxHp:u,hp:s?Math.max(1,Math.round(u*s.hpRatio)):u,maxMp:f,mp:s?Math.round(f*s.mpRatio):f,atk:_,mag:l.baseStats.mag+o.statBonus.mag+((d==null?void 0:d.mag)??0)+h*2,def:Math.round(l.baseStats.def+o.statBonus.def+((c==null?void 0:c.def)??0)+h*1.5),mdef:Math.round(l.baseStats.mdef+o.statBonus.mdef+((c==null?void 0:c.mdef)??0)+h*1.5),spd:Math.max(4,Math.round(l.baseStats.spd+o.statBonus.spd+h*.6)),move:Math.max(2,l.baseStats.move+o.statBonus.move+((c==null?void 0:c.moveBonus)??0)+g),jump:Math.max(1,l.baseStats.jump+o.statBonus.jump+((c==null?void 0:c.jumpBonus)??0))}}function fi(i,e,t){var n;return!!(_n[i].defaultFly||i==="beastfolk"&&e==="avian"||(n=Zt[t])!=null&&n.grantsFly)}function Mr(i,e){var s;const t=((s=zt[e])==null?void 0:s.masteryBaseCasts)??3,n=_n[i].masteryDiscount;return Math.max(1,Math.ceil(t*(1-n)))}function Qt(i,e,t){if(!(e<0||t<0||e>=i.width||t>=i.depth))return i.tiles[t*i.width+e]}function qn(i,e,t,n){return i.find(s=>s.alive&&s.id!==n&&s.x===e&&s.z===t)}function Nn(i,e){return Math.abs(i.x-e.x)+Math.abs(i.z-e.z)}function Kd(i,e,t,n,s){if(t.canFly)return s.flyable;if(!s.walkable||Math.abs(s.height-n.height)>t.stats.jump)return!1;const a=qn(e,s.x,s.z,t.id);return!(a&&a.team!==t.team)}function Qd(i,e,t,n){return n.walkable?!qn(e,n.x,n.z,t.id):!1}function Ma(i,e,t){if(!Qt(i,t.x,t.z))return[];const s=t.stats.move,a=(d,h)=>`${d},${h}`,r=new Map,o=[{x:t.x,z:t.z,cost:0}];r.set(a(t.x,t.z),0);const l=[{dx:0,dz:-1},{dx:1,dz:0},{dx:0,dz:1},{dx:-1,dz:0}];for(;o.length>0;){o.sort((u,f)=>u.cost-f.cost);const d=o.shift(),h=Qt(i,d.x,d.z);for(const u of l){const f=d.x+u.dx,p=d.z+u.dz,_=Qt(i,f,p);if(!_||!Kd(i,e,t,h,_))continue;const g=t.canFly?1:_.moveCost,m=d.cost+g;if(m>s)continue;const y=a(f,p),x=r.get(y);(x===void 0||m<x)&&(r.set(y,m),o.push({x:f,z:p,cost:m}))}}const c=[];for(const d of r.keys()){const[h,u]=d.split(","),f=Number(h),p=Number(u);if(f===t.x&&p===t.z)continue;const _=Qt(i,f,p);_&&Qd(i,e,t,_)&&c.push({x:f,z:p})}return c}function zu(i,e,t,n,s){const a=Qt(i,n,s);if(!a||!Qd(i,e,t,a))return[];const r=(f,p)=>`${f},${p}`,o=r(t.x,t.z),l=r(n,s),c=[{x:t.x,z:t.z,g:0,f:Nn({x:t.x,z:t.z},{x:n,z:s})}],d=new Map([[o,0]]),h=new Map,u=[{dx:0,dz:-1},{dx:1,dz:0},{dx:0,dz:1},{dx:-1,dz:0}];for(;c.length>0;){c.sort((g,m)=>g.f-m.f);const f=c.shift();if(r(f.x,f.z)===l){const g=[];let m={x:n,z:s};for(;m&&r(m.x,m.z)!==o;)g.unshift(m),m=h.get(r(m.x,m.z));return g}const _=Qt(i,f.x,f.z);for(const g of u){const m=f.x+g.dx,y=f.z+g.dz,x=Qt(i,m,y);if(!x||!Kd(i,e,t,_,x))continue;const v=t.canFly?1:x.moveCost,C=f.g+v;if(C>t.stats.move)continue;const E=r(m,y),A=d.get(E);(A===void 0||C<A)&&(h.set(E,{x:f.x,z:f.z}),d.set(E,C),c.push({x:m,z:y,g:C,f:C+Nn({x:m,z:y},{x:n,z:s})}))}}return[]}function Fn(i,e,t,n,s,a,r){const o=Qt(i,e,t);if(!o)return[];const l=[];for(const c of i.tiles){const d=Math.abs(c.x-e)+Math.abs(c.z-t),h=o.height-c.height;let u=s;r&&(h>=2?u+=Math.min(2,Math.floor(h/2)):h<=-3&&(u=Math.max(n,s-1))),!(d<n||d>u)&&(Math.abs(h)>a||l.push({x:c.x,z:c.z}))}return l}function Nu(i,e){const t=i-e,n=Math.max(.75,Math.min(1.25,1+t*.05));let s="平地對等";return t>0?s=`高地優勢 +${t}層 (${Math.round((n-1)*100)}%)`:t<0&&(s=`低地劣勢 ${t}層 (${Math.round((n-1)*100)}%)`),{diff:t,multiplier:n,label:s}}function Fu(i,e,t,n,s){const a=i-t,r=e-n;if(a===0&&r===0)return{relation:"front",multiplier:1,label:"正面 (1.0x)"};const o=s===0?{x:0,z:-1}:s===1?{x:1,z:0}:s===2?{x:0,z:1}:{x:-1,z:0},l=a*o.x+r*o.z,c=Math.abs(a*o.z-r*o.x);return l>0&&l>=c?{relation:"front",multiplier:1,label:"正面攻擊 (1.0x)"}:l<0&&Math.abs(l)>c?{relation:"back",multiplier:1.35,label:"背面背刺 (1.35x)"}:{relation:"side",multiplier:1.15,label:"側面夾擊 (1.15x)"}}function Ji(i,e,t,n,s){const a=t-i,r=n-e;return a===0&&r===0?s:Math.abs(a)>=Math.abs(r)?a>0?1:3:r>0?2:0}const Bu="fft_tactics_web_save_v1",eh=3,wa="fft_tactics_web_slot_",Ou=["sleep","petrify","silence","charm","disable"];function He(i,e){return i.statuses.some(t=>t.id===e)}function Ai(i,e){const t=i.statuses.findIndex(n=>n.id===e);return t>=0?(i.statuses.splice(t,1),!0):!1}function ra(i,e,t){if(_n[i.race].immuneStatuses.includes(e))return{applied:!1,immune:!0};e==="haste"&&Ai(i,"slow"),e==="slow"&&Ai(i,"haste");let n=!1;Ou.includes(e)&&(n=Ai(i,"performing"));const s=t??Wt[e].defaultTurns,a=i.statuses.find(r=>r.id===e);return a?a.turns=Math.max(a.turns,s):i.statuses.push({id:e,turns:s}),{applied:!0,brokePerforming:n}}function th(i){const e=[];return i.statuses=i.statuses.filter(t=>{var n;return((n=Wt[t.id])==null?void 0:n.category)==="debuff"?(e.push(t.id),!1):!0}),e}function nh(i){return!He(i,"immobilize")&&!He(i,"sleep")&&!He(i,"petrify")&&!He(i,"performing")}function Lr(i){return!He(i,"disable")&&!He(i,"sleep")&&!He(i,"petrify")&&!He(i,"performing")}function ih(i,e){return!(!Lr(i)||He(i,"silence")&&e.mpCost>0)}function Hu(i){return Ai(i,"performing")}function Dr(i=0){const e=Ki[i]??Ki[0],t=Pu.map((s,a)=>{const r=e.deploymentTiles[a]??e.deploymentTiles[0];return{id:s.id,name:s.name,team:"player",race:s.race,subRace:s.subRace,job:s.job,startingJob:s.job,jobLevels:{[s.job]:1},jobJp:{[s.job]:0},level:1,exp:0,nextLevelExp:100,x:r.x,z:r.z,facing:0,canFly:fi(s.race,s.subRace,s.armorId),stats:tn(s.race,s.job,s.weaponId,s.armorId),weaponId:s.weaponId,armorId:s.armorId,skillUsage:{},masteredSkills:[],statuses:[],ct:0,hasMoved:!1,hasActed:!1,alive:!0,deployed:!0}}),n=Ll(e);return{stageIndex:i,phase:e.introDialogue.length>0?"dialogue":"prep",map:e,units:[...t,...n],activeUnitId:null,turnCount:1,inventory:{...Lu},ownedWeapons:[...Du],ownedArmors:[...Uu],completedStages:[],gold:0,moveUndoSnapshot:null,recruitedIds:[],triggeredMidDialogues:[],battleLog:[],weather:e.defaultWeather??"sunny_breeze",mapObjects:(e.mapObjects??[]).map(s=>({...s,triggered:!1})),isTrialMode:!1,trialFloor:1}}function Wr(i,e){const t=Math.max(1,e??i.trialFloor??1),n=ku(t),s=i.units.filter(o=>o.team==="player");let a=0;const r=s.map(o=>{const l=o.deployed!==!1&&a<4,c=l?n.deploymentTiles[a++]??n.deploymentTiles[0]:{x:-1,z:-1},d=tn(o.race,o.job,o.weaponId,o.armorId,void 0,o.level,o.passiveSkillId);return{...o,deployed:l,x:c.x,z:c.z,facing:0,canFly:fi(o.race,o.subRace,o.armorId),stats:d,koCountdown:void 0,statuses:[],ct:0,hasMoved:!1,hasActed:!1,alive:!0}});return{...i,phase:"prep",map:n,units:[...r,...Ll(n)],activeUnitId:null,turnCount:1,moveUndoSnapshot:null,battleLog:[],weather:n.defaultWeather??"sunny_breeze",mapObjects:(n.mapObjects??[]).map(o=>({...o,triggered:!1})),isTrialMode:!0,trialFloor:t}}function Gu(i,e,t){return e.team===t.team?null:i.units.find(n=>n.alive&&n.id!==e.id&&n.team===e.team&&n.deployed!==!1&&Nn({x:n.x,z:n.z},{x:t.x,z:t.z})===1&&!He(n,"sleep")&&!He(n,"petrify")&&!He(n,"disable")&&!He(n,"charm"))??null}function Ll(i){const e=i.statScale??{hp:1,atk:1,def:1};return i.enemies.map(t=>{const n=tn(t.race,t.job,t.weaponId,t.armorId),s=Math.max(25,Math.round(n.maxHp*e.hp)),a={...n,maxHp:s,hp:s,atk:Math.max(6,Math.round(n.atk*e.atk)),mag:Math.max(6,Math.round(n.mag*e.atk)),def:Math.max(3,Math.round(n.def*e.def)),mdef:Math.max(3,Math.round(n.mdef*e.def))};return{id:t.id,name:t.name,team:"enemy",race:t.race,subRace:t.subRace,job:t.job,startingJob:t.job,jobLevels:{[t.job]:1},jobJp:{[t.job]:0},level:1,exp:0,nextLevelExp:100,damageContributors:{},enemyVisual:t.enemyVisual,x:t.x,z:t.z,facing:t.facing,canFly:fi(t.race,t.subRace,t.armorId),stats:a,weaponId:t.weaponId,armorId:t.armorId,skillUsage:{},masteredSkills:[],extraSkills:t.extraSkills?[...t.extraSkills]:void 0,statuses:[],ct:0,hasMoved:!1,hasActed:!1,alive:!0}})}function Do(i,e){const t=Ki[e]??Ki[0],n=i.units.filter(r=>r.team==="player");let s=0;const a=n.map(r=>{const o=r.deployed!==!1&&s<4,l=o?t.deploymentTiles[s++]??t.deploymentTiles[0]:{x:-1,z:-1},c=tn(r.race,r.job,r.weaponId,r.armorId,void 0,r.level,r.passiveSkillId);return{...r,deployed:o,x:l.x,z:l.z,facing:0,canFly:fi(r.race,r.subRace,r.armorId),stats:c,koCountdown:void 0,statuses:[],ct:0,hasMoved:!1,hasActed:!1,alive:!0}});return{...i,stageIndex:e,phase:t.introDialogue.length>0?"dialogue":"prep",map:t,units:[...a,...Ll(t)],activeUnitId:null,turnCount:1,moveUndoSnapshot:null,battleLog:[],weather:t.defaultWeather??"sunny_breeze",mapObjects:(t.mapObjects??[]).map(r=>({...r,triggered:!1})),isTrialMode:!1,trialFloor:1}}function Ur(i="sunny_breeze"){switch(i){case"rain_storm":return{weather:i,label:"🌧️ 細雨",shortBonus:"雷+20% · 火-15%",fireMult:.85,lightningMult:1.2,iceMult:1,holyMult:1,walkMoveMod:0,bowRangeMod:0};case"snowfall":return{weather:i,label:"❄️ 飄雪",shortBonus:"步行移動-1 · 冰+15%",fireMult:.9,lightningMult:1,iceMult:1.15,holyMult:1,walkMoveMod:-1,bowRangeMod:0};case"thunderstorm":return{weather:i,label:"⚡ 雷暴",shortBonus:"雷+25% · 火-20%",fireMult:.8,lightningMult:1.25,iceMult:1,holyMult:1,walkMoveMod:0,bowRangeMod:0};case"sunny_breeze":default:return{weather:"sunny_breeze",label:"☀️ 晴風",shortBonus:"火/聖+15% · 弓+1",fireMult:1.15,lightningMult:1,iceMult:1,holyMult:1.15,walkMoveMod:0,bowRangeMod:1}}}function zr(i,e){const t=Ur(i.weather),n=e.canFly?0:t.walkMoveMod;return Math.max(2,e.stats.move+n)}function wr(i,e){const t=Ur(i.weather),n=e.weaponId?st[e.weaponId]:void 0;return(n==null?void 0:n.weaponType)==="bow"||e.job==="hunter"?t.bowRangeMod:0}function Vu(i){const e=new Map;for(const t of i.units){if(!t.alive||t.team!=="enemy")continue;const n=zr(i,t),s={...t,stats:{...t.stats,move:n}},a=Ma(i.map,i.units,s),r=t.weaponId?st[t.weaponId]:void 0,o=(r==null?void 0:r.rangeMin)??1,l=((r==null?void 0:r.rangeMax)??1)+wr(i,t),c=[{x:t.x,z:t.z},...a];for(const d of c){const h=Fn(i.map,d.x,d.z,o,l,4,!0);for(const u of h)e.set(`${u.x},${u.z}`,u)}}return Array.from(e.values())}function $u(i,e){const t=[];if(e.team!=="player"||!i.mapObjects)return t;const n=i.mapObjects.find(s=>!s.triggered&&s.kind==="chest"&&s.x===e.x&&s.z===e.z);return n&&(n.triggered=!0,n.goldReward&&n.goldReward>0&&(i.gold+=n.goldReward,t.push({type:"skill_mastered",unitId:e.id,x:e.x,z:e.z,text:`🎁 寶箱 +${n.goldReward}G`,color:"#fde047"})),n.itemId&&Kt[n.itemId]&&(i.inventory[n.itemId]=(i.inventory[n.itemId]??0)+1,t.push({type:"status",unitId:e.id,x:e.x,z:e.z,text:`獲得 ${Kt[n.itemId].name}！`,color:"#67e8f9"})),n.weaponId&&st[n.weaponId]&&!i.ownedWeapons.includes(n.weaponId)&&(i.ownedWeapons.push(n.weaponId),t.push({type:"status",unitId:e.id,x:e.x,z:e.z,text:`獲得裝備 ${st[n.weaponId].name}！`,color:"#fcd34d"})),Qi(i,t)),t}function sh(i,e,t,n,s){if(!i.mapObjects)return!1;const a=i.mapObjects.find(o=>!o.triggered&&o.kind==="barrel"&&o.x===t&&o.z===n);if(!a)return!1;a.triggered=!0,s.push({type:"damage",x:a.x,z:a.z,text:"💥 火藥桶引爆！",color:"#fb923c"});const r=36;for(const o of i.units)o.alive&&Nn({x:o.x,z:o.z},{x:a.x,z:a.z})<=1&&Tr(i,e,o,r,!1,s," 爆炎!");return!0}function Uo(i){return Iu[i]??[]}function ah(i,e){const t=Ts.find(n=>n.id===e);return t?t.requiresStages.every(n=>i.completedStages.includes(n)):!1}function Wu(i,e){if(e.kind==="weapon"){const n=st[e.id];return n?i.ownedWeapons.includes(e.id)?{ok:!1,message:`已擁有「${n.name}」！`}:i.gold<e.price?{ok:!1,message:`金幣不足（需要 ${e.price} G）！`}:(i.gold-=e.price,i.ownedWeapons.push(e.id),{ok:!0,message:`成功購買武器「${n.name}」！`}):{ok:!1,message:"無效的武器資料。"}}if(e.kind==="armor"){const n=Zt[e.id];return n?i.ownedArmors.includes(e.id)?{ok:!1,message:`已擁有「${n.name}」！`}:i.gold<e.price?{ok:!1,message:`金幣不足（需要 ${e.price} G）！`}:(i.gold-=e.price,i.ownedArmors.push(e.id),{ok:!0,message:`成功購買防具「${n.name}」！`}):{ok:!1,message:"無效的防具資料。"}}const t=Kt[e.id];return t?i.gold<e.price?{ok:!1,message:`金幣不足（需要 ${e.price} G）！`}:(i.gold-=e.price,i.inventory[e.id]=(i.inventory[e.id]??0)+1,{ok:!0,message:`成功購買「${t.name}」×1！`}):{ok:!1,message:"無效的消耗品資料。"}}function ri(i,e,t){var r,o;const n=pt[t],s=[];if(n.exclusiveRace&&n.exclusiveRace!==e.race)return s.push({label:"僅限特定種族解鎖",met:!1}),{unlocked:!1,conditions:s};if(t===e.startingJob)return s.push({label:"初始職業（預設解鎖）",met:!0}),{unlocked:!0,conditions:s};const a=Uo(e.race).find(l=>l.jobId===t);if(!a)return s.push({label:"該種族無法轉職",met:!1}),{unlocked:!1,conditions:s};if(a.prereqJobs.length===0&&a.prereqStage===void 0)return s.push({label:"基礎職業（預設開放）",met:!0}),{unlocked:!0,conditions:s};for(const l of a.prereqJobs){const c=((r=pt[l.jobId])==null?void 0:r.name)??l.jobId,d=e.jobLevels[l.jobId]??(l.jobId===e.startingJob?1:0),h=d>=l.level;s.push({label:`${c} Lv.${l.level}（目前 Lv.${d}）`,met:h})}if(a.prereqStage!==void 0){const l=((o=Ki[a.prereqStage])==null?void 0:o.name)??`第 ${a.prereqStage+1} 關`,c=i.completedStages.includes(a.prereqStage);s.push({label:`通關「${l}」`,met:c})}return{unlocked:s.every(l=>l.met),conditions:s}}function Sr(i,e,t,n){if(e.team!=="player"||t<=0)return;const s=e.job,a=new Set(Object.keys(pt).filter(c=>ri(i,e,c).unlocked)),r=e.jobLevels[s]??1;let o=(e.jobJp[s]??0)+t,l=r;for(;o>=100;)o-=100,l+=1;if(e.jobJp[s]=o,e.jobLevels[s]=l,l>r){n.push({type:"skill_mastered",unitId:e.id,x:e.x,z:e.z,text:`★ ${pt[s].name} Lv.${l} UP!`,color:"#fbbf24"});for(const c of Object.keys(pt))!a.has(c)&&ri(i,e,c).unlocked&&n.push({type:"skill_mastered",unitId:e.id,x:e.x,z:e.z,text:`解鎖新職業：${pt[c].name}！`,color:"#34d399"})}}function ju(i,e,t){const n=i.units.find(o=>o.id===e);if(!n||!ri(i,n,t).unlocked)return null;n.job=t,n.jobLevels[t]||(n.jobLevels[t]=1),n.jobJp[t]===void 0&&(n.jobJp[t]=0);const a=n.weaponId?st[n.weaponId]:void 0;let r=null;if(a&&!a.allowedJobs.includes(t)){const o=i.ownedWeapons.find(l=>{var c;return(c=st[l])==null?void 0:c.allowedJobs.includes(t)});o?(n.weaponId=o,r=`${n.name} 轉職為「${pt[t].name}」，自動切換相容武器為「${st[o].name}」。`):(n.weaponId="",r=`${n.name} 轉職為「${pt[t].name}」，已卸下不相容武器。`)}return n.stats=tn(n.race,n.job,n.weaponId,n.armorId,void 0,n.level,n.passiveSkillId),r}function Xu(i,e,t){const n=i.units.find(s=>s.id===e);if(n){if(!t||t===n.job){n.subJob=void 0;return}ri(i,n,t).unlocked&&(n.subJob=t)}}function qu(i,e,t){const n=i.units.find(s=>s.id===e);n&&(n.reactionSkillId=t&&Po[t]?t:void 0)}function Yu(i,e,t){const n=i.units.find(s=>s.id===e);n&&(n.passiveSkillId=t&&Lo[t]?t:void 0,n.stats=tn(n.race,n.job,n.weaponId,n.armorId,void 0,n.level,n.passiveSkillId))}function Ju(i,e){const t=i.moveUndoSnapshot;if(!t||t.unitId!==e)return!1;const n=i.units.find(s=>s.id===e);return!n||!n.alive||!n.hasMoved||n.hasActed?!1:(n.x=t.x,n.z=t.z,n.facing=t.facing,n.hasMoved=!1,i.moveUndoSnapshot=null,!0)}function Zu(i,e){const t=Pl.find(l=>l.id===e);if(!t)return{ok:!1,message:"無效的招募對象。"};if(i.recruitedIds.includes(e))return{ok:!1,message:`「${t.name}」已在隊伍中！`};if(i.gold<t.cost)return{ok:!1,message:`金幣不足（需要 ${t.cost} G）！`};i.gold-=t.cost,i.recruitedIds.push(e);const n=i.map,s=i.units.filter(l=>l.team==="player"&&l.deployed!==!1),a=s.length<4,r=new Set(s.map(l=>`${l.x},${l.z}`)),o=a?n.deploymentTiles.find(l=>!r.has(`${l.x},${l.z}`))??n.deploymentTiles[0]??{x:0,z:0}:{x:-1,z:-1};return i.units.push({id:t.id,name:t.name,team:"player",race:t.race,subRace:t.subRace,job:t.startingJob,startingJob:t.startingJob,deployed:a,jobLevels:{[t.startingJob]:1},jobJp:{[t.startingJob]:0},level:1,exp:0,nextLevelExp:100,x:o.x,z:o.z,facing:0,canFly:fi(t.race,t.subRace,""),stats:tn(t.race,t.startingJob,"","",void 0,1),weaponId:"",armorId:"",skillUsage:{},masteredSkills:[],statuses:[],ct:0,hasMoved:!1,hasActed:!1,alive:!0}),{ok:!0,message:`成功招募「${t.name}」加入隊伍！`}}function Ku(i,e){const t=i.units.find(o=>o.id===e&&o.team==="player");if(!t)return{ok:!1,message:"找不到該角色。"};const n=i.units.filter(o=>o.team==="player"&&o.deployed!==!1);if(t.deployed!==!1)return n.length<=1?{ok:!1,message:"至少必須保留 1 名角色出戰！"}:(t.deployed=!1,t.x=-1,t.z=-1,{ok:!0,message:`已將「${t.name}」移至候補席。`});if(n.length>=4)return{ok:!1,message:"每場最多僅能出戰 4 名角色！"};const a=new Set(n.map(o=>`${o.x},${o.z}`)),r=i.map.deploymentTiles.find(o=>!a.has(`${o.x},${o.z}`))??i.map.deploymentTiles[0]??{x:0,z:0};return t.deployed=!0,t.x=r.x,t.z=r.z,{ok:!0,message:`已指派「${t.name}」出戰！`}}function rh(i,e){return i.passiveSkillId==="pas_mp_saver"&&e.mpCost>0?Math.max(1,Math.floor(e.mpCost*.75)):e.mpCost}function oh(i,e,t){const n=i.units.find(a=>a.id===e);if(!n)return!1;if(t==="")return n.weaponId="",n.stats=tn(n.race,n.job,n.weaponId,n.armorId,void 0,n.level,n.passiveSkillId),!0;const s=st[t];return!s||!s.allowedJobs.includes(n.job)?!1:(n.weaponId=t,n.stats=tn(n.race,n.job,n.weaponId,n.armorId,void 0,n.level,n.passiveSkillId),!0)}function Qu(i,e){oh(i,e,"")}function lh(i,e,t){const n=i.units.find(s=>s.id===e);return n?t===""?(n.armorId="",n.canFly=fi(n.race,n.subRace,n.armorId),n.stats=tn(n.race,n.job,n.weaponId,n.armorId,void 0,n.level,n.passiveSkillId),!0):Zt[t]?(n.armorId=t,n.canFly=fi(n.race,n.subRace,n.armorId),n.stats=tn(n.race,n.job,n.weaponId,n.armorId,void 0,n.level,n.passiveSkillId),!0):!1:!1}function ef(i,e){lh(i,e,"")}function ch(i,e,t,n){if(!i.map.deploymentTiles.some(o=>o.x===t&&o.z===n))return!1;const a=i.units.find(o=>o.id===e&&o.team==="player"&&o.deployed!==!1);if(!a)return!1;const r=i.units.find(o=>o.team==="player"&&o.deployed!==!1&&o.id!==e&&o.x===t&&o.z===n);return r&&(r.x=a.x,r.z=a.z),a.x=t,a.z=n,!0}function dh(i){var c,d;const e=new Set,t=[],n=(h,u)=>{if(e.has(h))return;const f=zt[h];if(!f)return;e.add(h);const p=Mr(i.race,h),_=i.skillUsage[h]??0,g=i.masteredSkills.includes(h);t.push({skill:f,source:g?"mastered":u,currentCasts:_,requiredCasts:p,isMastered:g})},s=i.jobLevels[i.job]??1,a=pt[i.job];if((c=a==null?void 0:a.jobSkills)!=null&&c.length)for(const h of a.jobSkills)s>=h.level&&n(h.skillId,"innate");else a&&n(a.innateSkillId,"innate");if(i.subJob&&i.subJob!==i.job){const h=i.jobLevels[i.subJob]??1,u=pt[i.subJob];if((d=u==null?void 0:u.jobSkills)!=null&&d.length)for(const f of u.jobSkills)h>=f.level&&n(f.skillId,"subjob");else u&&n(u.innateSkillId,"subjob")}const r=i.weaponId?st[i.weaponId]:void 0,o=(r==null?void 0:r.jobSkillMap[i.job])??(r==null?void 0:r.defaultSkillId);o&&n(o,"weapon");const l=i.armorId?Zt[i.armorId]:void 0;l!=null&&l.armorSkillId&&n(l.armorSkillId,"armor");for(const h of i.masteredSkills)n(h,"mastered");if(i.extraSkills)for(const h of i.extraSkills)n(h,"innate");return t}function Qi(i,e){i.battleLog||(i.battleLog=[]);for(const t of e)t.text&&t.text!=="MID_BATTLE_DIALOGUE"&&i.battleLog.push(t.text);i.battleLog.length>15&&(i.battleLog=i.battleLog.slice(-15))}function tf(i){i.phase="battle",i.turnCount=1,i.battleLog=[];for(const t of i.units)t.ct=0,t.hasMoved=!1,t.hasActed=!1;const e=uh(i);return Qi(i,e),e}function zo(i){return He(i,"petrify")?0:He(i,"haste")?1.5:He(i,"slow")?.5:1}function hh(i,e,t){const n=i.units.filter(s=>s.alive&&s.team===e.team&&Nn({x:s.x,z:s.z},{x:e.x,z:e.z})<=4);for(const s of n){if(s.race!=="automaton"&&s.stats.hp<s.stats.maxHp){const r=Math.max(8,Math.round(s.stats.maxHp*.1));s.stats.hp=Math.min(s.stats.maxHp,s.stats.hp+r),t.push({type:"heal",unitId:s.id,x:s.x,z:s.z,text:`+${r} 戰歌`,color:"#fde047"})}ra(s,"haste",2).applied&&t.push({type:"status",unitId:s.id,x:s.x,z:s.z,text:"+加速",color:"#f59e0b"})}}function nf(i,e=6){const t=i.units.filter(s=>s.alive&&(s.team==="enemy"||s.deployed!==!1)&&!He(s,"petrify")).map(s=>({unit:s,ct:s.ct})),n=[];if(t.length===0)return n;for(let s=0;s<e;s++){let a=0;for(;a++<100;){const r=t.filter(o=>o.ct>=100).sort((o,l)=>l.ct-o.ct);if(r.length>0){n.push(r[0].unit),r[0].ct-=100;break}for(const o of t)o.ct+=o.unit.stats.spd*zo(o.unit)}}return n}function uh(i){const e=[],t=i.units.filter(a=>a.alive&&(a.team==="enemy"||a.deployed!==!1));if(t.length===0||!t.some(a=>zo(a)>0||a.ct>=100))return e;let s=0;for(;s++<250;){const a=t.filter(r=>r.ct>=100).sort((r,o)=>o.ct-r.ct);if(a.length>0){const r=a[0];r.ct-=100,r.hasMoved=!1,r.hasActed=!1,i.activeUnitId=r.id,i.moveUndoSnapshot=null;for(const d of i.units)d.team==="player"&&!d.alive&&(d.koCountdown??0)>0&&(d.koCountdown=(d.koCountdown??0)-1,d.koCountdown<=0&&(d.koCountdown=void 0,e.push({type:"status",unitId:d.id,x:d.x,z:d.z,text:`${d.name} 結晶消散`,color:"#94a3b8"})));if(He(r,"regen")&&r.race!=="automaton"){const d=Math.round(r.stats.maxHp*.12);r.stats.hp=Math.min(r.stats.maxHp,r.stats.hp+d),e.push({type:"heal",unitId:r.id,x:r.x,z:r.z,text:`+${d} 再生`,color:"#10b981"})}if(He(r,"poison")){const d=Math.max(6,Math.round(r.stats.maxHp*.12));r.stats.hp=Math.max(1,r.stats.hp-d),e.push({type:"damage",unitId:r.id,x:r.x,z:r.z,text:`-${d} 中毒`,color:"#a855f7"})}if(He(r,"bleed")){const d=Math.max(5,Math.round(r.stats.maxHp*.1));r.stats.hp=Math.max(1,r.stats.hp-d),e.push({type:"damage",unitId:r.id,x:r.x,z:r.z,text:`-${d} 流血`,color:"#ef4444"})}He(r,"performing")&&hh(i,r,e);const o=He(r,"sleep"),l=He(r,"petrify");o||l?(r.hasMoved=!0,r.hasActed=!0,e.push({type:"status",unitId:r.id,x:r.x,z:r.z,text:l?"石化中...":"睡眠中...",color:"#94a3b8"})):He(r,"immobilize")?r.hasMoved=!0:He(r,"disable")&&(r.hasActed=!0);const c=[];for(const d of r.statuses){const h=d.turns-1;h>0?c.push({id:d.id,turns:h}):e.push({type:"status",unitId:r.id,x:r.x,z:r.z,text:`${Wt[d.id].name}解除`,color:"#cbd5e1"})}return r.statuses=c,e}for(const r of t)r.ct+=r.stats.spd*zo(r)}return e}function Ds(i,e,t,n){const s=Qt(i.map,e.x,e.z),a=Qt(i.map,t.x,t.z),r=Nu((s==null?void 0:s.height)??1,(a==null?void 0:a.height)??1),o=Fu(e.x,e.z,t.x,t.z,t.facing);if(!n){const R=He(t,"bleed")?t.stats.def*.85:t.stats.def,M=e.stats.atk*1.15-R*.45,b=He(t,"shield")?.75:1,I=He(t,"petrify")?.5:1,L=He(t,"sleep")?1.25:1,U=Math.max(4,Math.round(M*r.multiplier*o.multiplier*b*I*L)),W=e.weaponId?st[e.weaponId]:void 0,Z=!W||W.rangeMax<=1,q=Gu(i,e,t),se=q?Math.max(3,Math.round(U*.25)):0;return{expectedAmount:U+se,isHeal:!1,isBlocked:!1,elevationDiff:r.diff,elevationLabel:r.label,facingRelation:o.relation,facingLabel:o.label,hitChance:He(e,"blind")?50:100,counterWarning:Z&&t.reactionSkillId==="rx_counter"&&!He(t,"disable"),assistAllyId:q==null?void 0:q.id,assistAllyName:q==null?void 0:q.name,assistBonusDamage:se>0?se:void 0}}const l=zt[n],c=l.statusEffect?{status:l.statusEffect,chance:l.statusChance??1,immune:_n[t.race].immuneStatuses.includes(l.statusEffect)}:void 0;if(l.damageType==="heal")return t.race==="automaton"&&!l.curesDebuffs?{expectedAmount:0,isHeal:!0,isBlocked:!0,blockReason:"機晶族無法透過一般治療術恢復（需修復術或修復核心）",elevationDiff:r.diff,elevationLabel:r.label,facingRelation:o.relation,facingLabel:"友軍支援",statusPreview:c}:{expectedAmount:t.race==="automaton"?0:Math.max(12,Math.round(e.stats.mag*l.power*1.4)),isHeal:!0,isBlocked:!1,elevationDiff:r.diff,elevationLabel:r.label,facingRelation:o.relation,facingLabel:l.curesDebuffs?"淨化與治療":"友軍治療",statusPreview:c};if(l.damageType==="repair")return{expectedAmount:Math.max(15,Math.round(e.stats.mag*l.power*(t.race==="automaton"?1.6:1))),isHeal:!0,isBlocked:!1,elevationDiff:r.diff,elevationLabel:r.label,facingRelation:o.relation,facingLabel:t.race==="automaton"?"機晶修復":"護盾脈衝",statusPreview:c};if(l.damageType==="buff"||l.damageType==="debuff")return{expectedAmount:0,isHeal:l.damageType==="buff",isBlocked:!1,elevationDiff:r.diff,elevationLabel:r.label,facingRelation:o.relation,facingLabel:l.damageType==="buff"?"狀態增益":"異常狀態",statusPreview:c};const d=l.damageType==="physical",h=d?e.stats.atk:e.stats.mag+e.stats.atk*.35,u=d?t.stats.def:t.stats.mdef,f=d&&He(t,"bleed")?u*.85:u,p=e.job==="thief"&&o.relation==="back"?1.18:1,_=He(t,"shield")?.75:1,g=He(t,"petrify")?.5:1,m=d&&He(t,"sleep")?1.25:1,y=Ur(i.weather),x=l.element??(/fire|flame|sun|meteor|火|炎|焰|焚/.test(`${l.id}${l.name}`)?"fire":/thunder|bolt|ramuh|spark|lightning|雷|電|閃/.test(`${l.id}${l.name}`)?"lightning":/ice|frost|snow|blizzard|冰|霜|雪|寒/.test(`${l.id}${l.name}`)?"ice":/holy|light|sacred|judgment|聖|光|審判/.test(`${l.id}${l.name}`)?"holy":void 0);let v=1,C;x==="fire"&&y.fireMult!==1?(v=y.fireMult,C=`${y.label} 火${v>1?"+":""}${Math.round((v-1)*100)}%`):x==="lightning"&&y.lightningMult!==1?(v=y.lightningMult,C=`${y.label} 雷+${Math.round((v-1)*100)}%`):x==="ice"&&y.iceMult!==1?(v=y.iceMult,C=`${y.label} 冰+${Math.round((v-1)*100)}%`):x==="holy"&&y.holyMult!==1&&(v=y.holyMult,C=`${y.label} 聖+${Math.round((v-1)*100)}%`);const E=h*l.power*1.15-f*.42;return{expectedAmount:Math.max(6,Math.round(E*r.multiplier*o.multiplier*p*_*g*m*v)),isHeal:!1,isBlocked:!1,elevationDiff:r.diff,elevationLabel:r.label,facingRelation:o.relation,facingLabel:o.label,weatherLabel:C,weatherMultiplier:v,hitChance:d&&He(e,"blind")?50:100,counterWarning:d&&l.rangeMax<=1&&t.reactionSkillId==="rx_counter"&&!He(t,"disable"),statusPreview:c}}function No(i,e,t){e.team!=="player"||i.team!=="enemy"||t<=0||(i.damageContributors||(i.damageContributors={}),i.damageContributors[e.id]=(i.damageContributors[e.id]??0)+t)}function fh(i,e,t){if(i.team!=="player"||!i.alive||e<=0)return;const n=i.passiveSkillId==="pas_exp_up"?Math.round(e*1.3):e;i.exp+=n,t.push({type:"status",unitId:i.id,x:i.x,z:i.z,text:`+${n} EXP`,color:"#93c5fd"});let s=!1;for(;i.exp>=i.nextLevelExp;)i.exp-=i.nextLevelExp,i.level+=1,i.nextLevelExp=100+(i.level-1)*35,s=!0;if(s){const a=i.stats.hp/Math.max(1,i.stats.maxHp),r=i.stats.mp/Math.max(1,i.stats.maxMp);i.stats=tn(i.race,i.job,i.weaponId,i.armorId,{hpRatio:a,mpRatio:r},i.level,i.passiveSkillId),t.push({type:"skill_mastered",unitId:i.id,x:i.x,z:i.z,text:`LEVEL UP! Lv.${i.level}`,color:"#fde047"})}}function sf(i,e,t,n){var h,u,f;if(t.team!=="enemy")return;const s=i.map.enemies.find(p=>p.id===t.id),a=(s==null?void 0:s.expReward)??80,r=t.damageContributors??{},o=Object.entries(r).map(([p,_])=>({unit:i.units.find(g=>g.id===p&&g.team==="player"&&g.alive),dmg:_})).filter(p=>!!(p.unit&&p.dmg>0)),l=o.reduce((p,_)=>p+_.dmg,0),c=new Map;if(e.team==="player"&&e.alive){const p=Math.round(a*.6);c.set(e.id,(c.get(e.id)??0)+p)}if(l>0){const p=a*.4;for(const _ of o){const g=Math.round(p*(_.dmg/l));c.set(_.unit.id,(c.get(_.unit.id)??0)+g)}}else e.team==="player"&&e.alive&&c.set(e.id,a);for(const[p,_]of c.entries()){const g=i.units.find(m=>m.id===p);g&&fh(g,_,n)}const d=(s==null?void 0:s.goldReward)??45;if(i.gold+=d,n.push({type:"status",x:t.x,z:t.z,text:`+${d} G`,color:"#fbbf24"}),s!=null&&s.dropItems)for(const p of s.dropItems){i.inventory[p.itemId]=(i.inventory[p.itemId]??0)+p.qty;const _=((h=Kt[p.itemId])==null?void 0:h.name)??p.itemId;n.push({type:"status",x:t.x,z:t.z,text:`獲得戰利品：${_}×${p.qty}`,color:"#fde047"})}if(s!=null&&s.dropWeaponId&&!i.ownedWeapons.includes(s.dropWeaponId)){i.ownedWeapons.push(s.dropWeaponId);const p=((u=st[s.dropWeaponId])==null?void 0:u.name)??s.dropWeaponId;n.push({type:"status",x:t.x,z:t.z,text:`獲得武器：${p}！`,color:"#f59e0b"})}if(s!=null&&s.dropArmorId&&!i.ownedArmors.includes(s.dropArmorId)){i.ownedArmors.push(s.dropArmorId);const p=((f=Zt[s.dropArmorId])==null?void 0:f.name)??s.dropArmorId;n.push({type:"status",x:t.x,z:t.z,text:`獲得防具：${p}！`,color:"#38bdf8"})}}function ca(i,e,t,n){e.alive=!1,e.team==="player"?(e.koCountdown=3,n.push({type:"defeat",unitId:e.id,x:e.x,z:e.z,text:`${e.name} 倒下（倒數3回合）`,color:"#e53e3e"})):(n.push({type:"defeat",unitId:e.id,x:e.x,z:e.z,text:`${e.name} 倒下！`,color:"#e53e3e"}),sf(i,t,e,n))}function Tr(i,e,t,n,s,a,r=""){var l;let o=n;if(t.reactionSkillId==="rx_mp_shield"&&t.stats.mp>0&&o>0){const c=Math.round(o*.35),d=Math.ceil(c/2),h=Math.min(t.stats.mp,d),u=Math.min(o-1,h*2);u>0&&(t.stats.mp-=h,o-=u,a.push({type:"status",unitId:t.id,x:t.x,z:t.z,text:`魔盾吸收 -${u}`,color:"#60a5fa"}))}if(t.stats.hp=Math.max(0,t.stats.hp-o),No(t,e,o),a.push({type:"damage",unitId:t.id,x:t.x,z:t.z,text:`-${o}${r}`,color:r.includes("背刺")?"#f6e05e":"#fc8181"}),t.stats.hp<=0)return ca(i,t,e,a),o;if(t.reactionSkillId==="rx_counter"&&s&&e.alive&&Nn(t,e)<=1){const c=Math.max(4,Math.round(t.stats.atk*.65));e.stats.hp=Math.max(0,e.stats.hp-c),a.push({type:"damage",unitId:e.id,x:e.x,z:e.z,text:`反擊 -${c}`,color:"#f59e0b"}),e.stats.hp<=0&&ca(i,e,t,a)}else if(t.reactionSkillId==="rx_auto_potion"&&t.stats.hp<t.stats.maxHp*.5){const c=t.race==="automaton"?"itm_repair_core":"itm_hp_potion";if((i.inventory[c]??0)>0){i.inventory[c]-=1;const d=((l=Kt[c])==null?void 0:l.power)??80;t.stats.hp=Math.min(t.stats.maxHp,t.stats.hp+d),a.push({type:"heal",unitId:t.id,x:t.x,z:t.z,text:`自動喝水 +${d}`,color:"#4ade80"})}}else if(t.reactionSkillId==="rx_astral_pulse"){const c=i.units.filter(d=>d.alive&&d.team!==t.team&&Nn(t,d)<=1);for(const d of c)d.stats.hp=Math.max(0,d.stats.hp-18),a.push({type:"damage",unitId:d.id,x:d.x,z:d.z,text:"回震 -18",color:"#a855f7"}),d.stats.hp<=0&&ca(i,d,t,a)}return o}function Fo(i,e){var a;const t=i.map.midBattleDialogue;if(!t||i.triggeredMidDialogues.includes(i.map.id))return;const n=(a=i.map.enemies[0])==null?void 0:a.id,s=i.units.find(r=>r.id===n&&r.alive);s&&s.stats.hp/Math.max(1,s.stats.maxHp)<=t.triggerHpPct&&(i.triggeredMidDialogues.push(i.map.id),e.push({type:"phase_change",text:"MID_BATTLE_DIALOGUE"}))}function ph(i,e,t,n){const s=i.units.find(a=>a.id===e);!s||!s.alive||s.hasMoved||!nh(s)||(i.moveUndoSnapshot={unitId:s.id,x:s.x,z:s.z,facing:s.facing},s.facing=Ji(s.x,s.z,t,n,s.facing),s.x=t,s.z=n,s.hasMoved=!0)}function af(i,e,t,n){var f;const s=[],a=i.units.find(p=>p.id===e),r=qn(i.units,t,n),o=(f=i.mapObjects)==null?void 0:f.some(p=>!p.triggered&&p.kind==="barrel"&&p.x===t&&p.z===n);if(!a||!r&&!o||a.hasActed||!Lr(a))return s;if(a.facing=Ji(a.x,a.z,t,n,a.facing),a.hasActed=!0,i.moveUndoSnapshot=null,!r&&o)return sh(i,a,t,n,s),Fo(i,s),Er(i,s),Qi(i,s),s;if(!r)return s;if(He(a,"blind")&&Math.random()<.5)return s.push({type:"miss",unitId:r.id,x:r.x,z:r.z,text:"致盲 MISS",color:"#94a3b8"}),s;const l=Ds(i,a,r),c=a.weaponId?st[a.weaponId]:void 0,d=!c||c.rangeMax<=1,h=l.assistAllyId?i.units.find(p=>p.id===l.assistAllyId&&p.alive):void 0,u=Math.max(1,l.expectedAmount-(l.assistBonusDamage??0));return Tr(i,a,r,u,d,s,l.facingRelation==="back"?" 背刺!":""),h&&r.alive&&l.assistBonusDamage&&l.assistBonusDamage>0&&(h.facing=Ji(h.x,h.z,r.x,r.z,h.facing),s.push({type:"status",unitId:r.id,assistUnitId:h.id,x:r.x,z:r.z,text:`🤝 連攜合擊 (${h.name})!`,color:"#fde047"}),Tr(i,h,r,l.assistBonusDamage,!1,s," 合擊!"),Sr(i,h,20,s),fh(h,15,s)),r.alive&&(Ai(r,"sleep")&&s.push({type:"status",unitId:r.id,x:r.x,z:r.z,text:"驚醒！",color:"#fde047"}),Ai(r,"charm")&&s.push({type:"status",unitId:r.id,x:r.x,z:r.z,text:"清醒！",color:"#60a5fa"})),Sr(i,a,r.alive?50:80,s),Fo(i,s),Er(i,s),Qi(i,s),s}function rf(i,e,t,n,s){const a=[],r=i.units.find(p=>p.id===e),o=zt[t];if(!r||!o)return a;const l=rh(r,o);if(r.hasActed||r.stats.mp<l||!ih(r,o))return a;r.stats.mp-=l,r.hasActed=!0,i.moveUndoSnapshot=null,(n!==r.x||s!==r.z)&&(r.facing=Ji(r.x,r.z,n,s,r.facing));const d=He(r,"charm")?r.team==="player"?"enemy":"player":r.team,h=i.units.filter(p=>Nn({x:p.x,z:p.z},{x:n,z:s})>o.aoeRadius?!1:o.revivesKo?p.team===d&&(!p.alive&&(p.koCountdown??0)>0||p.alive):p.alive?o.targetType==="enemy"?p.team!==d:o.targetType==="ally"?p.team===d:p.id===r.id:!1);let u=!1;const f=new Set;if(o.damageType==="physical"||o.damageType==="magical"){const p=(i.mapObjects??[]).filter(_=>!_.triggered&&_.kind==="barrel"&&Nn({x:_.x,z:_.z},{x:n,z:s})<=o.aoeRadius);for(const _ of p)sh(i,r,_.x,_.z,a)&&(u=!0)}for(const p of h){if(o.revivesKo&&!p.alive&&(p.koCountdown??0)>0){p.alive=!0,p.koCountdown=void 0;const g=Math.max(1,Math.round(p.stats.maxHp*o.power));p.stats.hp=g,u=!0,a.push({type:"heal",unitId:p.id,x:p.x,z:p.z,text:`復活 +${g}`,color:"#fde047"});continue}const _=Ds(i,r,p,t);if(_.isBlocked){a.push({type:"miss",unitId:p.id,x:p.x,z:p.z,text:"無效 (機晶族)",color:"#a0aec0"});continue}if(o.damageType==="physical"&&He(r,"blind")&&Math.random()<.5){a.push({type:"miss",unitId:p.id,x:p.x,z:p.z,text:"致盲 MISS",color:"#94a3b8"});continue}if(o.damageType==="buff"||_.isHeal){if(o.curesDebuffs&&th(p).length>0&&(u=!0,a.push({type:"status",unitId:p.id,x:p.x,z:p.z,text:"淨化異常",color:"#34d399"})),_.expectedAmount>0&&p.stats.hp<p.stats.maxHp){const g=p.stats.hp;p.stats.hp=Math.min(p.stats.maxHp,p.stats.hp+_.expectedAmount);const m=p.stats.hp-g;m>0&&(u=!0),a.push({type:"heal",unitId:p.id,x:p.x,z:p.z,text:`+${m}`,color:"#68d391"})}o.statusEffect==="performing"?(ra(p,"performing"),u=!0,a.push({type:"status",unitId:p.id,x:p.x,z:p.z,text:"♪ 演奏開始",color:"#eab308"}),hh(i,p,a)):o.statusEffect&&ra(p,o.statusEffect).applied&&(u=!0,a.push({type:"status",unitId:p.id,x:p.x,z:p.z,text:`+${Wt[o.statusEffect].name}`,color:Wt[o.statusEffect].colorHex}))}else if(o.damageType==="debuff"){if(o.statusEffect){const g=o.statusChance??1;if(Math.random()<=g){const m=ra(p,o.statusEffect);m.immune?a.push({type:"miss",unitId:p.id,x:p.x,z:p.z,text:"免疫！",color:"#94a3b8"}):m.applied&&(u=!0,a.push({type:"status",unitId:p.id,x:p.x,z:p.z,text:`+${Wt[o.statusEffect].name}`,color:Wt[o.statusEffect].colorHex}),m.brokePerforming&&a.push({type:"status",unitId:p.id,x:p.x,z:p.z,text:"演奏中斷！",color:"#f87171"}))}else a.push({type:"miss",unitId:p.id,x:p.x,z:p.z,text:"MISS",color:"#94a3b8"})}}else{f.add(p.id),u=!0;const g=o.rangeMax<=1&&o.damageType==="physical";if(Tr(i,r,p,_.expectedAmount,g,a,_.facingRelation==="back"?" 背刺!":""),p.alive){if(o.damageType==="physical"&&(Ai(p,"sleep")&&a.push({type:"status",unitId:p.id,x:p.x,z:p.z,text:"驚醒！",color:"#fde047"}),Ai(p,"charm")&&a.push({type:"status",unitId:p.id,x:p.x,z:p.z,text:"清醒！",color:"#60a5fa"})),o.statusEffect){const m=o.statusChance??1;if(Math.random()<=m){const y=ra(p,o.statusEffect);y.applied&&(a.push({type:"status",unitId:p.id,x:p.x,z:p.z,text:`+${Wt[o.statusEffect].name}`,color:Wt[o.statusEffect].colorHex}),y.brokePerforming&&a.push({type:"status",unitId:p.id,x:p.x,z:p.z,text:"演奏中斷！",color:"#f87171"}))}}if(o.knockback){const m=Math.sign(p.x-r.x),y=Math.sign(p.z-r.z);if(m!==0||y!==0){const x=p.x+m,v=p.z+y,C=Qt(i.map,p.x,p.z),E=Qt(i.map,x,v),A=qn(i.units,x,v);if(!E||!E.walkable||C&&E.height>C.height+1||A){const R=Math.max(8,Math.round(p.stats.maxHp*.15));p.stats.hp=Math.max(0,p.stats.hp-R),No(p,r,R),a.push({type:"damage",unitId:p.id,x:p.x,z:p.z,text:`撞牆 -${R}`,color:"#f97316"}),p.stats.hp<=0&&ca(i,p,r,a)}else p.x=x,p.z=v,a.push({type:"status",unitId:p.id,x,z:v,text:"擊退!",color:"#fbbf24"})}}}if(o.element==="lightning"){const m=Qt(i.map,p.x,p.z);if((m==null?void 0:m.terrain)==="water"){const y=Math.max(5,Math.round(_.expectedAmount*.5)),x=i.units.filter(v=>{var C;return!v.alive||f.has(v.id)||Nn({x:v.x,z:v.z},{x:p.x,z:p.z})!==1?!1:((C=Qt(i.map,v.x,v.z))==null?void 0:C.terrain)==="water"});for(const v of x)f.add(v.id),v.stats.hp=Math.max(0,v.stats.hp-y),No(v,r,y),a.push({type:"damage",unitId:v.id,x:v.x,z:v.z,text:`水中感電 -${y}`,color:"#38bdf8"}),v.stats.hp<=0&&ca(i,v,r,a)}}}}if(u&&r.team==="player"){const p=Mr(r.race,t);if(!r.masteredSkills.includes(t)){const g=(r.skillUsage[t]??0)+1;r.skillUsage[t]=g,g>=p?(r.masteredSkills.push(t),a.push({type:"skill_mastered",unitId:r.id,x:r.x,z:r.z,skillId:t,text:`★ 永久習得【${o.name}】！`,color:"#f6e05e"})):a.push({type:"mastery_progress",unitId:r.id,x:r.x,z:r.z,skillId:t,text:`+1 熟練 (${g}/${p})`,color:"#fbd38d"})}}return Sr(i,r,80,a),Fo(i,a),Er(i,a),Qi(i,a),a}function of(i,e,t,n,s){const a=[],r=i.units.find(c=>c.id===e),o=Kt[t],l=(o==null?void 0:o.effectType)==="revive"?i.units.find(c=>c.x===n&&c.z===s&&!c.alive&&(c.koCountdown??0)>0)??qn(i.units,n,s):qn(i.units,n,s);if(!r||!l||!o||r.hasActed||!Lr(r)||(i.inventory[t]??0)<=0)return a;if(i.inventory[t]-=1,r.hasActed=!0,i.moveUndoSnapshot=null,o.effectType==="revive")if(!l.alive&&(l.koCountdown??0)>0){l.alive=!0,l.koCountdown=void 0;const c=Math.max(1,Math.round(l.stats.maxHp*o.power/100));l.stats.hp=c,a.push({type:"heal",unitId:l.id,x:l.x,z:l.z,text:`復活 +${c}`,color:"#fde047"})}else a.push({type:"miss",unitId:l.id,x:l.x,z:l.z,text:"目標未倒下",color:"#94a3b8"});else if(o.effectType==="heal_hp")if(l.race==="automaton")a.push({type:"miss",unitId:l.id,x:l.x,z:l.z,text:"機晶族無效！需修復核心",color:"#a0aec0"});else{const c=l.stats.hp;l.stats.hp=Math.min(l.stats.maxHp,l.stats.hp+o.power),a.push({type:"heal",unitId:l.id,x:l.x,z:l.z,text:`+${l.stats.hp-c} HP`,color:"#68d391"})}else if(o.effectType==="heal_mp"){const c=l.stats.mp;l.stats.mp=Math.min(l.stats.maxMp,l.stats.mp+o.power),a.push({type:"heal",unitId:l.id,x:l.x,z:l.z,text:`+${l.stats.mp-c} MP`,color:"#63b3ed"})}else if(o.effectType==="repair_automaton"){const c=l.race==="automaton"?o.power:Math.round(o.power*.35),d=l.stats.hp;l.stats.hp=Math.min(l.stats.maxHp,l.stats.hp+c),a.push({type:"heal",unitId:l.id,x:l.x,z:l.z,text:`+${l.stats.hp-d} 修復`,color:"#4fd1c5"})}else if(o.effectType==="cure_status"){th(l);const c=l.stats.hp;l.stats.hp=Math.min(l.stats.maxHp,l.stats.hp+o.power),a.push({type:"heal",unitId:l.id,x:l.x,z:l.z,text:`淨化 +${l.stats.hp-c}`,color:"#68d391"})}return Sr(i,r,50,a),Qi(i,a),a}function Bo(i,e,t){const n=i.units.find(a=>a.id===e);n&&t!==void 0&&(n.facing=t),i.moveUndoSnapshot=null,i.turnCount+=1;const s=[];return Er(i,s),i.phase==="battle"&&s.push(...uh(i)),Qi(i,s),s}function Er(i,e=[]){const t=i.units.some(r=>r.team==="player"&&r.deployed!==!1&&r.alive),n=i.units.some(r=>r.team==="enemy"&&r.alive),s=i.map.victoryCondition;let a=!n;if(!a&&(s==null?void 0:s.type)==="defeat_boss"&&s.bossId){const r=i.units.find(o=>o.id===s.bossId);r&&!r.alive&&(a=!0)}else!a&&(s==null?void 0:s.type)==="survive"&&s.surviveTurns!==void 0&&i.turnCount>=s.surviveTurns&&t&&(a=!0);if(a){i.phase="victory",i.isTrialMode?i.trialFloor=(i.trialFloor??1)+1:i.completedStages.includes(i.stageIndex)||i.completedStages.push(i.stageIndex),i.gold+=i.map.goldReward??180;for(const r of i.map.rewardWeapons)i.ownedWeapons.includes(r)||i.ownedWeapons.push(r);for(const[r,o]of Object.entries(i.map.rewardItems))i.inventory[r]=(i.inventory[r]??0)+o;e.push({type:"phase_change",text:"戰鬥勝利！"})}else t||(i.phase="defeat",e.push({type:"phase_change",text:"全軍覆沒..."}))}function dc(){return Dr(0)}function mh(i,e=0){const t=i.units.filter(l=>l.team==="player"),n=t.reduce((l,c)=>Math.max(l,c.level),1),s=Object.values(i.inventory).reduce((l,c)=>l+Math.max(0,c),0),a=new Date().toLocaleString("zh-TW",{hour12:!1}),r=i.phase==="title"?"prep":i.phase;return{summary:{slotId:e,savedAt:a,stageIndex:i.stageIndex,stageName:i.map.name,phase:r,maxLevel:n,partyCount:t.length,itemCount:s},savedAtMs:Date.now(),stageIndex:i.stageIndex,phase:r,completedStages:i.completedStages,recruitedIds:i.recruitedIds,triggeredMidDialogues:i.triggeredMidDialogues,battleLog:i.battleLog,gold:i.gold,inventory:i.inventory,ownedWeapons:i.ownedWeapons,ownedArmors:i.ownedArmors,players:t.map(l=>({id:l.id,job:l.job,startingJob:l.startingJob,deployed:l.deployed,subJob:l.subJob,reactionSkillId:l.reactionSkillId,passiveSkillId:l.passiveSkillId,jobLevels:l.jobLevels,jobJp:l.jobJp,level:l.level,exp:l.exp,nextLevelExp:l.nextLevelExp,weaponId:l.weaponId,armorId:l.armorId,skillUsage:l.skillUsage,masteredSkills:l.masteredSkills}))}}function lf(){const i=[];for(let e=0;e<eh;e++){if(typeof localStorage>"u"){i.push(null);continue}try{const t=localStorage.getItem(`${wa}${e}`);if(!t){i.push(null);continue}const n=JSON.parse(t);n!=null&&n.summary?i.push(n.summary):i.push(null)}catch{i.push(null)}}return i}function cf(i,e){const t=mh(i,e);if(typeof localStorage<"u")try{localStorage.setItem(`${wa}${e}`,JSON.stringify(t))}catch{}return t.summary}function gh(){var t;if(typeof localStorage>"u")return null;let i=null,e=-1;for(let n=0;n<eh;n++)try{const s=localStorage.getItem(`${wa}${n}`);if(!s)continue;const a=JSON.parse(s),r=typeof a.savedAtMs=="number"?a.savedAtMs:Date.parse(((t=a==null?void 0:a.summary)==null?void 0:t.savedAt)??"")||n+1;r>e&&(e=r,i=n)}catch{}return i}function hc(i){if(typeof localStorage>"u")return null;try{const e=localStorage.getItem(`${wa}${i}`);if(!e)return null;const t=JSON.parse(e);if(typeof t.stageIndex!="number")return null;const n=Dr(t.stageIndex),s=Do(n,t.stageIndex);s.phase=t.phase&&t.phase!=="title"?t.phase:"prep",(s.phase==="battle"||s.phase==="victory"||s.phase==="defeat")&&(s.phase="prep"),s.completedStages=Array.isArray(t.completedStages)?t.completedStages:[],s.recruitedIds=Array.isArray(t.recruitedIds)?t.recruitedIds:[],s.triggeredMidDialogues=Array.isArray(t.triggeredMidDialogues)?t.triggeredMidDialogues:[],s.battleLog=Array.isArray(t.battleLog)?t.battleLog:[];for(const r of s.recruitedIds)if(!s.units.some(o=>o.id===r)){const o=Pl.find(l=>l.id===r);o&&s.units.push({id:o.id,name:o.name,team:"player",race:o.race,subRace:o.subRace,job:o.startingJob,startingJob:o.startingJob,jobLevels:{[o.startingJob]:1},jobJp:{[o.startingJob]:0},level:1,exp:0,nextLevelExp:100,x:0,z:0,facing:0,canFly:fi(o.race,o.subRace,""),stats:tn(o.race,o.startingJob,"","",void 0,1),weaponId:"",armorId:"",skillUsage:{},masteredSkills:[],statuses:[],ct:0,hasMoved:!1,hasActed:!1,alive:!0})}s.gold=typeof t.gold=="number"?t.gold:0,s.inventory=t.inventory??{},s.ownedWeapons=t.ownedWeapons??[],s.ownedArmors=t.ownedArmors??[];const a=t.players??[];for(const r of a){const o=s.units.find(l=>l.id===r.id);o&&(o.job=r.job??o.job,o.startingJob=r.startingJob??o.startingJob,o.deployed=typeof r.deployed=="boolean"?r.deployed:o.deployed,o.subJob=r.subJob??void 0,o.reactionSkillId=r.reactionSkillId??void 0,o.passiveSkillId=r.passiveSkillId??void 0,o.jobLevels=r.jobLevels??{[o.job]:1},o.jobJp=r.jobJp??{[o.job]:0},o.level=typeof r.level=="number"?r.level:1,o.exp=typeof r.exp=="number"?r.exp:0,o.nextLevelExp=typeof r.nextLevelExp=="number"?r.nextLevelExp:100+(o.level-1)*35,o.weaponId=typeof r.weaponId=="string"?r.weaponId:"",o.armorId=typeof r.armorId=="string"?r.armorId:"",o.skillUsage=r.skillUsage??{},o.masteredSkills=r.masteredSkills??[],o.canFly=fi(o.race,o.subRace,o.armorId),o.stats=tn(o.race,o.job,o.weaponId,o.armorId,void 0,o.level,o.passiveSkillId))}return s}catch{return null}}function df(i){if(!(typeof localStorage>"u"))try{localStorage.removeItem(`${wa}${i}`)}catch{}}function $t(i){if(!(typeof localStorage>"u"))try{const e=mh(i,0);localStorage.setItem(Bu,JSON.stringify(e))}catch{}}function hf(i,e){const t=He(e,"charm"),n=i.units.filter(u=>!u.alive||u.id===e.id?!1:t?u.team===e.team:u.team!==e.team);if(n.length===0||He(e,"sleep")||He(e,"petrify")||He(e,"performing"))return{moveTo:null,action:{type:"wait"},endFacing:e.facing};const s=nh(e),a=Lr(e),r=s?Ma(i.map,i.units,e):[],o=[{x:e.x,z:e.z},...r];if(!a)return{moveTo:null,action:{type:"wait"},endFacing:e.facing};const l=st[e.weaponId],c=dh(e).filter(u=>e.stats.mp>=u.skill.mpCost&&ih(e,u.skill));let d=-1/0,h={moveTo:null,action:{type:"wait"},endFacing:e.facing};for(const u of o){const f=Qt(i.map,u.x,u.z),p=((f==null?void 0:f.height)??1)*3,_={...e,x:u.x,z:u.z},g=l?l.rangeMin:1,m=l?l.rangeMax:1,y=l?l.vRange:1,x=(l==null?void 0:l.weaponType)==="bow",v=Fn(i.map,u.x,u.z,g,m,y,x);for(const C of n){if(!v.some(b=>b.x===C.x&&b.z===C.z))continue;const E=Ds(i,_,C),A=E.expectedAmount>=C.stats.hp?200:0,R=E.facingRelation==="back"?20:E.facingRelation==="side"?10:0,M=E.expectedAmount*2+A+R+p;M>d&&(d=M,h={moveTo:u.x===e.x&&u.z===e.z?null:u,action:{type:"attack",targetX:C.x,targetZ:C.z},endFacing:Ji(u.x,u.z,C.x,C.z,e.facing)})}for(const C of c){const E=C.skill;if(E.targetType!=="enemy")continue;const A=Fn(i.map,u.x,u.z,E.rangeMin,E.rangeMax,E.vRange,E.heightRangeBonus);for(const R of n){if(!A.some(U=>U.x===R.x&&U.z===R.z)||E.damageType==="debuff"&&E.statusEffect&&(_n[R.race].immuneStatuses.includes(E.statusEffect)||He(R,E.statusEffect)))continue;const M=Ds(i,_,R,E.id),b=M.expectedAmount>=R.stats.hp?210:0,I=E.statusEffect&&!He(R,E.statusEffect)&&!_n[R.race].immuneStatuses.includes(E.statusEffect)?E.damageType==="debuff"?55:24:0,L=M.expectedAmount*2.1+b+I+p-E.mpCost*.3;L>d&&(d=L,h={moveTo:u.x===e.x&&u.z===e.z?null:u,action:{type:"skill",skillId:E.id,targetX:R.x,targetZ:R.z},endFacing:Ji(u.x,u.z,R.x,R.z,e.facing)})}}}if(d===-1/0){let u=1/0,f=null,p=n[0];for(const m of o)for(const y of n){const x=Nn(m,{x:y.x,z:y.z});x<u&&(u=x,f=m.x===e.x&&m.z===e.z?null:m,p=y)}const _=(f==null?void 0:f.x)??e.x,g=(f==null?void 0:f.z)??e.z;h={moveTo:f,action:{type:"wait"},endFacing:Ji(_,g,p.x,p.z,e.facing)}}return h}/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Dl="170",uf=0,uc=1,ff=2,_h=1,vh=2,si=3,Ci=0,un=1,ot=2,ci=0,Cs=1,dt=2,fc=3,pc=4,pf=5,$i=100,mf=101,gf=102,_f=103,vf=104,bf=200,xf=201,yf=202,Mf=203,Oo=204,Ho=205,wf=206,Sf=207,Tf=208,Ef=209,Af=210,Rf=211,Cf=212,If=213,kf=214,Go=0,Vo=1,$o=2,Us=3,Wo=4,jo=5,Xo=6,qo=7,bh=0,Pf=1,Lf=2,Ri=0,xh=1,yh=2,Mh=3,wh=4,Df=5,Sh=6,Th=7,Eh=300,zs=301,Ns=302,Yo=303,Jo=304,Nr=306,es=1e3,Xi=1001,Zo=1002,en=1003,Uf=1004,ka=1005,dn=1006,pr=1007,jn=1008,pi=1009,Ah=1010,Rh=1011,_a=1012,Ul=1013,ts=1014,oi=1015,di=1016,zl=1017,Nl=1018,Fs=1020,Ch=35902,Ih=1021,kh=1022,Un=1023,Ph=1024,Lh=1025,Is=1026,Bs=1027,Dh=1028,Fl=1029,Uh=1030,Bl=1031,Ol=1033,mr=33776,gr=33777,_r=33778,vr=33779,Ko=35840,Qo=35841,el=35842,tl=35843,nl=36196,il=37492,sl=37496,al=37808,rl=37809,ol=37810,ll=37811,cl=37812,dl=37813,hl=37814,ul=37815,fl=37816,pl=37817,ml=37818,gl=37819,_l=37820,vl=37821,br=36492,bl=36494,xl=36495,zh=36283,yl=36284,Ml=36285,wl=36286,zf=3200,Nf=3201,Nh=0,Ff=1,Ei="",Pt="srgb",Gs="srgb-linear",Fr="linear",xt="srgb",as=7680,mc=519,Bf=512,Of=513,Hf=514,Fh=515,Gf=516,Vf=517,$f=518,Wf=519,Sl=35044,gc="300 es",li=2e3,Ar=2001;class Vs{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;const n=this._listeners;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;const s=this._listeners[e];if(s!==void 0){const a=s.indexOf(t);a!==-1&&s.splice(a,1)}}dispatchEvent(e){if(this._listeners===void 0)return;const n=this._listeners[e.type];if(n!==void 0){e.target=this;const s=n.slice(0);for(let a=0,r=s.length;a<r;a++)s[a].call(this,e);e.target=null}}}const qt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let _c=1234567;const ks=Math.PI/180,va=180/Math.PI;function hi(){const i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(qt[i&255]+qt[i>>8&255]+qt[i>>16&255]+qt[i>>24&255]+"-"+qt[e&255]+qt[e>>8&255]+"-"+qt[e>>16&15|64]+qt[e>>24&255]+"-"+qt[t&63|128]+qt[t>>8&255]+"-"+qt[t>>16&255]+qt[t>>24&255]+qt[n&255]+qt[n>>8&255]+qt[n>>16&255]+qt[n>>24&255]).toLowerCase()}function jt(i,e,t){return Math.max(e,Math.min(t,i))}function Hl(i,e){return(i%e+e)%e}function jf(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function Xf(i,e,t){return i!==e?(t-i)/(e-i):0}function da(i,e,t){return(1-t)*i+t*e}function qf(i,e,t,n){return da(i,e,1-Math.exp(-t*n))}function Yf(i,e=1){return e-Math.abs(Hl(i,e*2)-e)}function Jf(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function Zf(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function Kf(i,e){return i+Math.floor(Math.random()*(e-i+1))}function Qf(i,e){return i+Math.random()*(e-i)}function ep(i){return i*(.5-Math.random())}function tp(i){i!==void 0&&(_c=i);let e=_c+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function np(i){return i*ks}function ip(i){return i*va}function sp(i){return(i&i-1)===0&&i!==0}function ap(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function rp(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function op(i,e,t,n,s){const a=Math.cos,r=Math.sin,o=a(t/2),l=r(t/2),c=a((e+n)/2),d=r((e+n)/2),h=a((e-n)/2),u=r((e-n)/2),f=a((n-e)/2),p=r((n-e)/2);switch(s){case"XYX":i.set(o*d,l*h,l*u,o*c);break;case"YZY":i.set(l*u,o*d,l*h,o*c);break;case"ZXZ":i.set(l*h,l*u,o*d,o*c);break;case"XZX":i.set(o*d,l*p,l*f,o*c);break;case"YXY":i.set(l*f,o*d,l*p,o*c);break;case"ZYZ":i.set(l*p,l*f,o*d,o*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Ln(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function yt(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}const Hi={DEG2RAD:ks,RAD2DEG:va,generateUUID:hi,clamp:jt,euclideanModulo:Hl,mapLinear:jf,inverseLerp:Xf,lerp:da,damp:qf,pingpong:Yf,smoothstep:Jf,smootherstep:Zf,randInt:Kf,randFloat:Qf,randFloatSpread:ep,seededRandom:tp,degToRad:np,radToDeg:ip,isPowerOfTwo:sp,ceilPowerOfTwo:ap,floorPowerOfTwo:rp,setQuaternionFromProperEuler:op,normalize:yt,denormalize:Ln};class he{constructor(e=0,t=0){he.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(jt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),s=Math.sin(t),a=this.x-e.x,r=this.y-e.y;return this.x=a*n-r*s+e.x,this.y=a*s+r*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class qe{constructor(e,t,n,s,a,r,o,l,c){qe.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,a,r,o,l,c)}set(e,t,n,s,a,r,o,l,c){const d=this.elements;return d[0]=e,d[1]=s,d[2]=o,d[3]=t,d[4]=a,d[5]=l,d[6]=n,d[7]=r,d[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,a=this.elements,r=n[0],o=n[3],l=n[6],c=n[1],d=n[4],h=n[7],u=n[2],f=n[5],p=n[8],_=s[0],g=s[3],m=s[6],y=s[1],x=s[4],v=s[7],C=s[2],E=s[5],A=s[8];return a[0]=r*_+o*y+l*C,a[3]=r*g+o*x+l*E,a[6]=r*m+o*v+l*A,a[1]=c*_+d*y+h*C,a[4]=c*g+d*x+h*E,a[7]=c*m+d*v+h*A,a[2]=u*_+f*y+p*C,a[5]=u*g+f*x+p*E,a[8]=u*m+f*v+p*A,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],s=e[2],a=e[3],r=e[4],o=e[5],l=e[6],c=e[7],d=e[8];return t*r*d-t*o*c-n*a*d+n*o*l+s*a*c-s*r*l}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],a=e[3],r=e[4],o=e[5],l=e[6],c=e[7],d=e[8],h=d*r-o*c,u=o*l-d*a,f=c*a-r*l,p=t*h+n*u+s*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/p;return e[0]=h*_,e[1]=(s*c-d*n)*_,e[2]=(o*n-s*r)*_,e[3]=u*_,e[4]=(d*t-s*l)*_,e[5]=(s*a-o*t)*_,e[6]=f*_,e[7]=(n*l-c*t)*_,e[8]=(r*t-n*a)*_,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,a,r,o){const l=Math.cos(a),c=Math.sin(a);return this.set(n*l,n*c,-n*(l*r+c*o)+r+e,-s*c,s*l,-s*(-c*r+l*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(jr.makeScale(e,t)),this}rotate(e){return this.premultiply(jr.makeRotation(-e)),this}translate(e,t){return this.premultiply(jr.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const jr=new qe;function Bh(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function ba(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function lp(){const i=ba("canvas");return i.style.display="block",i}const vc={};function oa(i){i in vc||(vc[i]=!0,console.warn(i))}function cp(i,e,t){return new Promise(function(n,s){function a(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(a,t);break;default:n()}}setTimeout(a,t)})}function dp(i){const e=i.elements;e[2]=.5*e[2]+.5*e[3],e[6]=.5*e[6]+.5*e[7],e[10]=.5*e[10]+.5*e[11],e[14]=.5*e[14]+.5*e[15]}function hp(i){const e=i.elements;e[11]===-1?(e[10]=-e[10]-1,e[14]=-e[14]):(e[10]=-e[10],e[14]=-e[14]+1)}const ht={enabled:!0,workingColorSpace:Gs,spaces:{},convert:function(i,e,t){return this.enabled===!1||e===t||!e||!t||(this.spaces[e].transfer===xt&&(i.r=ui(i.r),i.g=ui(i.g),i.b=ui(i.b)),this.spaces[e].primaries!==this.spaces[t].primaries&&(i.applyMatrix3(this.spaces[e].toXYZ),i.applyMatrix3(this.spaces[t].fromXYZ)),this.spaces[t].transfer===xt&&(i.r=Ps(i.r),i.g=Ps(i.g),i.b=Ps(i.b))),i},fromWorkingColorSpace:function(i,e){return this.convert(i,this.workingColorSpace,e)},toWorkingColorSpace:function(i,e){return this.convert(i,e,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Ei?Fr:this.spaces[i].transfer},getLuminanceCoefficients:function(i,e=this.workingColorSpace){return i.fromArray(this.spaces[e].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,e,t){return i.copy(this.spaces[e].toXYZ).multiply(this.spaces[t].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}};function ui(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Ps(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}const bc=[.64,.33,.3,.6,.15,.06],xc=[.2126,.7152,.0722],yc=[.3127,.329],Mc=new qe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),wc=new qe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);ht.define({[Gs]:{primaries:bc,whitePoint:yc,transfer:Fr,toXYZ:Mc,fromXYZ:wc,luminanceCoefficients:xc,workingColorSpaceConfig:{unpackColorSpace:Pt},outputColorSpaceConfig:{drawingBufferColorSpace:Pt}},[Pt]:{primaries:bc,whitePoint:yc,transfer:xt,toXYZ:Mc,fromXYZ:wc,luminanceCoefficients:xc,outputColorSpaceConfig:{drawingBufferColorSpace:Pt}}});let rs;class up{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{rs===void 0&&(rs=ba("canvas")),rs.width=e.width,rs.height=e.height;const n=rs.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=rs}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=ba("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const s=n.getImageData(0,0,e.width,e.height),a=s.data;for(let r=0;r<a.length;r++)a[r]=ui(a[r]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(ui(t[n]/255)*255):t[n]=ui(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let fp=0;class Oh{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:fp++}),this.uuid=hi(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let a;if(Array.isArray(s)){a=[];for(let r=0,o=s.length;r<o;r++)s[r].isDataTexture?a.push(Xr(s[r].image)):a.push(Xr(s[r]))}else a=Xr(s);n.url=a}return t||(e.images[this.uuid]=n),n}}function Xr(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?up.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let pp=0;class Xt extends Vs{constructor(e=Xt.DEFAULT_IMAGE,t=Xt.DEFAULT_MAPPING,n=Xi,s=Xi,a=dn,r=jn,o=Un,l=pi,c=Xt.DEFAULT_ANISOTROPY,d=Ei){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:pp++}),this.uuid=hi(),this.name="",this.source=new Oh(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=a,this.minFilter=r,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new he(0,0),this.repeat=new he(1,1),this.center=new he(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new qe,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=d,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Eh)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case es:e.x=e.x-Math.floor(e.x);break;case Xi:e.x=e.x<0?0:1;break;case Zo:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case es:e.y=e.y-Math.floor(e.y);break;case Xi:e.y=e.y<0?0:1;break;case Zo:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}Xt.DEFAULT_IMAGE=null;Xt.DEFAULT_MAPPING=Eh;Xt.DEFAULT_ANISOTROPY=1;class Tt{constructor(e=0,t=0,n=0,s=1){Tt.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,a=this.w,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s+r[12]*a,this.y=r[1]*t+r[5]*n+r[9]*s+r[13]*a,this.z=r[2]*t+r[6]*n+r[10]*s+r[14]*a,this.w=r[3]*t+r[7]*n+r[11]*s+r[15]*a,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,a;const l=e.elements,c=l[0],d=l[4],h=l[8],u=l[1],f=l[5],p=l[9],_=l[2],g=l[6],m=l[10];if(Math.abs(d-u)<.01&&Math.abs(h-_)<.01&&Math.abs(p-g)<.01){if(Math.abs(d+u)<.1&&Math.abs(h+_)<.1&&Math.abs(p+g)<.1&&Math.abs(c+f+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const x=(c+1)/2,v=(f+1)/2,C=(m+1)/2,E=(d+u)/4,A=(h+_)/4,R=(p+g)/4;return x>v&&x>C?x<.01?(n=0,s=.707106781,a=.707106781):(n=Math.sqrt(x),s=E/n,a=A/n):v>C?v<.01?(n=.707106781,s=0,a=.707106781):(s=Math.sqrt(v),n=E/s,a=R/s):C<.01?(n=.707106781,s=.707106781,a=0):(a=Math.sqrt(C),n=A/a,s=R/a),this.set(n,s,a,t),this}let y=Math.sqrt((g-p)*(g-p)+(h-_)*(h-_)+(u-d)*(u-d));return Math.abs(y)<.001&&(y=1),this.x=(g-p)/y,this.y=(h-_)/y,this.z=(u-d)/y,this.w=Math.acos((c+f+m-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class mp extends Vs{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new Tt(0,0,e,t),this.scissorTest=!1,this.viewport=new Tt(0,0,e,t);const s={width:e,height:t,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:dn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const a=new Xt(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);a.flipY=!1,a.generateMipmaps=n.generateMipmaps,a.internalFormat=n.internalFormat,this.textures=[];const r=n.count;for(let o=0;o<r;o++)this.textures[o]=a.clone(),this.textures[o].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,a=this.textures.length;s<a;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let n=0,s=e.textures.length;n<s;n++)this.textures[n]=e.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;const t=Object.assign({},e.texture.image);return this.texture.source=new Oh(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Bn extends mp{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class Hh extends Xt{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=en,this.minFilter=en,this.wrapR=Xi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class gp extends Xt{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=en,this.minFilter=en,this.wrapR=Xi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Sa{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,a,r,o){let l=n[s+0],c=n[s+1],d=n[s+2],h=n[s+3];const u=a[r+0],f=a[r+1],p=a[r+2],_=a[r+3];if(o===0){e[t+0]=l,e[t+1]=c,e[t+2]=d,e[t+3]=h;return}if(o===1){e[t+0]=u,e[t+1]=f,e[t+2]=p,e[t+3]=_;return}if(h!==_||l!==u||c!==f||d!==p){let g=1-o;const m=l*u+c*f+d*p+h*_,y=m>=0?1:-1,x=1-m*m;if(x>Number.EPSILON){const C=Math.sqrt(x),E=Math.atan2(C,m*y);g=Math.sin(g*E)/C,o=Math.sin(o*E)/C}const v=o*y;if(l=l*g+u*v,c=c*g+f*v,d=d*g+p*v,h=h*g+_*v,g===1-o){const C=1/Math.sqrt(l*l+c*c+d*d+h*h);l*=C,c*=C,d*=C,h*=C}}e[t]=l,e[t+1]=c,e[t+2]=d,e[t+3]=h}static multiplyQuaternionsFlat(e,t,n,s,a,r){const o=n[s],l=n[s+1],c=n[s+2],d=n[s+3],h=a[r],u=a[r+1],f=a[r+2],p=a[r+3];return e[t]=o*p+d*h+l*f-c*u,e[t+1]=l*p+d*u+c*h-o*f,e[t+2]=c*p+d*f+o*u-l*h,e[t+3]=d*p-o*h-l*u-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,s=e._y,a=e._z,r=e._order,o=Math.cos,l=Math.sin,c=o(n/2),d=o(s/2),h=o(a/2),u=l(n/2),f=l(s/2),p=l(a/2);switch(r){case"XYZ":this._x=u*d*h+c*f*p,this._y=c*f*h-u*d*p,this._z=c*d*p+u*f*h,this._w=c*d*h-u*f*p;break;case"YXZ":this._x=u*d*h+c*f*p,this._y=c*f*h-u*d*p,this._z=c*d*p-u*f*h,this._w=c*d*h+u*f*p;break;case"ZXY":this._x=u*d*h-c*f*p,this._y=c*f*h+u*d*p,this._z=c*d*p+u*f*h,this._w=c*d*h-u*f*p;break;case"ZYX":this._x=u*d*h-c*f*p,this._y=c*f*h+u*d*p,this._z=c*d*p-u*f*h,this._w=c*d*h+u*f*p;break;case"YZX":this._x=u*d*h+c*f*p,this._y=c*f*h+u*d*p,this._z=c*d*p-u*f*h,this._w=c*d*h-u*f*p;break;case"XZY":this._x=u*d*h-c*f*p,this._y=c*f*h-u*d*p,this._z=c*d*p+u*f*h,this._w=c*d*h+u*f*p;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+r)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],s=t[4],a=t[8],r=t[1],o=t[5],l=t[9],c=t[2],d=t[6],h=t[10],u=n+o+h;if(u>0){const f=.5/Math.sqrt(u+1);this._w=.25/f,this._x=(d-l)*f,this._y=(a-c)*f,this._z=(r-s)*f}else if(n>o&&n>h){const f=2*Math.sqrt(1+n-o-h);this._w=(d-l)/f,this._x=.25*f,this._y=(s+r)/f,this._z=(a+c)/f}else if(o>h){const f=2*Math.sqrt(1+o-n-h);this._w=(a-c)/f,this._x=(s+r)/f,this._y=.25*f,this._z=(l+d)/f}else{const f=2*Math.sqrt(1+h-n-o);this._w=(r-s)/f,this._x=(a+c)/f,this._y=(l+d)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(jt(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,s=e._y,a=e._z,r=e._w,o=t._x,l=t._y,c=t._z,d=t._w;return this._x=n*d+r*o+s*c-a*l,this._y=s*d+r*l+a*o-n*c,this._z=a*d+r*c+n*l-s*o,this._w=r*d-n*o-s*l-a*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);const n=this._x,s=this._y,a=this._z,r=this._w;let o=r*e._w+n*e._x+s*e._y+a*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=r,this._x=n,this._y=s,this._z=a,this;const l=1-o*o;if(l<=Number.EPSILON){const f=1-t;return this._w=f*r+t*this._w,this._x=f*n+t*this._x,this._y=f*s+t*this._y,this._z=f*a+t*this._z,this.normalize(),this}const c=Math.sqrt(l),d=Math.atan2(c,o),h=Math.sin((1-t)*d)/c,u=Math.sin(t*d)/c;return this._w=r*h+this._w*u,this._x=n*h+this._x*u,this._y=s*h+this._y*u,this._z=a*h+this._z*u,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),a=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),a*Math.sin(t),a*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class P{constructor(e=0,t=0,n=0){P.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Sc.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Sc.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,s=this.z,a=e.elements;return this.x=a[0]*t+a[3]*n+a[6]*s,this.y=a[1]*t+a[4]*n+a[7]*s,this.z=a[2]*t+a[5]*n+a[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,a=e.elements,r=1/(a[3]*t+a[7]*n+a[11]*s+a[15]);return this.x=(a[0]*t+a[4]*n+a[8]*s+a[12])*r,this.y=(a[1]*t+a[5]*n+a[9]*s+a[13])*r,this.z=(a[2]*t+a[6]*n+a[10]*s+a[14])*r,this}applyQuaternion(e){const t=this.x,n=this.y,s=this.z,a=e.x,r=e.y,o=e.z,l=e.w,c=2*(r*s-o*n),d=2*(o*t-a*s),h=2*(a*n-r*t);return this.x=t+l*c+r*h-o*d,this.y=n+l*d+o*c-a*h,this.z=s+l*h+a*d-r*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,s=this.z,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s,this.y=a[1]*t+a[5]*n+a[9]*s,this.z=a[2]*t+a[6]*n+a[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,s=e.y,a=e.z,r=t.x,o=t.y,l=t.z;return this.x=s*l-a*o,this.y=a*r-n*l,this.z=n*o-s*r,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return qr.copy(this).projectOnVector(e),this.sub(qr)}reflect(e){return this.sub(qr.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(jt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const qr=new P,Sc=new Sa;class Ta{constructor(e=new P(1/0,1/0,1/0),t=new P(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(En.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(En.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=En.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const a=n.getAttribute("position");if(t===!0&&a!==void 0&&e.isInstancedMesh!==!0)for(let r=0,o=a.count;r<o;r++)e.isMesh===!0?e.getVertexPosition(r,En):En.fromBufferAttribute(a,r),En.applyMatrix4(e.matrixWorld),this.expandByPoint(En);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Pa.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Pa.copy(n.boundingBox)),Pa.applyMatrix4(e.matrixWorld),this.union(Pa)}const s=e.children;for(let a=0,r=s.length;a<r;a++)this.expandByObject(s[a],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,En),En.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(qs),La.subVectors(this.max,qs),os.subVectors(e.a,qs),ls.subVectors(e.b,qs),cs.subVectors(e.c,qs),vi.subVectors(ls,os),bi.subVectors(cs,ls),Ui.subVectors(os,cs);let t=[0,-vi.z,vi.y,0,-bi.z,bi.y,0,-Ui.z,Ui.y,vi.z,0,-vi.x,bi.z,0,-bi.x,Ui.z,0,-Ui.x,-vi.y,vi.x,0,-bi.y,bi.x,0,-Ui.y,Ui.x,0];return!Yr(t,os,ls,cs,La)||(t=[1,0,0,0,1,0,0,0,1],!Yr(t,os,ls,cs,La))?!1:(Da.crossVectors(vi,bi),t=[Da.x,Da.y,Da.z],Yr(t,os,ls,cs,La))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,En).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(En).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Kn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Kn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Kn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Kn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Kn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Kn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Kn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Kn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Kn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}}const Kn=[new P,new P,new P,new P,new P,new P,new P,new P],En=new P,Pa=new Ta,os=new P,ls=new P,cs=new P,vi=new P,bi=new P,Ui=new P,qs=new P,La=new P,Da=new P,zi=new P;function Yr(i,e,t,n,s){for(let a=0,r=i.length-3;a<=r;a+=3){zi.fromArray(i,a);const o=s.x*Math.abs(zi.x)+s.y*Math.abs(zi.y)+s.z*Math.abs(zi.z),l=e.dot(zi),c=t.dot(zi),d=n.dot(zi);if(Math.max(-Math.max(l,c,d),Math.min(l,c,d))>o)return!1}return!0}const _p=new Ta,Ys=new P,Jr=new P;class Ea{constructor(e=new P,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):_p.setFromPoints(e).getCenter(n);let s=0;for(let a=0,r=e.length;a<r;a++)s=Math.max(s,n.distanceToSquared(e[a]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Ys.subVectors(e,this.center);const t=Ys.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Ys,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Jr.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Ys.copy(e.center).add(Jr)),this.expandByPoint(Ys.copy(e.center).sub(Jr))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}}const Qn=new P,Zr=new P,Ua=new P,xi=new P,Kr=new P,za=new P,Qr=new P;class Br{constructor(e=new P,t=new P(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Qn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=Qn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Qn.copy(this.origin).addScaledVector(this.direction,t),Qn.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Zr.copy(e).add(t).multiplyScalar(.5),Ua.copy(t).sub(e).normalize(),xi.copy(this.origin).sub(Zr);const a=e.distanceTo(t)*.5,r=-this.direction.dot(Ua),o=xi.dot(this.direction),l=-xi.dot(Ua),c=xi.lengthSq(),d=Math.abs(1-r*r);let h,u,f,p;if(d>0)if(h=r*l-o,u=r*o-l,p=a*d,h>=0)if(u>=-p)if(u<=p){const _=1/d;h*=_,u*=_,f=h*(h+r*u+2*o)+u*(r*h+u+2*l)+c}else u=a,h=Math.max(0,-(r*u+o)),f=-h*h+u*(u+2*l)+c;else u=-a,h=Math.max(0,-(r*u+o)),f=-h*h+u*(u+2*l)+c;else u<=-p?(h=Math.max(0,-(-r*a+o)),u=h>0?-a:Math.min(Math.max(-a,-l),a),f=-h*h+u*(u+2*l)+c):u<=p?(h=0,u=Math.min(Math.max(-a,-l),a),f=u*(u+2*l)+c):(h=Math.max(0,-(r*a+o)),u=h>0?a:Math.min(Math.max(-a,-l),a),f=-h*h+u*(u+2*l)+c);else u=r>0?-a:a,h=Math.max(0,-(r*u+o)),f=-h*h+u*(u+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(Zr).addScaledVector(Ua,u),f}intersectSphere(e,t){Qn.subVectors(e.center,this.origin);const n=Qn.dot(this.direction),s=Qn.dot(Qn)-n*n,a=e.radius*e.radius;if(s>a)return null;const r=Math.sqrt(a-s),o=n-r,l=n+r;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,a,r,o,l;const c=1/this.direction.x,d=1/this.direction.y,h=1/this.direction.z,u=this.origin;return c>=0?(n=(e.min.x-u.x)*c,s=(e.max.x-u.x)*c):(n=(e.max.x-u.x)*c,s=(e.min.x-u.x)*c),d>=0?(a=(e.min.y-u.y)*d,r=(e.max.y-u.y)*d):(a=(e.max.y-u.y)*d,r=(e.min.y-u.y)*d),n>r||a>s||((a>n||isNaN(n))&&(n=a),(r<s||isNaN(s))&&(s=r),h>=0?(o=(e.min.z-u.z)*h,l=(e.max.z-u.z)*h):(o=(e.max.z-u.z)*h,l=(e.min.z-u.z)*h),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,Qn)!==null}intersectTriangle(e,t,n,s,a){Kr.subVectors(t,e),za.subVectors(n,e),Qr.crossVectors(Kr,za);let r=this.direction.dot(Qr),o;if(r>0){if(s)return null;o=1}else if(r<0)o=-1,r=-r;else return null;xi.subVectors(this.origin,e);const l=o*this.direction.dot(za.crossVectors(xi,za));if(l<0)return null;const c=o*this.direction.dot(Kr.cross(xi));if(c<0||l+c>r)return null;const d=-o*xi.dot(Qr);return d<0?null:this.at(d/r,a)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Et{constructor(e,t,n,s,a,r,o,l,c,d,h,u,f,p,_,g){Et.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,a,r,o,l,c,d,h,u,f,p,_,g)}set(e,t,n,s,a,r,o,l,c,d,h,u,f,p,_,g){const m=this.elements;return m[0]=e,m[4]=t,m[8]=n,m[12]=s,m[1]=a,m[5]=r,m[9]=o,m[13]=l,m[2]=c,m[6]=d,m[10]=h,m[14]=u,m[3]=f,m[7]=p,m[11]=_,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Et().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){const t=this.elements,n=e.elements,s=1/ds.setFromMatrixColumn(e,0).length(),a=1/ds.setFromMatrixColumn(e,1).length(),r=1/ds.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*a,t[5]=n[5]*a,t[6]=n[6]*a,t[7]=0,t[8]=n[8]*r,t[9]=n[9]*r,t[10]=n[10]*r,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,s=e.y,a=e.z,r=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),d=Math.cos(a),h=Math.sin(a);if(e.order==="XYZ"){const u=r*d,f=r*h,p=o*d,_=o*h;t[0]=l*d,t[4]=-l*h,t[8]=c,t[1]=f+p*c,t[5]=u-_*c,t[9]=-o*l,t[2]=_-u*c,t[6]=p+f*c,t[10]=r*l}else if(e.order==="YXZ"){const u=l*d,f=l*h,p=c*d,_=c*h;t[0]=u+_*o,t[4]=p*o-f,t[8]=r*c,t[1]=r*h,t[5]=r*d,t[9]=-o,t[2]=f*o-p,t[6]=_+u*o,t[10]=r*l}else if(e.order==="ZXY"){const u=l*d,f=l*h,p=c*d,_=c*h;t[0]=u-_*o,t[4]=-r*h,t[8]=p+f*o,t[1]=f+p*o,t[5]=r*d,t[9]=_-u*o,t[2]=-r*c,t[6]=o,t[10]=r*l}else if(e.order==="ZYX"){const u=r*d,f=r*h,p=o*d,_=o*h;t[0]=l*d,t[4]=p*c-f,t[8]=u*c+_,t[1]=l*h,t[5]=_*c+u,t[9]=f*c-p,t[2]=-c,t[6]=o*l,t[10]=r*l}else if(e.order==="YZX"){const u=r*l,f=r*c,p=o*l,_=o*c;t[0]=l*d,t[4]=_-u*h,t[8]=p*h+f,t[1]=h,t[5]=r*d,t[9]=-o*d,t[2]=-c*d,t[6]=f*h+p,t[10]=u-_*h}else if(e.order==="XZY"){const u=r*l,f=r*c,p=o*l,_=o*c;t[0]=l*d,t[4]=-h,t[8]=c*d,t[1]=u*h+_,t[5]=r*d,t[9]=f*h-p,t[2]=p*h-f,t[6]=o*d,t[10]=_*h+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(vp,e,bp)}lookAt(e,t,n){const s=this.elements;return mn.subVectors(e,t),mn.lengthSq()===0&&(mn.z=1),mn.normalize(),yi.crossVectors(n,mn),yi.lengthSq()===0&&(Math.abs(n.z)===1?mn.x+=1e-4:mn.z+=1e-4,mn.normalize(),yi.crossVectors(n,mn)),yi.normalize(),Na.crossVectors(mn,yi),s[0]=yi.x,s[4]=Na.x,s[8]=mn.x,s[1]=yi.y,s[5]=Na.y,s[9]=mn.y,s[2]=yi.z,s[6]=Na.z,s[10]=mn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,a=this.elements,r=n[0],o=n[4],l=n[8],c=n[12],d=n[1],h=n[5],u=n[9],f=n[13],p=n[2],_=n[6],g=n[10],m=n[14],y=n[3],x=n[7],v=n[11],C=n[15],E=s[0],A=s[4],R=s[8],M=s[12],b=s[1],I=s[5],L=s[9],U=s[13],W=s[2],Z=s[6],q=s[10],se=s[14],Y=s[3],ue=s[7],ve=s[11],Ie=s[15];return a[0]=r*E+o*b+l*W+c*Y,a[4]=r*A+o*I+l*Z+c*ue,a[8]=r*R+o*L+l*q+c*ve,a[12]=r*M+o*U+l*se+c*Ie,a[1]=d*E+h*b+u*W+f*Y,a[5]=d*A+h*I+u*Z+f*ue,a[9]=d*R+h*L+u*q+f*ve,a[13]=d*M+h*U+u*se+f*Ie,a[2]=p*E+_*b+g*W+m*Y,a[6]=p*A+_*I+g*Z+m*ue,a[10]=p*R+_*L+g*q+m*ve,a[14]=p*M+_*U+g*se+m*Ie,a[3]=y*E+x*b+v*W+C*Y,a[7]=y*A+x*I+v*Z+C*ue,a[11]=y*R+x*L+v*q+C*ve,a[15]=y*M+x*U+v*se+C*Ie,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],s=e[8],a=e[12],r=e[1],o=e[5],l=e[9],c=e[13],d=e[2],h=e[6],u=e[10],f=e[14],p=e[3],_=e[7],g=e[11],m=e[15];return p*(+a*l*h-s*c*h-a*o*u+n*c*u+s*o*f-n*l*f)+_*(+t*l*f-t*c*u+a*r*u-s*r*f+s*c*d-a*l*d)+g*(+t*c*h-t*o*f-a*r*h+n*r*f+a*o*d-n*c*d)+m*(-s*o*d-t*l*h+t*o*u+s*r*h-n*r*u+n*l*d)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],a=e[3],r=e[4],o=e[5],l=e[6],c=e[7],d=e[8],h=e[9],u=e[10],f=e[11],p=e[12],_=e[13],g=e[14],m=e[15],y=h*g*c-_*u*c+_*l*f-o*g*f-h*l*m+o*u*m,x=p*u*c-d*g*c-p*l*f+r*g*f+d*l*m-r*u*m,v=d*_*c-p*h*c+p*o*f-r*_*f-d*o*m+r*h*m,C=p*h*l-d*_*l-p*o*u+r*_*u+d*o*g-r*h*g,E=t*y+n*x+s*v+a*C;if(E===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const A=1/E;return e[0]=y*A,e[1]=(_*u*a-h*g*a-_*s*f+n*g*f+h*s*m-n*u*m)*A,e[2]=(o*g*a-_*l*a+_*s*c-n*g*c-o*s*m+n*l*m)*A,e[3]=(h*l*a-o*u*a-h*s*c+n*u*c+o*s*f-n*l*f)*A,e[4]=x*A,e[5]=(d*g*a-p*u*a+p*s*f-t*g*f-d*s*m+t*u*m)*A,e[6]=(p*l*a-r*g*a-p*s*c+t*g*c+r*s*m-t*l*m)*A,e[7]=(r*u*a-d*l*a+d*s*c-t*u*c-r*s*f+t*l*f)*A,e[8]=v*A,e[9]=(p*h*a-d*_*a-p*n*f+t*_*f+d*n*m-t*h*m)*A,e[10]=(r*_*a-p*o*a+p*n*c-t*_*c-r*n*m+t*o*m)*A,e[11]=(d*o*a-r*h*a-d*n*c+t*h*c+r*n*f-t*o*f)*A,e[12]=C*A,e[13]=(d*_*s-p*h*s+p*n*u-t*_*u-d*n*g+t*h*g)*A,e[14]=(p*o*s-r*_*s-p*n*l+t*_*l+r*n*g-t*o*g)*A,e[15]=(r*h*s-d*o*s+d*n*l-t*h*l-r*n*u+t*o*u)*A,this}scale(e){const t=this.elements,n=e.x,s=e.y,a=e.z;return t[0]*=n,t[4]*=s,t[8]*=a,t[1]*=n,t[5]*=s,t[9]*=a,t[2]*=n,t[6]*=s,t[10]*=a,t[3]*=n,t[7]*=s,t[11]*=a,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),s=Math.sin(t),a=1-n,r=e.x,o=e.y,l=e.z,c=a*r,d=a*o;return this.set(c*r+n,c*o-s*l,c*l+s*o,0,c*o+s*l,d*o+n,d*l-s*r,0,c*l-s*o,d*l+s*r,a*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,a,r){return this.set(1,n,a,0,e,1,r,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){const s=this.elements,a=t._x,r=t._y,o=t._z,l=t._w,c=a+a,d=r+r,h=o+o,u=a*c,f=a*d,p=a*h,_=r*d,g=r*h,m=o*h,y=l*c,x=l*d,v=l*h,C=n.x,E=n.y,A=n.z;return s[0]=(1-(_+m))*C,s[1]=(f+v)*C,s[2]=(p-x)*C,s[3]=0,s[4]=(f-v)*E,s[5]=(1-(u+m))*E,s[6]=(g+y)*E,s[7]=0,s[8]=(p+x)*A,s[9]=(g-y)*A,s[10]=(1-(u+_))*A,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){const s=this.elements;let a=ds.set(s[0],s[1],s[2]).length();const r=ds.set(s[4],s[5],s[6]).length(),o=ds.set(s[8],s[9],s[10]).length();this.determinant()<0&&(a=-a),e.x=s[12],e.y=s[13],e.z=s[14],An.copy(this);const c=1/a,d=1/r,h=1/o;return An.elements[0]*=c,An.elements[1]*=c,An.elements[2]*=c,An.elements[4]*=d,An.elements[5]*=d,An.elements[6]*=d,An.elements[8]*=h,An.elements[9]*=h,An.elements[10]*=h,t.setFromRotationMatrix(An),n.x=a,n.y=r,n.z=o,this}makePerspective(e,t,n,s,a,r,o=li){const l=this.elements,c=2*a/(t-e),d=2*a/(n-s),h=(t+e)/(t-e),u=(n+s)/(n-s);let f,p;if(o===li)f=-(r+a)/(r-a),p=-2*r*a/(r-a);else if(o===Ar)f=-r/(r-a),p=-r*a/(r-a);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=h,l[12]=0,l[1]=0,l[5]=d,l[9]=u,l[13]=0,l[2]=0,l[6]=0,l[10]=f,l[14]=p,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,s,a,r,o=li){const l=this.elements,c=1/(t-e),d=1/(n-s),h=1/(r-a),u=(t+e)*c,f=(n+s)*d;let p,_;if(o===li)p=(r+a)*h,_=-2*h;else if(o===Ar)p=a*h,_=-1*h;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-u,l[1]=0,l[5]=2*d,l[9]=0,l[13]=-f,l[2]=0,l[6]=0,l[10]=_,l[14]=-p,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}}const ds=new P,An=new Et,vp=new P(0,0,0),bp=new P(1,1,1),yi=new P,Na=new P,mn=new P,Tc=new Et,Ec=new Sa;class Yn{constructor(e=0,t=0,n=0,s=Yn.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const s=e.elements,a=s[0],r=s[4],o=s[8],l=s[1],c=s[5],d=s[9],h=s[2],u=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(jt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-d,f),this._z=Math.atan2(-r,a)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-jt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-h,a),this._z=0);break;case"ZXY":this._x=Math.asin(jt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-h,f),this._z=Math.atan2(-r,c)):(this._y=0,this._z=Math.atan2(l,a));break;case"ZYX":this._y=Math.asin(-jt(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(u,f),this._z=Math.atan2(l,a)):(this._x=0,this._z=Math.atan2(-r,c));break;case"YZX":this._z=Math.asin(jt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-d,c),this._y=Math.atan2(-h,a)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-jt(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(o,a)):(this._x=Math.atan2(-d,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Tc.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Tc,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Ec.setFromEuler(this),this.setFromQuaternion(Ec,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Yn.DEFAULT_ORDER="XYZ";class Gl{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let xp=0;const Ac=new P,hs=new Sa,ei=new Et,Fa=new P,Js=new P,yp=new P,Mp=new Sa,Rc=new P(1,0,0),Cc=new P(0,1,0),Ic=new P(0,0,1),kc={type:"added"},wp={type:"removed"},us={type:"childadded",child:null},eo={type:"childremoved",child:null};class Bt extends Vs{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:xp++}),this.uuid=hi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Bt.DEFAULT_UP.clone();const e=new P,t=new Yn,n=new Sa,s=new P(1,1,1);function a(){n.setFromEuler(t,!1)}function r(){t.setFromQuaternion(n,void 0,!1)}t._onChange(a),n._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Et},normalMatrix:{value:new qe}}),this.matrix=new Et,this.matrixWorld=new Et,this.matrixAutoUpdate=Bt.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Bt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Gl,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return hs.setFromAxisAngle(e,t),this.quaternion.multiply(hs),this}rotateOnWorldAxis(e,t){return hs.setFromAxisAngle(e,t),this.quaternion.premultiply(hs),this}rotateX(e){return this.rotateOnAxis(Rc,e)}rotateY(e){return this.rotateOnAxis(Cc,e)}rotateZ(e){return this.rotateOnAxis(Ic,e)}translateOnAxis(e,t){return Ac.copy(e).applyQuaternion(this.quaternion),this.position.add(Ac.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Rc,e)}translateY(e){return this.translateOnAxis(Cc,e)}translateZ(e){return this.translateOnAxis(Ic,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(ei.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Fa.copy(e):Fa.set(e,t,n);const s=this.parent;this.updateWorldMatrix(!0,!1),Js.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ei.lookAt(Js,Fa,this.up):ei.lookAt(Fa,Js,this.up),this.quaternion.setFromRotationMatrix(ei),s&&(ei.extractRotation(s.matrixWorld),hs.setFromRotationMatrix(ei),this.quaternion.premultiply(hs.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(kc),us.child=e,this.dispatchEvent(us),us.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(wp),eo.child=e,this.dispatchEvent(eo),eo.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),ei.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),ei.multiply(e.parent.matrixWorld)),e.applyMatrix4(ei),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(kc),us.child=e,this.dispatchEvent(us),us.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){const r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const s=this.children;for(let a=0,r=s.length;a<r;a++)s[a].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Js,e,yp),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Js,Mp,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){const n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){const s=this.children;for(let a=0,r=s.length;a<r;a++)s[a].updateWorldMatrix(!1,!0)}}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function a(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=a(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,d=l.length;c<d;c++){const h=l[c];a(e.shapes,h)}else a(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(a(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(a(e.materials,this.material[l]));s.material=o}else s.material=a(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];s.animations.push(a(e.animations,l))}}if(t){const o=r(e.geometries),l=r(e.materials),c=r(e.textures),d=r(e.images),h=r(e.shapes),u=r(e.skeletons),f=r(e.animations),p=r(e.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),d.length>0&&(n.images=d),h.length>0&&(n.shapes=h),u.length>0&&(n.skeletons=u),f.length>0&&(n.animations=f),p.length>0&&(n.nodes=p)}return n.object=s,n;function r(o){const l=[];for(const c in o){const d=o[c];delete d.metadata,l.push(d)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const s=e.children[n];this.add(s.clone())}return this}}Bt.DEFAULT_UP=new P(0,1,0);Bt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Bt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const Rn=new P,ti=new P,to=new P,ni=new P,fs=new P,ps=new P,Pc=new P,no=new P,io=new P,so=new P,ao=new Tt,ro=new Tt,oo=new Tt;class vn{constructor(e=new P,t=new P,n=new P){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),Rn.subVectors(e,t),s.cross(Rn);const a=s.lengthSq();return a>0?s.multiplyScalar(1/Math.sqrt(a)):s.set(0,0,0)}static getBarycoord(e,t,n,s,a){Rn.subVectors(s,t),ti.subVectors(n,t),to.subVectors(e,t);const r=Rn.dot(Rn),o=Rn.dot(ti),l=Rn.dot(to),c=ti.dot(ti),d=ti.dot(to),h=r*c-o*o;if(h===0)return a.set(0,0,0),null;const u=1/h,f=(c*l-o*d)*u,p=(r*d-o*l)*u;return a.set(1-f-p,p,f)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,ni)===null?!1:ni.x>=0&&ni.y>=0&&ni.x+ni.y<=1}static getInterpolation(e,t,n,s,a,r,o,l){return this.getBarycoord(e,t,n,s,ni)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(a,ni.x),l.addScaledVector(r,ni.y),l.addScaledVector(o,ni.z),l)}static getInterpolatedAttribute(e,t,n,s,a,r){return ao.setScalar(0),ro.setScalar(0),oo.setScalar(0),ao.fromBufferAttribute(e,t),ro.fromBufferAttribute(e,n),oo.fromBufferAttribute(e,s),r.setScalar(0),r.addScaledVector(ao,a.x),r.addScaledVector(ro,a.y),r.addScaledVector(oo,a.z),r}static isFrontFacing(e,t,n,s){return Rn.subVectors(n,t),ti.subVectors(e,t),Rn.cross(ti).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Rn.subVectors(this.c,this.b),ti.subVectors(this.a,this.b),Rn.cross(ti).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return vn.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return vn.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,a){return vn.getInterpolation(e,this.a,this.b,this.c,t,n,s,a)}containsPoint(e){return vn.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return vn.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,s=this.b,a=this.c;let r,o;fs.subVectors(s,n),ps.subVectors(a,n),no.subVectors(e,n);const l=fs.dot(no),c=ps.dot(no);if(l<=0&&c<=0)return t.copy(n);io.subVectors(e,s);const d=fs.dot(io),h=ps.dot(io);if(d>=0&&h<=d)return t.copy(s);const u=l*h-d*c;if(u<=0&&l>=0&&d<=0)return r=l/(l-d),t.copy(n).addScaledVector(fs,r);so.subVectors(e,a);const f=fs.dot(so),p=ps.dot(so);if(p>=0&&f<=p)return t.copy(a);const _=f*c-l*p;if(_<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(ps,o);const g=d*p-f*h;if(g<=0&&h-d>=0&&f-p>=0)return Pc.subVectors(a,s),o=(h-d)/(h-d+(f-p)),t.copy(s).addScaledVector(Pc,o);const m=1/(g+_+u);return r=_*m,o=u*m,t.copy(n).addScaledVector(fs,r).addScaledVector(ps,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}const Gh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Mi={h:0,s:0,l:0},Ba={h:0,s:0,l:0};function lo(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}class $e{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Pt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,ht.toWorkingColorSpace(this,t),this}setRGB(e,t,n,s=ht.workingColorSpace){return this.r=e,this.g=t,this.b=n,ht.toWorkingColorSpace(this,s),this}setHSL(e,t,n,s=ht.workingColorSpace){if(e=Hl(e,1),t=jt(t,0,1),n=jt(n,0,1),t===0)this.r=this.g=this.b=n;else{const a=n<=.5?n*(1+t):n+t-n*t,r=2*n-a;this.r=lo(r,a,e+1/3),this.g=lo(r,a,e),this.b=lo(r,a,e-1/3)}return ht.toWorkingColorSpace(this,s),this}setStyle(e,t=Pt){function n(a){a!==void 0&&parseFloat(a)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let a;const r=s[1],o=s[2];switch(r){case"rgb":case"rgba":if(a=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(a[4]),this.setRGB(Math.min(255,parseInt(a[1],10))/255,Math.min(255,parseInt(a[2],10))/255,Math.min(255,parseInt(a[3],10))/255,t);if(a=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(a[4]),this.setRGB(Math.min(100,parseInt(a[1],10))/100,Math.min(100,parseInt(a[2],10))/100,Math.min(100,parseInt(a[3],10))/100,t);break;case"hsl":case"hsla":if(a=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(a[4]),this.setHSL(parseFloat(a[1])/360,parseFloat(a[2])/100,parseFloat(a[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){const a=s[1],r=a.length;if(r===3)return this.setRGB(parseInt(a.charAt(0),16)/15,parseInt(a.charAt(1),16)/15,parseInt(a.charAt(2),16)/15,t);if(r===6)return this.setHex(parseInt(a,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Pt){const n=Gh[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=ui(e.r),this.g=ui(e.g),this.b=ui(e.b),this}copyLinearToSRGB(e){return this.r=Ps(e.r),this.g=Ps(e.g),this.b=Ps(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Pt){return ht.fromWorkingColorSpace(Yt.copy(this),e),Math.round(jt(Yt.r*255,0,255))*65536+Math.round(jt(Yt.g*255,0,255))*256+Math.round(jt(Yt.b*255,0,255))}getHexString(e=Pt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=ht.workingColorSpace){ht.fromWorkingColorSpace(Yt.copy(this),t);const n=Yt.r,s=Yt.g,a=Yt.b,r=Math.max(n,s,a),o=Math.min(n,s,a);let l,c;const d=(o+r)/2;if(o===r)l=0,c=0;else{const h=r-o;switch(c=d<=.5?h/(r+o):h/(2-r-o),r){case n:l=(s-a)/h+(s<a?6:0);break;case s:l=(a-n)/h+2;break;case a:l=(n-s)/h+4;break}l/=6}return e.h=l,e.s=c,e.l=d,e}getRGB(e,t=ht.workingColorSpace){return ht.fromWorkingColorSpace(Yt.copy(this),t),e.r=Yt.r,e.g=Yt.g,e.b=Yt.b,e}getStyle(e=Pt){ht.fromWorkingColorSpace(Yt.copy(this),e);const t=Yt.r,n=Yt.g,s=Yt.b;return e!==Pt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Mi),this.setHSL(Mi.h+e,Mi.s+t,Mi.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Mi),e.getHSL(Ba);const n=da(Mi.h,Ba.h,t),s=da(Mi.s,Ba.s,t),a=da(Mi.l,Ba.l,t);return this.setHSL(n,s,a),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,s=this.b,a=e.elements;return this.r=a[0]*t+a[3]*n+a[6]*s,this.g=a[1]*t+a[4]*n+a[7]*s,this.b=a[2]*t+a[5]*n+a[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Yt=new $e;$e.NAMES=Gh;let Sp=0;class Li extends Vs{static get type(){return"Material"}get type(){return this.constructor.type}set type(e){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Sp++}),this.uuid=hi(),this.name="",this.blending=Cs,this.side=Ci,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Oo,this.blendDst=Ho,this.blendEquation=$i,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new $e(0,0,0),this.blendAlpha=0,this.depthFunc=Us,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=mc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=as,this.stencilZFail=as,this.stencilZPass=as,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Cs&&(n.blending=this.blending),this.side!==Ci&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Oo&&(n.blendSrc=this.blendSrc),this.blendDst!==Ho&&(n.blendDst=this.blendDst),this.blendEquation!==$i&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Us&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==mc&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==as&&(n.stencilFail=this.stencilFail),this.stencilZFail!==as&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==as&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(a){const r=[];for(const o in a){const l=a[o];delete l.metadata,r.push(l)}return r}if(t){const a=s(e.textures),r=s(e.images);a.length>0&&(n.textures=a),r.length>0&&(n.images=r)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const s=t.length;n=new Array(s);for(let a=0;a!==s;++a)n[a]=t[a].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class Ke extends Li{static get type(){return"MeshBasicMaterial"}constructor(e){super(),this.isMeshBasicMaterial=!0,this.color=new $e(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Yn,this.combine=bh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const Ft=new P,Oa=new he;class Nt{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Sl,this.updateRanges=[],this.gpuType=oi,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,a=this.itemSize;s<a;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Oa.fromBufferAttribute(this,t),Oa.applyMatrix3(e),this.setXY(t,Oa.x,Oa.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Ft.fromBufferAttribute(this,t),Ft.applyMatrix3(e),this.setXYZ(t,Ft.x,Ft.y,Ft.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Ft.fromBufferAttribute(this,t),Ft.applyMatrix4(e),this.setXYZ(t,Ft.x,Ft.y,Ft.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Ft.fromBufferAttribute(this,t),Ft.applyNormalMatrix(e),this.setXYZ(t,Ft.x,Ft.y,Ft.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Ft.fromBufferAttribute(this,t),Ft.transformDirection(e),this.setXYZ(t,Ft.x,Ft.y,Ft.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Ln(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=yt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Ln(t,this.array)),t}setX(e,t){return this.normalized&&(t=yt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Ln(t,this.array)),t}setY(e,t){return this.normalized&&(t=yt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Ln(t,this.array)),t}setZ(e,t){return this.normalized&&(t=yt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Ln(t,this.array)),t}setW(e,t){return this.normalized&&(t=yt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=yt(t,this.array),n=yt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=yt(t,this.array),n=yt(n,this.array),s=yt(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,a){return e*=this.itemSize,this.normalized&&(t=yt(t,this.array),n=yt(n,this.array),s=yt(s,this.array),a=yt(a,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=a,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Sl&&(e.usage=this.usage),e}}class Vh extends Nt{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class $h extends Nt{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class vt extends Nt{constructor(e,t,n){super(new Float32Array(e),t,n)}}let Tp=0;const yn=new Et,co=new Bt,ms=new P,gn=new Ta,Zs=new Ta,Gt=new P;class St extends Vs{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Tp++}),this.uuid=hi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Bh(e)?$h:Vh)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const a=new qe().getNormalMatrix(e);n.applyNormalMatrix(a),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return yn.makeRotationFromQuaternion(e),this.applyMatrix4(yn),this}rotateX(e){return yn.makeRotationX(e),this.applyMatrix4(yn),this}rotateY(e){return yn.makeRotationY(e),this.applyMatrix4(yn),this}rotateZ(e){return yn.makeRotationZ(e),this.applyMatrix4(yn),this}translate(e,t,n){return yn.makeTranslation(e,t,n),this.applyMatrix4(yn),this}scale(e,t,n){return yn.makeScale(e,t,n),this.applyMatrix4(yn),this}lookAt(e){return co.lookAt(e),co.updateMatrix(),this.applyMatrix4(co.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ms).negate(),this.translate(ms.x,ms.y,ms.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const n=[];for(let s=0,a=e.length;s<a;s++){const r=e[s];n.push(r.x,r.y,r.z||0)}this.setAttribute("position",new vt(n,3))}else{for(let n=0,s=t.count;n<s;n++){const a=e[n];t.setXYZ(n,a.x,a.y,a.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ta);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new P(-1/0,-1/0,-1/0),new P(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){const a=t[n];gn.setFromBufferAttribute(a),this.morphTargetsRelative?(Gt.addVectors(this.boundingBox.min,gn.min),this.boundingBox.expandByPoint(Gt),Gt.addVectors(this.boundingBox.max,gn.max),this.boundingBox.expandByPoint(Gt)):(this.boundingBox.expandByPoint(gn.min),this.boundingBox.expandByPoint(gn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ea);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new P,1/0);return}if(e){const n=this.boundingSphere.center;if(gn.setFromBufferAttribute(e),t)for(let a=0,r=t.length;a<r;a++){const o=t[a];Zs.setFromBufferAttribute(o),this.morphTargetsRelative?(Gt.addVectors(gn.min,Zs.min),gn.expandByPoint(Gt),Gt.addVectors(gn.max,Zs.max),gn.expandByPoint(Gt)):(gn.expandByPoint(Zs.min),gn.expandByPoint(Zs.max))}gn.getCenter(n);let s=0;for(let a=0,r=e.count;a<r;a++)Gt.fromBufferAttribute(e,a),s=Math.max(s,n.distanceToSquared(Gt));if(t)for(let a=0,r=t.length;a<r;a++){const o=t[a],l=this.morphTargetsRelative;for(let c=0,d=o.count;c<d;c++)Gt.fromBufferAttribute(o,c),l&&(ms.fromBufferAttribute(e,c),Gt.add(ms)),s=Math.max(s,n.distanceToSquared(Gt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.position,s=t.normal,a=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Nt(new Float32Array(4*n.count),4));const r=this.getAttribute("tangent"),o=[],l=[];for(let R=0;R<n.count;R++)o[R]=new P,l[R]=new P;const c=new P,d=new P,h=new P,u=new he,f=new he,p=new he,_=new P,g=new P;function m(R,M,b){c.fromBufferAttribute(n,R),d.fromBufferAttribute(n,M),h.fromBufferAttribute(n,b),u.fromBufferAttribute(a,R),f.fromBufferAttribute(a,M),p.fromBufferAttribute(a,b),d.sub(c),h.sub(c),f.sub(u),p.sub(u);const I=1/(f.x*p.y-p.x*f.y);isFinite(I)&&(_.copy(d).multiplyScalar(p.y).addScaledVector(h,-f.y).multiplyScalar(I),g.copy(h).multiplyScalar(f.x).addScaledVector(d,-p.x).multiplyScalar(I),o[R].add(_),o[M].add(_),o[b].add(_),l[R].add(g),l[M].add(g),l[b].add(g))}let y=this.groups;y.length===0&&(y=[{start:0,count:e.count}]);for(let R=0,M=y.length;R<M;++R){const b=y[R],I=b.start,L=b.count;for(let U=I,W=I+L;U<W;U+=3)m(e.getX(U+0),e.getX(U+1),e.getX(U+2))}const x=new P,v=new P,C=new P,E=new P;function A(R){C.fromBufferAttribute(s,R),E.copy(C);const M=o[R];x.copy(M),x.sub(C.multiplyScalar(C.dot(M))).normalize(),v.crossVectors(E,M);const I=v.dot(l[R])<0?-1:1;r.setXYZW(R,x.x,x.y,x.z,I)}for(let R=0,M=y.length;R<M;++R){const b=y[R],I=b.start,L=b.count;for(let U=I,W=I+L;U<W;U+=3)A(e.getX(U+0)),A(e.getX(U+1)),A(e.getX(U+2))}}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Nt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let u=0,f=n.count;u<f;u++)n.setXYZ(u,0,0,0);const s=new P,a=new P,r=new P,o=new P,l=new P,c=new P,d=new P,h=new P;if(e)for(let u=0,f=e.count;u<f;u+=3){const p=e.getX(u+0),_=e.getX(u+1),g=e.getX(u+2);s.fromBufferAttribute(t,p),a.fromBufferAttribute(t,_),r.fromBufferAttribute(t,g),d.subVectors(r,a),h.subVectors(s,a),d.cross(h),o.fromBufferAttribute(n,p),l.fromBufferAttribute(n,_),c.fromBufferAttribute(n,g),o.add(d),l.add(d),c.add(d),n.setXYZ(p,o.x,o.y,o.z),n.setXYZ(_,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let u=0,f=t.count;u<f;u+=3)s.fromBufferAttribute(t,u+0),a.fromBufferAttribute(t,u+1),r.fromBufferAttribute(t,u+2),d.subVectors(r,a),h.subVectors(s,a),d.cross(h),n.setXYZ(u+0,d.x,d.y,d.z),n.setXYZ(u+1,d.x,d.y,d.z),n.setXYZ(u+2,d.x,d.y,d.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Gt.fromBufferAttribute(e,t),Gt.normalize(),e.setXYZ(t,Gt.x,Gt.y,Gt.z)}toNonIndexed(){function e(o,l){const c=o.array,d=o.itemSize,h=o.normalized,u=new c.constructor(l.length*d);let f=0,p=0;for(let _=0,g=l.length;_<g;_++){o.isInterleavedBufferAttribute?f=l[_]*o.data.stride+o.offset:f=l[_]*d;for(let m=0;m<d;m++)u[p++]=c[f++]}return new Nt(u,d,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new St,n=this.index.array,s=this.attributes;for(const o in s){const l=s[o],c=e(l,n);t.setAttribute(o,c)}const a=this.morphAttributes;for(const o in a){const l=[],c=a[o];for(let d=0,h=c.length;d<h;d++){const u=c[d],f=e(u,n);l.push(f)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;const r=this.groups;for(let o=0,l=r.length;o<l;o++){const c=r[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){const e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const l in n){const c=n[l];e.data.attributes[l]=c.toJSON(e.data)}const s={};let a=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],d=[];for(let h=0,u=c.length;h<u;h++){const f=c[h];d.push(f.toJSON(e.data))}d.length>0&&(s[l]=d,a=!0)}a&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);const r=this.groups;r.length>0&&(e.data.groups=JSON.parse(JSON.stringify(r)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone(t));const s=e.attributes;for(const c in s){const d=s[c];this.setAttribute(c,d.clone(t))}const a=e.morphAttributes;for(const c in a){const d=[],h=a[c];for(let u=0,f=h.length;u<f;u++)d.push(h[u].clone(t));this.morphAttributes[c]=d}this.morphTargetsRelative=e.morphTargetsRelative;const r=e.groups;for(let c=0,d=r.length;c<d;c++){const h=r[c];this.addGroup(h.start,h.count,h.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Lc=new Et,Ni=new Br,Ha=new Ea,Dc=new P,Ga=new P,Va=new P,$a=new P,ho=new P,Wa=new P,Uc=new P,ja=new P;class ae extends Bt{constructor(e=new St,t=new Ke){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let a=0,r=s.length;a<r;a++){const o=s[a].name||String(a);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=a}}}}getVertexPosition(e,t){const n=this.geometry,s=n.attributes.position,a=n.morphAttributes.position,r=n.morphTargetsRelative;t.fromBufferAttribute(s,e);const o=this.morphTargetInfluences;if(a&&o){Wa.set(0,0,0);for(let l=0,c=a.length;l<c;l++){const d=o[l],h=a[l];d!==0&&(ho.fromBufferAttribute(h,e),r?Wa.addScaledVector(ho,d):Wa.addScaledVector(ho.sub(t),d))}t.add(Wa)}return t}raycast(e,t){const n=this.geometry,s=this.material,a=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ha.copy(n.boundingSphere),Ha.applyMatrix4(a),Ni.copy(e.ray).recast(e.near),!(Ha.containsPoint(Ni.origin)===!1&&(Ni.intersectSphere(Ha,Dc)===null||Ni.origin.distanceToSquared(Dc)>(e.far-e.near)**2))&&(Lc.copy(a).invert(),Ni.copy(e.ray).applyMatrix4(Lc),!(n.boundingBox!==null&&Ni.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Ni)))}_computeIntersections(e,t,n){let s;const a=this.geometry,r=this.material,o=a.index,l=a.attributes.position,c=a.attributes.uv,d=a.attributes.uv1,h=a.attributes.normal,u=a.groups,f=a.drawRange;if(o!==null)if(Array.isArray(r))for(let p=0,_=u.length;p<_;p++){const g=u[p],m=r[g.materialIndex],y=Math.max(g.start,f.start),x=Math.min(o.count,Math.min(g.start+g.count,f.start+f.count));for(let v=y,C=x;v<C;v+=3){const E=o.getX(v),A=o.getX(v+1),R=o.getX(v+2);s=Xa(this,m,e,n,c,d,h,E,A,R),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{const p=Math.max(0,f.start),_=Math.min(o.count,f.start+f.count);for(let g=p,m=_;g<m;g+=3){const y=o.getX(g),x=o.getX(g+1),v=o.getX(g+2);s=Xa(this,r,e,n,c,d,h,y,x,v),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(r))for(let p=0,_=u.length;p<_;p++){const g=u[p],m=r[g.materialIndex],y=Math.max(g.start,f.start),x=Math.min(l.count,Math.min(g.start+g.count,f.start+f.count));for(let v=y,C=x;v<C;v+=3){const E=v,A=v+1,R=v+2;s=Xa(this,m,e,n,c,d,h,E,A,R),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{const p=Math.max(0,f.start),_=Math.min(l.count,f.start+f.count);for(let g=p,m=_;g<m;g+=3){const y=g,x=g+1,v=g+2;s=Xa(this,r,e,n,c,d,h,y,x,v),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}}}function Ep(i,e,t,n,s,a,r,o){let l;if(e.side===un?l=n.intersectTriangle(r,a,s,!0,o):l=n.intersectTriangle(s,a,r,e.side===Ci,o),l===null)return null;ja.copy(o),ja.applyMatrix4(i.matrixWorld);const c=t.ray.origin.distanceTo(ja);return c<t.near||c>t.far?null:{distance:c,point:ja.clone(),object:i}}function Xa(i,e,t,n,s,a,r,o,l,c){i.getVertexPosition(o,Ga),i.getVertexPosition(l,Va),i.getVertexPosition(c,$a);const d=Ep(i,e,t,n,Ga,Va,$a,Uc);if(d){const h=new P;vn.getBarycoord(Uc,Ga,Va,$a,h),s&&(d.uv=vn.getInterpolatedAttribute(s,o,l,c,h,new he)),a&&(d.uv1=vn.getInterpolatedAttribute(a,o,l,c,h,new he)),r&&(d.normal=vn.getInterpolatedAttribute(r,o,l,c,h,new P),d.normal.dot(n.direction)>0&&d.normal.multiplyScalar(-1));const u={a:o,b:l,c,normal:new P,materialIndex:0};vn.getNormal(Ga,Va,$a,u.normal),d.face=u,d.barycoord=h}return d}class ft extends St{constructor(e=1,t=1,n=1,s=1,a=1,r=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:a,depthSegments:r};const o=this;s=Math.floor(s),a=Math.floor(a),r=Math.floor(r);const l=[],c=[],d=[],h=[];let u=0,f=0;p("z","y","x",-1,-1,n,t,e,r,a,0),p("z","y","x",1,-1,n,t,-e,r,a,1),p("x","z","y",1,1,e,n,t,s,r,2),p("x","z","y",1,-1,e,n,-t,s,r,3),p("x","y","z",1,-1,e,t,n,s,a,4),p("x","y","z",-1,-1,e,t,-n,s,a,5),this.setIndex(l),this.setAttribute("position",new vt(c,3)),this.setAttribute("normal",new vt(d,3)),this.setAttribute("uv",new vt(h,2));function p(_,g,m,y,x,v,C,E,A,R,M){const b=v/A,I=C/R,L=v/2,U=C/2,W=E/2,Z=A+1,q=R+1;let se=0,Y=0;const ue=new P;for(let ve=0;ve<q;ve++){const Ie=ve*I-U;for(let Ye=0;Ye<Z;Ye++){const mt=Ye*b-L;ue[_]=mt*y,ue[g]=Ie*x,ue[m]=W,c.push(ue.x,ue.y,ue.z),ue[_]=0,ue[g]=0,ue[m]=E>0?1:-1,d.push(ue.x,ue.y,ue.z),h.push(Ye/A),h.push(1-ve/R),se+=1}}for(let ve=0;ve<R;ve++)for(let Ie=0;Ie<A;Ie++){const Ye=u+Ie+Z*ve,mt=u+Ie+Z*(ve+1),te=u+(Ie+1)+Z*(ve+1),le=u+(Ie+1)+Z*ve;l.push(Ye,mt,le),l.push(mt,te,le),Y+=6}o.addGroup(f,Y,M),f+=Y,u+=se}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ft(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}function Os(i){const e={};for(const t in i){e[t]={};for(const n in i[t]){const s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function an(i){const e={};for(let t=0;t<i.length;t++){const n=Os(i[t]);for(const s in n)e[s]=n[s]}return e}function Ap(i){const e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Wh(i){const e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:ht.workingColorSpace}const xa={clone:Os,merge:an};var Rp=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Cp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class rn extends Li{static get type(){return"ShaderMaterial"}constructor(e){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Rp,this.fragmentShader=Cp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Os(e.uniforms),this.uniformsGroups=Ap(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const s in this.uniforms){const r=this.uniforms[s].value;r&&r.isTexture?t.uniforms[s]={type:"t",value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[s]={type:"c",value:r.getHex()}:r&&r.isVector2?t.uniforms[s]={type:"v2",value:r.toArray()}:r&&r.isVector3?t.uniforms[s]={type:"v3",value:r.toArray()}:r&&r.isVector4?t.uniforms[s]={type:"v4",value:r.toArray()}:r&&r.isMatrix3?t.uniforms[s]={type:"m3",value:r.toArray()}:r&&r.isMatrix4?t.uniforms[s]={type:"m4",value:r.toArray()}:t.uniforms[s]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}}class jh extends Bt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Et,this.projectionMatrix=new Et,this.projectionMatrixInverse=new Et,this.coordinateSystem=li}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const wi=new P,zc=new he,Nc=new he;class Sn extends jh{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=va*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(ks*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return va*2*Math.atan(Math.tan(ks*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){wi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(wi.x,wi.y).multiplyScalar(-e/wi.z),wi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(wi.x,wi.y).multiplyScalar(-e/wi.z)}getViewSize(e,t){return this.getViewBounds(e,zc,Nc),t.subVectors(Nc,zc)}setViewOffset(e,t,n,s,a,r){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=a,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(ks*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,a=-.5*s;const r=this.view;if(this.view!==null&&this.view.enabled){const l=r.fullWidth,c=r.fullHeight;a+=r.offsetX*s/l,t-=r.offsetY*n/c,s*=r.width/l,n*=r.height/c}const o=this.filmOffset;o!==0&&(a+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(a,a+s,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}const gs=-90,_s=1;class Ip extends Bt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new Sn(gs,_s,e,t);s.layers=this.layers,this.add(s);const a=new Sn(gs,_s,e,t);a.layers=this.layers,this.add(a);const r=new Sn(gs,_s,e,t);r.layers=this.layers,this.add(r);const o=new Sn(gs,_s,e,t);o.layers=this.layers,this.add(o);const l=new Sn(gs,_s,e,t);l.layers=this.layers,this.add(l);const c=new Sn(gs,_s,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,s,a,r,o,l]=t;for(const c of t)this.remove(c);if(e===li)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),a.up.set(0,0,-1),a.lookAt(0,1,0),r.up.set(0,0,1),r.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Ar)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),a.up.set(0,0,1),a.lookAt(0,1,0),r.up.set(0,0,-1),r.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[a,r,o,l,c,d]=this.children,h=e.getRenderTarget(),u=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;const _=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,a),e.setRenderTarget(n,1,s),e.render(t,r),e.setRenderTarget(n,2,s),e.render(t,o),e.setRenderTarget(n,3,s),e.render(t,l),e.setRenderTarget(n,4,s),e.render(t,c),n.texture.generateMipmaps=_,e.setRenderTarget(n,5,s),e.render(t,d),e.setRenderTarget(h,u,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}}class Xh extends Xt{constructor(e,t,n,s,a,r,o,l,c,d){e=e!==void 0?e:[],t=t!==void 0?t:zs,super(e,t,n,s,a,r,o,l,c,d),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class kp extends Bn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new Xh(s,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:dn}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new ft(5,5,5),a=new rn({name:"CubemapFromEquirect",uniforms:Os(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:un,blending:ci});a.uniforms.tEquirect.value=t;const r=new ae(s,a),o=t.minFilter;return t.minFilter===jn&&(t.minFilter=dn),new Ip(1,10,this).update(e,r),t.minFilter=o,r.geometry.dispose(),r.material.dispose(),this}clear(e,t,n,s){const a=e.getRenderTarget();for(let r=0;r<6;r++)e.setRenderTarget(this,r),e.clear(t,n,s);e.setRenderTarget(a)}}const uo=new P,Pp=new P,Lp=new qe;class Gi{constructor(e=new P(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const s=uo.subVectors(n,t).cross(Pp.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){const n=e.delta(uo),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const a=-(e.start.dot(this.normal)+this.constant)/s;return a<0||a>1?null:t.copy(e.start).addScaledVector(n,a)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||Lp.getNormalMatrix(e),s=this.coplanarPoint(uo).applyMatrix4(e),a=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(a),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Fi=new Ea,qa=new P;class Vl{constructor(e=new Gi,t=new Gi,n=new Gi,s=new Gi,a=new Gi,r=new Gi){this.planes=[e,t,n,s,a,r]}set(e,t,n,s,a,r){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(a),o[5].copy(r),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=li){const n=this.planes,s=e.elements,a=s[0],r=s[1],o=s[2],l=s[3],c=s[4],d=s[5],h=s[6],u=s[7],f=s[8],p=s[9],_=s[10],g=s[11],m=s[12],y=s[13],x=s[14],v=s[15];if(n[0].setComponents(l-a,u-c,g-f,v-m).normalize(),n[1].setComponents(l+a,u+c,g+f,v+m).normalize(),n[2].setComponents(l+r,u+d,g+p,v+y).normalize(),n[3].setComponents(l-r,u-d,g-p,v-y).normalize(),n[4].setComponents(l-o,u-h,g-_,v-x).normalize(),t===li)n[5].setComponents(l+o,u+h,g+_,v+x).normalize();else if(t===Ar)n[5].setComponents(o,h,_,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Fi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Fi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Fi)}intersectsSprite(e){return Fi.center.set(0,0,0),Fi.radius=.7071067811865476,Fi.applyMatrix4(e.matrixWorld),this.intersectsSphere(Fi)}intersectsSphere(e){const t=this.planes,n=e.center,s=-e.radius;for(let a=0;a<6;a++)if(t[a].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const s=t[n];if(qa.x=s.normal.x>0?e.max.x:e.min.x,qa.y=s.normal.y>0?e.max.y:e.min.y,qa.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(qa)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function qh(){let i=null,e=!1,t=null,n=null;function s(a,r){t(a,r),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(a){t=a},setContext:function(a){i=a}}}function Dp(i){const e=new WeakMap;function t(o,l){const c=o.array,d=o.usage,h=c.byteLength,u=i.createBuffer();i.bindBuffer(l,u),i.bufferData(l,c,d),o.onUploadCallback();let f;if(c instanceof Float32Array)f=i.FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=i.SHORT;else if(c instanceof Uint32Array)f=i.UNSIGNED_INT;else if(c instanceof Int32Array)f=i.INT;else if(c instanceof Int8Array)f=i.BYTE;else if(c instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:u,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:h}}function n(o,l,c){const d=l.array,h=l.updateRanges;if(i.bindBuffer(c,o),h.length===0)i.bufferSubData(c,0,d);else{h.sort((f,p)=>f.start-p.start);let u=0;for(let f=1;f<h.length;f++){const p=h[u],_=h[f];_.start<=p.start+p.count+1?p.count=Math.max(p.count,_.start+_.count-p.start):(++u,h[u]=_)}h.length=u+1;for(let f=0,p=h.length;f<p;f++){const _=h[f];i.bufferSubData(c,_.start*d.BYTES_PER_ELEMENT,d,_.start,_.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function a(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=e.get(o);l&&(i.deleteBuffer(l.buffer),e.delete(o))}function r(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const d=e.get(o);(!d||d.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:s,remove:a,update:r}}class Vt extends St{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};const a=e/2,r=t/2,o=Math.floor(n),l=Math.floor(s),c=o+1,d=l+1,h=e/o,u=t/l,f=[],p=[],_=[],g=[];for(let m=0;m<d;m++){const y=m*u-r;for(let x=0;x<c;x++){const v=x*h-a;p.push(v,-y,0),_.push(0,0,1),g.push(x/o),g.push(1-m/l)}}for(let m=0;m<l;m++)for(let y=0;y<o;y++){const x=y+c*m,v=y+c*(m+1),C=y+1+c*(m+1),E=y+1+c*m;f.push(x,v,E),f.push(v,C,E)}this.setIndex(f),this.setAttribute("position",new vt(p,3)),this.setAttribute("normal",new vt(_,3)),this.setAttribute("uv",new vt(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Vt(e.width,e.height,e.widthSegments,e.heightSegments)}}var Up=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,zp=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Np=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Fp=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Bp=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Op=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Hp=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Gp=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Vp=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,$p=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Wp=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,jp=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Xp=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,qp=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Yp=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Jp=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Zp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Kp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Qp=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,em=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,tm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,nm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,im=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,sm=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,am=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,rm=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,om=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,lm=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,cm=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,dm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,hm="gl_FragColor = linearToOutputTexel( gl_FragColor );",um=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,fm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,pm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,mm=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,gm=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,_m=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,vm=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,bm=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,xm=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,ym=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Mm=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,wm=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Sm=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Tm=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Em=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Am=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Rm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Cm=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Im=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,km=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Pm=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Lm=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Dm=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Um=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,zm=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Nm=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Fm=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Bm=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Om=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Hm=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Gm=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Vm=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,$m=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Wm=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,jm=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Xm=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,qm=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Ym=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Jm=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Zm=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Km=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Qm=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,eg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,tg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,ng=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,ig=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,sg=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,ag=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,rg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,og=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,lg=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,cg=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,dg=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,hg=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,ug=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,fg=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,pg=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,mg=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,gg=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,_g=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,vg=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,bg=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,xg=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,yg=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Mg=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,wg=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Sg=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Tg=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Eg=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Ag=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Rg=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Cg=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Ig=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,kg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Pg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Lg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Dg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Ug=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,zg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ng=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Fg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Bg=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Og=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Hg=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Gg=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Vg=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,$g=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Wg=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,jg=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Xg=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,qg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Yg=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Jg=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Zg=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Kg=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Qg=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,e0=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,t0=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,n0=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,i0=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,s0=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,a0=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,r0=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,o0=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,l0=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,c0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,d0=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,h0=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,u0=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,f0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Ze={alphahash_fragment:Up,alphahash_pars_fragment:zp,alphamap_fragment:Np,alphamap_pars_fragment:Fp,alphatest_fragment:Bp,alphatest_pars_fragment:Op,aomap_fragment:Hp,aomap_pars_fragment:Gp,batching_pars_vertex:Vp,batching_vertex:$p,begin_vertex:Wp,beginnormal_vertex:jp,bsdfs:Xp,iridescence_fragment:qp,bumpmap_pars_fragment:Yp,clipping_planes_fragment:Jp,clipping_planes_pars_fragment:Zp,clipping_planes_pars_vertex:Kp,clipping_planes_vertex:Qp,color_fragment:em,color_pars_fragment:tm,color_pars_vertex:nm,color_vertex:im,common:sm,cube_uv_reflection_fragment:am,defaultnormal_vertex:rm,displacementmap_pars_vertex:om,displacementmap_vertex:lm,emissivemap_fragment:cm,emissivemap_pars_fragment:dm,colorspace_fragment:hm,colorspace_pars_fragment:um,envmap_fragment:fm,envmap_common_pars_fragment:pm,envmap_pars_fragment:mm,envmap_pars_vertex:gm,envmap_physical_pars_fragment:Am,envmap_vertex:_m,fog_vertex:vm,fog_pars_vertex:bm,fog_fragment:xm,fog_pars_fragment:ym,gradientmap_pars_fragment:Mm,lightmap_pars_fragment:wm,lights_lambert_fragment:Sm,lights_lambert_pars_fragment:Tm,lights_pars_begin:Em,lights_toon_fragment:Rm,lights_toon_pars_fragment:Cm,lights_phong_fragment:Im,lights_phong_pars_fragment:km,lights_physical_fragment:Pm,lights_physical_pars_fragment:Lm,lights_fragment_begin:Dm,lights_fragment_maps:Um,lights_fragment_end:zm,logdepthbuf_fragment:Nm,logdepthbuf_pars_fragment:Fm,logdepthbuf_pars_vertex:Bm,logdepthbuf_vertex:Om,map_fragment:Hm,map_pars_fragment:Gm,map_particle_fragment:Vm,map_particle_pars_fragment:$m,metalnessmap_fragment:Wm,metalnessmap_pars_fragment:jm,morphinstance_vertex:Xm,morphcolor_vertex:qm,morphnormal_vertex:Ym,morphtarget_pars_vertex:Jm,morphtarget_vertex:Zm,normal_fragment_begin:Km,normal_fragment_maps:Qm,normal_pars_fragment:eg,normal_pars_vertex:tg,normal_vertex:ng,normalmap_pars_fragment:ig,clearcoat_normal_fragment_begin:sg,clearcoat_normal_fragment_maps:ag,clearcoat_pars_fragment:rg,iridescence_pars_fragment:og,opaque_fragment:lg,packing:cg,premultiplied_alpha_fragment:dg,project_vertex:hg,dithering_fragment:ug,dithering_pars_fragment:fg,roughnessmap_fragment:pg,roughnessmap_pars_fragment:mg,shadowmap_pars_fragment:gg,shadowmap_pars_vertex:_g,shadowmap_vertex:vg,shadowmask_pars_fragment:bg,skinbase_vertex:xg,skinning_pars_vertex:yg,skinning_vertex:Mg,skinnormal_vertex:wg,specularmap_fragment:Sg,specularmap_pars_fragment:Tg,tonemapping_fragment:Eg,tonemapping_pars_fragment:Ag,transmission_fragment:Rg,transmission_pars_fragment:Cg,uv_pars_fragment:Ig,uv_pars_vertex:kg,uv_vertex:Pg,worldpos_vertex:Lg,background_vert:Dg,background_frag:Ug,backgroundCube_vert:zg,backgroundCube_frag:Ng,cube_vert:Fg,cube_frag:Bg,depth_vert:Og,depth_frag:Hg,distanceRGBA_vert:Gg,distanceRGBA_frag:Vg,equirect_vert:$g,equirect_frag:Wg,linedashed_vert:jg,linedashed_frag:Xg,meshbasic_vert:qg,meshbasic_frag:Yg,meshlambert_vert:Jg,meshlambert_frag:Zg,meshmatcap_vert:Kg,meshmatcap_frag:Qg,meshnormal_vert:e0,meshnormal_frag:t0,meshphong_vert:n0,meshphong_frag:i0,meshphysical_vert:s0,meshphysical_frag:a0,meshtoon_vert:r0,meshtoon_frag:o0,points_vert:l0,points_frag:c0,shadow_vert:d0,shadow_frag:h0,sprite_vert:u0,sprite_frag:f0},me={common:{diffuse:{value:new $e(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new qe},alphaMap:{value:null},alphaMapTransform:{value:new qe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new qe}},envmap:{envMap:{value:null},envMapRotation:{value:new qe},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new qe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new qe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new qe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new qe},normalScale:{value:new he(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new qe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new qe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new qe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new qe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new $e(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new $e(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new qe},alphaTest:{value:0},uvTransform:{value:new qe}},sprite:{diffuse:{value:new $e(16777215)},opacity:{value:1},center:{value:new he(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new qe},alphaMap:{value:null},alphaMapTransform:{value:new qe},alphaTest:{value:0}}},Wn={basic:{uniforms:an([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.fog]),vertexShader:Ze.meshbasic_vert,fragmentShader:Ze.meshbasic_frag},lambert:{uniforms:an([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.fog,me.lights,{emissive:{value:new $e(0)}}]),vertexShader:Ze.meshlambert_vert,fragmentShader:Ze.meshlambert_frag},phong:{uniforms:an([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.fog,me.lights,{emissive:{value:new $e(0)},specular:{value:new $e(1118481)},shininess:{value:30}}]),vertexShader:Ze.meshphong_vert,fragmentShader:Ze.meshphong_frag},standard:{uniforms:an([me.common,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.roughnessmap,me.metalnessmap,me.fog,me.lights,{emissive:{value:new $e(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ze.meshphysical_vert,fragmentShader:Ze.meshphysical_frag},toon:{uniforms:an([me.common,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.gradientmap,me.fog,me.lights,{emissive:{value:new $e(0)}}]),vertexShader:Ze.meshtoon_vert,fragmentShader:Ze.meshtoon_frag},matcap:{uniforms:an([me.common,me.bumpmap,me.normalmap,me.displacementmap,me.fog,{matcap:{value:null}}]),vertexShader:Ze.meshmatcap_vert,fragmentShader:Ze.meshmatcap_frag},points:{uniforms:an([me.points,me.fog]),vertexShader:Ze.points_vert,fragmentShader:Ze.points_frag},dashed:{uniforms:an([me.common,me.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ze.linedashed_vert,fragmentShader:Ze.linedashed_frag},depth:{uniforms:an([me.common,me.displacementmap]),vertexShader:Ze.depth_vert,fragmentShader:Ze.depth_frag},normal:{uniforms:an([me.common,me.bumpmap,me.normalmap,me.displacementmap,{opacity:{value:1}}]),vertexShader:Ze.meshnormal_vert,fragmentShader:Ze.meshnormal_frag},sprite:{uniforms:an([me.sprite,me.fog]),vertexShader:Ze.sprite_vert,fragmentShader:Ze.sprite_frag},background:{uniforms:{uvTransform:{value:new qe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ze.background_vert,fragmentShader:Ze.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new qe}},vertexShader:Ze.backgroundCube_vert,fragmentShader:Ze.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ze.cube_vert,fragmentShader:Ze.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ze.equirect_vert,fragmentShader:Ze.equirect_frag},distanceRGBA:{uniforms:an([me.common,me.displacementmap,{referencePosition:{value:new P},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ze.distanceRGBA_vert,fragmentShader:Ze.distanceRGBA_frag},shadow:{uniforms:an([me.lights,me.fog,{color:{value:new $e(0)},opacity:{value:1}}]),vertexShader:Ze.shadow_vert,fragmentShader:Ze.shadow_frag}};Wn.physical={uniforms:an([Wn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new qe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new qe},clearcoatNormalScale:{value:new he(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new qe},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new qe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new qe},sheen:{value:0},sheenColor:{value:new $e(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new qe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new qe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new qe},transmissionSamplerSize:{value:new he},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new qe},attenuationDistance:{value:0},attenuationColor:{value:new $e(0)},specularColor:{value:new $e(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new qe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new qe},anisotropyVector:{value:new he},anisotropyMap:{value:null},anisotropyMapTransform:{value:new qe}}]),vertexShader:Ze.meshphysical_vert,fragmentShader:Ze.meshphysical_frag};const Ya={r:0,b:0,g:0},Bi=new Yn,p0=new Et;function m0(i,e,t,n,s,a,r){const o=new $e(0);let l=a===!0?0:1,c,d,h=null,u=0,f=null;function p(y){let x=y.isScene===!0?y.background:null;return x&&x.isTexture&&(x=(y.backgroundBlurriness>0?t:e).get(x)),x}function _(y){let x=!1;const v=p(y);v===null?m(o,l):v&&v.isColor&&(m(v,1),x=!0);const C=i.xr.getEnvironmentBlendMode();C==="additive"?n.buffers.color.setClear(0,0,0,1,r):C==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,r),(i.autoClear||x)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function g(y,x){const v=p(x);v&&(v.isCubeTexture||v.mapping===Nr)?(d===void 0&&(d=new ae(new ft(1,1,1),new rn({name:"BackgroundCubeMaterial",uniforms:Os(Wn.backgroundCube.uniforms),vertexShader:Wn.backgroundCube.vertexShader,fragmentShader:Wn.backgroundCube.fragmentShader,side:un,depthTest:!1,depthWrite:!1,fog:!1})),d.geometry.deleteAttribute("normal"),d.geometry.deleteAttribute("uv"),d.onBeforeRender=function(C,E,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(d.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(d)),Bi.copy(x.backgroundRotation),Bi.x*=-1,Bi.y*=-1,Bi.z*=-1,v.isCubeTexture&&v.isRenderTargetTexture===!1&&(Bi.y*=-1,Bi.z*=-1),d.material.uniforms.envMap.value=v,d.material.uniforms.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,d.material.uniforms.backgroundBlurriness.value=x.backgroundBlurriness,d.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,d.material.uniforms.backgroundRotation.value.setFromMatrix4(p0.makeRotationFromEuler(Bi)),d.material.toneMapped=ht.getTransfer(v.colorSpace)!==xt,(h!==v||u!==v.version||f!==i.toneMapping)&&(d.material.needsUpdate=!0,h=v,u=v.version,f=i.toneMapping),d.layers.enableAll(),y.unshift(d,d.geometry,d.material,0,0,null)):v&&v.isTexture&&(c===void 0&&(c=new ae(new Vt(2,2),new rn({name:"BackgroundMaterial",uniforms:Os(Wn.background.uniforms),vertexShader:Wn.background.vertexShader,fragmentShader:Wn.background.fragmentShader,side:Ci,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=v,c.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,c.material.toneMapped=ht.getTransfer(v.colorSpace)!==xt,v.matrixAutoUpdate===!0&&v.updateMatrix(),c.material.uniforms.uvTransform.value.copy(v.matrix),(h!==v||u!==v.version||f!==i.toneMapping)&&(c.material.needsUpdate=!0,h=v,u=v.version,f=i.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null))}function m(y,x){y.getRGB(Ya,Wh(i)),n.buffers.color.setClear(Ya.r,Ya.g,Ya.b,x,r)}return{getClearColor:function(){return o},setClearColor:function(y,x=1){o.set(y),l=x,m(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(y){l=y,m(o,l)},render:_,addToRenderList:g}}function g0(i,e){const t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=u(null);let a=s,r=!1;function o(b,I,L,U,W){let Z=!1;const q=h(U,L,I);a!==q&&(a=q,c(a.object)),Z=f(b,U,L,W),Z&&p(b,U,L,W),W!==null&&e.update(W,i.ELEMENT_ARRAY_BUFFER),(Z||r)&&(r=!1,v(b,I,L,U),W!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(W).buffer))}function l(){return i.createVertexArray()}function c(b){return i.bindVertexArray(b)}function d(b){return i.deleteVertexArray(b)}function h(b,I,L){const U=L.wireframe===!0;let W=n[b.id];W===void 0&&(W={},n[b.id]=W);let Z=W[I.id];Z===void 0&&(Z={},W[I.id]=Z);let q=Z[U];return q===void 0&&(q=u(l()),Z[U]=q),q}function u(b){const I=[],L=[],U=[];for(let W=0;W<t;W++)I[W]=0,L[W]=0,U[W]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:I,enabledAttributes:L,attributeDivisors:U,object:b,attributes:{},index:null}}function f(b,I,L,U){const W=a.attributes,Z=I.attributes;let q=0;const se=L.getAttributes();for(const Y in se)if(se[Y].location>=0){const ve=W[Y];let Ie=Z[Y];if(Ie===void 0&&(Y==="instanceMatrix"&&b.instanceMatrix&&(Ie=b.instanceMatrix),Y==="instanceColor"&&b.instanceColor&&(Ie=b.instanceColor)),ve===void 0||ve.attribute!==Ie||Ie&&ve.data!==Ie.data)return!0;q++}return a.attributesNum!==q||a.index!==U}function p(b,I,L,U){const W={},Z=I.attributes;let q=0;const se=L.getAttributes();for(const Y in se)if(se[Y].location>=0){let ve=Z[Y];ve===void 0&&(Y==="instanceMatrix"&&b.instanceMatrix&&(ve=b.instanceMatrix),Y==="instanceColor"&&b.instanceColor&&(ve=b.instanceColor));const Ie={};Ie.attribute=ve,ve&&ve.data&&(Ie.data=ve.data),W[Y]=Ie,q++}a.attributes=W,a.attributesNum=q,a.index=U}function _(){const b=a.newAttributes;for(let I=0,L=b.length;I<L;I++)b[I]=0}function g(b){m(b,0)}function m(b,I){const L=a.newAttributes,U=a.enabledAttributes,W=a.attributeDivisors;L[b]=1,U[b]===0&&(i.enableVertexAttribArray(b),U[b]=1),W[b]!==I&&(i.vertexAttribDivisor(b,I),W[b]=I)}function y(){const b=a.newAttributes,I=a.enabledAttributes;for(let L=0,U=I.length;L<U;L++)I[L]!==b[L]&&(i.disableVertexAttribArray(L),I[L]=0)}function x(b,I,L,U,W,Z,q){q===!0?i.vertexAttribIPointer(b,I,L,W,Z):i.vertexAttribPointer(b,I,L,U,W,Z)}function v(b,I,L,U){_();const W=U.attributes,Z=L.getAttributes(),q=I.defaultAttributeValues;for(const se in Z){const Y=Z[se];if(Y.location>=0){let ue=W[se];if(ue===void 0&&(se==="instanceMatrix"&&b.instanceMatrix&&(ue=b.instanceMatrix),se==="instanceColor"&&b.instanceColor&&(ue=b.instanceColor)),ue!==void 0){const ve=ue.normalized,Ie=ue.itemSize,Ye=e.get(ue);if(Ye===void 0)continue;const mt=Ye.buffer,te=Ye.type,le=Ye.bytesPerElement,Te=te===i.INT||te===i.UNSIGNED_INT||ue.gpuType===Ul;if(ue.isInterleavedBufferAttribute){const ge=ue.data,Be=ge.stride,Ve=ue.offset;if(ge.isInstancedInterleavedBuffer){for(let Je=0;Je<Y.locationSize;Je++)m(Y.location+Je,ge.meshPerAttribute);b.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=ge.meshPerAttribute*ge.count)}else for(let Je=0;Je<Y.locationSize;Je++)g(Y.location+Je);i.bindBuffer(i.ARRAY_BUFFER,mt);for(let Je=0;Je<Y.locationSize;Je++)x(Y.location+Je,Ie/Y.locationSize,te,ve,Be*le,(Ve+Ie/Y.locationSize*Je)*le,Te)}else{if(ue.isInstancedBufferAttribute){for(let ge=0;ge<Y.locationSize;ge++)m(Y.location+ge,ue.meshPerAttribute);b.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=ue.meshPerAttribute*ue.count)}else for(let ge=0;ge<Y.locationSize;ge++)g(Y.location+ge);i.bindBuffer(i.ARRAY_BUFFER,mt);for(let ge=0;ge<Y.locationSize;ge++)x(Y.location+ge,Ie/Y.locationSize,te,ve,Ie*le,Ie/Y.locationSize*ge*le,Te)}}else if(q!==void 0){const ve=q[se];if(ve!==void 0)switch(ve.length){case 2:i.vertexAttrib2fv(Y.location,ve);break;case 3:i.vertexAttrib3fv(Y.location,ve);break;case 4:i.vertexAttrib4fv(Y.location,ve);break;default:i.vertexAttrib1fv(Y.location,ve)}}}}y()}function C(){R();for(const b in n){const I=n[b];for(const L in I){const U=I[L];for(const W in U)d(U[W].object),delete U[W];delete I[L]}delete n[b]}}function E(b){if(n[b.id]===void 0)return;const I=n[b.id];for(const L in I){const U=I[L];for(const W in U)d(U[W].object),delete U[W];delete I[L]}delete n[b.id]}function A(b){for(const I in n){const L=n[I];if(L[b.id]===void 0)continue;const U=L[b.id];for(const W in U)d(U[W].object),delete U[W];delete L[b.id]}}function R(){M(),r=!0,a!==s&&(a=s,c(a.object))}function M(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:R,resetDefaultState:M,dispose:C,releaseStatesOfGeometry:E,releaseStatesOfProgram:A,initAttributes:_,enableAttribute:g,disableUnusedAttributes:y}}function _0(i,e,t){let n;function s(c){n=c}function a(c,d){i.drawArrays(n,c,d),t.update(d,n,1)}function r(c,d,h){h!==0&&(i.drawArraysInstanced(n,c,d,h),t.update(d,n,h))}function o(c,d,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,d,0,h);let f=0;for(let p=0;p<h;p++)f+=d[p];t.update(f,n,1)}function l(c,d,h,u){if(h===0)return;const f=e.get("WEBGL_multi_draw");if(f===null)for(let p=0;p<c.length;p++)r(c[p],d[p],u[p]);else{f.multiDrawArraysInstancedWEBGL(n,c,0,d,0,u,0,h);let p=0;for(let _=0;_<h;_++)p+=d[_]*u[_];t.update(p,n,1)}}this.setMode=s,this.render=a,this.renderInstances=r,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function v0(i,e,t,n){let s;function a(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){const A=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function r(A){return!(A!==Un&&n.convert(A)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(A){const R=A===di&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(A!==pi&&n.convert(A)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&A!==oi&&!R)}function l(A){if(A==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp";const d=l(c);d!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",d,"instead."),c=d);const h=t.logarithmicDepthBuffer===!0,u=t.reverseDepthBuffer===!0&&e.has("EXT_clip_control"),f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),m=i.getParameter(i.MAX_VERTEX_ATTRIBS),y=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),x=i.getParameter(i.MAX_VARYING_VECTORS),v=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),C=p>0,E=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:l,textureFormatReadable:r,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:h,reverseDepthBuffer:u,maxTextures:f,maxVertexTextures:p,maxTextureSize:_,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:y,maxVaryings:x,maxFragmentUniforms:v,vertexTextures:C,maxSamples:E}}function b0(i){const e=this;let t=null,n=0,s=!1,a=!1;const r=new Gi,o=new qe,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,u){const f=h.length!==0||u||n!==0||s;return s=u,n=h.length,f},this.beginShadows=function(){a=!0,d(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(h,u){t=d(h,u,0)},this.setState=function(h,u,f){const p=h.clippingPlanes,_=h.clipIntersection,g=h.clipShadows,m=i.get(h);if(!s||p===null||p.length===0||a&&!g)a?d(null):c();else{const y=a?0:n,x=y*4;let v=m.clippingState||null;l.value=v,v=d(p,u,x,f);for(let C=0;C!==x;++C)v[C]=t[C];m.clippingState=v,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function d(h,u,f,p){const _=h!==null?h.length:0;let g=null;if(_!==0){if(g=l.value,p!==!0||g===null){const m=f+_*4,y=u.matrixWorldInverse;o.getNormalMatrix(y),(g===null||g.length<m)&&(g=new Float32Array(m));for(let x=0,v=f;x!==_;++x,v+=4)r.copy(h[x]).applyMatrix4(y,o),r.normal.toArray(g,v),g[v+3]=r.constant}l.value=g,l.needsUpdate=!0}return e.numPlanes=_,e.numIntersection=0,g}}function x0(i){let e=new WeakMap;function t(r,o){return o===Yo?r.mapping=zs:o===Jo&&(r.mapping=Ns),r}function n(r){if(r&&r.isTexture){const o=r.mapping;if(o===Yo||o===Jo)if(e.has(r)){const l=e.get(r).texture;return t(l,r.mapping)}else{const l=r.image;if(l&&l.height>0){const c=new kp(l.height);return c.fromEquirectangularTexture(i,r),e.set(r,c),r.addEventListener("dispose",s),t(c.texture,r.mapping)}else return null}}return r}function s(r){const o=r.target;o.removeEventListener("dispose",s);const l=e.get(o);l!==void 0&&(e.delete(o),l.dispose())}function a(){e=new WeakMap}return{get:n,dispose:a}}class Or extends jh{constructor(e=-1,t=1,n=1,s=-1,a=.1,r=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=a,this.far=r,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,a,r){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=a,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let a=n-e,r=n+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,d=(this.top-this.bottom)/this.view.fullHeight/this.zoom;a+=c*this.view.offsetX,r=a+c*this.view.width,o-=d*this.view.offsetY,l=o-d*this.view.height}this.projectionMatrix.makeOrthographic(a,r,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}const Es=4,Fc=[.125,.215,.35,.446,.526,.582],Wi=20,fo=new Or,Bc=new $e;let po=null,mo=0,go=0,_o=!1;const Vi=(1+Math.sqrt(5))/2,vs=1/Vi,Oc=[new P(-Vi,vs,0),new P(Vi,vs,0),new P(-vs,0,Vi),new P(vs,0,Vi),new P(0,Vi,-vs),new P(0,Vi,vs),new P(-1,1,-1),new P(1,1,-1),new P(-1,1,1),new P(1,1,1)];class Hc{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100){po=this._renderer.getRenderTarget(),mo=this._renderer.getActiveCubeFace(),go=this._renderer.getActiveMipmapLevel(),_o=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const a=this._allocateTargets();return a.depthBuffer=!0,this._sceneToCubeUV(e,n,s,a),t>0&&this._blur(a,0,0,t),this._applyPMREM(a),this._cleanup(a),a}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=$c(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Vc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(po,mo,go),this._renderer.xr.enabled=_o,e.scissorTest=!1,Ja(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===zs||e.mapping===Ns?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),po=this._renderer.getRenderTarget(),mo=this._renderer.getActiveCubeFace(),go=this._renderer.getActiveMipmapLevel(),_o=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:dn,minFilter:dn,generateMipmaps:!1,type:di,format:Un,colorSpace:Gs,depthBuffer:!1},s=Gc(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Gc(e,t,n);const{_lodMax:a}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=y0(a)),this._blurMaterial=M0(a,e,t)}return s}_compileMaterial(e){const t=new ae(this._lodPlanes[0],e);this._renderer.compile(t,fo)}_sceneToCubeUV(e,t,n,s){const o=new Sn(90,1,t,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],d=this._renderer,h=d.autoClear,u=d.toneMapping;d.getClearColor(Bc),d.toneMapping=Ri,d.autoClear=!1;const f=new Ke({name:"PMREM.Background",side:un,depthWrite:!1,depthTest:!1}),p=new ae(new ft,f);let _=!1;const g=e.background;g?g.isColor&&(f.color.copy(g),e.background=null,_=!0):(f.color.copy(Bc),_=!0);for(let m=0;m<6;m++){const y=m%3;y===0?(o.up.set(0,l[m],0),o.lookAt(c[m],0,0)):y===1?(o.up.set(0,0,l[m]),o.lookAt(0,c[m],0)):(o.up.set(0,l[m],0),o.lookAt(0,0,c[m]));const x=this._cubeSize;Ja(s,y*x,m>2?x:0,x,x),d.setRenderTarget(s),_&&d.render(p,o),d.render(e,o)}p.geometry.dispose(),p.material.dispose(),d.toneMapping=u,d.autoClear=h,e.background=g}_textureToCubeUV(e,t){const n=this._renderer,s=e.mapping===zs||e.mapping===Ns;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=$c()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Vc());const a=s?this._cubemapMaterial:this._equirectMaterial,r=new ae(this._lodPlanes[0],a),o=a.uniforms;o.envMap.value=e;const l=this._cubeSize;Ja(t,0,0,3*l,2*l),n.setRenderTarget(t),n.render(r,fo)}_applyPMREM(e){const t=this._renderer,n=t.autoClear;t.autoClear=!1;const s=this._lodPlanes.length;for(let a=1;a<s;a++){const r=Math.sqrt(this._sigmas[a]*this._sigmas[a]-this._sigmas[a-1]*this._sigmas[a-1]),o=Oc[(s-a-1)%Oc.length];this._blur(e,a-1,a,r,o)}t.autoClear=n}_blur(e,t,n,s,a){const r=this._pingPongRenderTarget;this._halfBlur(e,r,t,n,s,"latitudinal",a),this._halfBlur(r,e,n,n,s,"longitudinal",a)}_halfBlur(e,t,n,s,a,r,o){const l=this._renderer,c=this._blurMaterial;r!=="latitudinal"&&r!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const d=3,h=new ae(this._lodPlanes[s],c),u=c.uniforms,f=this._sizeLods[n]-1,p=isFinite(a)?Math.PI/(2*f):2*Math.PI/(2*Wi-1),_=a/p,g=isFinite(a)?1+Math.floor(d*_):Wi;g>Wi&&console.warn(`sigmaRadians, ${a}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${Wi}`);const m=[];let y=0;for(let A=0;A<Wi;++A){const R=A/_,M=Math.exp(-R*R/2);m.push(M),A===0?y+=M:A<g&&(y+=2*M)}for(let A=0;A<m.length;A++)m[A]=m[A]/y;u.envMap.value=e.texture,u.samples.value=g,u.weights.value=m,u.latitudinal.value=r==="latitudinal",o&&(u.poleAxis.value=o);const{_lodMax:x}=this;u.dTheta.value=p,u.mipInt.value=x-n;const v=this._sizeLods[s],C=3*v*(s>x-Es?s-x+Es:0),E=4*(this._cubeSize-v);Ja(t,C,E,3*v,2*v),l.setRenderTarget(t),l.render(h,fo)}}function y0(i){const e=[],t=[],n=[];let s=i;const a=i-Es+1+Fc.length;for(let r=0;r<a;r++){const o=Math.pow(2,s);t.push(o);let l=1/o;r>i-Es?l=Fc[r-i+Es-1]:r===0&&(l=0),n.push(l);const c=1/(o-2),d=-c,h=1+c,u=[d,d,h,d,h,h,d,d,h,h,d,h],f=6,p=6,_=3,g=2,m=1,y=new Float32Array(_*p*f),x=new Float32Array(g*p*f),v=new Float32Array(m*p*f);for(let E=0;E<f;E++){const A=E%3*2/3-1,R=E>2?0:-1,M=[A,R,0,A+2/3,R,0,A+2/3,R+1,0,A,R,0,A+2/3,R+1,0,A,R+1,0];y.set(M,_*p*E),x.set(u,g*p*E);const b=[E,E,E,E,E,E];v.set(b,m*p*E)}const C=new St;C.setAttribute("position",new Nt(y,_)),C.setAttribute("uv",new Nt(x,g)),C.setAttribute("faceIndex",new Nt(v,m)),e.push(C),s>Es&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function Gc(i,e,t){const n=new Bn(i,e,t);return n.texture.mapping=Nr,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Ja(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function M0(i,e,t){const n=new Float32Array(Wi),s=new P(0,1,0);return new rn({name:"SphericalGaussianBlur",defines:{n:Wi,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:$l(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:ci,depthTest:!1,depthWrite:!1})}function Vc(){return new rn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:$l(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:ci,depthTest:!1,depthWrite:!1})}function $c(){return new rn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:$l(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:ci,depthTest:!1,depthWrite:!1})}function $l(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function w0(i){let e=new WeakMap,t=null;function n(o){if(o&&o.isTexture){const l=o.mapping,c=l===Yo||l===Jo,d=l===zs||l===Ns;if(c||d){let h=e.get(o);const u=h!==void 0?h.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==u)return t===null&&(t=new Hc(i)),h=c?t.fromEquirectangular(o,h):t.fromCubemap(o,h),h.texture.pmremVersion=o.pmremVersion,e.set(o,h),h.texture;if(h!==void 0)return h.texture;{const f=o.image;return c&&f&&f.height>0||d&&f&&s(f)?(t===null&&(t=new Hc(i)),h=c?t.fromEquirectangular(o):t.fromCubemap(o),h.texture.pmremVersion=o.pmremVersion,e.set(o,h),o.addEventListener("dispose",a),h.texture):null}}}return o}function s(o){let l=0;const c=6;for(let d=0;d<c;d++)o[d]!==void 0&&l++;return l===c}function a(o){const l=o.target;l.removeEventListener("dispose",a);const c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function r(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:r}}function S0(i){const e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){const s=t(n);return s===null&&oa("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function T0(i,e,t,n){const s={},a=new WeakMap;function r(h){const u=h.target;u.index!==null&&e.remove(u.index);for(const p in u.attributes)e.remove(u.attributes[p]);for(const p in u.morphAttributes){const _=u.morphAttributes[p];for(let g=0,m=_.length;g<m;g++)e.remove(_[g])}u.removeEventListener("dispose",r),delete s[u.id];const f=a.get(u);f&&(e.remove(f),a.delete(u)),n.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,t.memory.geometries--}function o(h,u){return s[u.id]===!0||(u.addEventListener("dispose",r),s[u.id]=!0,t.memory.geometries++),u}function l(h){const u=h.attributes;for(const p in u)e.update(u[p],i.ARRAY_BUFFER);const f=h.morphAttributes;for(const p in f){const _=f[p];for(let g=0,m=_.length;g<m;g++)e.update(_[g],i.ARRAY_BUFFER)}}function c(h){const u=[],f=h.index,p=h.attributes.position;let _=0;if(f!==null){const y=f.array;_=f.version;for(let x=0,v=y.length;x<v;x+=3){const C=y[x+0],E=y[x+1],A=y[x+2];u.push(C,E,E,A,A,C)}}else if(p!==void 0){const y=p.array;_=p.version;for(let x=0,v=y.length/3-1;x<v;x+=3){const C=x+0,E=x+1,A=x+2;u.push(C,E,E,A,A,C)}}else return;const g=new(Bh(u)?$h:Vh)(u,1);g.version=_;const m=a.get(h);m&&e.remove(m),a.set(h,g)}function d(h){const u=a.get(h);if(u){const f=h.index;f!==null&&u.version<f.version&&c(h)}else c(h);return a.get(h)}return{get:o,update:l,getWireframeAttribute:d}}function E0(i,e,t){let n;function s(u){n=u}let a,r;function o(u){a=u.type,r=u.bytesPerElement}function l(u,f){i.drawElements(n,f,a,u*r),t.update(f,n,1)}function c(u,f,p){p!==0&&(i.drawElementsInstanced(n,f,a,u*r,p),t.update(f,n,p))}function d(u,f,p){if(p===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,a,u,0,p);let g=0;for(let m=0;m<p;m++)g+=f[m];t.update(g,n,1)}function h(u,f,p,_){if(p===0)return;const g=e.get("WEBGL_multi_draw");if(g===null)for(let m=0;m<u.length;m++)c(u[m]/r,f[m],_[m]);else{g.multiDrawElementsInstancedWEBGL(n,f,0,a,u,0,_,0,p);let m=0;for(let y=0;y<p;y++)m+=f[y]*_[y];t.update(m,n,1)}}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=d,this.renderMultiDrawInstances=h}function A0(i){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(a,r,o){switch(t.calls++,r){case i.TRIANGLES:t.triangles+=o*(a/3);break;case i.LINES:t.lines+=o*(a/2);break;case i.LINE_STRIP:t.lines+=o*(a-1);break;case i.LINE_LOOP:t.lines+=o*a;break;case i.POINTS:t.points+=o*a;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",r);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function R0(i,e,t){const n=new WeakMap,s=new Tt;function a(r,o,l){const c=r.morphTargetInfluences,d=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,h=d!==void 0?d.length:0;let u=n.get(o);if(u===void 0||u.count!==h){let b=function(){R.dispose(),n.delete(o),o.removeEventListener("dispose",b)};var f=b;u!==void 0&&u.texture.dispose();const p=o.morphAttributes.position!==void 0,_=o.morphAttributes.normal!==void 0,g=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],y=o.morphAttributes.normal||[],x=o.morphAttributes.color||[];let v=0;p===!0&&(v=1),_===!0&&(v=2),g===!0&&(v=3);let C=o.attributes.position.count*v,E=1;C>e.maxTextureSize&&(E=Math.ceil(C/e.maxTextureSize),C=e.maxTextureSize);const A=new Float32Array(C*E*4*h),R=new Hh(A,C,E,h);R.type=oi,R.needsUpdate=!0;const M=v*4;for(let I=0;I<h;I++){const L=m[I],U=y[I],W=x[I],Z=C*E*4*I;for(let q=0;q<L.count;q++){const se=q*M;p===!0&&(s.fromBufferAttribute(L,q),A[Z+se+0]=s.x,A[Z+se+1]=s.y,A[Z+se+2]=s.z,A[Z+se+3]=0),_===!0&&(s.fromBufferAttribute(U,q),A[Z+se+4]=s.x,A[Z+se+5]=s.y,A[Z+se+6]=s.z,A[Z+se+7]=0),g===!0&&(s.fromBufferAttribute(W,q),A[Z+se+8]=s.x,A[Z+se+9]=s.y,A[Z+se+10]=s.z,A[Z+se+11]=W.itemSize===4?s.w:1)}}u={count:h,texture:R,size:new he(C,E)},n.set(o,u),o.addEventListener("dispose",b)}if(r.isInstancedMesh===!0&&r.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",r.morphTexture,t);else{let p=0;for(let g=0;g<c.length;g++)p+=c[g];const _=o.morphTargetsRelative?1:1-p;l.getUniforms().setValue(i,"morphTargetBaseInfluence",_),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",u.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",u.size)}return{update:a}}function C0(i,e,t,n){let s=new WeakMap;function a(l){const c=n.render.frame,d=l.geometry,h=e.get(l,d);if(s.get(h)!==c&&(e.update(h),s.set(h,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){const u=l.skeleton;s.get(u)!==c&&(u.update(),s.set(u,c))}return h}function r(){s=new WeakMap}function o(l){const c=l.target;c.removeEventListener("dispose",o),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:a,dispose:r}}class Yh extends Xt{constructor(e,t,n,s,a,r,o,l,c,d=Is){if(d!==Is&&d!==Bs)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&d===Is&&(n=ts),n===void 0&&d===Bs&&(n=Fs),super(null,s,a,r,o,l,d,n,c),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=o!==void 0?o:en,this.minFilter=l!==void 0?l:en,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}const Jh=new Xt,Wc=new Yh(1,1),Zh=new Hh,Kh=new gp,Qh=new Xh,jc=[],Xc=[],qc=new Float32Array(16),Yc=new Float32Array(9),Jc=new Float32Array(4);function $s(i,e,t){const n=i[0];if(n<=0||n>0)return i;const s=e*t;let a=jc[s];if(a===void 0&&(a=new Float32Array(s),jc[s]=a),e!==0){n.toArray(a,0);for(let r=1,o=0;r!==e;++r)o+=t,i[r].toArray(a,o)}return a}function Ot(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Ht(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Hr(i,e){let t=Xc[e];t===void 0&&(t=new Int32Array(e),Xc[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function I0(i,e){const t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function k0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ot(t,e))return;i.uniform2fv(this.addr,e),Ht(t,e)}}function P0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Ot(t,e))return;i.uniform3fv(this.addr,e),Ht(t,e)}}function L0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ot(t,e))return;i.uniform4fv(this.addr,e),Ht(t,e)}}function D0(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Ot(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Ht(t,e)}else{if(Ot(t,n))return;Jc.set(n),i.uniformMatrix2fv(this.addr,!1,Jc),Ht(t,n)}}function U0(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Ot(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Ht(t,e)}else{if(Ot(t,n))return;Yc.set(n),i.uniformMatrix3fv(this.addr,!1,Yc),Ht(t,n)}}function z0(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Ot(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Ht(t,e)}else{if(Ot(t,n))return;qc.set(n),i.uniformMatrix4fv(this.addr,!1,qc),Ht(t,n)}}function N0(i,e){const t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function F0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ot(t,e))return;i.uniform2iv(this.addr,e),Ht(t,e)}}function B0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Ot(t,e))return;i.uniform3iv(this.addr,e),Ht(t,e)}}function O0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ot(t,e))return;i.uniform4iv(this.addr,e),Ht(t,e)}}function H0(i,e){const t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function G0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ot(t,e))return;i.uniform2uiv(this.addr,e),Ht(t,e)}}function V0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Ot(t,e))return;i.uniform3uiv(this.addr,e),Ht(t,e)}}function $0(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ot(t,e))return;i.uniform4uiv(this.addr,e),Ht(t,e)}}function W0(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let a;this.type===i.SAMPLER_2D_SHADOW?(Wc.compareFunction=Fh,a=Wc):a=Jh,t.setTexture2D(e||a,s)}function j0(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Kh,s)}function X0(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||Qh,s)}function q0(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Zh,s)}function Y0(i){switch(i){case 5126:return I0;case 35664:return k0;case 35665:return P0;case 35666:return L0;case 35674:return D0;case 35675:return U0;case 35676:return z0;case 5124:case 35670:return N0;case 35667:case 35671:return F0;case 35668:case 35672:return B0;case 35669:case 35673:return O0;case 5125:return H0;case 36294:return G0;case 36295:return V0;case 36296:return $0;case 35678:case 36198:case 36298:case 36306:case 35682:return W0;case 35679:case 36299:case 36307:return j0;case 35680:case 36300:case 36308:case 36293:return X0;case 36289:case 36303:case 36311:case 36292:return q0}}function J0(i,e){i.uniform1fv(this.addr,e)}function Z0(i,e){const t=$s(e,this.size,2);i.uniform2fv(this.addr,t)}function K0(i,e){const t=$s(e,this.size,3);i.uniform3fv(this.addr,t)}function Q0(i,e){const t=$s(e,this.size,4);i.uniform4fv(this.addr,t)}function e_(i,e){const t=$s(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function t_(i,e){const t=$s(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function n_(i,e){const t=$s(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function i_(i,e){i.uniform1iv(this.addr,e)}function s_(i,e){i.uniform2iv(this.addr,e)}function a_(i,e){i.uniform3iv(this.addr,e)}function r_(i,e){i.uniform4iv(this.addr,e)}function o_(i,e){i.uniform1uiv(this.addr,e)}function l_(i,e){i.uniform2uiv(this.addr,e)}function c_(i,e){i.uniform3uiv(this.addr,e)}function d_(i,e){i.uniform4uiv(this.addr,e)}function h_(i,e,t){const n=this.cache,s=e.length,a=Hr(t,s);Ot(n,a)||(i.uniform1iv(this.addr,a),Ht(n,a));for(let r=0;r!==s;++r)t.setTexture2D(e[r]||Jh,a[r])}function u_(i,e,t){const n=this.cache,s=e.length,a=Hr(t,s);Ot(n,a)||(i.uniform1iv(this.addr,a),Ht(n,a));for(let r=0;r!==s;++r)t.setTexture3D(e[r]||Kh,a[r])}function f_(i,e,t){const n=this.cache,s=e.length,a=Hr(t,s);Ot(n,a)||(i.uniform1iv(this.addr,a),Ht(n,a));for(let r=0;r!==s;++r)t.setTextureCube(e[r]||Qh,a[r])}function p_(i,e,t){const n=this.cache,s=e.length,a=Hr(t,s);Ot(n,a)||(i.uniform1iv(this.addr,a),Ht(n,a));for(let r=0;r!==s;++r)t.setTexture2DArray(e[r]||Zh,a[r])}function m_(i){switch(i){case 5126:return J0;case 35664:return Z0;case 35665:return K0;case 35666:return Q0;case 35674:return e_;case 35675:return t_;case 35676:return n_;case 5124:case 35670:return i_;case 35667:case 35671:return s_;case 35668:case 35672:return a_;case 35669:case 35673:return r_;case 5125:return o_;case 36294:return l_;case 36295:return c_;case 36296:return d_;case 35678:case 36198:case 36298:case 36306:case 35682:return h_;case 35679:case 36299:case 36307:return u_;case 35680:case 36300:case 36308:case 36293:return f_;case 36289:case 36303:case 36311:case 36292:return p_}}class g_{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Y0(t.type)}}class __{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=m_(t.type)}}class v_{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const s=this.seq;for(let a=0,r=s.length;a!==r;++a){const o=s[a];o.setValue(e,t[o.id],n)}}}const vo=/(\w+)(\])?(\[|\.)?/g;function Zc(i,e){i.seq.push(e),i.map[e.id]=e}function b_(i,e,t){const n=i.name,s=n.length;for(vo.lastIndex=0;;){const a=vo.exec(n),r=vo.lastIndex;let o=a[1];const l=a[2]==="]",c=a[3];if(l&&(o=o|0),c===void 0||c==="["&&r+2===s){Zc(t,c===void 0?new g_(o,i,e):new __(o,i,e));break}else{let h=t.map[o];h===void 0&&(h=new v_(o),Zc(t,h)),t=h}}}class xr{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){const a=e.getActiveUniform(t,s),r=e.getUniformLocation(t,a.name);b_(a,r,this)}}setValue(e,t,n,s){const a=this.map[t];a!==void 0&&a.setValue(e,n,s)}setOptional(e,t,n){const s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let a=0,r=t.length;a!==r;++a){const o=t[a],l=n[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){const n=[];for(let s=0,a=e.length;s!==a;++s){const r=e[s];r.id in t&&n.push(r)}return n}}function Kc(i,e,t){const n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}const x_=37297;let y_=0;function M_(i,e){const t=i.split(`
`),n=[],s=Math.max(e-6,0),a=Math.min(e+6,t.length);for(let r=s;r<a;r++){const o=r+1;n.push(`${o===e?">":" "} ${o}: ${t[r]}`)}return n.join(`
`)}const Qc=new qe;function w_(i){ht._getMatrix(Qc,ht.workingColorSpace,i);const e=`mat3( ${Qc.elements.map(t=>t.toFixed(4))} )`;switch(ht.getTransfer(i)){case Fr:return[e,"LinearTransferOETF"];case xt:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function ed(i,e,t){const n=i.getShaderParameter(e,i.COMPILE_STATUS),s=i.getShaderInfoLog(e).trim();if(n&&s==="")return"";const a=/ERROR: 0:(\d+)/.exec(s);if(a){const r=parseInt(a[1]);return t.toUpperCase()+`

`+s+`

`+M_(i.getShaderSource(e),r)}else return s}function S_(i,e){const t=w_(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function T_(i,e){let t;switch(e){case xh:t="Linear";break;case yh:t="Reinhard";break;case Mh:t="Cineon";break;case wh:t="ACESFilmic";break;case Sh:t="AgX";break;case Th:t="Neutral";break;case Df:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const Za=new P;function E_(){ht.getLuminanceCoefficients(Za);const i=Za.x.toFixed(4),e=Za.y.toFixed(4),t=Za.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function A_(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(la).join(`
`)}function R_(i){const e=[];for(const t in i){const n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function C_(i,e){const t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const a=i.getActiveAttrib(e,s),r=a.name;let o=1;a.type===i.FLOAT_MAT2&&(o=2),a.type===i.FLOAT_MAT3&&(o=3),a.type===i.FLOAT_MAT4&&(o=4),t[r]={type:a.type,location:i.getAttribLocation(e,r),locationSize:o}}return t}function la(i){return i!==""}function td(i,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function nd(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const I_=/^[ \t]*#include +<([\w\d./]+)>/gm;function Tl(i){return i.replace(I_,P_)}const k_=new Map;function P_(i,e){let t=Ze[e];if(t===void 0){const n=k_.get(e);if(n!==void 0)t=Ze[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return Tl(t)}const L_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function id(i){return i.replace(L_,D_)}function D_(i,e,t,n){let s="";for(let a=parseInt(e);a<parseInt(t);a++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+a+" ]").replace(/UNROLLED_LOOP_INDEX/g,a);return s}function sd(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function U_(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===_h?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===vh?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===si&&(e="SHADOWMAP_TYPE_VSM"),e}function z_(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case zs:case Ns:e="ENVMAP_TYPE_CUBE";break;case Nr:e="ENVMAP_TYPE_CUBE_UV";break}return e}function N_(i){let e="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case Ns:e="ENVMAP_MODE_REFRACTION";break}return e}function F_(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case bh:e="ENVMAP_BLENDING_MULTIPLY";break;case Pf:e="ENVMAP_BLENDING_MIX";break;case Lf:e="ENVMAP_BLENDING_ADD";break}return e}function B_(i){const e=i.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function O_(i,e,t,n){const s=i.getContext(),a=t.defines;let r=t.vertexShader,o=t.fragmentShader;const l=U_(t),c=z_(t),d=N_(t),h=F_(t),u=B_(t),f=A_(t),p=R_(a),_=s.createProgram();let g,m,y=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p].filter(la).join(`
`),g.length>0&&(g+=`
`),m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p].filter(la).join(`
`),m.length>0&&(m+=`
`)):(g=[sd(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+d:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(la).join(`
`),m=[sd(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+d:"",t.envMap?"#define "+h:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Ri?"#define TONE_MAPPING":"",t.toneMapping!==Ri?Ze.tonemapping_pars_fragment:"",t.toneMapping!==Ri?T_("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Ze.colorspace_pars_fragment,S_("linearToOutputTexel",t.outputColorSpace),E_(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(la).join(`
`)),r=Tl(r),r=td(r,t),r=nd(r,t),o=Tl(o),o=td(o,t),o=nd(o,t),r=id(r),o=id(o),t.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,g=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,m=["#define varying in",t.glslVersion===gc?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===gc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);const x=y+g+r,v=y+m+o,C=Kc(s,s.VERTEX_SHADER,x),E=Kc(s,s.FRAGMENT_SHADER,v);s.attachShader(_,C),s.attachShader(_,E),t.index0AttributeName!==void 0?s.bindAttribLocation(_,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function A(I){if(i.debug.checkShaderErrors){const L=s.getProgramInfoLog(_).trim(),U=s.getShaderInfoLog(C).trim(),W=s.getShaderInfoLog(E).trim();let Z=!0,q=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(Z=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,_,C,E);else{const se=ed(s,C,"vertex"),Y=ed(s,E,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+I.name+`
Material Type: `+I.type+`

Program Info Log: `+L+`
`+se+`
`+Y)}else L!==""?console.warn("THREE.WebGLProgram: Program Info Log:",L):(U===""||W==="")&&(q=!1);q&&(I.diagnostics={runnable:Z,programLog:L,vertexShader:{log:U,prefix:g},fragmentShader:{log:W,prefix:m}})}s.deleteShader(C),s.deleteShader(E),R=new xr(s,_),M=C_(s,_)}let R;this.getUniforms=function(){return R===void 0&&A(this),R};let M;this.getAttributes=function(){return M===void 0&&A(this),M};let b=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return b===!1&&(b=s.getProgramParameter(_,x_)),b},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=y_++,this.cacheKey=e,this.usedTimes=1,this.program=_,this.vertexShader=C,this.fragmentShader=E,this}let H_=0;class G_{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),a=this._getShaderStage(n),r=this._getShaderCacheForMaterial(e);return r.has(s)===!1&&(r.add(s),s.usedTimes++),r.has(a)===!1&&(r.add(a),a.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new V_(e),t.set(e,n)),n}}class V_{constructor(e){this.id=H_++,this.code=e,this.usedTimes=0}}function $_(i,e,t,n,s,a,r){const o=new Gl,l=new G_,c=new Set,d=[],h=s.logarithmicDepthBuffer,u=s.vertexTextures;let f=s.precision;const p={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(M){return c.add(M),M===0?"uv":`uv${M}`}function g(M,b,I,L,U){const W=L.fog,Z=U.geometry,q=M.isMeshStandardMaterial?L.environment:null,se=(M.isMeshStandardMaterial?t:e).get(M.envMap||q),Y=se&&se.mapping===Nr?se.image.height:null,ue=p[M.type];M.precision!==null&&(f=s.getMaxPrecision(M.precision),f!==M.precision&&console.warn("THREE.WebGLProgram.getParameters:",M.precision,"not supported, using",f,"instead."));const ve=Z.morphAttributes.position||Z.morphAttributes.normal||Z.morphAttributes.color,Ie=ve!==void 0?ve.length:0;let Ye=0;Z.morphAttributes.position!==void 0&&(Ye=1),Z.morphAttributes.normal!==void 0&&(Ye=2),Z.morphAttributes.color!==void 0&&(Ye=3);let mt,te,le,Te;if(ue){const lt=Wn[ue];mt=lt.vertexShader,te=lt.fragmentShader}else mt=M.vertexShader,te=M.fragmentShader,l.update(M),le=l.getVertexShaderID(M),Te=l.getFragmentShaderID(M);const ge=i.getRenderTarget(),Be=i.state.buffers.depth.getReversed(),Ve=U.isInstancedMesh===!0,Je=U.isBatchedMesh===!0,At=!!M.map,at=!!M.matcap,Lt=!!se,O=!!M.aoMap,nn=!!M.lightMap,et=!!M.bumpMap,tt=!!M.normalMap,Ue=!!M.displacementMap,Mt=!!M.emissiveMap,Le=!!M.metalnessMap,k=!!M.roughnessMap,w=M.anisotropy>0,$=M.clearcoat>0,ne=M.dispersion>0,re=M.iridescence>0,Q=M.sheen>0,Ee=M.transmission>0,_e=w&&!!M.anisotropyMap,ye=$&&!!M.clearcoatMap,rt=$&&!!M.clearcoatNormalMap,oe=$&&!!M.clearcoatRoughnessMap,Me=re&&!!M.iridescenceMap,Ne=re&&!!M.iridescenceThicknessMap,Ge=Q&&!!M.sheenColorMap,we=Q&&!!M.sheenRoughnessMap,nt=!!M.specularMap,je=!!M.specularColorMap,bt=!!M.specularIntensityMap,N=Ee&&!!M.transmissionMap,pe=Ee&&!!M.thicknessMap,J=!!M.gradientMap,ie=!!M.alphaMap,z=M.alphaTest>0,F=!!M.alphaHash,fe=!!M.extensions;let ze=Ri;M.toneMapped&&(ge===null||ge.isXRRenderTarget===!0)&&(ze=i.toneMapping);const Ct={shaderID:ue,shaderType:M.type,shaderName:M.name,vertexShader:mt,fragmentShader:te,defines:M.defines,customVertexShaderID:le,customFragmentShaderID:Te,isRawShaderMaterial:M.isRawShaderMaterial===!0,glslVersion:M.glslVersion,precision:f,batching:Je,batchingColor:Je&&U._colorsTexture!==null,instancing:Ve,instancingColor:Ve&&U.instanceColor!==null,instancingMorph:Ve&&U.morphTexture!==null,supportsVertexTextures:u,outputColorSpace:ge===null?i.outputColorSpace:ge.isXRRenderTarget===!0?ge.texture.colorSpace:Gs,alphaToCoverage:!!M.alphaToCoverage,map:At,matcap:at,envMap:Lt,envMapMode:Lt&&se.mapping,envMapCubeUVHeight:Y,aoMap:O,lightMap:nn,bumpMap:et,normalMap:tt,displacementMap:u&&Ue,emissiveMap:Mt,normalMapObjectSpace:tt&&M.normalMapType===Ff,normalMapTangentSpace:tt&&M.normalMapType===Nh,metalnessMap:Le,roughnessMap:k,anisotropy:w,anisotropyMap:_e,clearcoat:$,clearcoatMap:ye,clearcoatNormalMap:rt,clearcoatRoughnessMap:oe,dispersion:ne,iridescence:re,iridescenceMap:Me,iridescenceThicknessMap:Ne,sheen:Q,sheenColorMap:Ge,sheenRoughnessMap:we,specularMap:nt,specularColorMap:je,specularIntensityMap:bt,transmission:Ee,transmissionMap:N,thicknessMap:pe,gradientMap:J,opaque:M.transparent===!1&&M.blending===Cs&&M.alphaToCoverage===!1,alphaMap:ie,alphaTest:z,alphaHash:F,combine:M.combine,mapUv:At&&_(M.map.channel),aoMapUv:O&&_(M.aoMap.channel),lightMapUv:nn&&_(M.lightMap.channel),bumpMapUv:et&&_(M.bumpMap.channel),normalMapUv:tt&&_(M.normalMap.channel),displacementMapUv:Ue&&_(M.displacementMap.channel),emissiveMapUv:Mt&&_(M.emissiveMap.channel),metalnessMapUv:Le&&_(M.metalnessMap.channel),roughnessMapUv:k&&_(M.roughnessMap.channel),anisotropyMapUv:_e&&_(M.anisotropyMap.channel),clearcoatMapUv:ye&&_(M.clearcoatMap.channel),clearcoatNormalMapUv:rt&&_(M.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:oe&&_(M.clearcoatRoughnessMap.channel),iridescenceMapUv:Me&&_(M.iridescenceMap.channel),iridescenceThicknessMapUv:Ne&&_(M.iridescenceThicknessMap.channel),sheenColorMapUv:Ge&&_(M.sheenColorMap.channel),sheenRoughnessMapUv:we&&_(M.sheenRoughnessMap.channel),specularMapUv:nt&&_(M.specularMap.channel),specularColorMapUv:je&&_(M.specularColorMap.channel),specularIntensityMapUv:bt&&_(M.specularIntensityMap.channel),transmissionMapUv:N&&_(M.transmissionMap.channel),thicknessMapUv:pe&&_(M.thicknessMap.channel),alphaMapUv:ie&&_(M.alphaMap.channel),vertexTangents:!!Z.attributes.tangent&&(tt||w),vertexColors:M.vertexColors,vertexAlphas:M.vertexColors===!0&&!!Z.attributes.color&&Z.attributes.color.itemSize===4,pointsUvs:U.isPoints===!0&&!!Z.attributes.uv&&(At||ie),fog:!!W,useFog:M.fog===!0,fogExp2:!!W&&W.isFogExp2,flatShading:M.flatShading===!0,sizeAttenuation:M.sizeAttenuation===!0,logarithmicDepthBuffer:h,reverseDepthBuffer:Be,skinning:U.isSkinnedMesh===!0,morphTargets:Z.morphAttributes.position!==void 0,morphNormals:Z.morphAttributes.normal!==void 0,morphColors:Z.morphAttributes.color!==void 0,morphTargetsCount:Ie,morphTextureStride:Ye,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:M.dithering,shadowMapEnabled:i.shadowMap.enabled&&I.length>0,shadowMapType:i.shadowMap.type,toneMapping:ze,decodeVideoTexture:At&&M.map.isVideoTexture===!0&&ht.getTransfer(M.map.colorSpace)===xt,decodeVideoTextureEmissive:Mt&&M.emissiveMap.isVideoTexture===!0&&ht.getTransfer(M.emissiveMap.colorSpace)===xt,premultipliedAlpha:M.premultipliedAlpha,doubleSided:M.side===ot,flipSided:M.side===un,useDepthPacking:M.depthPacking>=0,depthPacking:M.depthPacking||0,index0AttributeName:M.index0AttributeName,extensionClipCullDistance:fe&&M.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(fe&&M.extensions.multiDraw===!0||Je)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:M.customProgramCacheKey()};return Ct.vertexUv1s=c.has(1),Ct.vertexUv2s=c.has(2),Ct.vertexUv3s=c.has(3),c.clear(),Ct}function m(M){const b=[];if(M.shaderID?b.push(M.shaderID):(b.push(M.customVertexShaderID),b.push(M.customFragmentShaderID)),M.defines!==void 0)for(const I in M.defines)b.push(I),b.push(M.defines[I]);return M.isRawShaderMaterial===!1&&(y(b,M),x(b,M),b.push(i.outputColorSpace)),b.push(M.customProgramCacheKey),b.join()}function y(M,b){M.push(b.precision),M.push(b.outputColorSpace),M.push(b.envMapMode),M.push(b.envMapCubeUVHeight),M.push(b.mapUv),M.push(b.alphaMapUv),M.push(b.lightMapUv),M.push(b.aoMapUv),M.push(b.bumpMapUv),M.push(b.normalMapUv),M.push(b.displacementMapUv),M.push(b.emissiveMapUv),M.push(b.metalnessMapUv),M.push(b.roughnessMapUv),M.push(b.anisotropyMapUv),M.push(b.clearcoatMapUv),M.push(b.clearcoatNormalMapUv),M.push(b.clearcoatRoughnessMapUv),M.push(b.iridescenceMapUv),M.push(b.iridescenceThicknessMapUv),M.push(b.sheenColorMapUv),M.push(b.sheenRoughnessMapUv),M.push(b.specularMapUv),M.push(b.specularColorMapUv),M.push(b.specularIntensityMapUv),M.push(b.transmissionMapUv),M.push(b.thicknessMapUv),M.push(b.combine),M.push(b.fogExp2),M.push(b.sizeAttenuation),M.push(b.morphTargetsCount),M.push(b.morphAttributeCount),M.push(b.numDirLights),M.push(b.numPointLights),M.push(b.numSpotLights),M.push(b.numSpotLightMaps),M.push(b.numHemiLights),M.push(b.numRectAreaLights),M.push(b.numDirLightShadows),M.push(b.numPointLightShadows),M.push(b.numSpotLightShadows),M.push(b.numSpotLightShadowsWithMaps),M.push(b.numLightProbes),M.push(b.shadowMapType),M.push(b.toneMapping),M.push(b.numClippingPlanes),M.push(b.numClipIntersection),M.push(b.depthPacking)}function x(M,b){o.disableAll(),b.supportsVertexTextures&&o.enable(0),b.instancing&&o.enable(1),b.instancingColor&&o.enable(2),b.instancingMorph&&o.enable(3),b.matcap&&o.enable(4),b.envMap&&o.enable(5),b.normalMapObjectSpace&&o.enable(6),b.normalMapTangentSpace&&o.enable(7),b.clearcoat&&o.enable(8),b.iridescence&&o.enable(9),b.alphaTest&&o.enable(10),b.vertexColors&&o.enable(11),b.vertexAlphas&&o.enable(12),b.vertexUv1s&&o.enable(13),b.vertexUv2s&&o.enable(14),b.vertexUv3s&&o.enable(15),b.vertexTangents&&o.enable(16),b.anisotropy&&o.enable(17),b.alphaHash&&o.enable(18),b.batching&&o.enable(19),b.dispersion&&o.enable(20),b.batchingColor&&o.enable(21),M.push(o.mask),o.disableAll(),b.fog&&o.enable(0),b.useFog&&o.enable(1),b.flatShading&&o.enable(2),b.logarithmicDepthBuffer&&o.enable(3),b.reverseDepthBuffer&&o.enable(4),b.skinning&&o.enable(5),b.morphTargets&&o.enable(6),b.morphNormals&&o.enable(7),b.morphColors&&o.enable(8),b.premultipliedAlpha&&o.enable(9),b.shadowMapEnabled&&o.enable(10),b.doubleSided&&o.enable(11),b.flipSided&&o.enable(12),b.useDepthPacking&&o.enable(13),b.dithering&&o.enable(14),b.transmission&&o.enable(15),b.sheen&&o.enable(16),b.opaque&&o.enable(17),b.pointsUvs&&o.enable(18),b.decodeVideoTexture&&o.enable(19),b.decodeVideoTextureEmissive&&o.enable(20),b.alphaToCoverage&&o.enable(21),M.push(o.mask)}function v(M){const b=p[M.type];let I;if(b){const L=Wn[b];I=xa.clone(L.uniforms)}else I=M.uniforms;return I}function C(M,b){let I;for(let L=0,U=d.length;L<U;L++){const W=d[L];if(W.cacheKey===b){I=W,++I.usedTimes;break}}return I===void 0&&(I=new O_(i,b,M,a),d.push(I)),I}function E(M){if(--M.usedTimes===0){const b=d.indexOf(M);d[b]=d[d.length-1],d.pop(),M.destroy()}}function A(M){l.remove(M)}function R(){l.dispose()}return{getParameters:g,getProgramCacheKey:m,getUniforms:v,acquireProgram:C,releaseProgram:E,releaseShaderCache:A,programs:d,dispose:R}}function W_(){let i=new WeakMap;function e(r){return i.has(r)}function t(r){let o=i.get(r);return o===void 0&&(o={},i.set(r,o)),o}function n(r){i.delete(r)}function s(r,o,l){i.get(r)[o]=l}function a(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:a}}function j_(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function ad(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function rd(){const i=[];let e=0;const t=[],n=[],s=[];function a(){e=0,t.length=0,n.length=0,s.length=0}function r(h,u,f,p,_,g){let m=i[e];return m===void 0?(m={id:h.id,object:h,geometry:u,material:f,groupOrder:p,renderOrder:h.renderOrder,z:_,group:g},i[e]=m):(m.id=h.id,m.object=h,m.geometry=u,m.material=f,m.groupOrder=p,m.renderOrder=h.renderOrder,m.z=_,m.group=g),e++,m}function o(h,u,f,p,_,g){const m=r(h,u,f,p,_,g);f.transmission>0?n.push(m):f.transparent===!0?s.push(m):t.push(m)}function l(h,u,f,p,_,g){const m=r(h,u,f,p,_,g);f.transmission>0?n.unshift(m):f.transparent===!0?s.unshift(m):t.unshift(m)}function c(h,u){t.length>1&&t.sort(h||j_),n.length>1&&n.sort(u||ad),s.length>1&&s.sort(u||ad)}function d(){for(let h=e,u=i.length;h<u;h++){const f=i[h];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:t,transmissive:n,transparent:s,init:a,push:o,unshift:l,finish:d,sort:c}}function X_(){let i=new WeakMap;function e(n,s){const a=i.get(n);let r;return a===void 0?(r=new rd,i.set(n,[r])):s>=a.length?(r=new rd,a.push(r)):r=a[s],r}function t(){i=new WeakMap}return{get:e,dispose:t}}function q_(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new P,color:new $e};break;case"SpotLight":t={position:new P,direction:new P,color:new $e,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new P,color:new $e,distance:0,decay:0};break;case"HemisphereLight":t={direction:new P,skyColor:new $e,groundColor:new $e};break;case"RectAreaLight":t={color:new $e,position:new P,halfWidth:new P,halfHeight:new P};break}return i[e.id]=t,t}}}function Y_(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new he};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new he};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new he,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}let J_=0;function Z_(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function K_(i){const e=new q_,t=Y_(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new P);const s=new P,a=new Et,r=new Et;function o(c){let d=0,h=0,u=0;for(let M=0;M<9;M++)n.probe[M].set(0,0,0);let f=0,p=0,_=0,g=0,m=0,y=0,x=0,v=0,C=0,E=0,A=0;c.sort(Z_);for(let M=0,b=c.length;M<b;M++){const I=c[M],L=I.color,U=I.intensity,W=I.distance,Z=I.shadow&&I.shadow.map?I.shadow.map.texture:null;if(I.isAmbientLight)d+=L.r*U,h+=L.g*U,u+=L.b*U;else if(I.isLightProbe){for(let q=0;q<9;q++)n.probe[q].addScaledVector(I.sh.coefficients[q],U);A++}else if(I.isDirectionalLight){const q=e.get(I);if(q.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){const se=I.shadow,Y=t.get(I);Y.shadowIntensity=se.intensity,Y.shadowBias=se.bias,Y.shadowNormalBias=se.normalBias,Y.shadowRadius=se.radius,Y.shadowMapSize=se.mapSize,n.directionalShadow[f]=Y,n.directionalShadowMap[f]=Z,n.directionalShadowMatrix[f]=I.shadow.matrix,y++}n.directional[f]=q,f++}else if(I.isSpotLight){const q=e.get(I);q.position.setFromMatrixPosition(I.matrixWorld),q.color.copy(L).multiplyScalar(U),q.distance=W,q.coneCos=Math.cos(I.angle),q.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),q.decay=I.decay,n.spot[_]=q;const se=I.shadow;if(I.map&&(n.spotLightMap[C]=I.map,C++,se.updateMatrices(I),I.castShadow&&E++),n.spotLightMatrix[_]=se.matrix,I.castShadow){const Y=t.get(I);Y.shadowIntensity=se.intensity,Y.shadowBias=se.bias,Y.shadowNormalBias=se.normalBias,Y.shadowRadius=se.radius,Y.shadowMapSize=se.mapSize,n.spotShadow[_]=Y,n.spotShadowMap[_]=Z,v++}_++}else if(I.isRectAreaLight){const q=e.get(I);q.color.copy(L).multiplyScalar(U),q.halfWidth.set(I.width*.5,0,0),q.halfHeight.set(0,I.height*.5,0),n.rectArea[g]=q,g++}else if(I.isPointLight){const q=e.get(I);if(q.color.copy(I.color).multiplyScalar(I.intensity),q.distance=I.distance,q.decay=I.decay,I.castShadow){const se=I.shadow,Y=t.get(I);Y.shadowIntensity=se.intensity,Y.shadowBias=se.bias,Y.shadowNormalBias=se.normalBias,Y.shadowRadius=se.radius,Y.shadowMapSize=se.mapSize,Y.shadowCameraNear=se.camera.near,Y.shadowCameraFar=se.camera.far,n.pointShadow[p]=Y,n.pointShadowMap[p]=Z,n.pointShadowMatrix[p]=I.shadow.matrix,x++}n.point[p]=q,p++}else if(I.isHemisphereLight){const q=e.get(I);q.skyColor.copy(I.color).multiplyScalar(U),q.groundColor.copy(I.groundColor).multiplyScalar(U),n.hemi[m]=q,m++}}g>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=me.LTC_FLOAT_1,n.rectAreaLTC2=me.LTC_FLOAT_2):(n.rectAreaLTC1=me.LTC_HALF_1,n.rectAreaLTC2=me.LTC_HALF_2)),n.ambient[0]=d,n.ambient[1]=h,n.ambient[2]=u;const R=n.hash;(R.directionalLength!==f||R.pointLength!==p||R.spotLength!==_||R.rectAreaLength!==g||R.hemiLength!==m||R.numDirectionalShadows!==y||R.numPointShadows!==x||R.numSpotShadows!==v||R.numSpotMaps!==C||R.numLightProbes!==A)&&(n.directional.length=f,n.spot.length=_,n.rectArea.length=g,n.point.length=p,n.hemi.length=m,n.directionalShadow.length=y,n.directionalShadowMap.length=y,n.pointShadow.length=x,n.pointShadowMap.length=x,n.spotShadow.length=v,n.spotShadowMap.length=v,n.directionalShadowMatrix.length=y,n.pointShadowMatrix.length=x,n.spotLightMatrix.length=v+C-E,n.spotLightMap.length=C,n.numSpotLightShadowsWithMaps=E,n.numLightProbes=A,R.directionalLength=f,R.pointLength=p,R.spotLength=_,R.rectAreaLength=g,R.hemiLength=m,R.numDirectionalShadows=y,R.numPointShadows=x,R.numSpotShadows=v,R.numSpotMaps=C,R.numLightProbes=A,n.version=J_++)}function l(c,d){let h=0,u=0,f=0,p=0,_=0;const g=d.matrixWorldInverse;for(let m=0,y=c.length;m<y;m++){const x=c[m];if(x.isDirectionalLight){const v=n.directional[h];v.direction.setFromMatrixPosition(x.matrixWorld),s.setFromMatrixPosition(x.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(g),h++}else if(x.isSpotLight){const v=n.spot[f];v.position.setFromMatrixPosition(x.matrixWorld),v.position.applyMatrix4(g),v.direction.setFromMatrixPosition(x.matrixWorld),s.setFromMatrixPosition(x.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(g),f++}else if(x.isRectAreaLight){const v=n.rectArea[p];v.position.setFromMatrixPosition(x.matrixWorld),v.position.applyMatrix4(g),r.identity(),a.copy(x.matrixWorld),a.premultiply(g),r.extractRotation(a),v.halfWidth.set(x.width*.5,0,0),v.halfHeight.set(0,x.height*.5,0),v.halfWidth.applyMatrix4(r),v.halfHeight.applyMatrix4(r),p++}else if(x.isPointLight){const v=n.point[u];v.position.setFromMatrixPosition(x.matrixWorld),v.position.applyMatrix4(g),u++}else if(x.isHemisphereLight){const v=n.hemi[_];v.direction.setFromMatrixPosition(x.matrixWorld),v.direction.transformDirection(g),_++}}}return{setup:o,setupView:l,state:n}}function od(i){const e=new K_(i),t=[],n=[];function s(d){c.camera=d,t.length=0,n.length=0}function a(d){t.push(d)}function r(d){n.push(d)}function o(){e.setup(t)}function l(d){e.setupView(t,d)}const c={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:o,setupLightsView:l,pushLight:a,pushShadow:r}}function Q_(i){let e=new WeakMap;function t(s,a=0){const r=e.get(s);let o;return r===void 0?(o=new od(i),e.set(s,[o])):a>=r.length?(o=new od(i),r.push(o)):o=r[a],o}function n(){e=new WeakMap}return{get:t,dispose:n}}class ev extends Li{static get type(){return"MeshDepthMaterial"}constructor(e){super(),this.isMeshDepthMaterial=!0,this.depthPacking=zf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class tv extends Li{static get type(){return"MeshDistanceMaterial"}constructor(e){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}const nv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,iv=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function sv(i,e,t){let n=new Vl;const s=new he,a=new he,r=new Tt,o=new ev({depthPacking:Nf}),l=new tv,c={},d=t.maxTextureSize,h={[Ci]:un,[un]:Ci,[ot]:ot},u=new rn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new he},radius:{value:4}},vertexShader:nv,fragmentShader:iv}),f=u.clone();f.defines.HORIZONTAL_PASS=1;const p=new St;p.setAttribute("position",new Nt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new ae(p,u),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=_h;let m=this.type;this.render=function(E,A,R){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||E.length===0)return;const M=i.getRenderTarget(),b=i.getActiveCubeFace(),I=i.getActiveMipmapLevel(),L=i.state;L.setBlending(ci),L.buffers.color.setClear(1,1,1,1),L.buffers.depth.setTest(!0),L.setScissorTest(!1);const U=m!==si&&this.type===si,W=m===si&&this.type!==si;for(let Z=0,q=E.length;Z<q;Z++){const se=E[Z],Y=se.shadow;if(Y===void 0){console.warn("THREE.WebGLShadowMap:",se,"has no shadow.");continue}if(Y.autoUpdate===!1&&Y.needsUpdate===!1)continue;s.copy(Y.mapSize);const ue=Y.getFrameExtents();if(s.multiply(ue),a.copy(Y.mapSize),(s.x>d||s.y>d)&&(s.x>d&&(a.x=Math.floor(d/ue.x),s.x=a.x*ue.x,Y.mapSize.x=a.x),s.y>d&&(a.y=Math.floor(d/ue.y),s.y=a.y*ue.y,Y.mapSize.y=a.y)),Y.map===null||U===!0||W===!0){const Ie=this.type!==si?{minFilter:en,magFilter:en}:{};Y.map!==null&&Y.map.dispose(),Y.map=new Bn(s.x,s.y,Ie),Y.map.texture.name=se.name+".shadowMap",Y.camera.updateProjectionMatrix()}i.setRenderTarget(Y.map),i.clear();const ve=Y.getViewportCount();for(let Ie=0;Ie<ve;Ie++){const Ye=Y.getViewport(Ie);r.set(a.x*Ye.x,a.y*Ye.y,a.x*Ye.z,a.y*Ye.w),L.viewport(r),Y.updateMatrices(se,Ie),n=Y.getFrustum(),v(A,R,Y.camera,se,this.type)}Y.isPointLightShadow!==!0&&this.type===si&&y(Y,R),Y.needsUpdate=!1}m=this.type,g.needsUpdate=!1,i.setRenderTarget(M,b,I)};function y(E,A){const R=e.update(_);u.defines.VSM_SAMPLES!==E.blurSamples&&(u.defines.VSM_SAMPLES=E.blurSamples,f.defines.VSM_SAMPLES=E.blurSamples,u.needsUpdate=!0,f.needsUpdate=!0),E.mapPass===null&&(E.mapPass=new Bn(s.x,s.y)),u.uniforms.shadow_pass.value=E.map.texture,u.uniforms.resolution.value=E.mapSize,u.uniforms.radius.value=E.radius,i.setRenderTarget(E.mapPass),i.clear(),i.renderBufferDirect(A,null,R,u,_,null),f.uniforms.shadow_pass.value=E.mapPass.texture,f.uniforms.resolution.value=E.mapSize,f.uniforms.radius.value=E.radius,i.setRenderTarget(E.map),i.clear(),i.renderBufferDirect(A,null,R,f,_,null)}function x(E,A,R,M){let b=null;const I=R.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(I!==void 0)b=I;else if(b=R.isPointLight===!0?l:o,i.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0){const L=b.uuid,U=A.uuid;let W=c[L];W===void 0&&(W={},c[L]=W);let Z=W[U];Z===void 0&&(Z=b.clone(),W[U]=Z,A.addEventListener("dispose",C)),b=Z}if(b.visible=A.visible,b.wireframe=A.wireframe,M===si?b.side=A.shadowSide!==null?A.shadowSide:A.side:b.side=A.shadowSide!==null?A.shadowSide:h[A.side],b.alphaMap=A.alphaMap,b.alphaTest=A.alphaTest,b.map=A.map,b.clipShadows=A.clipShadows,b.clippingPlanes=A.clippingPlanes,b.clipIntersection=A.clipIntersection,b.displacementMap=A.displacementMap,b.displacementScale=A.displacementScale,b.displacementBias=A.displacementBias,b.wireframeLinewidth=A.wireframeLinewidth,b.linewidth=A.linewidth,R.isPointLight===!0&&b.isMeshDistanceMaterial===!0){const L=i.properties.get(b);L.light=R}return b}function v(E,A,R,M,b){if(E.visible===!1)return;if(E.layers.test(A.layers)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&b===si)&&(!E.frustumCulled||n.intersectsObject(E))){E.modelViewMatrix.multiplyMatrices(R.matrixWorldInverse,E.matrixWorld);const U=e.update(E),W=E.material;if(Array.isArray(W)){const Z=U.groups;for(let q=0,se=Z.length;q<se;q++){const Y=Z[q],ue=W[Y.materialIndex];if(ue&&ue.visible){const ve=x(E,ue,M,b);E.onBeforeShadow(i,E,A,R,U,ve,Y),i.renderBufferDirect(R,null,U,ve,E,Y),E.onAfterShadow(i,E,A,R,U,ve,Y)}}}else if(W.visible){const Z=x(E,W,M,b);E.onBeforeShadow(i,E,A,R,U,Z,null),i.renderBufferDirect(R,null,U,Z,E,null),E.onAfterShadow(i,E,A,R,U,Z,null)}}const L=E.children;for(let U=0,W=L.length;U<W;U++)v(L[U],A,R,M,b)}function C(E){E.target.removeEventListener("dispose",C);for(const R in c){const M=c[R],b=E.target.uuid;b in M&&(M[b].dispose(),delete M[b])}}}const av={[Go]:Vo,[$o]:Xo,[Wo]:qo,[Us]:jo,[Vo]:Go,[Xo]:$o,[qo]:Wo,[jo]:Us};function rv(i,e){function t(){let N=!1;const pe=new Tt;let J=null;const ie=new Tt(0,0,0,0);return{setMask:function(z){J!==z&&!N&&(i.colorMask(z,z,z,z),J=z)},setLocked:function(z){N=z},setClear:function(z,F,fe,ze,Ct){Ct===!0&&(z*=ze,F*=ze,fe*=ze),pe.set(z,F,fe,ze),ie.equals(pe)===!1&&(i.clearColor(z,F,fe,ze),ie.copy(pe))},reset:function(){N=!1,J=null,ie.set(-1,0,0,0)}}}function n(){let N=!1,pe=!1,J=null,ie=null,z=null;return{setReversed:function(F){if(pe!==F){const fe=e.get("EXT_clip_control");pe?fe.clipControlEXT(fe.LOWER_LEFT_EXT,fe.ZERO_TO_ONE_EXT):fe.clipControlEXT(fe.LOWER_LEFT_EXT,fe.NEGATIVE_ONE_TO_ONE_EXT);const ze=z;z=null,this.setClear(ze)}pe=F},getReversed:function(){return pe},setTest:function(F){F?ge(i.DEPTH_TEST):Be(i.DEPTH_TEST)},setMask:function(F){J!==F&&!N&&(i.depthMask(F),J=F)},setFunc:function(F){if(pe&&(F=av[F]),ie!==F){switch(F){case Go:i.depthFunc(i.NEVER);break;case Vo:i.depthFunc(i.ALWAYS);break;case $o:i.depthFunc(i.LESS);break;case Us:i.depthFunc(i.LEQUAL);break;case Wo:i.depthFunc(i.EQUAL);break;case jo:i.depthFunc(i.GEQUAL);break;case Xo:i.depthFunc(i.GREATER);break;case qo:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}ie=F}},setLocked:function(F){N=F},setClear:function(F){z!==F&&(pe&&(F=1-F),i.clearDepth(F),z=F)},reset:function(){N=!1,J=null,ie=null,z=null,pe=!1}}}function s(){let N=!1,pe=null,J=null,ie=null,z=null,F=null,fe=null,ze=null,Ct=null;return{setTest:function(lt){N||(lt?ge(i.STENCIL_TEST):Be(i.STENCIL_TEST))},setMask:function(lt){pe!==lt&&!N&&(i.stencilMask(lt),pe=lt)},setFunc:function(lt,fn,Jn){(J!==lt||ie!==fn||z!==Jn)&&(i.stencilFunc(lt,fn,Jn),J=lt,ie=fn,z=Jn)},setOp:function(lt,fn,Jn){(F!==lt||fe!==fn||ze!==Jn)&&(i.stencilOp(lt,fn,Jn),F=lt,fe=fn,ze=Jn)},setLocked:function(lt){N=lt},setClear:function(lt){Ct!==lt&&(i.clearStencil(lt),Ct=lt)},reset:function(){N=!1,pe=null,J=null,ie=null,z=null,F=null,fe=null,ze=null,Ct=null}}}const a=new t,r=new n,o=new s,l=new WeakMap,c=new WeakMap;let d={},h={},u=new WeakMap,f=[],p=null,_=!1,g=null,m=null,y=null,x=null,v=null,C=null,E=null,A=new $e(0,0,0),R=0,M=!1,b=null,I=null,L=null,U=null,W=null;const Z=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let q=!1,se=0;const Y=i.getParameter(i.VERSION);Y.indexOf("WebGL")!==-1?(se=parseFloat(/^WebGL (\d)/.exec(Y)[1]),q=se>=1):Y.indexOf("OpenGL ES")!==-1&&(se=parseFloat(/^OpenGL ES (\d)/.exec(Y)[1]),q=se>=2);let ue=null,ve={};const Ie=i.getParameter(i.SCISSOR_BOX),Ye=i.getParameter(i.VIEWPORT),mt=new Tt().fromArray(Ie),te=new Tt().fromArray(Ye);function le(N,pe,J,ie){const z=new Uint8Array(4),F=i.createTexture();i.bindTexture(N,F),i.texParameteri(N,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(N,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let fe=0;fe<J;fe++)N===i.TEXTURE_3D||N===i.TEXTURE_2D_ARRAY?i.texImage3D(pe,0,i.RGBA,1,1,ie,0,i.RGBA,i.UNSIGNED_BYTE,z):i.texImage2D(pe+fe,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,z);return F}const Te={};Te[i.TEXTURE_2D]=le(i.TEXTURE_2D,i.TEXTURE_2D,1),Te[i.TEXTURE_CUBE_MAP]=le(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Te[i.TEXTURE_2D_ARRAY]=le(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Te[i.TEXTURE_3D]=le(i.TEXTURE_3D,i.TEXTURE_3D,1,1),a.setClear(0,0,0,1),r.setClear(1),o.setClear(0),ge(i.DEPTH_TEST),r.setFunc(Us),et(!1),tt(uc),ge(i.CULL_FACE),O(ci);function ge(N){d[N]!==!0&&(i.enable(N),d[N]=!0)}function Be(N){d[N]!==!1&&(i.disable(N),d[N]=!1)}function Ve(N,pe){return h[N]!==pe?(i.bindFramebuffer(N,pe),h[N]=pe,N===i.DRAW_FRAMEBUFFER&&(h[i.FRAMEBUFFER]=pe),N===i.FRAMEBUFFER&&(h[i.DRAW_FRAMEBUFFER]=pe),!0):!1}function Je(N,pe){let J=f,ie=!1;if(N){J=u.get(pe),J===void 0&&(J=[],u.set(pe,J));const z=N.textures;if(J.length!==z.length||J[0]!==i.COLOR_ATTACHMENT0){for(let F=0,fe=z.length;F<fe;F++)J[F]=i.COLOR_ATTACHMENT0+F;J.length=z.length,ie=!0}}else J[0]!==i.BACK&&(J[0]=i.BACK,ie=!0);ie&&i.drawBuffers(J)}function At(N){return p!==N?(i.useProgram(N),p=N,!0):!1}const at={[$i]:i.FUNC_ADD,[mf]:i.FUNC_SUBTRACT,[gf]:i.FUNC_REVERSE_SUBTRACT};at[_f]=i.MIN,at[vf]=i.MAX;const Lt={[bf]:i.ZERO,[xf]:i.ONE,[yf]:i.SRC_COLOR,[Oo]:i.SRC_ALPHA,[Af]:i.SRC_ALPHA_SATURATE,[Tf]:i.DST_COLOR,[wf]:i.DST_ALPHA,[Mf]:i.ONE_MINUS_SRC_COLOR,[Ho]:i.ONE_MINUS_SRC_ALPHA,[Ef]:i.ONE_MINUS_DST_COLOR,[Sf]:i.ONE_MINUS_DST_ALPHA,[Rf]:i.CONSTANT_COLOR,[Cf]:i.ONE_MINUS_CONSTANT_COLOR,[If]:i.CONSTANT_ALPHA,[kf]:i.ONE_MINUS_CONSTANT_ALPHA};function O(N,pe,J,ie,z,F,fe,ze,Ct,lt){if(N===ci){_===!0&&(Be(i.BLEND),_=!1);return}if(_===!1&&(ge(i.BLEND),_=!0),N!==pf){if(N!==g||lt!==M){if((m!==$i||v!==$i)&&(i.blendEquation(i.FUNC_ADD),m=$i,v=$i),lt)switch(N){case Cs:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case dt:i.blendFunc(i.ONE,i.ONE);break;case fc:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case pc:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",N);break}else switch(N){case Cs:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case dt:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case fc:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case pc:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",N);break}y=null,x=null,C=null,E=null,A.set(0,0,0),R=0,g=N,M=lt}return}z=z||pe,F=F||J,fe=fe||ie,(pe!==m||z!==v)&&(i.blendEquationSeparate(at[pe],at[z]),m=pe,v=z),(J!==y||ie!==x||F!==C||fe!==E)&&(i.blendFuncSeparate(Lt[J],Lt[ie],Lt[F],Lt[fe]),y=J,x=ie,C=F,E=fe),(ze.equals(A)===!1||Ct!==R)&&(i.blendColor(ze.r,ze.g,ze.b,Ct),A.copy(ze),R=Ct),g=N,M=!1}function nn(N,pe){N.side===ot?Be(i.CULL_FACE):ge(i.CULL_FACE);let J=N.side===un;pe&&(J=!J),et(J),N.blending===Cs&&N.transparent===!1?O(ci):O(N.blending,N.blendEquation,N.blendSrc,N.blendDst,N.blendEquationAlpha,N.blendSrcAlpha,N.blendDstAlpha,N.blendColor,N.blendAlpha,N.premultipliedAlpha),r.setFunc(N.depthFunc),r.setTest(N.depthTest),r.setMask(N.depthWrite),a.setMask(N.colorWrite);const ie=N.stencilWrite;o.setTest(ie),ie&&(o.setMask(N.stencilWriteMask),o.setFunc(N.stencilFunc,N.stencilRef,N.stencilFuncMask),o.setOp(N.stencilFail,N.stencilZFail,N.stencilZPass)),Mt(N.polygonOffset,N.polygonOffsetFactor,N.polygonOffsetUnits),N.alphaToCoverage===!0?ge(i.SAMPLE_ALPHA_TO_COVERAGE):Be(i.SAMPLE_ALPHA_TO_COVERAGE)}function et(N){b!==N&&(N?i.frontFace(i.CW):i.frontFace(i.CCW),b=N)}function tt(N){N!==uf?(ge(i.CULL_FACE),N!==I&&(N===uc?i.cullFace(i.BACK):N===ff?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Be(i.CULL_FACE),I=N}function Ue(N){N!==L&&(q&&i.lineWidth(N),L=N)}function Mt(N,pe,J){N?(ge(i.POLYGON_OFFSET_FILL),(U!==pe||W!==J)&&(i.polygonOffset(pe,J),U=pe,W=J)):Be(i.POLYGON_OFFSET_FILL)}function Le(N){N?ge(i.SCISSOR_TEST):Be(i.SCISSOR_TEST)}function k(N){N===void 0&&(N=i.TEXTURE0+Z-1),ue!==N&&(i.activeTexture(N),ue=N)}function w(N,pe,J){J===void 0&&(ue===null?J=i.TEXTURE0+Z-1:J=ue);let ie=ve[J];ie===void 0&&(ie={type:void 0,texture:void 0},ve[J]=ie),(ie.type!==N||ie.texture!==pe)&&(ue!==J&&(i.activeTexture(J),ue=J),i.bindTexture(N,pe||Te[N]),ie.type=N,ie.texture=pe)}function $(){const N=ve[ue];N!==void 0&&N.type!==void 0&&(i.bindTexture(N.type,null),N.type=void 0,N.texture=void 0)}function ne(){try{i.compressedTexImage2D.apply(i,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function re(){try{i.compressedTexImage3D.apply(i,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function Q(){try{i.texSubImage2D.apply(i,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function Ee(){try{i.texSubImage3D.apply(i,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function _e(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function ye(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function rt(){try{i.texStorage2D.apply(i,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function oe(){try{i.texStorage3D.apply(i,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function Me(){try{i.texImage2D.apply(i,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function Ne(){try{i.texImage3D.apply(i,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function Ge(N){mt.equals(N)===!1&&(i.scissor(N.x,N.y,N.z,N.w),mt.copy(N))}function we(N){te.equals(N)===!1&&(i.viewport(N.x,N.y,N.z,N.w),te.copy(N))}function nt(N,pe){let J=c.get(pe);J===void 0&&(J=new WeakMap,c.set(pe,J));let ie=J.get(N);ie===void 0&&(ie=i.getUniformBlockIndex(pe,N.name),J.set(N,ie))}function je(N,pe){const ie=c.get(pe).get(N);l.get(pe)!==ie&&(i.uniformBlockBinding(pe,ie,N.__bindingPointIndex),l.set(pe,ie))}function bt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),r.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),d={},ue=null,ve={},h={},u=new WeakMap,f=[],p=null,_=!1,g=null,m=null,y=null,x=null,v=null,C=null,E=null,A=new $e(0,0,0),R=0,M=!1,b=null,I=null,L=null,U=null,W=null,mt.set(0,0,i.canvas.width,i.canvas.height),te.set(0,0,i.canvas.width,i.canvas.height),a.reset(),r.reset(),o.reset()}return{buffers:{color:a,depth:r,stencil:o},enable:ge,disable:Be,bindFramebuffer:Ve,drawBuffers:Je,useProgram:At,setBlending:O,setMaterial:nn,setFlipSided:et,setCullFace:tt,setLineWidth:Ue,setPolygonOffset:Mt,setScissorTest:Le,activeTexture:k,bindTexture:w,unbindTexture:$,compressedTexImage2D:ne,compressedTexImage3D:re,texImage2D:Me,texImage3D:Ne,updateUBOMapping:nt,uniformBlockBinding:je,texStorage2D:rt,texStorage3D:oe,texSubImage2D:Q,texSubImage3D:Ee,compressedTexSubImage2D:_e,compressedTexSubImage3D:ye,scissor:Ge,viewport:we,reset:bt}}function ld(i,e,t,n){const s=ov(n);switch(t){case Ih:return i*e;case Ph:return i*e;case Lh:return i*e*2;case Dh:return i*e/s.components*s.byteLength;case Fl:return i*e/s.components*s.byteLength;case Uh:return i*e*2/s.components*s.byteLength;case Bl:return i*e*2/s.components*s.byteLength;case kh:return i*e*3/s.components*s.byteLength;case Un:return i*e*4/s.components*s.byteLength;case Ol:return i*e*4/s.components*s.byteLength;case mr:case gr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case _r:case vr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Qo:case tl:return Math.max(i,16)*Math.max(e,8)/4;case Ko:case el:return Math.max(i,8)*Math.max(e,8)/2;case nl:case il:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case sl:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case al:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case rl:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case ol:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case ll:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case cl:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case dl:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case hl:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case ul:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case fl:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case pl:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case ml:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case gl:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case _l:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case vl:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case br:case bl:case xl:return Math.ceil(i/4)*Math.ceil(e/4)*16;case zh:case yl:return Math.ceil(i/4)*Math.ceil(e/4)*8;case Ml:case wl:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function ov(i){switch(i){case pi:case Ah:return{byteLength:1,components:1};case _a:case Rh:case di:return{byteLength:2,components:1};case zl:case Nl:return{byteLength:2,components:4};case ts:case Ul:case oi:return{byteLength:4,components:1};case Ch:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}function lv(i,e,t,n,s,a,r){const o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new he,d=new WeakMap;let h;const u=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function p(k,w){return f?new OffscreenCanvas(k,w):ba("canvas")}function _(k,w,$){let ne=1;const re=Le(k);if((re.width>$||re.height>$)&&(ne=$/Math.max(re.width,re.height)),ne<1)if(typeof HTMLImageElement<"u"&&k instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&k instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&k instanceof ImageBitmap||typeof VideoFrame<"u"&&k instanceof VideoFrame){const Q=Math.floor(ne*re.width),Ee=Math.floor(ne*re.height);h===void 0&&(h=p(Q,Ee));const _e=w?p(Q,Ee):h;return _e.width=Q,_e.height=Ee,_e.getContext("2d").drawImage(k,0,0,Q,Ee),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+re.width+"x"+re.height+") to ("+Q+"x"+Ee+")."),_e}else return"data"in k&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+re.width+"x"+re.height+")."),k;return k}function g(k){return k.generateMipmaps}function m(k){i.generateMipmap(k)}function y(k){return k.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:k.isWebGL3DRenderTarget?i.TEXTURE_3D:k.isWebGLArrayRenderTarget||k.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function x(k,w,$,ne,re=!1){if(k!==null){if(i[k]!==void 0)return i[k];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+k+"'")}let Q=w;if(w===i.RED&&($===i.FLOAT&&(Q=i.R32F),$===i.HALF_FLOAT&&(Q=i.R16F),$===i.UNSIGNED_BYTE&&(Q=i.R8)),w===i.RED_INTEGER&&($===i.UNSIGNED_BYTE&&(Q=i.R8UI),$===i.UNSIGNED_SHORT&&(Q=i.R16UI),$===i.UNSIGNED_INT&&(Q=i.R32UI),$===i.BYTE&&(Q=i.R8I),$===i.SHORT&&(Q=i.R16I),$===i.INT&&(Q=i.R32I)),w===i.RG&&($===i.FLOAT&&(Q=i.RG32F),$===i.HALF_FLOAT&&(Q=i.RG16F),$===i.UNSIGNED_BYTE&&(Q=i.RG8)),w===i.RG_INTEGER&&($===i.UNSIGNED_BYTE&&(Q=i.RG8UI),$===i.UNSIGNED_SHORT&&(Q=i.RG16UI),$===i.UNSIGNED_INT&&(Q=i.RG32UI),$===i.BYTE&&(Q=i.RG8I),$===i.SHORT&&(Q=i.RG16I),$===i.INT&&(Q=i.RG32I)),w===i.RGB_INTEGER&&($===i.UNSIGNED_BYTE&&(Q=i.RGB8UI),$===i.UNSIGNED_SHORT&&(Q=i.RGB16UI),$===i.UNSIGNED_INT&&(Q=i.RGB32UI),$===i.BYTE&&(Q=i.RGB8I),$===i.SHORT&&(Q=i.RGB16I),$===i.INT&&(Q=i.RGB32I)),w===i.RGBA_INTEGER&&($===i.UNSIGNED_BYTE&&(Q=i.RGBA8UI),$===i.UNSIGNED_SHORT&&(Q=i.RGBA16UI),$===i.UNSIGNED_INT&&(Q=i.RGBA32UI),$===i.BYTE&&(Q=i.RGBA8I),$===i.SHORT&&(Q=i.RGBA16I),$===i.INT&&(Q=i.RGBA32I)),w===i.RGB&&$===i.UNSIGNED_INT_5_9_9_9_REV&&(Q=i.RGB9_E5),w===i.RGBA){const Ee=re?Fr:ht.getTransfer(ne);$===i.FLOAT&&(Q=i.RGBA32F),$===i.HALF_FLOAT&&(Q=i.RGBA16F),$===i.UNSIGNED_BYTE&&(Q=Ee===xt?i.SRGB8_ALPHA8:i.RGBA8),$===i.UNSIGNED_SHORT_4_4_4_4&&(Q=i.RGBA4),$===i.UNSIGNED_SHORT_5_5_5_1&&(Q=i.RGB5_A1)}return(Q===i.R16F||Q===i.R32F||Q===i.RG16F||Q===i.RG32F||Q===i.RGBA16F||Q===i.RGBA32F)&&e.get("EXT_color_buffer_float"),Q}function v(k,w){let $;return k?w===null||w===ts||w===Fs?$=i.DEPTH24_STENCIL8:w===oi?$=i.DEPTH32F_STENCIL8:w===_a&&($=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):w===null||w===ts||w===Fs?$=i.DEPTH_COMPONENT24:w===oi?$=i.DEPTH_COMPONENT32F:w===_a&&($=i.DEPTH_COMPONENT16),$}function C(k,w){return g(k)===!0||k.isFramebufferTexture&&k.minFilter!==en&&k.minFilter!==dn?Math.log2(Math.max(w.width,w.height))+1:k.mipmaps!==void 0&&k.mipmaps.length>0?k.mipmaps.length:k.isCompressedTexture&&Array.isArray(k.image)?w.mipmaps.length:1}function E(k){const w=k.target;w.removeEventListener("dispose",E),R(w),w.isVideoTexture&&d.delete(w)}function A(k){const w=k.target;w.removeEventListener("dispose",A),b(w)}function R(k){const w=n.get(k);if(w.__webglInit===void 0)return;const $=k.source,ne=u.get($);if(ne){const re=ne[w.__cacheKey];re.usedTimes--,re.usedTimes===0&&M(k),Object.keys(ne).length===0&&u.delete($)}n.remove(k)}function M(k){const w=n.get(k);i.deleteTexture(w.__webglTexture);const $=k.source,ne=u.get($);delete ne[w.__cacheKey],r.memory.textures--}function b(k){const w=n.get(k);if(k.depthTexture&&(k.depthTexture.dispose(),n.remove(k.depthTexture)),k.isWebGLCubeRenderTarget)for(let ne=0;ne<6;ne++){if(Array.isArray(w.__webglFramebuffer[ne]))for(let re=0;re<w.__webglFramebuffer[ne].length;re++)i.deleteFramebuffer(w.__webglFramebuffer[ne][re]);else i.deleteFramebuffer(w.__webglFramebuffer[ne]);w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer[ne])}else{if(Array.isArray(w.__webglFramebuffer))for(let ne=0;ne<w.__webglFramebuffer.length;ne++)i.deleteFramebuffer(w.__webglFramebuffer[ne]);else i.deleteFramebuffer(w.__webglFramebuffer);if(w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer),w.__webglMultisampledFramebuffer&&i.deleteFramebuffer(w.__webglMultisampledFramebuffer),w.__webglColorRenderbuffer)for(let ne=0;ne<w.__webglColorRenderbuffer.length;ne++)w.__webglColorRenderbuffer[ne]&&i.deleteRenderbuffer(w.__webglColorRenderbuffer[ne]);w.__webglDepthRenderbuffer&&i.deleteRenderbuffer(w.__webglDepthRenderbuffer)}const $=k.textures;for(let ne=0,re=$.length;ne<re;ne++){const Q=n.get($[ne]);Q.__webglTexture&&(i.deleteTexture(Q.__webglTexture),r.memory.textures--),n.remove($[ne])}n.remove(k)}let I=0;function L(){I=0}function U(){const k=I;return k>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+k+" texture units while this GPU supports only "+s.maxTextures),I+=1,k}function W(k){const w=[];return w.push(k.wrapS),w.push(k.wrapT),w.push(k.wrapR||0),w.push(k.magFilter),w.push(k.minFilter),w.push(k.anisotropy),w.push(k.internalFormat),w.push(k.format),w.push(k.type),w.push(k.generateMipmaps),w.push(k.premultiplyAlpha),w.push(k.flipY),w.push(k.unpackAlignment),w.push(k.colorSpace),w.join()}function Z(k,w){const $=n.get(k);if(k.isVideoTexture&&Ue(k),k.isRenderTargetTexture===!1&&k.version>0&&$.__version!==k.version){const ne=k.image;if(ne===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(ne.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{te($,k,w);return}}t.bindTexture(i.TEXTURE_2D,$.__webglTexture,i.TEXTURE0+w)}function q(k,w){const $=n.get(k);if(k.version>0&&$.__version!==k.version){te($,k,w);return}t.bindTexture(i.TEXTURE_2D_ARRAY,$.__webglTexture,i.TEXTURE0+w)}function se(k,w){const $=n.get(k);if(k.version>0&&$.__version!==k.version){te($,k,w);return}t.bindTexture(i.TEXTURE_3D,$.__webglTexture,i.TEXTURE0+w)}function Y(k,w){const $=n.get(k);if(k.version>0&&$.__version!==k.version){le($,k,w);return}t.bindTexture(i.TEXTURE_CUBE_MAP,$.__webglTexture,i.TEXTURE0+w)}const ue={[es]:i.REPEAT,[Xi]:i.CLAMP_TO_EDGE,[Zo]:i.MIRRORED_REPEAT},ve={[en]:i.NEAREST,[Uf]:i.NEAREST_MIPMAP_NEAREST,[ka]:i.NEAREST_MIPMAP_LINEAR,[dn]:i.LINEAR,[pr]:i.LINEAR_MIPMAP_NEAREST,[jn]:i.LINEAR_MIPMAP_LINEAR},Ie={[Bf]:i.NEVER,[Wf]:i.ALWAYS,[Of]:i.LESS,[Fh]:i.LEQUAL,[Hf]:i.EQUAL,[$f]:i.GEQUAL,[Gf]:i.GREATER,[Vf]:i.NOTEQUAL};function Ye(k,w){if(w.type===oi&&e.has("OES_texture_float_linear")===!1&&(w.magFilter===dn||w.magFilter===pr||w.magFilter===ka||w.magFilter===jn||w.minFilter===dn||w.minFilter===pr||w.minFilter===ka||w.minFilter===jn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(k,i.TEXTURE_WRAP_S,ue[w.wrapS]),i.texParameteri(k,i.TEXTURE_WRAP_T,ue[w.wrapT]),(k===i.TEXTURE_3D||k===i.TEXTURE_2D_ARRAY)&&i.texParameteri(k,i.TEXTURE_WRAP_R,ue[w.wrapR]),i.texParameteri(k,i.TEXTURE_MAG_FILTER,ve[w.magFilter]),i.texParameteri(k,i.TEXTURE_MIN_FILTER,ve[w.minFilter]),w.compareFunction&&(i.texParameteri(k,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(k,i.TEXTURE_COMPARE_FUNC,Ie[w.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(w.magFilter===en||w.minFilter!==ka&&w.minFilter!==jn||w.type===oi&&e.has("OES_texture_float_linear")===!1)return;if(w.anisotropy>1||n.get(w).__currentAnisotropy){const $=e.get("EXT_texture_filter_anisotropic");i.texParameterf(k,$.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(w.anisotropy,s.getMaxAnisotropy())),n.get(w).__currentAnisotropy=w.anisotropy}}}function mt(k,w){let $=!1;k.__webglInit===void 0&&(k.__webglInit=!0,w.addEventListener("dispose",E));const ne=w.source;let re=u.get(ne);re===void 0&&(re={},u.set(ne,re));const Q=W(w);if(Q!==k.__cacheKey){re[Q]===void 0&&(re[Q]={texture:i.createTexture(),usedTimes:0},r.memory.textures++,$=!0),re[Q].usedTimes++;const Ee=re[k.__cacheKey];Ee!==void 0&&(re[k.__cacheKey].usedTimes--,Ee.usedTimes===0&&M(w)),k.__cacheKey=Q,k.__webglTexture=re[Q].texture}return $}function te(k,w,$){let ne=i.TEXTURE_2D;(w.isDataArrayTexture||w.isCompressedArrayTexture)&&(ne=i.TEXTURE_2D_ARRAY),w.isData3DTexture&&(ne=i.TEXTURE_3D);const re=mt(k,w),Q=w.source;t.bindTexture(ne,k.__webglTexture,i.TEXTURE0+$);const Ee=n.get(Q);if(Q.version!==Ee.__version||re===!0){t.activeTexture(i.TEXTURE0+$);const _e=ht.getPrimaries(ht.workingColorSpace),ye=w.colorSpace===Ei?null:ht.getPrimaries(w.colorSpace),rt=w.colorSpace===Ei||_e===ye?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,rt);let oe=_(w.image,!1,s.maxTextureSize);oe=Mt(w,oe);const Me=a.convert(w.format,w.colorSpace),Ne=a.convert(w.type);let Ge=x(w.internalFormat,Me,Ne,w.colorSpace,w.isVideoTexture);Ye(ne,w);let we;const nt=w.mipmaps,je=w.isVideoTexture!==!0,bt=Ee.__version===void 0||re===!0,N=Q.dataReady,pe=C(w,oe);if(w.isDepthTexture)Ge=v(w.format===Bs,w.type),bt&&(je?t.texStorage2D(i.TEXTURE_2D,1,Ge,oe.width,oe.height):t.texImage2D(i.TEXTURE_2D,0,Ge,oe.width,oe.height,0,Me,Ne,null));else if(w.isDataTexture)if(nt.length>0){je&&bt&&t.texStorage2D(i.TEXTURE_2D,pe,Ge,nt[0].width,nt[0].height);for(let J=0,ie=nt.length;J<ie;J++)we=nt[J],je?N&&t.texSubImage2D(i.TEXTURE_2D,J,0,0,we.width,we.height,Me,Ne,we.data):t.texImage2D(i.TEXTURE_2D,J,Ge,we.width,we.height,0,Me,Ne,we.data);w.generateMipmaps=!1}else je?(bt&&t.texStorage2D(i.TEXTURE_2D,pe,Ge,oe.width,oe.height),N&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,oe.width,oe.height,Me,Ne,oe.data)):t.texImage2D(i.TEXTURE_2D,0,Ge,oe.width,oe.height,0,Me,Ne,oe.data);else if(w.isCompressedTexture)if(w.isCompressedArrayTexture){je&&bt&&t.texStorage3D(i.TEXTURE_2D_ARRAY,pe,Ge,nt[0].width,nt[0].height,oe.depth);for(let J=0,ie=nt.length;J<ie;J++)if(we=nt[J],w.format!==Un)if(Me!==null)if(je){if(N)if(w.layerUpdates.size>0){const z=ld(we.width,we.height,w.format,w.type);for(const F of w.layerUpdates){const fe=we.data.subarray(F*z/we.data.BYTES_PER_ELEMENT,(F+1)*z/we.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,J,0,0,F,we.width,we.height,1,Me,fe)}w.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,J,0,0,0,we.width,we.height,oe.depth,Me,we.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,J,Ge,we.width,we.height,oe.depth,0,we.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else je?N&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,J,0,0,0,we.width,we.height,oe.depth,Me,Ne,we.data):t.texImage3D(i.TEXTURE_2D_ARRAY,J,Ge,we.width,we.height,oe.depth,0,Me,Ne,we.data)}else{je&&bt&&t.texStorage2D(i.TEXTURE_2D,pe,Ge,nt[0].width,nt[0].height);for(let J=0,ie=nt.length;J<ie;J++)we=nt[J],w.format!==Un?Me!==null?je?N&&t.compressedTexSubImage2D(i.TEXTURE_2D,J,0,0,we.width,we.height,Me,we.data):t.compressedTexImage2D(i.TEXTURE_2D,J,Ge,we.width,we.height,0,we.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):je?N&&t.texSubImage2D(i.TEXTURE_2D,J,0,0,we.width,we.height,Me,Ne,we.data):t.texImage2D(i.TEXTURE_2D,J,Ge,we.width,we.height,0,Me,Ne,we.data)}else if(w.isDataArrayTexture)if(je){if(bt&&t.texStorage3D(i.TEXTURE_2D_ARRAY,pe,Ge,oe.width,oe.height,oe.depth),N)if(w.layerUpdates.size>0){const J=ld(oe.width,oe.height,w.format,w.type);for(const ie of w.layerUpdates){const z=oe.data.subarray(ie*J/oe.data.BYTES_PER_ELEMENT,(ie+1)*J/oe.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,ie,oe.width,oe.height,1,Me,Ne,z)}w.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,oe.width,oe.height,oe.depth,Me,Ne,oe.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,Ge,oe.width,oe.height,oe.depth,0,Me,Ne,oe.data);else if(w.isData3DTexture)je?(bt&&t.texStorage3D(i.TEXTURE_3D,pe,Ge,oe.width,oe.height,oe.depth),N&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,oe.width,oe.height,oe.depth,Me,Ne,oe.data)):t.texImage3D(i.TEXTURE_3D,0,Ge,oe.width,oe.height,oe.depth,0,Me,Ne,oe.data);else if(w.isFramebufferTexture){if(bt)if(je)t.texStorage2D(i.TEXTURE_2D,pe,Ge,oe.width,oe.height);else{let J=oe.width,ie=oe.height;for(let z=0;z<pe;z++)t.texImage2D(i.TEXTURE_2D,z,Ge,J,ie,0,Me,Ne,null),J>>=1,ie>>=1}}else if(nt.length>0){if(je&&bt){const J=Le(nt[0]);t.texStorage2D(i.TEXTURE_2D,pe,Ge,J.width,J.height)}for(let J=0,ie=nt.length;J<ie;J++)we=nt[J],je?N&&t.texSubImage2D(i.TEXTURE_2D,J,0,0,Me,Ne,we):t.texImage2D(i.TEXTURE_2D,J,Ge,Me,Ne,we);w.generateMipmaps=!1}else if(je){if(bt){const J=Le(oe);t.texStorage2D(i.TEXTURE_2D,pe,Ge,J.width,J.height)}N&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,Me,Ne,oe)}else t.texImage2D(i.TEXTURE_2D,0,Ge,Me,Ne,oe);g(w)&&m(ne),Ee.__version=Q.version,w.onUpdate&&w.onUpdate(w)}k.__version=w.version}function le(k,w,$){if(w.image.length!==6)return;const ne=mt(k,w),re=w.source;t.bindTexture(i.TEXTURE_CUBE_MAP,k.__webglTexture,i.TEXTURE0+$);const Q=n.get(re);if(re.version!==Q.__version||ne===!0){t.activeTexture(i.TEXTURE0+$);const Ee=ht.getPrimaries(ht.workingColorSpace),_e=w.colorSpace===Ei?null:ht.getPrimaries(w.colorSpace),ye=w.colorSpace===Ei||Ee===_e?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ye);const rt=w.isCompressedTexture||w.image[0].isCompressedTexture,oe=w.image[0]&&w.image[0].isDataTexture,Me=[];for(let ie=0;ie<6;ie++)!rt&&!oe?Me[ie]=_(w.image[ie],!0,s.maxCubemapSize):Me[ie]=oe?w.image[ie].image:w.image[ie],Me[ie]=Mt(w,Me[ie]);const Ne=Me[0],Ge=a.convert(w.format,w.colorSpace),we=a.convert(w.type),nt=x(w.internalFormat,Ge,we,w.colorSpace),je=w.isVideoTexture!==!0,bt=Q.__version===void 0||ne===!0,N=re.dataReady;let pe=C(w,Ne);Ye(i.TEXTURE_CUBE_MAP,w);let J;if(rt){je&&bt&&t.texStorage2D(i.TEXTURE_CUBE_MAP,pe,nt,Ne.width,Ne.height);for(let ie=0;ie<6;ie++){J=Me[ie].mipmaps;for(let z=0;z<J.length;z++){const F=J[z];w.format!==Un?Ge!==null?je?N&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,z,0,0,F.width,F.height,Ge,F.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,z,nt,F.width,F.height,0,F.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):je?N&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,z,0,0,F.width,F.height,Ge,we,F.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,z,nt,F.width,F.height,0,Ge,we,F.data)}}}else{if(J=w.mipmaps,je&&bt){J.length>0&&pe++;const ie=Le(Me[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,pe,nt,ie.width,ie.height)}for(let ie=0;ie<6;ie++)if(oe){je?N&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,0,0,0,Me[ie].width,Me[ie].height,Ge,we,Me[ie].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,0,nt,Me[ie].width,Me[ie].height,0,Ge,we,Me[ie].data);for(let z=0;z<J.length;z++){const fe=J[z].image[ie].image;je?N&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,z+1,0,0,fe.width,fe.height,Ge,we,fe.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,z+1,nt,fe.width,fe.height,0,Ge,we,fe.data)}}else{je?N&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,0,0,0,Ge,we,Me[ie]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,0,nt,Ge,we,Me[ie]);for(let z=0;z<J.length;z++){const F=J[z];je?N&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,z+1,0,0,Ge,we,F.image[ie]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,z+1,nt,Ge,we,F.image[ie])}}}g(w)&&m(i.TEXTURE_CUBE_MAP),Q.__version=re.version,w.onUpdate&&w.onUpdate(w)}k.__version=w.version}function Te(k,w,$,ne,re,Q){const Ee=a.convert($.format,$.colorSpace),_e=a.convert($.type),ye=x($.internalFormat,Ee,_e,$.colorSpace),rt=n.get(w),oe=n.get($);if(oe.__renderTarget=w,!rt.__hasExternalTextures){const Me=Math.max(1,w.width>>Q),Ne=Math.max(1,w.height>>Q);re===i.TEXTURE_3D||re===i.TEXTURE_2D_ARRAY?t.texImage3D(re,Q,ye,Me,Ne,w.depth,0,Ee,_e,null):t.texImage2D(re,Q,ye,Me,Ne,0,Ee,_e,null)}t.bindFramebuffer(i.FRAMEBUFFER,k),tt(w)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ne,re,oe.__webglTexture,0,et(w)):(re===i.TEXTURE_2D||re>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&re<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,ne,re,oe.__webglTexture,Q),t.bindFramebuffer(i.FRAMEBUFFER,null)}function ge(k,w,$){if(i.bindRenderbuffer(i.RENDERBUFFER,k),w.depthBuffer){const ne=w.depthTexture,re=ne&&ne.isDepthTexture?ne.type:null,Q=v(w.stencilBuffer,re),Ee=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,_e=et(w);tt(w)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,_e,Q,w.width,w.height):$?i.renderbufferStorageMultisample(i.RENDERBUFFER,_e,Q,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,Q,w.width,w.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Ee,i.RENDERBUFFER,k)}else{const ne=w.textures;for(let re=0;re<ne.length;re++){const Q=ne[re],Ee=a.convert(Q.format,Q.colorSpace),_e=a.convert(Q.type),ye=x(Q.internalFormat,Ee,_e,Q.colorSpace),rt=et(w);$&&tt(w)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,rt,ye,w.width,w.height):tt(w)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,rt,ye,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,ye,w.width,w.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Be(k,w){if(w&&w.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,k),!(w.depthTexture&&w.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const ne=n.get(w.depthTexture);ne.__renderTarget=w,(!ne.__webglTexture||w.depthTexture.image.width!==w.width||w.depthTexture.image.height!==w.height)&&(w.depthTexture.image.width=w.width,w.depthTexture.image.height=w.height,w.depthTexture.needsUpdate=!0),Z(w.depthTexture,0);const re=ne.__webglTexture,Q=et(w);if(w.depthTexture.format===Is)tt(w)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,re,0,Q):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,re,0);else if(w.depthTexture.format===Bs)tt(w)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,re,0,Q):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,re,0);else throw new Error("Unknown depthTexture format")}function Ve(k){const w=n.get(k),$=k.isWebGLCubeRenderTarget===!0;if(w.__boundDepthTexture!==k.depthTexture){const ne=k.depthTexture;if(w.__depthDisposeCallback&&w.__depthDisposeCallback(),ne){const re=()=>{delete w.__boundDepthTexture,delete w.__depthDisposeCallback,ne.removeEventListener("dispose",re)};ne.addEventListener("dispose",re),w.__depthDisposeCallback=re}w.__boundDepthTexture=ne}if(k.depthTexture&&!w.__autoAllocateDepthBuffer){if($)throw new Error("target.depthTexture not supported in Cube render targets");Be(w.__webglFramebuffer,k)}else if($){w.__webglDepthbuffer=[];for(let ne=0;ne<6;ne++)if(t.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer[ne]),w.__webglDepthbuffer[ne]===void 0)w.__webglDepthbuffer[ne]=i.createRenderbuffer(),ge(w.__webglDepthbuffer[ne],k,!1);else{const re=k.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Q=w.__webglDepthbuffer[ne];i.bindRenderbuffer(i.RENDERBUFFER,Q),i.framebufferRenderbuffer(i.FRAMEBUFFER,re,i.RENDERBUFFER,Q)}}else if(t.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer),w.__webglDepthbuffer===void 0)w.__webglDepthbuffer=i.createRenderbuffer(),ge(w.__webglDepthbuffer,k,!1);else{const ne=k.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,re=w.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,re),i.framebufferRenderbuffer(i.FRAMEBUFFER,ne,i.RENDERBUFFER,re)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function Je(k,w,$){const ne=n.get(k);w!==void 0&&Te(ne.__webglFramebuffer,k,k.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),$!==void 0&&Ve(k)}function At(k){const w=k.texture,$=n.get(k),ne=n.get(w);k.addEventListener("dispose",A);const re=k.textures,Q=k.isWebGLCubeRenderTarget===!0,Ee=re.length>1;if(Ee||(ne.__webglTexture===void 0&&(ne.__webglTexture=i.createTexture()),ne.__version=w.version,r.memory.textures++),Q){$.__webglFramebuffer=[];for(let _e=0;_e<6;_e++)if(w.mipmaps&&w.mipmaps.length>0){$.__webglFramebuffer[_e]=[];for(let ye=0;ye<w.mipmaps.length;ye++)$.__webglFramebuffer[_e][ye]=i.createFramebuffer()}else $.__webglFramebuffer[_e]=i.createFramebuffer()}else{if(w.mipmaps&&w.mipmaps.length>0){$.__webglFramebuffer=[];for(let _e=0;_e<w.mipmaps.length;_e++)$.__webglFramebuffer[_e]=i.createFramebuffer()}else $.__webglFramebuffer=i.createFramebuffer();if(Ee)for(let _e=0,ye=re.length;_e<ye;_e++){const rt=n.get(re[_e]);rt.__webglTexture===void 0&&(rt.__webglTexture=i.createTexture(),r.memory.textures++)}if(k.samples>0&&tt(k)===!1){$.__webglMultisampledFramebuffer=i.createFramebuffer(),$.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,$.__webglMultisampledFramebuffer);for(let _e=0;_e<re.length;_e++){const ye=re[_e];$.__webglColorRenderbuffer[_e]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,$.__webglColorRenderbuffer[_e]);const rt=a.convert(ye.format,ye.colorSpace),oe=a.convert(ye.type),Me=x(ye.internalFormat,rt,oe,ye.colorSpace,k.isXRRenderTarget===!0),Ne=et(k);i.renderbufferStorageMultisample(i.RENDERBUFFER,Ne,Me,k.width,k.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+_e,i.RENDERBUFFER,$.__webglColorRenderbuffer[_e])}i.bindRenderbuffer(i.RENDERBUFFER,null),k.depthBuffer&&($.__webglDepthRenderbuffer=i.createRenderbuffer(),ge($.__webglDepthRenderbuffer,k,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(Q){t.bindTexture(i.TEXTURE_CUBE_MAP,ne.__webglTexture),Ye(i.TEXTURE_CUBE_MAP,w);for(let _e=0;_e<6;_e++)if(w.mipmaps&&w.mipmaps.length>0)for(let ye=0;ye<w.mipmaps.length;ye++)Te($.__webglFramebuffer[_e][ye],k,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,ye);else Te($.__webglFramebuffer[_e],k,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,0);g(w)&&m(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Ee){for(let _e=0,ye=re.length;_e<ye;_e++){const rt=re[_e],oe=n.get(rt);t.bindTexture(i.TEXTURE_2D,oe.__webglTexture),Ye(i.TEXTURE_2D,rt),Te($.__webglFramebuffer,k,rt,i.COLOR_ATTACHMENT0+_e,i.TEXTURE_2D,0),g(rt)&&m(i.TEXTURE_2D)}t.unbindTexture()}else{let _e=i.TEXTURE_2D;if((k.isWebGL3DRenderTarget||k.isWebGLArrayRenderTarget)&&(_e=k.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(_e,ne.__webglTexture),Ye(_e,w),w.mipmaps&&w.mipmaps.length>0)for(let ye=0;ye<w.mipmaps.length;ye++)Te($.__webglFramebuffer[ye],k,w,i.COLOR_ATTACHMENT0,_e,ye);else Te($.__webglFramebuffer,k,w,i.COLOR_ATTACHMENT0,_e,0);g(w)&&m(_e),t.unbindTexture()}k.depthBuffer&&Ve(k)}function at(k){const w=k.textures;for(let $=0,ne=w.length;$<ne;$++){const re=w[$];if(g(re)){const Q=y(k),Ee=n.get(re).__webglTexture;t.bindTexture(Q,Ee),m(Q),t.unbindTexture()}}}const Lt=[],O=[];function nn(k){if(k.samples>0){if(tt(k)===!1){const w=k.textures,$=k.width,ne=k.height;let re=i.COLOR_BUFFER_BIT;const Q=k.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Ee=n.get(k),_e=w.length>1;if(_e)for(let ye=0;ye<w.length;ye++)t.bindFramebuffer(i.FRAMEBUFFER,Ee.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ye,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,Ee.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ye,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,Ee.__webglMultisampledFramebuffer),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ee.__webglFramebuffer);for(let ye=0;ye<w.length;ye++){if(k.resolveDepthBuffer&&(k.depthBuffer&&(re|=i.DEPTH_BUFFER_BIT),k.stencilBuffer&&k.resolveStencilBuffer&&(re|=i.STENCIL_BUFFER_BIT)),_e){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Ee.__webglColorRenderbuffer[ye]);const rt=n.get(w[ye]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,rt,0)}i.blitFramebuffer(0,0,$,ne,0,0,$,ne,re,i.NEAREST),l===!0&&(Lt.length=0,O.length=0,Lt.push(i.COLOR_ATTACHMENT0+ye),k.depthBuffer&&k.resolveDepthBuffer===!1&&(Lt.push(Q),O.push(Q),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,O)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Lt))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),_e)for(let ye=0;ye<w.length;ye++){t.bindFramebuffer(i.FRAMEBUFFER,Ee.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ye,i.RENDERBUFFER,Ee.__webglColorRenderbuffer[ye]);const rt=n.get(w[ye]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,Ee.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ye,i.TEXTURE_2D,rt,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ee.__webglMultisampledFramebuffer)}else if(k.depthBuffer&&k.resolveDepthBuffer===!1&&l){const w=k.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[w])}}}function et(k){return Math.min(s.maxSamples,k.samples)}function tt(k){const w=n.get(k);return k.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&w.__useRenderToTexture!==!1}function Ue(k){const w=r.render.frame;d.get(k)!==w&&(d.set(k,w),k.update())}function Mt(k,w){const $=k.colorSpace,ne=k.format,re=k.type;return k.isCompressedTexture===!0||k.isVideoTexture===!0||$!==Gs&&$!==Ei&&(ht.getTransfer($)===xt?(ne!==Un||re!==pi)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",$)),w}function Le(k){return typeof HTMLImageElement<"u"&&k instanceof HTMLImageElement?(c.width=k.naturalWidth||k.width,c.height=k.naturalHeight||k.height):typeof VideoFrame<"u"&&k instanceof VideoFrame?(c.width=k.displayWidth,c.height=k.displayHeight):(c.width=k.width,c.height=k.height),c}this.allocateTextureUnit=U,this.resetTextureUnits=L,this.setTexture2D=Z,this.setTexture2DArray=q,this.setTexture3D=se,this.setTextureCube=Y,this.rebindTextures=Je,this.setupRenderTarget=At,this.updateRenderTargetMipmap=at,this.updateMultisampleRenderTarget=nn,this.setupDepthRenderbuffer=Ve,this.setupFrameBufferTexture=Te,this.useMultisampledRTT=tt}function cv(i,e){function t(n,s=Ei){let a;const r=ht.getTransfer(s);if(n===pi)return i.UNSIGNED_BYTE;if(n===zl)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Nl)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Ch)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Ah)return i.BYTE;if(n===Rh)return i.SHORT;if(n===_a)return i.UNSIGNED_SHORT;if(n===Ul)return i.INT;if(n===ts)return i.UNSIGNED_INT;if(n===oi)return i.FLOAT;if(n===di)return i.HALF_FLOAT;if(n===Ih)return i.ALPHA;if(n===kh)return i.RGB;if(n===Un)return i.RGBA;if(n===Ph)return i.LUMINANCE;if(n===Lh)return i.LUMINANCE_ALPHA;if(n===Is)return i.DEPTH_COMPONENT;if(n===Bs)return i.DEPTH_STENCIL;if(n===Dh)return i.RED;if(n===Fl)return i.RED_INTEGER;if(n===Uh)return i.RG;if(n===Bl)return i.RG_INTEGER;if(n===Ol)return i.RGBA_INTEGER;if(n===mr||n===gr||n===_r||n===vr)if(r===xt)if(a=e.get("WEBGL_compressed_texture_s3tc_srgb"),a!==null){if(n===mr)return a.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===gr)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===_r)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===vr)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(a=e.get("WEBGL_compressed_texture_s3tc"),a!==null){if(n===mr)return a.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===gr)return a.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===_r)return a.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===vr)return a.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Ko||n===Qo||n===el||n===tl)if(a=e.get("WEBGL_compressed_texture_pvrtc"),a!==null){if(n===Ko)return a.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Qo)return a.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===el)return a.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===tl)return a.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===nl||n===il||n===sl)if(a=e.get("WEBGL_compressed_texture_etc"),a!==null){if(n===nl||n===il)return r===xt?a.COMPRESSED_SRGB8_ETC2:a.COMPRESSED_RGB8_ETC2;if(n===sl)return r===xt?a.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:a.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===al||n===rl||n===ol||n===ll||n===cl||n===dl||n===hl||n===ul||n===fl||n===pl||n===ml||n===gl||n===_l||n===vl)if(a=e.get("WEBGL_compressed_texture_astc"),a!==null){if(n===al)return r===xt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:a.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===rl)return r===xt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:a.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===ol)return r===xt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:a.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===ll)return r===xt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:a.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===cl)return r===xt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:a.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===dl)return r===xt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:a.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===hl)return r===xt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:a.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===ul)return r===xt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:a.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===fl)return r===xt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:a.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===pl)return r===xt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:a.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===ml)return r===xt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:a.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===gl)return r===xt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:a.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===_l)return r===xt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:a.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===vl)return r===xt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:a.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===br||n===bl||n===xl)if(a=e.get("EXT_texture_compression_bptc"),a!==null){if(n===br)return r===xt?a.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:a.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===bl)return a.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===xl)return a.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===zh||n===yl||n===Ml||n===wl)if(a=e.get("EXT_texture_compression_rgtc"),a!==null){if(n===br)return a.COMPRESSED_RED_RGTC1_EXT;if(n===yl)return a.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Ml)return a.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===wl)return a.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Fs?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}class dv extends Sn{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}}class it extends Bt{constructor(){super(),this.isGroup=!0,this.type="Group"}}const hv={type:"move"};class bo{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new it,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new it,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new P,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new P),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new it,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new P,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new P),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,a=null,r=null;const o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){r=!0;for(const _ of e.hand.values()){const g=t.getJointPose(_,n),m=this._getHandJoint(c,_);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}const d=c.joints["index-finger-tip"],h=c.joints["thumb-tip"],u=d.position.distanceTo(h.position),f=.02,p=.005;c.inputState.pinching&&u>f+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&u<=f-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(a=t.getPose(e.gripSpace,n),a!==null&&(l.matrix.fromArray(a.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,a.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(a.linearVelocity)):l.hasLinearVelocity=!1,a.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(a.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&a!==null&&(s=a),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(hv)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=a!==null),c!==null&&(c.visible=r!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new it;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}const uv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,fv=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class pv{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,n){if(this.texture===null){const s=new Xt,a=e.properties.get(s);a.__webglTexture=t.texture,(t.depthNear!=n.depthNear||t.depthFar!=n.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=s}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new rn({vertexShader:uv,fragmentShader:fv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new ae(new Vt(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class mv extends Vs{constructor(e,t){super();const n=this;let s=null,a=1,r=null,o="local-floor",l=1,c=null,d=null,h=null,u=null,f=null,p=null;const _=new pv,g=t.getContextAttributes();let m=null,y=null;const x=[],v=[],C=new he;let E=null;const A=new Sn;A.viewport=new Tt;const R=new Sn;R.viewport=new Tt;const M=[A,R],b=new dv;let I=null,L=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(te){let le=x[te];return le===void 0&&(le=new bo,x[te]=le),le.getTargetRaySpace()},this.getControllerGrip=function(te){let le=x[te];return le===void 0&&(le=new bo,x[te]=le),le.getGripSpace()},this.getHand=function(te){let le=x[te];return le===void 0&&(le=new bo,x[te]=le),le.getHandSpace()};function U(te){const le=v.indexOf(te.inputSource);if(le===-1)return;const Te=x[le];Te!==void 0&&(Te.update(te.inputSource,te.frame,c||r),Te.dispatchEvent({type:te.type,data:te.inputSource}))}function W(){s.removeEventListener("select",U),s.removeEventListener("selectstart",U),s.removeEventListener("selectend",U),s.removeEventListener("squeeze",U),s.removeEventListener("squeezestart",U),s.removeEventListener("squeezeend",U),s.removeEventListener("end",W),s.removeEventListener("inputsourceschange",Z);for(let te=0;te<x.length;te++){const le=v[te];le!==null&&(v[te]=null,x[te].disconnect(le))}I=null,L=null,_.reset(),e.setRenderTarget(m),f=null,u=null,h=null,s=null,y=null,mt.stop(),n.isPresenting=!1,e.setPixelRatio(E),e.setSize(C.width,C.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(te){a=te,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(te){o=te,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||r},this.setReferenceSpace=function(te){c=te},this.getBaseLayer=function(){return u!==null?u:f},this.getBinding=function(){return h},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(te){if(s=te,s!==null){if(m=e.getRenderTarget(),s.addEventListener("select",U),s.addEventListener("selectstart",U),s.addEventListener("selectend",U),s.addEventListener("squeeze",U),s.addEventListener("squeezestart",U),s.addEventListener("squeezeend",U),s.addEventListener("end",W),s.addEventListener("inputsourceschange",Z),g.xrCompatible!==!0&&await t.makeXRCompatible(),E=e.getPixelRatio(),e.getSize(C),s.renderState.layers===void 0){const le={antialias:g.antialias,alpha:!0,depth:g.depth,stencil:g.stencil,framebufferScaleFactor:a};f=new XRWebGLLayer(s,t,le),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new Bn(f.framebufferWidth,f.framebufferHeight,{format:Un,type:pi,colorSpace:e.outputColorSpace,stencilBuffer:g.stencil})}else{let le=null,Te=null,ge=null;g.depth&&(ge=g.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,le=g.stencil?Bs:Is,Te=g.stencil?Fs:ts);const Be={colorFormat:t.RGBA8,depthFormat:ge,scaleFactor:a};h=new XRWebGLBinding(s,t),u=h.createProjectionLayer(Be),s.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),y=new Bn(u.textureWidth,u.textureHeight,{format:Un,type:pi,depthTexture:new Yh(u.textureWidth,u.textureHeight,Te,void 0,void 0,void 0,void 0,void 0,void 0,le),stencilBuffer:g.stencil,colorSpace:e.outputColorSpace,samples:g.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(l),c=null,r=await s.requestReferenceSpace(o),mt.setContext(s),mt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function Z(te){for(let le=0;le<te.removed.length;le++){const Te=te.removed[le],ge=v.indexOf(Te);ge>=0&&(v[ge]=null,x[ge].disconnect(Te))}for(let le=0;le<te.added.length;le++){const Te=te.added[le];let ge=v.indexOf(Te);if(ge===-1){for(let Ve=0;Ve<x.length;Ve++)if(Ve>=v.length){v.push(Te),ge=Ve;break}else if(v[Ve]===null){v[Ve]=Te,ge=Ve;break}if(ge===-1)break}const Be=x[ge];Be&&Be.connect(Te)}}const q=new P,se=new P;function Y(te,le,Te){q.setFromMatrixPosition(le.matrixWorld),se.setFromMatrixPosition(Te.matrixWorld);const ge=q.distanceTo(se),Be=le.projectionMatrix.elements,Ve=Te.projectionMatrix.elements,Je=Be[14]/(Be[10]-1),At=Be[14]/(Be[10]+1),at=(Be[9]+1)/Be[5],Lt=(Be[9]-1)/Be[5],O=(Be[8]-1)/Be[0],nn=(Ve[8]+1)/Ve[0],et=Je*O,tt=Je*nn,Ue=ge/(-O+nn),Mt=Ue*-O;if(le.matrixWorld.decompose(te.position,te.quaternion,te.scale),te.translateX(Mt),te.translateZ(Ue),te.matrixWorld.compose(te.position,te.quaternion,te.scale),te.matrixWorldInverse.copy(te.matrixWorld).invert(),Be[10]===-1)te.projectionMatrix.copy(le.projectionMatrix),te.projectionMatrixInverse.copy(le.projectionMatrixInverse);else{const Le=Je+Ue,k=At+Ue,w=et-Mt,$=tt+(ge-Mt),ne=at*At/k*Le,re=Lt*At/k*Le;te.projectionMatrix.makePerspective(w,$,ne,re,Le,k),te.projectionMatrixInverse.copy(te.projectionMatrix).invert()}}function ue(te,le){le===null?te.matrixWorld.copy(te.matrix):te.matrixWorld.multiplyMatrices(le.matrixWorld,te.matrix),te.matrixWorldInverse.copy(te.matrixWorld).invert()}this.updateCamera=function(te){if(s===null)return;let le=te.near,Te=te.far;_.texture!==null&&(_.depthNear>0&&(le=_.depthNear),_.depthFar>0&&(Te=_.depthFar)),b.near=R.near=A.near=le,b.far=R.far=A.far=Te,(I!==b.near||L!==b.far)&&(s.updateRenderState({depthNear:b.near,depthFar:b.far}),I=b.near,L=b.far),A.layers.mask=te.layers.mask|2,R.layers.mask=te.layers.mask|4,b.layers.mask=A.layers.mask|R.layers.mask;const ge=te.parent,Be=b.cameras;ue(b,ge);for(let Ve=0;Ve<Be.length;Ve++)ue(Be[Ve],ge);Be.length===2?Y(b,A,R):b.projectionMatrix.copy(A.projectionMatrix),ve(te,b,ge)};function ve(te,le,Te){Te===null?te.matrix.copy(le.matrixWorld):(te.matrix.copy(Te.matrixWorld),te.matrix.invert(),te.matrix.multiply(le.matrixWorld)),te.matrix.decompose(te.position,te.quaternion,te.scale),te.updateMatrixWorld(!0),te.projectionMatrix.copy(le.projectionMatrix),te.projectionMatrixInverse.copy(le.projectionMatrixInverse),te.isPerspectiveCamera&&(te.fov=va*2*Math.atan(1/te.projectionMatrix.elements[5]),te.zoom=1)}this.getCamera=function(){return b},this.getFoveation=function(){if(!(u===null&&f===null))return l},this.setFoveation=function(te){l=te,u!==null&&(u.fixedFoveation=te),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=te)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(b)};let Ie=null;function Ye(te,le){if(d=le.getViewerPose(c||r),p=le,d!==null){const Te=d.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let ge=!1;Te.length!==b.cameras.length&&(b.cameras.length=0,ge=!0);for(let Ve=0;Ve<Te.length;Ve++){const Je=Te[Ve];let At=null;if(f!==null)At=f.getViewport(Je);else{const Lt=h.getViewSubImage(u,Je);At=Lt.viewport,Ve===0&&(e.setRenderTargetTextures(y,Lt.colorTexture,u.ignoreDepthValues?void 0:Lt.depthStencilTexture),e.setRenderTarget(y))}let at=M[Ve];at===void 0&&(at=new Sn,at.layers.enable(Ve),at.viewport=new Tt,M[Ve]=at),at.matrix.fromArray(Je.transform.matrix),at.matrix.decompose(at.position,at.quaternion,at.scale),at.projectionMatrix.fromArray(Je.projectionMatrix),at.projectionMatrixInverse.copy(at.projectionMatrix).invert(),at.viewport.set(At.x,At.y,At.width,At.height),Ve===0&&(b.matrix.copy(at.matrix),b.matrix.decompose(b.position,b.quaternion,b.scale)),ge===!0&&b.cameras.push(at)}const Be=s.enabledFeatures;if(Be&&Be.includes("depth-sensing")){const Ve=h.getDepthInformation(Te[0]);Ve&&Ve.isValid&&Ve.texture&&_.init(e,Ve,s.renderState)}}for(let Te=0;Te<x.length;Te++){const ge=v[Te],Be=x[Te];ge!==null&&Be!==void 0&&Be.update(ge,le,c||r)}Ie&&Ie(te,le),le.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:le}),p=null}const mt=new qh;mt.setAnimationLoop(Ye),this.setAnimationLoop=function(te){Ie=te},this.dispose=function(){}}}const Oi=new Yn,gv=new Et;function _v(i,e){function t(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function n(g,m){m.color.getRGB(g.fogColor.value,Wh(i)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function s(g,m,y,x,v){m.isMeshBasicMaterial||m.isMeshLambertMaterial?a(g,m):m.isMeshToonMaterial?(a(g,m),h(g,m)):m.isMeshPhongMaterial?(a(g,m),d(g,m)):m.isMeshStandardMaterial?(a(g,m),u(g,m),m.isMeshPhysicalMaterial&&f(g,m,v)):m.isMeshMatcapMaterial?(a(g,m),p(g,m)):m.isMeshDepthMaterial?a(g,m):m.isMeshDistanceMaterial?(a(g,m),_(g,m)):m.isMeshNormalMaterial?a(g,m):m.isLineBasicMaterial?(r(g,m),m.isLineDashedMaterial&&o(g,m)):m.isPointsMaterial?l(g,m,y,x):m.isSpriteMaterial?c(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function a(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,t(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,t(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===un&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,t(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===un&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,t(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,t(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,t(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);const y=e.get(m),x=y.envMap,v=y.envMapRotation;x&&(g.envMap.value=x,Oi.copy(v),Oi.x*=-1,Oi.y*=-1,Oi.z*=-1,x.isCubeTexture&&x.isRenderTargetTexture===!1&&(Oi.y*=-1,Oi.z*=-1),g.envMapRotation.value.setFromMatrix4(gv.makeRotationFromEuler(Oi)),g.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,t(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,t(m.aoMap,g.aoMapTransform))}function r(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,t(m.map,g.mapTransform))}function o(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function l(g,m,y,x){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*y,g.scale.value=x*.5,m.map&&(g.map.value=m.map,t(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function c(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,t(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function d(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function h(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function u(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,t(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,t(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function f(g,m,y){g.ior.value=m.ior,m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,t(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,t(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,t(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,t(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,t(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===un&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,t(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,t(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=y.texture,g.transmissionSamplerSize.value.set(y.width,y.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,t(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,t(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,t(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,t(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,t(m.specularIntensityMap,g.specularIntensityMapTransform))}function p(g,m){m.matcap&&(g.matcap.value=m.matcap)}function _(g,m){const y=e.get(m).light;g.referencePosition.value.setFromMatrixPosition(y.matrixWorld),g.nearDistance.value=y.shadow.camera.near,g.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function vv(i,e,t,n){let s={},a={},r=[];const o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(y,x){const v=x.program;n.uniformBlockBinding(y,v)}function c(y,x){let v=s[y.id];v===void 0&&(p(y),v=d(y),s[y.id]=v,y.addEventListener("dispose",g));const C=x.program;n.updateUBOMapping(y,C);const E=e.render.frame;a[y.id]!==E&&(u(y),a[y.id]=E)}function d(y){const x=h();y.__bindingPointIndex=x;const v=i.createBuffer(),C=y.__size,E=y.usage;return i.bindBuffer(i.UNIFORM_BUFFER,v),i.bufferData(i.UNIFORM_BUFFER,C,E),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,x,v),v}function h(){for(let y=0;y<o;y++)if(r.indexOf(y)===-1)return r.push(y),y;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(y){const x=s[y.id],v=y.uniforms,C=y.__cache;i.bindBuffer(i.UNIFORM_BUFFER,x);for(let E=0,A=v.length;E<A;E++){const R=Array.isArray(v[E])?v[E]:[v[E]];for(let M=0,b=R.length;M<b;M++){const I=R[M];if(f(I,E,M,C)===!0){const L=I.__offset,U=Array.isArray(I.value)?I.value:[I.value];let W=0;for(let Z=0;Z<U.length;Z++){const q=U[Z],se=_(q);typeof q=="number"||typeof q=="boolean"?(I.__data[0]=q,i.bufferSubData(i.UNIFORM_BUFFER,L+W,I.__data)):q.isMatrix3?(I.__data[0]=q.elements[0],I.__data[1]=q.elements[1],I.__data[2]=q.elements[2],I.__data[3]=0,I.__data[4]=q.elements[3],I.__data[5]=q.elements[4],I.__data[6]=q.elements[5],I.__data[7]=0,I.__data[8]=q.elements[6],I.__data[9]=q.elements[7],I.__data[10]=q.elements[8],I.__data[11]=0):(q.toArray(I.__data,W),W+=se.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,L,I.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function f(y,x,v,C){const E=y.value,A=x+"_"+v;if(C[A]===void 0)return typeof E=="number"||typeof E=="boolean"?C[A]=E:C[A]=E.clone(),!0;{const R=C[A];if(typeof E=="number"||typeof E=="boolean"){if(R!==E)return C[A]=E,!0}else if(R.equals(E)===!1)return R.copy(E),!0}return!1}function p(y){const x=y.uniforms;let v=0;const C=16;for(let A=0,R=x.length;A<R;A++){const M=Array.isArray(x[A])?x[A]:[x[A]];for(let b=0,I=M.length;b<I;b++){const L=M[b],U=Array.isArray(L.value)?L.value:[L.value];for(let W=0,Z=U.length;W<Z;W++){const q=U[W],se=_(q),Y=v%C,ue=Y%se.boundary,ve=Y+ue;v+=ue,ve!==0&&C-ve<se.storage&&(v+=C-ve),L.__data=new Float32Array(se.storage/Float32Array.BYTES_PER_ELEMENT),L.__offset=v,v+=se.storage}}}const E=v%C;return E>0&&(v+=C-E),y.__size=v,y.__cache={},this}function _(y){const x={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(x.boundary=4,x.storage=4):y.isVector2?(x.boundary=8,x.storage=8):y.isVector3||y.isColor?(x.boundary=16,x.storage=12):y.isVector4?(x.boundary=16,x.storage=16):y.isMatrix3?(x.boundary=48,x.storage=48):y.isMatrix4?(x.boundary=64,x.storage=64):y.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",y),x}function g(y){const x=y.target;x.removeEventListener("dispose",g);const v=r.indexOf(x.__bindingPointIndex);r.splice(v,1),i.deleteBuffer(s[x.id]),delete s[x.id],delete a[x.id]}function m(){for(const y in s)i.deleteBuffer(s[y]);r=[],s={},a={}}return{bind:l,update:c,dispose:m}}class bv{constructor(e={}){const{canvas:t=lp(),context:n=null,depth:s=!0,stencil:a=!1,alpha:r=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:d="default",failIfMajorPerformanceCaveat:h=!1,reverseDepthBuffer:u=!1}=e;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=r;const p=new Uint32Array(4),_=new Int32Array(4);let g=null,m=null;const y=[],x=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Pt,this.toneMapping=Ri,this.toneMappingExposure=1;const v=this;let C=!1,E=0,A=0,R=null,M=-1,b=null;const I=new Tt,L=new Tt;let U=null;const W=new $e(0);let Z=0,q=t.width,se=t.height,Y=1,ue=null,ve=null;const Ie=new Tt(0,0,q,se),Ye=new Tt(0,0,q,se);let mt=!1;const te=new Vl;let le=!1,Te=!1;const ge=new Et,Be=new Et,Ve=new P,Je=new Tt,At={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let at=!1;function Lt(){return R===null?Y:1}let O=n;function nn(T,B){return t.getContext(T,B)}try{const T={alpha:!0,depth:s,stencil:a,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:d,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Dl}`),t.addEventListener("webglcontextlost",ie,!1),t.addEventListener("webglcontextrestored",z,!1),t.addEventListener("webglcontextcreationerror",F,!1),O===null){const B="webgl2";if(O=nn(B,T),O===null)throw nn(B)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(T){throw console.error("THREE.WebGLRenderer: "+T.message),T}let et,tt,Ue,Mt,Le,k,w,$,ne,re,Q,Ee,_e,ye,rt,oe,Me,Ne,Ge,we,nt,je,bt,N;function pe(){et=new S0(O),et.init(),je=new cv(O,et),tt=new v0(O,et,e,je),Ue=new rv(O,et),tt.reverseDepthBuffer&&u&&Ue.buffers.depth.setReversed(!0),Mt=new A0(O),Le=new W_,k=new lv(O,et,Ue,Le,tt,je,Mt),w=new x0(v),$=new w0(v),ne=new Dp(O),bt=new g0(O,ne),re=new T0(O,ne,Mt,bt),Q=new C0(O,re,ne,Mt),Ge=new R0(O,tt,k),oe=new b0(Le),Ee=new $_(v,w,$,et,tt,bt,oe),_e=new _v(v,Le),ye=new X_,rt=new Q_(et),Ne=new m0(v,w,$,Ue,Q,f,l),Me=new sv(v,Q,tt),N=new vv(O,Mt,tt,Ue),we=new _0(O,et,Mt),nt=new E0(O,et,Mt),Mt.programs=Ee.programs,v.capabilities=tt,v.extensions=et,v.properties=Le,v.renderLists=ye,v.shadowMap=Me,v.state=Ue,v.info=Mt}pe();const J=new mv(v,O);this.xr=J,this.getContext=function(){return O},this.getContextAttributes=function(){return O.getContextAttributes()},this.forceContextLoss=function(){const T=et.get("WEBGL_lose_context");T&&T.loseContext()},this.forceContextRestore=function(){const T=et.get("WEBGL_lose_context");T&&T.restoreContext()},this.getPixelRatio=function(){return Y},this.setPixelRatio=function(T){T!==void 0&&(Y=T,this.setSize(q,se,!1))},this.getSize=function(T){return T.set(q,se)},this.setSize=function(T,B,j=!0){if(J.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}q=T,se=B,t.width=Math.floor(T*Y),t.height=Math.floor(B*Y),j===!0&&(t.style.width=T+"px",t.style.height=B+"px"),this.setViewport(0,0,T,B)},this.getDrawingBufferSize=function(T){return T.set(q*Y,se*Y).floor()},this.setDrawingBufferSize=function(T,B,j){q=T,se=B,Y=j,t.width=Math.floor(T*j),t.height=Math.floor(B*j),this.setViewport(0,0,T,B)},this.getCurrentViewport=function(T){return T.copy(I)},this.getViewport=function(T){return T.copy(Ie)},this.setViewport=function(T,B,j,X){T.isVector4?Ie.set(T.x,T.y,T.z,T.w):Ie.set(T,B,j,X),Ue.viewport(I.copy(Ie).multiplyScalar(Y).round())},this.getScissor=function(T){return T.copy(Ye)},this.setScissor=function(T,B,j,X){T.isVector4?Ye.set(T.x,T.y,T.z,T.w):Ye.set(T,B,j,X),Ue.scissor(L.copy(Ye).multiplyScalar(Y).round())},this.getScissorTest=function(){return mt},this.setScissorTest=function(T){Ue.setScissorTest(mt=T)},this.setOpaqueSort=function(T){ue=T},this.setTransparentSort=function(T){ve=T},this.getClearColor=function(T){return T.copy(Ne.getClearColor())},this.setClearColor=function(){Ne.setClearColor.apply(Ne,arguments)},this.getClearAlpha=function(){return Ne.getClearAlpha()},this.setClearAlpha=function(){Ne.setClearAlpha.apply(Ne,arguments)},this.clear=function(T=!0,B=!0,j=!0){let X=0;if(T){let H=!1;if(R!==null){const ce=R.texture.format;H=ce===Ol||ce===Bl||ce===Fl}if(H){const ce=R.texture.type,be=ce===pi||ce===ts||ce===_a||ce===Fs||ce===zl||ce===Nl,Ae=Ne.getClearColor(),Re=Ne.getClearAlpha(),We=Ae.r,Xe=Ae.g,Ce=Ae.b;be?(p[0]=We,p[1]=Xe,p[2]=Ce,p[3]=Re,O.clearBufferuiv(O.COLOR,0,p)):(_[0]=We,_[1]=Xe,_[2]=Ce,_[3]=Re,O.clearBufferiv(O.COLOR,0,_))}else X|=O.COLOR_BUFFER_BIT}B&&(X|=O.DEPTH_BUFFER_BIT),j&&(X|=O.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),O.clear(X)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",ie,!1),t.removeEventListener("webglcontextrestored",z,!1),t.removeEventListener("webglcontextcreationerror",F,!1),ye.dispose(),rt.dispose(),Le.dispose(),w.dispose(),$.dispose(),Q.dispose(),bt.dispose(),N.dispose(),Ee.dispose(),J.dispose(),J.removeEventListener("sessionstart",tc),J.removeEventListener("sessionend",nc),Di.stop()};function ie(T){T.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),C=!0}function z(){console.log("THREE.WebGLRenderer: Context Restored."),C=!1;const T=Mt.autoReset,B=Me.enabled,j=Me.autoUpdate,X=Me.needsUpdate,H=Me.type;pe(),Mt.autoReset=T,Me.enabled=B,Me.autoUpdate=j,Me.needsUpdate=X,Me.type=H}function F(T){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",T.statusMessage)}function fe(T){const B=T.target;B.removeEventListener("dispose",fe),ze(B)}function ze(T){Ct(T),Le.remove(T)}function Ct(T){const B=Le.get(T).programs;B!==void 0&&(B.forEach(function(j){Ee.releaseProgram(j)}),T.isShaderMaterial&&Ee.releaseShaderCache(T))}this.renderBufferDirect=function(T,B,j,X,H,ce){B===null&&(B=At);const be=H.isMesh&&H.matrixWorld.determinant()<0,Ae=Mu(T,B,j,X,H);Ue.setMaterial(X,be);let Re=j.index,We=1;if(X.wireframe===!0){if(Re=re.getWireframeAttribute(j),Re===void 0)return;We=2}const Xe=j.drawRange,Ce=j.attributes.position;let ut=Xe.start*We,Rt=(Xe.start+Xe.count)*We;ce!==null&&(ut=Math.max(ut,ce.start*We),Rt=Math.min(Rt,(ce.start+ce.count)*We)),Re!==null?(ut=Math.max(ut,0),Rt=Math.min(Rt,Re.count)):Ce!=null&&(ut=Math.max(ut,0),Rt=Math.min(Rt,Ce.count));const It=Rt-ut;if(It<0||It===1/0)return;bt.setup(H,X,Ae,j,Re);let on,gt=we;if(Re!==null&&(on=ne.get(Re),gt=nt,gt.setIndex(on)),H.isMesh)X.wireframe===!0?(Ue.setLineWidth(X.wireframeLinewidth*Lt()),gt.setMode(O.LINES)):gt.setMode(O.TRIANGLES);else if(H.isLine){let ke=X.linewidth;ke===void 0&&(ke=1),Ue.setLineWidth(ke*Lt()),H.isLineSegments?gt.setMode(O.LINES):H.isLineLoop?gt.setMode(O.LINE_LOOP):gt.setMode(O.LINE_STRIP)}else H.isPoints?gt.setMode(O.POINTS):H.isSprite&&gt.setMode(O.TRIANGLES);if(H.isBatchedMesh)if(H._multiDrawInstances!==null)gt.renderMultiDrawInstances(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount,H._multiDrawInstances);else if(et.get("WEBGL_multi_draw"))gt.renderMultiDraw(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount);else{const ke=H._multiDrawStarts,Zn=H._multiDrawCounts,_t=H._multiDrawCount,Tn=Re?ne.get(Re).bytesPerElement:1,ss=Le.get(X).currentProgram.getUniforms();for(let pn=0;pn<_t;pn++)ss.setValue(O,"_gl_DrawID",pn),gt.render(ke[pn]/Tn,Zn[pn])}else if(H.isInstancedMesh)gt.renderInstances(ut,It,H.count);else if(j.isInstancedBufferGeometry){const ke=j._maxInstanceCount!==void 0?j._maxInstanceCount:1/0,Zn=Math.min(j.instanceCount,ke);gt.renderInstances(ut,It,Zn)}else gt.render(ut,It)};function lt(T,B,j){T.transparent===!0&&T.side===ot&&T.forceSinglePass===!1?(T.side=un,T.needsUpdate=!0,Ia(T,B,j),T.side=Ci,T.needsUpdate=!0,Ia(T,B,j),T.side=ot):Ia(T,B,j)}this.compile=function(T,B,j=null){j===null&&(j=T),m=rt.get(j),m.init(B),x.push(m),j.traverseVisible(function(H){H.isLight&&H.layers.test(B.layers)&&(m.pushLight(H),H.castShadow&&m.pushShadow(H))}),T!==j&&T.traverseVisible(function(H){H.isLight&&H.layers.test(B.layers)&&(m.pushLight(H),H.castShadow&&m.pushShadow(H))}),m.setupLights();const X=new Set;return T.traverse(function(H){if(!(H.isMesh||H.isPoints||H.isLine||H.isSprite))return;const ce=H.material;if(ce)if(Array.isArray(ce))for(let be=0;be<ce.length;be++){const Ae=ce[be];lt(Ae,j,H),X.add(Ae)}else lt(ce,j,H),X.add(ce)}),x.pop(),m=null,X},this.compileAsync=function(T,B,j=null){const X=this.compile(T,B,j);return new Promise(H=>{function ce(){if(X.forEach(function(be){Le.get(be).currentProgram.isReady()&&X.delete(be)}),X.size===0){H(T);return}setTimeout(ce,10)}et.get("KHR_parallel_shader_compile")!==null?ce():setTimeout(ce,10)})};let fn=null;function Jn(T){fn&&fn(T)}function tc(){Di.stop()}function nc(){Di.start()}const Di=new qh;Di.setAnimationLoop(Jn),typeof self<"u"&&Di.setContext(self),this.setAnimationLoop=function(T){fn=T,J.setAnimationLoop(T),T===null?Di.stop():Di.start()},J.addEventListener("sessionstart",tc),J.addEventListener("sessionend",nc),this.render=function(T,B){if(B!==void 0&&B.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(C===!0)return;if(T.matrixWorldAutoUpdate===!0&&T.updateMatrixWorld(),B.parent===null&&B.matrixWorldAutoUpdate===!0&&B.updateMatrixWorld(),J.enabled===!0&&J.isPresenting===!0&&(J.cameraAutoUpdate===!0&&J.updateCamera(B),B=J.getCamera()),T.isScene===!0&&T.onBeforeRender(v,T,B,R),m=rt.get(T,x.length),m.init(B),x.push(m),Be.multiplyMatrices(B.projectionMatrix,B.matrixWorldInverse),te.setFromProjectionMatrix(Be),Te=this.localClippingEnabled,le=oe.init(this.clippingPlanes,Te),g=ye.get(T,y.length),g.init(),y.push(g),J.enabled===!0&&J.isPresenting===!0){const ce=v.xr.getDepthSensingMesh();ce!==null&&Vr(ce,B,-1/0,v.sortObjects)}Vr(T,B,0,v.sortObjects),g.finish(),v.sortObjects===!0&&g.sort(ue,ve),at=J.enabled===!1||J.isPresenting===!1||J.hasDepthSensing()===!1,at&&Ne.addToRenderList(g,T),this.info.render.frame++,le===!0&&oe.beginShadows();const j=m.state.shadowsArray;Me.render(j,T,B),le===!0&&oe.endShadows(),this.info.autoReset===!0&&this.info.reset();const X=g.opaque,H=g.transmissive;if(m.setupLights(),B.isArrayCamera){const ce=B.cameras;if(H.length>0)for(let be=0,Ae=ce.length;be<Ae;be++){const Re=ce[be];sc(X,H,T,Re)}at&&Ne.render(T);for(let be=0,Ae=ce.length;be<Ae;be++){const Re=ce[be];ic(g,T,Re,Re.viewport)}}else H.length>0&&sc(X,H,T,B),at&&Ne.render(T),ic(g,T,B);R!==null&&(k.updateMultisampleRenderTarget(R),k.updateRenderTargetMipmap(R)),T.isScene===!0&&T.onAfterRender(v,T,B),bt.resetDefaultState(),M=-1,b=null,x.pop(),x.length>0?(m=x[x.length-1],le===!0&&oe.setGlobalState(v.clippingPlanes,m.state.camera)):m=null,y.pop(),y.length>0?g=y[y.length-1]:g=null};function Vr(T,B,j,X){if(T.visible===!1)return;if(T.layers.test(B.layers)){if(T.isGroup)j=T.renderOrder;else if(T.isLOD)T.autoUpdate===!0&&T.update(B);else if(T.isLight)m.pushLight(T),T.castShadow&&m.pushShadow(T);else if(T.isSprite){if(!T.frustumCulled||te.intersectsSprite(T)){X&&Je.setFromMatrixPosition(T.matrixWorld).applyMatrix4(Be);const be=Q.update(T),Ae=T.material;Ae.visible&&g.push(T,be,Ae,j,Je.z,null)}}else if((T.isMesh||T.isLine||T.isPoints)&&(!T.frustumCulled||te.intersectsObject(T))){const be=Q.update(T),Ae=T.material;if(X&&(T.boundingSphere!==void 0?(T.boundingSphere===null&&T.computeBoundingSphere(),Je.copy(T.boundingSphere.center)):(be.boundingSphere===null&&be.computeBoundingSphere(),Je.copy(be.boundingSphere.center)),Je.applyMatrix4(T.matrixWorld).applyMatrix4(Be)),Array.isArray(Ae)){const Re=be.groups;for(let We=0,Xe=Re.length;We<Xe;We++){const Ce=Re[We],ut=Ae[Ce.materialIndex];ut&&ut.visible&&g.push(T,be,ut,j,Je.z,Ce)}}else Ae.visible&&g.push(T,be,Ae,j,Je.z,null)}}const ce=T.children;for(let be=0,Ae=ce.length;be<Ae;be++)Vr(ce[be],B,j,X)}function ic(T,B,j,X){const H=T.opaque,ce=T.transmissive,be=T.transparent;m.setupLightsView(j),le===!0&&oe.setGlobalState(v.clippingPlanes,j),X&&Ue.viewport(I.copy(X)),H.length>0&&Ca(H,B,j),ce.length>0&&Ca(ce,B,j),be.length>0&&Ca(be,B,j),Ue.buffers.depth.setTest(!0),Ue.buffers.depth.setMask(!0),Ue.buffers.color.setMask(!0),Ue.setPolygonOffset(!1)}function sc(T,B,j,X){if((j.isScene===!0?j.overrideMaterial:null)!==null)return;m.state.transmissionRenderTarget[X.id]===void 0&&(m.state.transmissionRenderTarget[X.id]=new Bn(1,1,{generateMipmaps:!0,type:et.has("EXT_color_buffer_half_float")||et.has("EXT_color_buffer_float")?di:pi,minFilter:jn,samples:4,stencilBuffer:a,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ht.workingColorSpace}));const ce=m.state.transmissionRenderTarget[X.id],be=X.viewport||I;ce.setSize(be.z,be.w);const Ae=v.getRenderTarget();v.setRenderTarget(ce),v.getClearColor(W),Z=v.getClearAlpha(),Z<1&&v.setClearColor(16777215,.5),v.clear(),at&&Ne.render(j);const Re=v.toneMapping;v.toneMapping=Ri;const We=X.viewport;if(X.viewport!==void 0&&(X.viewport=void 0),m.setupLightsView(X),le===!0&&oe.setGlobalState(v.clippingPlanes,X),Ca(T,j,X),k.updateMultisampleRenderTarget(ce),k.updateRenderTargetMipmap(ce),et.has("WEBGL_multisampled_render_to_texture")===!1){let Xe=!1;for(let Ce=0,ut=B.length;Ce<ut;Ce++){const Rt=B[Ce],It=Rt.object,on=Rt.geometry,gt=Rt.material,ke=Rt.group;if(gt.side===ot&&It.layers.test(X.layers)){const Zn=gt.side;gt.side=un,gt.needsUpdate=!0,ac(It,j,X,on,gt,ke),gt.side=Zn,gt.needsUpdate=!0,Xe=!0}}Xe===!0&&(k.updateMultisampleRenderTarget(ce),k.updateRenderTargetMipmap(ce))}v.setRenderTarget(Ae),v.setClearColor(W,Z),We!==void 0&&(X.viewport=We),v.toneMapping=Re}function Ca(T,B,j){const X=B.isScene===!0?B.overrideMaterial:null;for(let H=0,ce=T.length;H<ce;H++){const be=T[H],Ae=be.object,Re=be.geometry,We=X===null?be.material:X,Xe=be.group;Ae.layers.test(j.layers)&&ac(Ae,B,j,Re,We,Xe)}}function ac(T,B,j,X,H,ce){T.onBeforeRender(v,B,j,X,H,ce),T.modelViewMatrix.multiplyMatrices(j.matrixWorldInverse,T.matrixWorld),T.normalMatrix.getNormalMatrix(T.modelViewMatrix),H.onBeforeRender(v,B,j,X,T,ce),H.transparent===!0&&H.side===ot&&H.forceSinglePass===!1?(H.side=un,H.needsUpdate=!0,v.renderBufferDirect(j,B,X,H,T,ce),H.side=Ci,H.needsUpdate=!0,v.renderBufferDirect(j,B,X,H,T,ce),H.side=ot):v.renderBufferDirect(j,B,X,H,T,ce),T.onAfterRender(v,B,j,X,H,ce)}function Ia(T,B,j){B.isScene!==!0&&(B=At);const X=Le.get(T),H=m.state.lights,ce=m.state.shadowsArray,be=H.state.version,Ae=Ee.getParameters(T,H.state,ce,B,j),Re=Ee.getProgramCacheKey(Ae);let We=X.programs;X.environment=T.isMeshStandardMaterial?B.environment:null,X.fog=B.fog,X.envMap=(T.isMeshStandardMaterial?$:w).get(T.envMap||X.environment),X.envMapRotation=X.environment!==null&&T.envMap===null?B.environmentRotation:T.envMapRotation,We===void 0&&(T.addEventListener("dispose",fe),We=new Map,X.programs=We);let Xe=We.get(Re);if(Xe!==void 0){if(X.currentProgram===Xe&&X.lightsStateVersion===be)return oc(T,Ae),Xe}else Ae.uniforms=Ee.getUniforms(T),T.onBeforeCompile(Ae,v),Xe=Ee.acquireProgram(Ae,Re),We.set(Re,Xe),X.uniforms=Ae.uniforms;const Ce=X.uniforms;return(!T.isShaderMaterial&&!T.isRawShaderMaterial||T.clipping===!0)&&(Ce.clippingPlanes=oe.uniform),oc(T,Ae),X.needsLights=Su(T),X.lightsStateVersion=be,X.needsLights&&(Ce.ambientLightColor.value=H.state.ambient,Ce.lightProbe.value=H.state.probe,Ce.directionalLights.value=H.state.directional,Ce.directionalLightShadows.value=H.state.directionalShadow,Ce.spotLights.value=H.state.spot,Ce.spotLightShadows.value=H.state.spotShadow,Ce.rectAreaLights.value=H.state.rectArea,Ce.ltc_1.value=H.state.rectAreaLTC1,Ce.ltc_2.value=H.state.rectAreaLTC2,Ce.pointLights.value=H.state.point,Ce.pointLightShadows.value=H.state.pointShadow,Ce.hemisphereLights.value=H.state.hemi,Ce.directionalShadowMap.value=H.state.directionalShadowMap,Ce.directionalShadowMatrix.value=H.state.directionalShadowMatrix,Ce.spotShadowMap.value=H.state.spotShadowMap,Ce.spotLightMatrix.value=H.state.spotLightMatrix,Ce.spotLightMap.value=H.state.spotLightMap,Ce.pointShadowMap.value=H.state.pointShadowMap,Ce.pointShadowMatrix.value=H.state.pointShadowMatrix),X.currentProgram=Xe,X.uniformsList=null,Xe}function rc(T){if(T.uniformsList===null){const B=T.currentProgram.getUniforms();T.uniformsList=xr.seqWithValue(B.seq,T.uniforms)}return T.uniformsList}function oc(T,B){const j=Le.get(T);j.outputColorSpace=B.outputColorSpace,j.batching=B.batching,j.batchingColor=B.batchingColor,j.instancing=B.instancing,j.instancingColor=B.instancingColor,j.instancingMorph=B.instancingMorph,j.skinning=B.skinning,j.morphTargets=B.morphTargets,j.morphNormals=B.morphNormals,j.morphColors=B.morphColors,j.morphTargetsCount=B.morphTargetsCount,j.numClippingPlanes=B.numClippingPlanes,j.numIntersection=B.numClipIntersection,j.vertexAlphas=B.vertexAlphas,j.vertexTangents=B.vertexTangents,j.toneMapping=B.toneMapping}function Mu(T,B,j,X,H){B.isScene!==!0&&(B=At),k.resetTextureUnits();const ce=B.fog,be=X.isMeshStandardMaterial?B.environment:null,Ae=R===null?v.outputColorSpace:R.isXRRenderTarget===!0?R.texture.colorSpace:Gs,Re=(X.isMeshStandardMaterial?$:w).get(X.envMap||be),We=X.vertexColors===!0&&!!j.attributes.color&&j.attributes.color.itemSize===4,Xe=!!j.attributes.tangent&&(!!X.normalMap||X.anisotropy>0),Ce=!!j.morphAttributes.position,ut=!!j.morphAttributes.normal,Rt=!!j.morphAttributes.color;let It=Ri;X.toneMapped&&(R===null||R.isXRRenderTarget===!0)&&(It=v.toneMapping);const on=j.morphAttributes.position||j.morphAttributes.normal||j.morphAttributes.color,gt=on!==void 0?on.length:0,ke=Le.get(X),Zn=m.state.lights;if(le===!0&&(Te===!0||T!==b)){const bn=T===b&&X.id===M;oe.setState(X,T,bn)}let _t=!1;X.version===ke.__version?(ke.needsLights&&ke.lightsStateVersion!==Zn.state.version||ke.outputColorSpace!==Ae||H.isBatchedMesh&&ke.batching===!1||!H.isBatchedMesh&&ke.batching===!0||H.isBatchedMesh&&ke.batchingColor===!0&&H.colorTexture===null||H.isBatchedMesh&&ke.batchingColor===!1&&H.colorTexture!==null||H.isInstancedMesh&&ke.instancing===!1||!H.isInstancedMesh&&ke.instancing===!0||H.isSkinnedMesh&&ke.skinning===!1||!H.isSkinnedMesh&&ke.skinning===!0||H.isInstancedMesh&&ke.instancingColor===!0&&H.instanceColor===null||H.isInstancedMesh&&ke.instancingColor===!1&&H.instanceColor!==null||H.isInstancedMesh&&ke.instancingMorph===!0&&H.morphTexture===null||H.isInstancedMesh&&ke.instancingMorph===!1&&H.morphTexture!==null||ke.envMap!==Re||X.fog===!0&&ke.fog!==ce||ke.numClippingPlanes!==void 0&&(ke.numClippingPlanes!==oe.numPlanes||ke.numIntersection!==oe.numIntersection)||ke.vertexAlphas!==We||ke.vertexTangents!==Xe||ke.morphTargets!==Ce||ke.morphNormals!==ut||ke.morphColors!==Rt||ke.toneMapping!==It||ke.morphTargetsCount!==gt)&&(_t=!0):(_t=!0,ke.__version=X.version);let Tn=ke.currentProgram;_t===!0&&(Tn=Ia(X,B,H));let ss=!1,pn=!1,js=!1;const kt=Tn.getUniforms(),On=ke.uniforms;if(Ue.useProgram(Tn.program)&&(ss=!0,pn=!0,js=!0),X.id!==M&&(M=X.id,pn=!0),ss||b!==T){Ue.buffers.depth.getReversed()?(ge.copy(T.projectionMatrix),dp(ge),hp(ge),kt.setValue(O,"projectionMatrix",ge)):kt.setValue(O,"projectionMatrix",T.projectionMatrix),kt.setValue(O,"viewMatrix",T.matrixWorldInverse);const gi=kt.map.cameraPosition;gi!==void 0&&gi.setValue(O,Ve.setFromMatrixPosition(T.matrixWorld)),tt.logarithmicDepthBuffer&&kt.setValue(O,"logDepthBufFC",2/(Math.log(T.far+1)/Math.LN2)),(X.isMeshPhongMaterial||X.isMeshToonMaterial||X.isMeshLambertMaterial||X.isMeshBasicMaterial||X.isMeshStandardMaterial||X.isShaderMaterial)&&kt.setValue(O,"isOrthographic",T.isOrthographicCamera===!0),b!==T&&(b=T,pn=!0,js=!0)}if(H.isSkinnedMesh){kt.setOptional(O,H,"bindMatrix"),kt.setOptional(O,H,"bindMatrixInverse");const bn=H.skeleton;bn&&(bn.boneTexture===null&&bn.computeBoneTexture(),kt.setValue(O,"boneTexture",bn.boneTexture,k))}H.isBatchedMesh&&(kt.setOptional(O,H,"batchingTexture"),kt.setValue(O,"batchingTexture",H._matricesTexture,k),kt.setOptional(O,H,"batchingIdTexture"),kt.setValue(O,"batchingIdTexture",H._indirectTexture,k),kt.setOptional(O,H,"batchingColorTexture"),H._colorsTexture!==null&&kt.setValue(O,"batchingColorTexture",H._colorsTexture,k));const Xs=j.morphAttributes;if((Xs.position!==void 0||Xs.normal!==void 0||Xs.color!==void 0)&&Ge.update(H,j,Tn),(pn||ke.receiveShadow!==H.receiveShadow)&&(ke.receiveShadow=H.receiveShadow,kt.setValue(O,"receiveShadow",H.receiveShadow)),X.isMeshGouraudMaterial&&X.envMap!==null&&(On.envMap.value=Re,On.flipEnvMap.value=Re.isCubeTexture&&Re.isRenderTargetTexture===!1?-1:1),X.isMeshStandardMaterial&&X.envMap===null&&B.environment!==null&&(On.envMapIntensity.value=B.environmentIntensity),pn&&(kt.setValue(O,"toneMappingExposure",v.toneMappingExposure),ke.needsLights&&wu(On,js),ce&&X.fog===!0&&_e.refreshFogUniforms(On,ce),_e.refreshMaterialUniforms(On,X,Y,se,m.state.transmissionRenderTarget[T.id]),xr.upload(O,rc(ke),On,k)),X.isShaderMaterial&&X.uniformsNeedUpdate===!0&&(xr.upload(O,rc(ke),On,k),X.uniformsNeedUpdate=!1),X.isSpriteMaterial&&kt.setValue(O,"center",H.center),kt.setValue(O,"modelViewMatrix",H.modelViewMatrix),kt.setValue(O,"normalMatrix",H.normalMatrix),kt.setValue(O,"modelMatrix",H.matrixWorld),X.isShaderMaterial||X.isRawShaderMaterial){const bn=X.uniformsGroups;for(let gi=0,_i=bn.length;gi<_i;gi++){const lc=bn[gi];N.update(lc,Tn),N.bind(lc,Tn)}}return Tn}function wu(T,B){T.ambientLightColor.needsUpdate=B,T.lightProbe.needsUpdate=B,T.directionalLights.needsUpdate=B,T.directionalLightShadows.needsUpdate=B,T.pointLights.needsUpdate=B,T.pointLightShadows.needsUpdate=B,T.spotLights.needsUpdate=B,T.spotLightShadows.needsUpdate=B,T.rectAreaLights.needsUpdate=B,T.hemisphereLights.needsUpdate=B}function Su(T){return T.isMeshLambertMaterial||T.isMeshToonMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isShadowMaterial||T.isShaderMaterial&&T.lights===!0}this.getActiveCubeFace=function(){return E},this.getActiveMipmapLevel=function(){return A},this.getRenderTarget=function(){return R},this.setRenderTargetTextures=function(T,B,j){Le.get(T.texture).__webglTexture=B,Le.get(T.depthTexture).__webglTexture=j;const X=Le.get(T);X.__hasExternalTextures=!0,X.__autoAllocateDepthBuffer=j===void 0,X.__autoAllocateDepthBuffer||et.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),X.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(T,B){const j=Le.get(T);j.__webglFramebuffer=B,j.__useDefaultFramebuffer=B===void 0},this.setRenderTarget=function(T,B=0,j=0){R=T,E=B,A=j;let X=!0,H=null,ce=!1,be=!1;if(T){const Re=Le.get(T);if(Re.__useDefaultFramebuffer!==void 0)Ue.bindFramebuffer(O.FRAMEBUFFER,null),X=!1;else if(Re.__webglFramebuffer===void 0)k.setupRenderTarget(T);else if(Re.__hasExternalTextures)k.rebindTextures(T,Le.get(T.texture).__webglTexture,Le.get(T.depthTexture).__webglTexture);else if(T.depthBuffer){const Ce=T.depthTexture;if(Re.__boundDepthTexture!==Ce){if(Ce!==null&&Le.has(Ce)&&(T.width!==Ce.image.width||T.height!==Ce.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");k.setupDepthRenderbuffer(T)}}const We=T.texture;(We.isData3DTexture||We.isDataArrayTexture||We.isCompressedArrayTexture)&&(be=!0);const Xe=Le.get(T).__webglFramebuffer;T.isWebGLCubeRenderTarget?(Array.isArray(Xe[B])?H=Xe[B][j]:H=Xe[B],ce=!0):T.samples>0&&k.useMultisampledRTT(T)===!1?H=Le.get(T).__webglMultisampledFramebuffer:Array.isArray(Xe)?H=Xe[j]:H=Xe,I.copy(T.viewport),L.copy(T.scissor),U=T.scissorTest}else I.copy(Ie).multiplyScalar(Y).floor(),L.copy(Ye).multiplyScalar(Y).floor(),U=mt;if(Ue.bindFramebuffer(O.FRAMEBUFFER,H)&&X&&Ue.drawBuffers(T,H),Ue.viewport(I),Ue.scissor(L),Ue.setScissorTest(U),ce){const Re=Le.get(T.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_CUBE_MAP_POSITIVE_X+B,Re.__webglTexture,j)}else if(be){const Re=Le.get(T.texture),We=B||0;O.framebufferTextureLayer(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,Re.__webglTexture,j||0,We)}M=-1},this.readRenderTargetPixels=function(T,B,j,X,H,ce,be){if(!(T&&T.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ae=Le.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&be!==void 0&&(Ae=Ae[be]),Ae){Ue.bindFramebuffer(O.FRAMEBUFFER,Ae);try{const Re=T.texture,We=Re.format,Xe=Re.type;if(!tt.textureFormatReadable(We)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!tt.textureTypeReadable(Xe)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}B>=0&&B<=T.width-X&&j>=0&&j<=T.height-H&&O.readPixels(B,j,X,H,je.convert(We),je.convert(Xe),ce)}finally{const Re=R!==null?Le.get(R).__webglFramebuffer:null;Ue.bindFramebuffer(O.FRAMEBUFFER,Re)}}},this.readRenderTargetPixelsAsync=async function(T,B,j,X,H,ce,be){if(!(T&&T.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ae=Le.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&be!==void 0&&(Ae=Ae[be]),Ae){const Re=T.texture,We=Re.format,Xe=Re.type;if(!tt.textureFormatReadable(We))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!tt.textureTypeReadable(Xe))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(B>=0&&B<=T.width-X&&j>=0&&j<=T.height-H){Ue.bindFramebuffer(O.FRAMEBUFFER,Ae);const Ce=O.createBuffer();O.bindBuffer(O.PIXEL_PACK_BUFFER,Ce),O.bufferData(O.PIXEL_PACK_BUFFER,ce.byteLength,O.STREAM_READ),O.readPixels(B,j,X,H,je.convert(We),je.convert(Xe),0);const ut=R!==null?Le.get(R).__webglFramebuffer:null;Ue.bindFramebuffer(O.FRAMEBUFFER,ut);const Rt=O.fenceSync(O.SYNC_GPU_COMMANDS_COMPLETE,0);return O.flush(),await cp(O,Rt,4),O.bindBuffer(O.PIXEL_PACK_BUFFER,Ce),O.getBufferSubData(O.PIXEL_PACK_BUFFER,0,ce),O.deleteBuffer(Ce),O.deleteSync(Rt),ce}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(T,B=null,j=0){T.isTexture!==!0&&(oa("WebGLRenderer: copyFramebufferToTexture function signature has changed."),B=arguments[0]||null,T=arguments[1]);const X=Math.pow(2,-j),H=Math.floor(T.image.width*X),ce=Math.floor(T.image.height*X),be=B!==null?B.x:0,Ae=B!==null?B.y:0;k.setTexture2D(T,0),O.copyTexSubImage2D(O.TEXTURE_2D,j,0,0,be,Ae,H,ce),Ue.unbindTexture()},this.copyTextureToTexture=function(T,B,j=null,X=null,H=0){T.isTexture!==!0&&(oa("WebGLRenderer: copyTextureToTexture function signature has changed."),X=arguments[0]||null,T=arguments[1],B=arguments[2],H=arguments[3]||0,j=null);let ce,be,Ae,Re,We,Xe,Ce,ut,Rt;const It=T.isCompressedTexture?T.mipmaps[H]:T.image;j!==null?(ce=j.max.x-j.min.x,be=j.max.y-j.min.y,Ae=j.isBox3?j.max.z-j.min.z:1,Re=j.min.x,We=j.min.y,Xe=j.isBox3?j.min.z:0):(ce=It.width,be=It.height,Ae=It.depth||1,Re=0,We=0,Xe=0),X!==null?(Ce=X.x,ut=X.y,Rt=X.z):(Ce=0,ut=0,Rt=0);const on=je.convert(B.format),gt=je.convert(B.type);let ke;B.isData3DTexture?(k.setTexture3D(B,0),ke=O.TEXTURE_3D):B.isDataArrayTexture||B.isCompressedArrayTexture?(k.setTexture2DArray(B,0),ke=O.TEXTURE_2D_ARRAY):(k.setTexture2D(B,0),ke=O.TEXTURE_2D),O.pixelStorei(O.UNPACK_FLIP_Y_WEBGL,B.flipY),O.pixelStorei(O.UNPACK_PREMULTIPLY_ALPHA_WEBGL,B.premultiplyAlpha),O.pixelStorei(O.UNPACK_ALIGNMENT,B.unpackAlignment);const Zn=O.getParameter(O.UNPACK_ROW_LENGTH),_t=O.getParameter(O.UNPACK_IMAGE_HEIGHT),Tn=O.getParameter(O.UNPACK_SKIP_PIXELS),ss=O.getParameter(O.UNPACK_SKIP_ROWS),pn=O.getParameter(O.UNPACK_SKIP_IMAGES);O.pixelStorei(O.UNPACK_ROW_LENGTH,It.width),O.pixelStorei(O.UNPACK_IMAGE_HEIGHT,It.height),O.pixelStorei(O.UNPACK_SKIP_PIXELS,Re),O.pixelStorei(O.UNPACK_SKIP_ROWS,We),O.pixelStorei(O.UNPACK_SKIP_IMAGES,Xe);const js=T.isDataArrayTexture||T.isData3DTexture,kt=B.isDataArrayTexture||B.isData3DTexture;if(T.isRenderTargetTexture||T.isDepthTexture){const On=Le.get(T),Xs=Le.get(B),bn=Le.get(On.__renderTarget),gi=Le.get(Xs.__renderTarget);Ue.bindFramebuffer(O.READ_FRAMEBUFFER,bn.__webglFramebuffer),Ue.bindFramebuffer(O.DRAW_FRAMEBUFFER,gi.__webglFramebuffer);for(let _i=0;_i<Ae;_i++)js&&O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,Le.get(T).__webglTexture,H,Xe+_i),T.isDepthTexture?(kt&&O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,Le.get(B).__webglTexture,H,Rt+_i),O.blitFramebuffer(Re,We,ce,be,Ce,ut,ce,be,O.DEPTH_BUFFER_BIT,O.NEAREST)):kt?O.copyTexSubImage3D(ke,H,Ce,ut,Rt+_i,Re,We,ce,be):O.copyTexSubImage2D(ke,H,Ce,ut,Rt+_i,Re,We,ce,be);Ue.bindFramebuffer(O.READ_FRAMEBUFFER,null),Ue.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else kt?T.isDataTexture||T.isData3DTexture?O.texSubImage3D(ke,H,Ce,ut,Rt,ce,be,Ae,on,gt,It.data):B.isCompressedArrayTexture?O.compressedTexSubImage3D(ke,H,Ce,ut,Rt,ce,be,Ae,on,It.data):O.texSubImage3D(ke,H,Ce,ut,Rt,ce,be,Ae,on,gt,It):T.isDataTexture?O.texSubImage2D(O.TEXTURE_2D,H,Ce,ut,ce,be,on,gt,It.data):T.isCompressedTexture?O.compressedTexSubImage2D(O.TEXTURE_2D,H,Ce,ut,It.width,It.height,on,It.data):O.texSubImage2D(O.TEXTURE_2D,H,Ce,ut,ce,be,on,gt,It);O.pixelStorei(O.UNPACK_ROW_LENGTH,Zn),O.pixelStorei(O.UNPACK_IMAGE_HEIGHT,_t),O.pixelStorei(O.UNPACK_SKIP_PIXELS,Tn),O.pixelStorei(O.UNPACK_SKIP_ROWS,ss),O.pixelStorei(O.UNPACK_SKIP_IMAGES,pn),H===0&&B.generateMipmaps&&O.generateMipmap(ke),Ue.unbindTexture()},this.copyTextureToTexture3D=function(T,B,j=null,X=null,H=0){return T.isTexture!==!0&&(oa("WebGLRenderer: copyTextureToTexture3D function signature has changed."),j=arguments[0]||null,X=arguments[1]||null,T=arguments[2],B=arguments[3],H=arguments[4]||0),oa('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(T,B,j,X,H)},this.initRenderTarget=function(T){Le.get(T).__webglFramebuffer===void 0&&k.setupRenderTarget(T)},this.initTexture=function(T){T.isCubeTexture?k.setTextureCube(T,0):T.isData3DTexture?k.setTexture3D(T,0):T.isDataArrayTexture||T.isCompressedArrayTexture?k.setTexture2DArray(T,0):k.setTexture2D(T,0),Ue.unbindTexture()},this.resetState=function(){E=0,A=0,R=null,Ue.reset(),bt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return li}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorspace=ht._getDrawingBufferColorSpace(e),t.unpackColorSpace=ht._getUnpackColorSpace()}}class ji{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new $e(e),this.density=t}clone(){return new ji(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class xv extends Bt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Yn,this.environmentIntensity=1,this.environmentRotation=new Yn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}}class yv{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Sl,this.updateRanges=[],this.version=0,this.uuid=hi()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,a=this.stride;s<a;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=hi()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=hi()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const sn=new P;class Rr{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)sn.fromBufferAttribute(this,t),sn.applyMatrix4(e),this.setXYZ(t,sn.x,sn.y,sn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)sn.fromBufferAttribute(this,t),sn.applyNormalMatrix(e),this.setXYZ(t,sn.x,sn.y,sn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)sn.fromBufferAttribute(this,t),sn.transformDirection(e),this.setXYZ(t,sn.x,sn.y,sn.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=Ln(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=yt(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=yt(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=yt(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=yt(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=yt(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=Ln(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=Ln(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=Ln(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=Ln(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=yt(t,this.array),n=yt(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=yt(t,this.array),n=yt(n,this.array),s=yt(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,a){return e=e*this.data.stride+this.offset,this.normalized&&(t=yt(t,this.array),n=yt(n,this.array),s=yt(s,this.array),a=yt(a,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=a,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let a=0;a<this.itemSize;a++)t.push(this.data.array[s+a])}return new Nt(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new Rr(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let a=0;a<this.itemSize;a++)t.push(this.data.array[s+a])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}class qi extends Li{static get type(){return"SpriteMaterial"}constructor(e){super(),this.isSpriteMaterial=!0,this.color=new $e(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}let bs;const Ks=new P,xs=new P,ys=new P,Ms=new he,Qs=new he,eu=new Et,Ka=new P,ea=new P,Qa=new P,cd=new he,xo=new he,dd=new he;class As extends Bt{constructor(e=new qi){if(super(),this.isSprite=!0,this.type="Sprite",bs===void 0){bs=new St;const t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new yv(t,5);bs.setIndex([0,1,2,0,2,3]),bs.setAttribute("position",new Rr(n,3,0,!1)),bs.setAttribute("uv",new Rr(n,2,3,!1))}this.geometry=bs,this.material=e,this.center=new he(.5,.5)}raycast(e,t){e.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),xs.setFromMatrixScale(this.matrixWorld),eu.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),ys.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&xs.multiplyScalar(-ys.z);const n=this.material.rotation;let s,a;n!==0&&(a=Math.cos(n),s=Math.sin(n));const r=this.center;er(Ka.set(-.5,-.5,0),ys,r,xs,s,a),er(ea.set(.5,-.5,0),ys,r,xs,s,a),er(Qa.set(.5,.5,0),ys,r,xs,s,a),cd.set(0,0),xo.set(1,0),dd.set(1,1);let o=e.ray.intersectTriangle(Ka,ea,Qa,!1,Ks);if(o===null&&(er(ea.set(-.5,.5,0),ys,r,xs,s,a),xo.set(0,1),o=e.ray.intersectTriangle(Ka,Qa,ea,!1,Ks),o===null))return;const l=e.ray.origin.distanceTo(Ks);l<e.near||l>e.far||t.push({distance:l,point:Ks.clone(),uv:vn.getInterpolation(Ks,Ka,ea,Qa,cd,xo,dd,new he),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}}function er(i,e,t,n,s,a){Ms.subVectors(i,t).addScalar(.5).multiply(n),s!==void 0?(Qs.x=a*Ms.x-s*Ms.y,Qs.y=s*Ms.x+a*Ms.y):Qs.copy(Ms),i.copy(e),i.x+=Qs.x,i.y+=Qs.y,i.applyMatrix4(eu)}class El extends Li{static get type(){return"LineBasicMaterial"}constructor(e){super(),this.isLineBasicMaterial=!0,this.color=new $e(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}}const Cr=new P,Ir=new P,hd=new Et,ta=new Br,tr=new Ea,yo=new P,ud=new P;class tu extends Bt{constructor(e=new St,t=new El){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[0];for(let s=1,a=t.count;s<a;s++)Cr.fromBufferAttribute(t,s-1),Ir.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=Cr.distanceTo(Ir);e.setAttribute("lineDistance",new vt(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){const n=this.geometry,s=this.matrixWorld,a=e.params.Line.threshold,r=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),tr.copy(n.boundingSphere),tr.applyMatrix4(s),tr.radius+=a,e.ray.intersectsSphere(tr)===!1)return;hd.copy(s).invert(),ta.copy(e.ray).applyMatrix4(hd);const o=a/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,d=n.index,u=n.attributes.position;if(d!==null){const f=Math.max(0,r.start),p=Math.min(d.count,r.start+r.count);for(let _=f,g=p-1;_<g;_+=c){const m=d.getX(_),y=d.getX(_+1),x=nr(this,e,ta,l,m,y);x&&t.push(x)}if(this.isLineLoop){const _=d.getX(p-1),g=d.getX(f),m=nr(this,e,ta,l,_,g);m&&t.push(m)}}else{const f=Math.max(0,r.start),p=Math.min(u.count,r.start+r.count);for(let _=f,g=p-1;_<g;_+=c){const m=nr(this,e,ta,l,_,_+1);m&&t.push(m)}if(this.isLineLoop){const _=nr(this,e,ta,l,p-1,f);_&&t.push(_)}}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let a=0,r=s.length;a<r;a++){const o=s[a].name||String(a);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=a}}}}}function nr(i,e,t,n,s,a){const r=i.geometry.attributes.position;if(Cr.fromBufferAttribute(r,s),Ir.fromBufferAttribute(r,a),t.distanceSqToSegment(Cr,Ir,yo,ud)>n)return;yo.applyMatrix4(i.matrixWorld);const l=e.ray.origin.distanceTo(yo);if(!(l<e.near||l>e.far))return{distance:l,point:ud.clone().applyMatrix4(i.matrixWorld),index:s,face:null,faceIndex:null,barycoord:null,object:i}}const fd=new P,pd=new P;class Mv extends tu{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[];for(let s=0,a=t.count;s<a;s+=2)fd.fromBufferAttribute(t,s),pd.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+fd.distanceTo(pd);e.setAttribute("lineDistance",new vt(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class Vn extends Li{static get type(){return"PointsMaterial"}constructor(e){super(),this.isPointsMaterial=!0,this.color=new $e(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}const md=new Et,Al=new Br,ir=new Ea,sr=new P;class ii extends Bt{constructor(e=new St,t=new Vn){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){const n=this.geometry,s=this.matrixWorld,a=e.params.Points.threshold,r=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ir.copy(n.boundingSphere),ir.applyMatrix4(s),ir.radius+=a,e.ray.intersectsSphere(ir)===!1)return;md.copy(s).invert(),Al.copy(e.ray).applyMatrix4(md);const o=a/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,h=n.attributes.position;if(c!==null){const u=Math.max(0,r.start),f=Math.min(c.count,r.start+r.count);for(let p=u,_=f;p<_;p++){const g=c.getX(p);sr.fromBufferAttribute(h,g),gd(sr,g,l,s,e,t,this)}}else{const u=Math.max(0,r.start),f=Math.min(h.count,r.start+r.count);for(let p=u,_=f;p<_;p++)sr.fromBufferAttribute(h,p),gd(sr,p,l,s,e,t,this)}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let a=0,r=s.length;a<r;a++){const o=s[a].name||String(a);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=a}}}}}function gd(i,e,t,n,s,a,r){const o=Al.distanceSqToPoint(i);if(o<t){const l=new P;Al.closestPointToPoint(i,l),l.applyMatrix4(n);const c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;a.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:r})}}class Dn extends Xt{constructor(e,t,n,s,a,r,o,l,c){super(e,t,n,s,a,r,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class mi{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(e,t){const n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){const t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){const t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){const e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const t=[];let n,s=this.getPoint(0),a=0;t.push(0);for(let r=1;r<=e;r++)n=this.getPoint(r/e),a+=n.distanceTo(s),t.push(a),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t){const n=this.getLengths();let s=0;const a=n.length;let r;t?r=t:r=e*n[a-1];let o=0,l=a-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=n[s]-r,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===r)return s/(a-1);const d=n[s],u=n[s+1]-d,f=(r-d)/u;return(s+f)/(a-1)}getTangent(e,t){let s=e-1e-4,a=e+1e-4;s<0&&(s=0),a>1&&(a=1);const r=this.getPoint(s),o=this.getPoint(a),l=t||(r.isVector2?new he:new P);return l.copy(o).sub(r).normalize(),l}getTangentAt(e,t){const n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t){const n=new P,s=[],a=[],r=[],o=new P,l=new Et;for(let f=0;f<=e;f++){const p=f/e;s[f]=this.getTangentAt(p,new P)}a[0]=new P,r[0]=new P;let c=Number.MAX_VALUE;const d=Math.abs(s[0].x),h=Math.abs(s[0].y),u=Math.abs(s[0].z);d<=c&&(c=d,n.set(1,0,0)),h<=c&&(c=h,n.set(0,1,0)),u<=c&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),a[0].crossVectors(s[0],o),r[0].crossVectors(s[0],a[0]);for(let f=1;f<=e;f++){if(a[f]=a[f-1].clone(),r[f]=r[f-1].clone(),o.crossVectors(s[f-1],s[f]),o.length()>Number.EPSILON){o.normalize();const p=Math.acos(jt(s[f-1].dot(s[f]),-1,1));a[f].applyMatrix4(l.makeRotationAxis(o,p))}r[f].crossVectors(s[f],a[f])}if(t===!0){let f=Math.acos(jt(a[0].dot(a[e]),-1,1));f/=e,s[0].dot(o.crossVectors(a[0],a[e]))>0&&(f=-f);for(let p=1;p<=e;p++)a[p].applyMatrix4(l.makeRotationAxis(s[p],f*p)),r[p].crossVectors(s[p],a[p])}return{tangents:s,normals:a,binormals:r}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){const e={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}}class nu extends mi{constructor(e=0,t=0,n=1,s=1,a=0,r=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=s,this.aStartAngle=a,this.aEndAngle=r,this.aClockwise=o,this.aRotation=l}getPoint(e,t=new he){const n=t,s=Math.PI*2;let a=this.aEndAngle-this.aStartAngle;const r=Math.abs(a)<Number.EPSILON;for(;a<0;)a+=s;for(;a>s;)a-=s;a<Number.EPSILON&&(r?a=0:a=s),this.aClockwise===!0&&!r&&(a===s?a=-s:a=a-s);const o=this.aStartAngle+e*a;let l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const d=Math.cos(this.aRotation),h=Math.sin(this.aRotation),u=l-this.aX,f=c-this.aY;l=u*d-f*h+this.aX,c=u*h+f*d+this.aY}return n.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){const e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}}class wv extends nu{constructor(e,t,n,s,a,r){super(e,t,n,n,s,a,r),this.isArcCurve=!0,this.type="ArcCurve"}}function Wl(){let i=0,e=0,t=0,n=0;function s(a,r,o,l){i=a,e=o,t=-3*a+3*r-2*o-l,n=2*a-2*r+o+l}return{initCatmullRom:function(a,r,o,l,c){s(r,o,c*(o-a),c*(l-r))},initNonuniformCatmullRom:function(a,r,o,l,c,d,h){let u=(r-a)/c-(o-a)/(c+d)+(o-r)/d,f=(o-r)/d-(l-r)/(d+h)+(l-o)/h;u*=d,f*=d,s(r,o,u,f)},calc:function(a){const r=a*a,o=r*a;return i+e*a+t*r+n*o}}}const ar=new P,Mo=new Wl,wo=new Wl,So=new Wl;class Sv extends mi{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new P){const n=t,s=this.points,a=s.length,r=(a-(this.closed?0:1))*e;let o=Math.floor(r),l=r-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/a)+1)*a:l===0&&o===a-1&&(o=a-2,l=1);let c,d;this.closed||o>0?c=s[(o-1)%a]:(ar.subVectors(s[0],s[1]).add(s[0]),c=ar);const h=s[o%a],u=s[(o+1)%a];if(this.closed||o+2<a?d=s[(o+2)%a]:(ar.subVectors(s[a-1],s[a-2]).add(s[a-1]),d=ar),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let p=Math.pow(c.distanceToSquared(h),f),_=Math.pow(h.distanceToSquared(u),f),g=Math.pow(u.distanceToSquared(d),f);_<1e-4&&(_=1),p<1e-4&&(p=_),g<1e-4&&(g=_),Mo.initNonuniformCatmullRom(c.x,h.x,u.x,d.x,p,_,g),wo.initNonuniformCatmullRom(c.y,h.y,u.y,d.y,p,_,g),So.initNonuniformCatmullRom(c.z,h.z,u.z,d.z,p,_,g)}else this.curveType==="catmullrom"&&(Mo.initCatmullRom(c.x,h.x,u.x,d.x,this.tension),wo.initCatmullRom(c.y,h.y,u.y,d.y,this.tension),So.initCatmullRom(c.z,h.z,u.z,d.z,this.tension));return n.set(Mo.calc(l),wo.calc(l),So.calc(l)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){const s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const s=e.points[t];this.points.push(new P().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}}function _d(i,e,t,n,s){const a=(n-e)*.5,r=(s-t)*.5,o=i*i,l=i*o;return(2*t-2*n+a+r)*l+(-3*t+3*n-2*a-r)*o+a*i+t}function Tv(i,e){const t=1-i;return t*t*e}function Ev(i,e){return 2*(1-i)*i*e}function Av(i,e){return i*i*e}function ha(i,e,t,n){return Tv(i,e)+Ev(i,t)+Av(i,n)}function Rv(i,e){const t=1-i;return t*t*t*e}function Cv(i,e){const t=1-i;return 3*t*t*i*e}function Iv(i,e){return 3*(1-i)*i*i*e}function kv(i,e){return i*i*i*e}function ua(i,e,t,n,s){return Rv(i,e)+Cv(i,t)+Iv(i,n)+kv(i,s)}class Pv extends mi{constructor(e=new he,t=new he,n=new he,s=new he){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new he){const n=t,s=this.v0,a=this.v1,r=this.v2,o=this.v3;return n.set(ua(e,s.x,a.x,r.x,o.x),ua(e,s.y,a.y,r.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class Lv extends mi{constructor(e=new P,t=new P,n=new P,s=new P){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new P){const n=t,s=this.v0,a=this.v1,r=this.v2,o=this.v3;return n.set(ua(e,s.x,a.x,r.x,o.x),ua(e,s.y,a.y,r.y,o.y),ua(e,s.z,a.z,r.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class Dv extends mi{constructor(e=new he,t=new he){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new he){const n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new he){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Uv extends mi{constructor(e=new P,t=new P){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new P){const n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new P){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class zv extends mi{constructor(e=new he,t=new he,n=new he){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new he){const n=t,s=this.v0,a=this.v1,r=this.v2;return n.set(ha(e,s.x,a.x,r.x),ha(e,s.y,a.y,r.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class jl extends mi{constructor(e=new P,t=new P,n=new P){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new P){const n=t,s=this.v0,a=this.v1,r=this.v2;return n.set(ha(e,s.x,a.x,r.x),ha(e,s.y,a.y,r.y),ha(e,s.z,a.z,r.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Nv extends mi{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new he){const n=t,s=this.points,a=(s.length-1)*e,r=Math.floor(a),o=a-r,l=s[r===0?r:r-1],c=s[r],d=s[r>s.length-2?s.length-1:r+1],h=s[r>s.length-3?s.length-1:r+2];return n.set(_d(o,l.x,c.x,d.x,h.x),_d(o,l.y,c.y,d.y,h.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const s=e.points[t];this.points.push(s.clone())}return this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){const s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const s=e.points[t];this.points.push(new he().fromArray(s))}return this}}var Fv=Object.freeze({__proto__:null,ArcCurve:wv,CatmullRomCurve3:Sv,CubicBezierCurve:Pv,CubicBezierCurve3:Lv,EllipseCurve:nu,LineCurve:Dv,LineCurve3:Uv,QuadraticBezierCurve:zv,QuadraticBezierCurve3:jl,SplineCurve:Nv});class Xl extends St{constructor(e=1,t=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:s},t=Math.max(3,t);const a=[],r=[],o=[],l=[],c=new P,d=new he;r.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let h=0,u=3;h<=t;h++,u+=3){const f=n+h/t*s;c.x=e*Math.cos(f),c.y=e*Math.sin(f),r.push(c.x,c.y,c.z),o.push(0,0,1),d.x=(r[u]/e+1)/2,d.y=(r[u+1]/e+1)/2,l.push(d.x,d.y)}for(let h=1;h<=t;h++)a.push(h,h+1,0);this.setIndex(a),this.setAttribute("position",new vt(r,3)),this.setAttribute("normal",new vt(o,3)),this.setAttribute("uv",new vt(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Xl(e.radius,e.segments,e.thetaStart,e.thetaLength)}}class Dt extends St{constructor(e=1,t=1,n=1,s=32,a=1,r=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:a,openEnded:r,thetaStart:o,thetaLength:l};const c=this;s=Math.floor(s),a=Math.floor(a);const d=[],h=[],u=[],f=[];let p=0;const _=[],g=n/2;let m=0;y(),r===!1&&(e>0&&x(!0),t>0&&x(!1)),this.setIndex(d),this.setAttribute("position",new vt(h,3)),this.setAttribute("normal",new vt(u,3)),this.setAttribute("uv",new vt(f,2));function y(){const v=new P,C=new P;let E=0;const A=(t-e)/n;for(let R=0;R<=a;R++){const M=[],b=R/a,I=b*(t-e)+e;for(let L=0;L<=s;L++){const U=L/s,W=U*l+o,Z=Math.sin(W),q=Math.cos(W);C.x=I*Z,C.y=-b*n+g,C.z=I*q,h.push(C.x,C.y,C.z),v.set(Z,A,q).normalize(),u.push(v.x,v.y,v.z),f.push(U,1-b),M.push(p++)}_.push(M)}for(let R=0;R<s;R++)for(let M=0;M<a;M++){const b=_[M][R],I=_[M+1][R],L=_[M+1][R+1],U=_[M][R+1];(e>0||M!==0)&&(d.push(b,I,U),E+=3),(t>0||M!==a-1)&&(d.push(I,L,U),E+=3)}c.addGroup(m,E,0),m+=E}function x(v){const C=p,E=new he,A=new P;let R=0;const M=v===!0?e:t,b=v===!0?1:-1;for(let L=1;L<=s;L++)h.push(0,g*b,0),u.push(0,b,0),f.push(.5,.5),p++;const I=p;for(let L=0;L<=s;L++){const W=L/s*l+o,Z=Math.cos(W),q=Math.sin(W);A.x=M*q,A.y=g*b,A.z=M*Z,h.push(A.x,A.y,A.z),u.push(0,b,0),E.x=Z*.5+.5,E.y=q*.5*b+.5,f.push(E.x,E.y),p++}for(let L=0;L<s;L++){const U=C+L,W=I+L;v===!0?d.push(W,W+1,U):d.push(W+1,W,U),R+=3}c.addGroup(m,R,v===!0?1:2),m+=R}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Dt(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class Pn extends Dt{constructor(e=1,t=1,n=32,s=1,a=!1,r=0,o=Math.PI*2){super(0,e,t,n,s,a,r,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:s,openEnded:a,thetaStart:r,thetaLength:o}}static fromJSON(e){return new Pn(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class Aa extends St{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};const a=[],r=[];o(s),c(n),d(),this.setAttribute("position",new vt(a,3)),this.setAttribute("normal",new vt(a.slice(),3)),this.setAttribute("uv",new vt(r,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(y){const x=new P,v=new P,C=new P;for(let E=0;E<t.length;E+=3)f(t[E+0],x),f(t[E+1],v),f(t[E+2],C),l(x,v,C,y)}function l(y,x,v,C){const E=C+1,A=[];for(let R=0;R<=E;R++){A[R]=[];const M=y.clone().lerp(v,R/E),b=x.clone().lerp(v,R/E),I=E-R;for(let L=0;L<=I;L++)L===0&&R===E?A[R][L]=M:A[R][L]=M.clone().lerp(b,L/I)}for(let R=0;R<E;R++)for(let M=0;M<2*(E-R)-1;M++){const b=Math.floor(M/2);M%2===0?(u(A[R][b+1]),u(A[R+1][b]),u(A[R][b])):(u(A[R][b+1]),u(A[R+1][b+1]),u(A[R+1][b]))}}function c(y){const x=new P;for(let v=0;v<a.length;v+=3)x.x=a[v+0],x.y=a[v+1],x.z=a[v+2],x.normalize().multiplyScalar(y),a[v+0]=x.x,a[v+1]=x.y,a[v+2]=x.z}function d(){const y=new P;for(let x=0;x<a.length;x+=3){y.x=a[x+0],y.y=a[x+1],y.z=a[x+2];const v=g(y)/2/Math.PI+.5,C=m(y)/Math.PI+.5;r.push(v,1-C)}p(),h()}function h(){for(let y=0;y<r.length;y+=6){const x=r[y+0],v=r[y+2],C=r[y+4],E=Math.max(x,v,C),A=Math.min(x,v,C);E>.9&&A<.1&&(x<.2&&(r[y+0]+=1),v<.2&&(r[y+2]+=1),C<.2&&(r[y+4]+=1))}}function u(y){a.push(y.x,y.y,y.z)}function f(y,x){const v=y*3;x.x=e[v+0],x.y=e[v+1],x.z=e[v+2]}function p(){const y=new P,x=new P,v=new P,C=new P,E=new he,A=new he,R=new he;for(let M=0,b=0;M<a.length;M+=9,b+=6){y.set(a[M+0],a[M+1],a[M+2]),x.set(a[M+3],a[M+4],a[M+5]),v.set(a[M+6],a[M+7],a[M+8]),E.set(r[b+0],r[b+1]),A.set(r[b+2],r[b+3]),R.set(r[b+4],r[b+5]),C.copy(y).add(x).add(v).divideScalar(3);const I=g(C);_(E,b+0,y,I),_(A,b+2,x,I),_(R,b+4,v,I)}}function _(y,x,v,C){C<0&&y.x===1&&(r[x]=y.x-1),v.x===0&&v.z===0&&(r[x]=C/2/Math.PI+.5)}function g(y){return Math.atan2(y.z,-y.x)}function m(y){return Math.atan2(-y.y,Math.sqrt(y.x*y.x+y.z*y.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Aa(e.vertices,e.indices,e.radius,e.details)}}class fa extends Aa{constructor(e=1,t=0){const n=(1+Math.sqrt(5))/2,s=1/n,a=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-s,-n,0,-s,n,0,s,-n,0,s,n,-s,-n,0,-s,n,0,s,-n,0,s,n,0,-n,0,-s,n,0,-s,-n,0,s,n,0,s],r=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(a,r,e,t),this.type="DodecahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new fa(e.radius,e.detail)}}const rr=new P,or=new P,To=new P,lr=new vn;class Bv extends St{constructor(e=null,t=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:e,thresholdAngle:t},e!==null){const s=Math.pow(10,4),a=Math.cos(ks*t),r=e.getIndex(),o=e.getAttribute("position"),l=r?r.count:o.count,c=[0,0,0],d=["a","b","c"],h=new Array(3),u={},f=[];for(let p=0;p<l;p+=3){r?(c[0]=r.getX(p),c[1]=r.getX(p+1),c[2]=r.getX(p+2)):(c[0]=p,c[1]=p+1,c[2]=p+2);const{a:_,b:g,c:m}=lr;if(_.fromBufferAttribute(o,c[0]),g.fromBufferAttribute(o,c[1]),m.fromBufferAttribute(o,c[2]),lr.getNormal(To),h[0]=`${Math.round(_.x*s)},${Math.round(_.y*s)},${Math.round(_.z*s)}`,h[1]=`${Math.round(g.x*s)},${Math.round(g.y*s)},${Math.round(g.z*s)}`,h[2]=`${Math.round(m.x*s)},${Math.round(m.y*s)},${Math.round(m.z*s)}`,!(h[0]===h[1]||h[1]===h[2]||h[2]===h[0]))for(let y=0;y<3;y++){const x=(y+1)%3,v=h[y],C=h[x],E=lr[d[y]],A=lr[d[x]],R=`${v}_${C}`,M=`${C}_${v}`;M in u&&u[M]?(To.dot(u[M].normal)<=a&&(f.push(E.x,E.y,E.z),f.push(A.x,A.y,A.z)),u[M]=null):R in u||(u[R]={index0:c[y],index1:c[x],normal:To.clone()})}}for(const p in u)if(u[p]){const{index0:_,index1:g}=u[p];rr.fromBufferAttribute(o,_),or.fromBufferAttribute(o,g),f.push(rr.x,rr.y,rr.z),f.push(or.x,or.y,or.z)}this.setAttribute("position",new vt(f,3))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}}class pa extends Aa{constructor(e=1,t=0){const n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],a=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,a,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new pa(e.radius,e.detail)}}class ma extends Aa{constructor(e=1,t=0){const n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,s,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new ma(e.radius,e.detail)}}class ln extends St{constructor(e=.5,t=1,n=32,s=1,a=0,r=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:s,thetaStart:a,thetaLength:r},n=Math.max(3,n),s=Math.max(1,s);const o=[],l=[],c=[],d=[];let h=e;const u=(t-e)/s,f=new P,p=new he;for(let _=0;_<=s;_++){for(let g=0;g<=n;g++){const m=a+g/n*r;f.x=h*Math.cos(m),f.y=h*Math.sin(m),l.push(f.x,f.y,f.z),c.push(0,0,1),p.x=(f.x/t+1)/2,p.y=(f.y/t+1)/2,d.push(p.x,p.y)}h+=u}for(let _=0;_<s;_++){const g=_*(n+1);for(let m=0;m<n;m++){const y=m+g,x=y,v=y+n+1,C=y+n+2,E=y+1;o.push(x,v,E),o.push(v,C,E)}}this.setIndex(o),this.setAttribute("position",new vt(l,3)),this.setAttribute("normal",new vt(c,3)),this.setAttribute("uv",new vt(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ln(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}}class kr extends St{constructor(e=1,t=32,n=16,s=0,a=Math.PI*2,r=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:a,thetaStart:r,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));const l=Math.min(r+o,Math.PI);let c=0;const d=[],h=new P,u=new P,f=[],p=[],_=[],g=[];for(let m=0;m<=n;m++){const y=[],x=m/n;let v=0;m===0&&r===0?v=.5/t:m===n&&l===Math.PI&&(v=-.5/t);for(let C=0;C<=t;C++){const E=C/t;h.x=-e*Math.cos(s+E*a)*Math.sin(r+x*o),h.y=e*Math.cos(r+x*o),h.z=e*Math.sin(s+E*a)*Math.sin(r+x*o),p.push(h.x,h.y,h.z),u.copy(h).normalize(),_.push(u.x,u.y,u.z),g.push(E+v,1-x),y.push(c++)}d.push(y)}for(let m=0;m<n;m++)for(let y=0;y<t;y++){const x=d[m][y+1],v=d[m][y],C=d[m+1][y],E=d[m+1][y+1];(m!==0||r>0)&&f.push(x,v,E),(m!==n-1||l<Math.PI)&&f.push(v,C,E)}this.setIndex(f),this.setAttribute("position",new vt(p,3)),this.setAttribute("normal",new vt(_,3)),this.setAttribute("uv",new vt(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new kr(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}class ql extends St{constructor(e=new jl(new P(-1,-1,0),new P(-1,1,0),new P(1,1,0)),t=64,n=1,s=8,a=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:s,closed:a};const r=e.computeFrenetFrames(t,a);this.tangents=r.tangents,this.normals=r.normals,this.binormals=r.binormals;const o=new P,l=new P,c=new he;let d=new P;const h=[],u=[],f=[],p=[];_(),this.setIndex(p),this.setAttribute("position",new vt(h,3)),this.setAttribute("normal",new vt(u,3)),this.setAttribute("uv",new vt(f,2));function _(){for(let x=0;x<t;x++)g(x);g(a===!1?t:0),y(),m()}function g(x){d=e.getPointAt(x/t,d);const v=r.normals[x],C=r.binormals[x];for(let E=0;E<=s;E++){const A=E/s*Math.PI*2,R=Math.sin(A),M=-Math.cos(A);l.x=M*v.x+R*C.x,l.y=M*v.y+R*C.y,l.z=M*v.z+R*C.z,l.normalize(),u.push(l.x,l.y,l.z),o.x=d.x+n*l.x,o.y=d.y+n*l.y,o.z=d.z+n*l.z,h.push(o.x,o.y,o.z)}}function m(){for(let x=1;x<=t;x++)for(let v=1;v<=s;v++){const C=(s+1)*(x-1)+(v-1),E=(s+1)*x+(v-1),A=(s+1)*x+v,R=(s+1)*(x-1)+v;p.push(C,E,R),p.push(E,A,R)}}function y(){for(let x=0;x<=t;x++)for(let v=0;v<=s;v++)c.x=x/t,c.y=v/s,f.push(c.x,c.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new ql(new Fv[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}}class Ov extends rn{static get type(){return"RawShaderMaterial"}constructor(e){super(e),this.isRawShaderMaterial=!0}}class ct extends Li{static get type(){return"MeshStandardMaterial"}constructor(e){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.color=new $e(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new $e(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Nh,this.normalScale=new he(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Yn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}const vd={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(this.files[i]=e)},get:function(i){if(this.enabled!==!1)return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};class Hv{constructor(e,t,n){const s=this;let a=!1,r=0,o=0,l;const c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.itemStart=function(d){o++,a===!1&&s.onStart!==void 0&&s.onStart(d,r,o),a=!0},this.itemEnd=function(d){r++,s.onProgress!==void 0&&s.onProgress(d,r,o),r===o&&(a=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(d){s.onError!==void 0&&s.onError(d)},this.resolveURL=function(d){return l?l(d):d},this.setURLModifier=function(d){return l=d,this},this.addHandler=function(d,h){return c.push(d,h),this},this.removeHandler=function(d){const h=c.indexOf(d);return h!==-1&&c.splice(h,2),this},this.getHandler=function(d){for(let h=0,u=c.length;h<u;h+=2){const f=c[h],p=c[h+1];if(f.global&&(f.lastIndex=0),f.test(d))return p}return null}}}const Gv=new Hv;class Yl{constructor(e){this.manager=e!==void 0?e:Gv,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){const n=this;return new Promise(function(s,a){n.load(e,s,t,a)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}}Yl.DEFAULT_MATERIAL_NAME="__DEFAULT";class Vv extends Yl{constructor(e){super(e)}load(e,t,n,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const a=this,r=vd.get(e);if(r!==void 0)return a.manager.itemStart(e),setTimeout(function(){t&&t(r),a.manager.itemEnd(e)},0),r;const o=ba("img");function l(){d(),vd.add(e,this),t&&t(this),a.manager.itemEnd(e)}function c(h){d(),s&&s(h),a.manager.itemError(e),a.manager.itemEnd(e)}function d(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),a.manager.itemStart(e),o.src=e,o}}class Jl extends Yl{constructor(e){super(e)}load(e,t,n,s){const a=new Xt,r=new Vv(this.manager);return r.setCrossOrigin(this.crossOrigin),r.setPath(this.path),r.load(e,function(o){a.image=o,a.needsUpdate=!0,t!==void 0&&t(a)},n,s),a}}class Zl extends Bt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new $e(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}}class $v extends Zl{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Bt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new $e(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}}const Eo=new Et,bd=new P,xd=new P;class iu{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new he(512,512),this.map=null,this.mapPass=null,this.matrix=new Et,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Vl,this._frameExtents=new he(1,1),this._viewportCount=1,this._viewports=[new Tt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera,n=this.matrix;bd.setFromMatrixPosition(e.matrixWorld),t.position.copy(bd),xd.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(xd),t.updateMatrixWorld(),Eo.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Eo),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Eo)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const yd=new Et,na=new P,Ao=new P;class Wv extends iu{constructor(){super(new Sn(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new he(4,2),this._viewportCount=6,this._viewports=[new Tt(2,1,1,1),new Tt(0,1,1,1),new Tt(3,1,1,1),new Tt(1,1,1,1),new Tt(3,0,1,1),new Tt(1,0,1,1)],this._cubeDirections=[new P(1,0,0),new P(-1,0,0),new P(0,0,1),new P(0,0,-1),new P(0,1,0),new P(0,-1,0)],this._cubeUps=[new P(0,1,0),new P(0,1,0),new P(0,1,0),new P(0,1,0),new P(0,0,1),new P(0,0,-1)]}updateMatrices(e,t=0){const n=this.camera,s=this.matrix,a=e.distance||n.far;a!==n.far&&(n.far=a,n.updateProjectionMatrix()),na.setFromMatrixPosition(e.matrixWorld),n.position.copy(na),Ao.copy(n.position),Ao.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(Ao),n.updateMatrixWorld(),s.makeTranslation(-na.x,-na.y,-na.z),yd.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(yd)}}class Hn extends Zl{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new Wv}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}}class jv extends iu{constructor(){super(new Or(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Md extends Zl{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Bt.DEFAULT_UP),this.updateMatrix(),this.target=new Bt,this.shadow=new jv}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}class Xv{constructor(e=!0){this.autoStart=e,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=wd(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let e=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){const t=wd();e=(t-this.oldTime)/1e3,this.oldTime=t,this.elapsedTime+=e}return e}}function wd(){return performance.now()}const Sd=new Et;class qv{constructor(e,t,n=0,s=1/0){this.ray=new Br(e,t),this.near=n,this.far=s,this.camera=null,this.layers=new Gl,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Sd.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Sd),this}intersectObject(e,t=!0,n=[]){return Rl(e,this,n,t),n.sort(Td),n}intersectObjects(e,t=!0,n=[]){for(let s=0,a=e.length;s<a;s++)Rl(e[s],this,n,t);return n.sort(Td),n}}function Td(i,e){return i.distance-e.distance}function Rl(i,e,t,n){let s=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(s=!1),s===!0&&n===!0){const a=i.children;for(let r=0,o=a.length;r<o;r++)Rl(a[r],e,t,!0)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Dl}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Dl);const su={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};class Ws{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const Yv=new Or(-1,1,1,-1,0,1);class Jv extends St{constructor(){super(),this.setAttribute("position",new vt([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new vt([0,2,0,0,2,0],2))}}const Zv=new Jv;class Kl{constructor(e){this._mesh=new ae(Zv,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,Yv)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}}class yr extends Ws{constructor(e,t){super(),this.textureID=t!==void 0?t:"tDiffuse",e instanceof rn?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=xa.clone(e.uniforms),this.material=new rn({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this.fsQuad=new Kl(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this.fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this.fsQuad.render(e))}dispose(){this.material.dispose(),this.fsQuad.dispose()}}class Ed extends Ws{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){const s=e.getContext(),a=e.state;a.buffers.color.setMask(!1),a.buffers.depth.setMask(!1),a.buffers.color.setLocked(!0),a.buffers.depth.setLocked(!0);let r,o;this.inverse?(r=0,o=1):(r=1,o=0),a.buffers.stencil.setTest(!0),a.buffers.stencil.setOp(s.REPLACE,s.REPLACE,s.REPLACE),a.buffers.stencil.setFunc(s.ALWAYS,r,4294967295),a.buffers.stencil.setClear(o),a.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),a.buffers.color.setLocked(!1),a.buffers.depth.setLocked(!1),a.buffers.color.setMask(!0),a.buffers.depth.setMask(!0),a.buffers.stencil.setLocked(!1),a.buffers.stencil.setFunc(s.EQUAL,1,4294967295),a.buffers.stencil.setOp(s.KEEP,s.KEEP,s.KEEP),a.buffers.stencil.setLocked(!0)}}class Kv extends Ws{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}}class Qv{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){const n=e.getSize(new he);this._width=n.width,this._height=n.height,t=new Bn(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:di}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new yr(su),this.copyPass.material.blending=ci,this.clock=new Xv}swapBuffers(){const e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){const t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){e===void 0&&(e=this.clock.getDelta());const t=this.renderer.getRenderTarget();let n=!1;for(let s=0,a=this.passes.length;s<a;s++){const r=this.passes[s];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(s),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),r.needsSwap){if(n){const o=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(o.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),l.setFunc(o.EQUAL,1,4294967295)}this.swapBuffers()}Ed!==void 0&&(r instanceof Ed?n=!0:r instanceof Kv&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){const t=this.renderer.getSize(new he);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;const n=this._width*this._pixelRatio,s=this._height*this._pixelRatio;this.renderTarget1.setSize(n,s),this.renderTarget2.setSize(n,s);for(let a=0;a<this.passes.length;a++)this.passes[a].setSize(n,s)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}class e1 extends Ws{constructor(e,t,n=null,s=null,a=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=s,this.clearAlpha=a,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new $e}render(e,t,n){const s=e.autoClear;e.autoClear=!1;let a,r;this.overrideMaterial!==null&&(r=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(a=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(a),this.overrideMaterial!==null&&(this.scene.overrideMaterial=r),e.autoClear=s}}const t1={uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new $e(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};class Hs extends Ws{constructor(e,t,n,s){super(),this.strength=t!==void 0?t:1,this.radius=n,this.threshold=s,this.resolution=e!==void 0?new he(e.x,e.y):new he(256,256),this.clearColor=new $e(0,0,0),this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let a=Math.round(this.resolution.x/2),r=Math.round(this.resolution.y/2);this.renderTargetBright=new Bn(a,r,{type:di}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let h=0;h<this.nMips;h++){const u=new Bn(a,r,{type:di});u.texture.name="UnrealBloomPass.h"+h,u.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(u);const f=new Bn(a,r,{type:di});f.texture.name="UnrealBloomPass.v"+h,f.texture.generateMipmaps=!1,this.renderTargetsVertical.push(f),a=Math.round(a/2),r=Math.round(r/2)}const o=t1;this.highPassUniforms=xa.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=s,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new rn({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];const l=[3,5,7,9,11];a=Math.round(this.resolution.x/2),r=Math.round(this.resolution.y/2);for(let h=0;h<this.nMips;h++)this.separableBlurMaterials.push(this.getSeperableBlurMaterial(l[h])),this.separableBlurMaterials[h].uniforms.invSize.value=new he(1/a,1/r),a=Math.round(a/2),r=Math.round(r/2);this.compositeMaterial=this.getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;const c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new P(1,1,1),new P(1,1,1),new P(1,1,1),new P(1,1,1),new P(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors;const d=su;this.copyUniforms=xa.clone(d.uniforms),this.blendMaterial=new rn({uniforms:this.copyUniforms,vertexShader:d.vertexShader,fragmentShader:d.fragmentShader,blending:dt,depthTest:!1,depthWrite:!1,transparent:!0}),this.enabled=!0,this.needsSwap=!1,this._oldClearColor=new $e,this.oldClearAlpha=1,this.basic=new Ke,this.fsQuad=new Kl(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this.basic.dispose(),this.fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),s=Math.round(t/2);this.renderTargetBright.setSize(n,s);for(let a=0;a<this.nMips;a++)this.renderTargetsHorizontal[a].setSize(n,s),this.renderTargetsVertical[a].setSize(n,s),this.separableBlurMaterials[a].uniforms.invSize.value=new he(1/n,1/s),n=Math.round(n/2),s=Math.round(s/2)}render(e,t,n,s,a){e.getClearColor(this._oldClearColor),this.oldClearAlpha=e.getClearAlpha();const r=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),a&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this.fsQuad.material=this.basic,this.basic.map=n.texture,e.setRenderTarget(null),e.clear(),this.fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this.fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this.fsQuad.render(e);let o=this.renderTargetBright;for(let l=0;l<this.nMips;l++)this.fsQuad.material=this.separableBlurMaterials[l],this.separableBlurMaterials[l].uniforms.colorTexture.value=o.texture,this.separableBlurMaterials[l].uniforms.direction.value=Hs.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[l]),e.clear(),this.fsQuad.render(e),this.separableBlurMaterials[l].uniforms.colorTexture.value=this.renderTargetsHorizontal[l].texture,this.separableBlurMaterials[l].uniforms.direction.value=Hs.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[l]),e.clear(),this.fsQuad.render(e),o=this.renderTargetsVertical[l];this.fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this.fsQuad.render(e),this.fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,a&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(n),this.fsQuad.render(e)),e.setClearColor(this._oldClearColor,this.oldClearAlpha),e.autoClear=r}getSeperableBlurMaterial(e){const t=[];for(let n=0;n<e;n++)t.push(.39894*Math.exp(-.5*n*n/(e*e))/e);return new rn({defines:{KERNEL_RADIUS:e},uniforms:{colorTexture:{value:null},invSize:{value:new he(.5,.5)},direction:{value:new he(.5,.5)},gaussianCoefficients:{value:t}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`#include <common>
				varying vec2 vUv;
				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {
					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;
					for( int i = 1; i < KERNEL_RADIUS; i ++ ) {
						float x = float(i);
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += (sample1 + sample2) * w;
						weightSum += 2.0 * w;
					}
					gl_FragColor = vec4(diffuseSum/weightSum, 1.0);
				}`})}getCompositeMaterial(e){return new rn({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`varying vec2 vUv;
				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor(const in float factor) {
					float mirrorFactor = 1.2 - factor;
					return mix(factor, mirrorFactor, bloomRadius);
				}

				void main() {
					gl_FragColor = bloomStrength * ( lerpBloomFactor(bloomFactors[0]) * vec4(bloomTintColors[0], 1.0) * texture2D(blurTexture1, vUv) +
						lerpBloomFactor(bloomFactors[1]) * vec4(bloomTintColors[1], 1.0) * texture2D(blurTexture2, vUv) +
						lerpBloomFactor(bloomFactors[2]) * vec4(bloomTintColors[2], 1.0) * texture2D(blurTexture3, vUv) +
						lerpBloomFactor(bloomFactors[3]) * vec4(bloomTintColors[3], 1.0) * texture2D(blurTexture4, vUv) +
						lerpBloomFactor(bloomFactors[4]) * vec4(bloomTintColors[4], 1.0) * texture2D(blurTexture5, vUv) );
				}`})}}Hs.BlurDirectionX=new he(1,0);Hs.BlurDirectionY=new he(0,1);const n1={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`
	
		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};class i1 extends Ws{constructor(){super();const e=n1;this.uniforms=xa.clone(e.uniforms),this.material=new Ov({name:e.name,uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader}),this.fsQuad=new Kl(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},ht.getTransfer(this._outputColorSpace)===xt&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===xh?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===yh?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===Mh?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===wh?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===Sh?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===Th&&(this.material.defines.NEUTRAL_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this.fsQuad.render(e))}dispose(){this.material.dispose(),this.fsQuad.dispose()}}const Ad=new Map,Rd=new Map,au=32,ru=40,Oe="#16121e";function Gr(i){switch(i){case"idle":return"idle0";case"walk1_old":return"walk1";case"attack":return"attack1";case"cast":return"cast1";default:return i}}function ou(i,e){const t=document.createElement("canvas");t.width=i,t.height=e;const n=t.getContext("2d");return n.imageSmoothingEnabled=!1,{canvas:t,ctx:n}}function s1(i){const e=new Dn(i);return e.magFilter=en,e.minFilter=en,e.generateMipmaps=!1,e.colorSpace=Pt,e.needsUpdate=!0,e}function D(i,e,t,n,s=1,a=1){i.fillStyle=n,i.fillRect(Math.round(e),Math.round(t),Math.round(s),Math.round(a))}function Fe(i,e,t,n,s,a,r=Oe){D(i,e,t,r,n,s),n>2&&s>2&&(D(i,e+1,t+1,a.base,n-2,s-2),D(i,e+1,t+1,a.hi,n-2,1),D(i,e+1,t+1,a.hi,1,Math.max(1,s-3)),D(i,e+1,t+s-2,a.dark,n-2,1),D(i,e+n-2,t+2,a.dark,1,Math.max(1,s-3)))}const lu={swordsman:{hi:"#60a5fa",base:"#2563eb",dark:"#1e3a8a",trimHi:"#fde68a",trim:"#f59e0b",trimDark:"#b45309",cape:"#991b1b"},mage:{hi:"#a78bfa",base:"#6d28d9",dark:"#3b0764",trimHi:"#fef08a",trim:"#eab308",trimDark:"#a16207",cape:"#4c1d95"},monk:{hi:"#fb923c",base:"#d97706",dark:"#78350f",trimHi:"#fef9c3",trim:"#fde047",trimDark:"#ca8a04"},hunter:{hi:"#4ade80",base:"#15803d",dark:"#14532d",trimHi:"#fde68a",trim:"#d97706",trimDark:"#78350f",cape:"#166534"},thief:{hi:"#64748b",base:"#334155",dark:"#0f172a",trimHi:"#cbd5e1",trim:"#94a3b8",trimDark:"#475569",cape:"#1e293b"},bard:{hi:"#f472b6",base:"#db2777",dark:"#831843",trimHi:"#fef08a",trim:"#fbbf24",trimDark:"#b45309",cape:"#9d174d"},illusionist:{hi:"#67e8f9",base:"#0891b2",dark:"#164e63",trimHi:"#f0f9ff",trim:"#bae6fd",trimDark:"#0284c7",cape:"#155e75"},summoner:{hi:"#fde047",base:"#ca8a04",dark:"#713f12",trimHi:"#86efac",trim:"#22c55e",trimDark:"#15803d",cape:"#854d0e"},knight:{hi:"#cbd5e1",base:"#64748b",dark:"#334155",trimHi:"#f8fafc",trim:"#94a3b8",trimDark:"#1e293b",cape:"#1e3a8a"},alchemist:{hi:"#2dd4bf",base:"#0f766e",dark:"#134e4a",trimHi:"#fde68a",trim:"#f59e0b",trimDark:"#92400e",cape:"#115e59"},paladin:{hi:"#ffffff",base:"#e2e8f0",dark:"#94a3b8",trimHi:"#fef08a",trim:"#eab308",trimDark:"#a16207",cape:"#1d4ed8"},spellblade:{hi:"#818cf8",base:"#4338ca",dark:"#1e1b4b",trimHi:"#7dd3fc",trim:"#0ea5e9",trimDark:"#0369a1",cape:"#312e81"},tactician:{hi:"#60a5fa",base:"#1e40af",dark:"#172554",trimHi:"#fde68a",trim:"#d97706",trimDark:"#78350f",cape:"#1e293b"},wind_dancer:{hi:"#6ee7b7",base:"#10b981",dark:"#065f46",trimHi:"#fef9c3",trim:"#fde047",trimDark:"#ca8a04"},druid:{hi:"#4ade80",base:"#166534",dark:"#052e16",trimHi:"#bef264",trim:"#84cc16",trimDark:"#3f6212",cape:"#3f2818"},astral_sage:{hi:"#818cf8",base:"#3730a3",dark:"#1e1b4b",trimHi:"#fef08a",trim:"#facc15",trimDark:"#a16207",cape:"#312e81"},berserker:{hi:"#ef4444",base:"#991b1b",dark:"#450a0a",trimHi:"#fed7aa",trim:"#c2410c",trimDark:"#7c2d12"},dragon_lancer:{hi:"#f87171",base:"#b91c1c",dark:"#450a0a",trimHi:"#fef08a",trim:"#eab308",trimDark:"#854d0e",cape:"#7f1d1d"},sky_raider:{hi:"#38bdf8",base:"#0369a1",dark:"#0c4a6e",trimHi:"#f8fafc",trim:"#cbd5e1",trimDark:"#64748b",cape:"#075985"},aether_gunner:{hi:"#22d3ee",base:"#0e7490",dark:"#164e63",trimHi:"#fde68a",trim:"#d97706",trimDark:"#78350f",cape:"#155e75"},runic_sentinel:{hi:"#94a3b8",base:"#475569",dark:"#1e293b",trimHi:"#7dd3fc",trim:"#38bdf8",trimDark:"#0284c7",cape:"#0f172a"},chrono_core:{hi:"#fbbf24",base:"#b45309",dark:"#451a03",trimHi:"#fef9c3",trim:"#fde047",trimDark:"#713f12",cape:"#78350f"}};function a1(i,e){return i==="elf"?{hi:"#fff4eb",base:"#f7d8c4",dark:"#cfa082"}:i==="beastfolk"&&e==="dragonkin"?{hi:"#f87171",base:"#dc2626",dark:"#881337"}:i==="beastfolk"&&e==="avian"?{hi:"#ffffff",base:"#e2e8f0",dark:"#94a3b8"}:i==="automaton"?{hi:"#cbd5e1",base:"#94a3b8",dark:"#475569"}:{hi:"#fde6c8",base:"#f2c28e",dark:"#c68652"}}function cu(i){switch(i){case"idle0":return{dx:0,dy:0,legLX:0,legLY:0,legRX:0,legRY:0,armLX:0,armLY:0,armRX:0,armRY:0,wingShift:0,capeSwing:0};case"idle1":return{dx:0,dy:0,legLX:0,legLY:0,legRX:0,legRY:0,armLX:0,armLY:0,armRX:0,armRY:-1,wingShift:-1,capeSwing:1};case"idle2":return{dx:0,dy:-1,legLX:0,legLY:1,legRX:0,legRY:1,armLX:0,armLY:1,armRX:0,armRY:0,wingShift:-2,capeSwing:1};case"idle3":return{dx:0,dy:0,legLX:0,legLY:0,legRX:0,legRY:0,armLX:0,armLY:0,armRX:0,armRY:0,wingShift:-1,capeSwing:0};case"walk0":return{dx:0,dy:0,legLX:-2,legLY:-2,legRX:2,legRY:0,armLX:1,armLY:0,armRX:-1,armRY:-1,wingShift:-1,capeSwing:-1};case"walk1":return{dx:0,dy:-1,legLX:0,legLY:-1,legRX:0,legRY:0,armLX:0,armLY:0,armRX:0,armRY:0,wingShift:0,capeSwing:0};case"walk2":return{dx:0,dy:0,legLX:2,legLY:0,legRX:-2,legRY:-2,armLX:-1,armLY:-1,armRX:1,armRY:0,wingShift:1,capeSwing:1};case"walk3":return{dx:0,dy:-1,legLX:0,legLY:0,legRX:0,legRY:-1,armLX:0,armLY:0,armRX:0,armRY:0,wingShift:0,capeSwing:0};case"attack0":return{dx:-1,dy:0,legLX:-1,legLY:0,legRX:1,legRY:0,armLX:0,armLY:-1,armRX:-2,armRY:-3,wingShift:0,capeSwing:1};case"attack1":return{dx:2,dy:0,legLX:-2,legLY:0,legRX:2,legRY:0,armLX:-1,armLY:-1,armRX:2,armRY:-2,wingShift:-1,capeSwing:-2};case"attack2":return{dx:3,dy:1,legLX:-2,legLY:0,legRX:2,legRY:0,armLX:-1,armLY:0,armRX:3,armRY:0,wingShift:-1,capeSwing:-2};case"attack3":return{dx:1,dy:0,legLX:-1,legLY:0,legRX:1,legRY:0,armLX:0,armLY:0,armRX:1,armRY:1,wingShift:0,capeSwing:-1};case"cast0":return{dx:0,dy:0,legLX:0,legLY:0,legRX:0,legRY:0,armLX:-1,armLY:-2,armRX:1,armRY:-2,wingShift:-1,capeSwing:0};case"cast1":return{dx:0,dy:-1,legLX:0,legLY:0,legRX:0,legRY:0,armLX:-1,armLY:-4,armRX:1,armRY:-4,wingShift:-2,capeSwing:1};case"cast2":return{dx:0,dy:-2,legLX:0,legLY:1,legRX:0,legRY:1,armLX:-1,armLY:-6,armRX:1,armRY:-6,wingShift:-2,capeSwing:2};case"cast3":return{dx:1,dy:-1,legLX:0,legLY:0,legRX:0,legRY:0,armLX:0,armLY:-3,armRX:2,armRY:-4,wingShift:-1,capeSwing:1};case"hurt":return{dx:-2,dy:1,legLX:-1,legLY:0,legRX:1,legRY:0,armLX:-2,armLY:-2,armRX:2,armRY:-2,wingShift:1,capeSwing:2}}}function Ss(i,e,t,n,s){const a=s==="attack0",r=s==="attack1"||s==="attack2",o=s==="attack3",l=s.startsWith("cast"),c=r?t+2:a?t-2:l?t+1:t,d=l||a?n-3:r?n-1:o?n+1:n;switch(e){case"sword":case"rapier":{const h=e==="rapier"?"#e0f2fe":"#f8fafc",u=e==="rapier"?"#67e8f9":"#cbd5e1",f=e==="rapier"?"#0284c7":"#64748b";if(D(i,c,d+2,Oe,3,4),D(i,c+1,d+3,"#92400e",1,2),D(i,c-1,d+1,Oe,5,2),D(i,c-1,d+1,"#fbbf24",5,1),r)for(let p=0;p<8;p++){const _=c+1+Math.floor(p*.75),g=d-p+(s==="attack2"?3:0);D(i,_-1,g-1,Oe,4,2),D(i,_,g,u,2,1),D(i,_,g,h,1,1)}else if(o)D(i,c+1,d+1,Oe,8,3),D(i,c+2,d+2,u,6,1);else{const p=e==="rapier"?1:2;D(i,c,d-9,Oe,p+2,10),D(i,c+1,d-8,u,p,9),D(i,c+1,d-8,h,1,8),p>1&&D(i,c+2,d-7,f,1,8)}break}case"staff":{D(i,c,d-10,Oe,3,18),D(i,c+1,d-9,"#92400e",1,16),D(i,c+1,d-9,"#b45309",1,8),D(i,c-1,d-13,Oe,5,5),D(i,c,d-12,"#0284c7",3,3),D(i,c,d-12,"#38bdf8",2,2),D(i,c,d-12,"#f0f9ff",1,1);break}case"bow":{D(i,c,d-8,Oe,3,16),D(i,c+1,d-7,"#78350f",1,14),D(i,c+2,d-5,"#b45309",1,10),D(i,c-1,d-6,"#e2e8f0",1,12),(a||r)&&(D(i,c-2,d-1,"#fef08a",6,1),D(i,c+4,d-2,"#f8fafc",2,3));break}case"dagger":{D(i,c,d,Oe,3,4),D(i,c+1,d+1,"#475569",1,2),r?(D(i,c+1,d-4,Oe,5,4),D(i,c+2,d-3,"#e2e8f0",3,2),D(i,c+4,d-3,"#ffffff",1,1)):(D(i,c,d-5,Oe,3,6),D(i,c+1,d-4,"#cbd5e1",1,4),D(i,c+1,d-4,"#ffffff",1,2));break}case"fist":{D(i,c-1,d-1,Oe,5,5),D(i,c,d,"#ea580c",3,3),D(i,c,d,"#fb923c",2,2),D(i,c,d,"#fde047",1,1);break}case"harp":{D(i,c-1,d-7,Oe,6,10),D(i,c,d-6,"#fbbf24",4,1),D(i,c,d-5,"#d97706",1,7),D(i,c+3,d-5,"#f59e0b",1,6),D(i,c+1,d-5,"#e0f2fe",1,6),D(i,c+2,d-5,"#bae6fd",1,6);break}case"orb":{D(i,c-1,d-4,Oe,5,5),D(i,c,d-3,"#0284c7",3,3),D(i,c,d-3,"#38bdf8",2,2),D(i,c,d-3,"#f0f9ff",1,1);break}}}function r1(i,e,t,n){const s=lu[e];switch(e){case"mage":{Fe(i,t-2,n-1,16,3,s),Fe(i,t,n-4,12,4,s),Fe(i,t+2,n-7,8,4,s),Fe(i,t+5,n-9,4,3,{hi:s.trimHi,base:s.trim,dark:s.trimDark}),D(i,t+1,n-1,s.trim,10,1);break}case"monk":{D(i,t,n+1,Oe,12,3),D(i,t+1,n+2,"#ef4444",10,1),D(i,t+2,n+2,"#fca5a5",4,1),D(i,t+12,n+2,Oe,3,5),D(i,t+12,n+3,"#dc2626",2,3);break}case"hunter":{Fe(i,t-1,n-1,14,3,s),Fe(i,t+1,n-3,10,3,s),D(i,t+11,n-5,Oe,3,5),D(i,t+12,n-4,"#fde047",1,3);break}case"thief":{Fe(i,t,n-1,12,4,{hi:s.base,base:s.dark,dark:Oe}),D(i,t+1,n+7,"#1e293b",10,3),D(i,t+2,n+7,"#475569",8,1);break}case"bard":{Fe(i,t-1,n-2,13,4,s),D(i,t+11,n-6,Oe,3,6),D(i,t+12,n-5,"#fef08a",1,4);break}case"illusionist":{D(i,t+1,n+4,"#f8fafc",10,3),D(i,t+1,n+6,"#cbd5e1",10,1),D(i,t+5,n+3,"#06b6d4",2,2),D(i,t+5,n+3,"#e0f2fe",1,1);break}case"summoner":{D(i,t,n,Oe,12,3),D(i,t+1,n+1,s.trim,10,1),D(i,t+4,n-5,Oe,4,6),D(i,t+5,n-4,"#fbbf24",2,4),D(i,t+5,n-4,"#fef9c3",1,2);break}case"swordsman":{D(i,t,n,Oe,12,3),D(i,t+1,n+1,"#94a3b8",10,1),D(i,t+2,n+1,"#f8fafc",3,1);break}case"knight":case"paladin":{Fe(i,t-1,n-2,14,5,{hi:s.trimHi,base:s.trim,dark:s.trimDark}),D(i,t+4,n-6,Oe,4,4),D(i,t+5,n-5,e==="paladin"?"#fde047":"#ef4444",2,3);break}case"alchemist":{Fe(i,t,n-1,12,3,s),D(i,t+2,n+2,"#0f172a",3,3),D(i,t+7,n+2,"#0f172a",3,3),D(i,t+3,n+3,"#38bdf8",2,2),D(i,t+8,n+3,"#38bdf8",2,2);break}case"spellblade":case"tactician":{Fe(i,t-1,n-1,14,3,s),Fe(i,t+2,n-4,8,3,{hi:s.trimHi,base:s.trim,dark:s.trimDark});break}case"wind_dancer":case"druid":{D(i,t,n,Oe,12,3),D(i,t+1,n+1,s.trim,10,1),D(i,t-2,n-2,Oe,3,5),D(i,t-1,n-1,"#4ade80",1,3),D(i,t+11,n-2,Oe,3,5),D(i,t+12,n-1,"#4ade80",1,3);break}case"astral_sage":{Fe(i,t-1,n-2,14,3,s),Fe(i,t+2,n-6,8,4,{hi:s.trimHi,base:s.trim,dark:s.trimDark}),D(i,t+5,n-5,"#38bdf8",2,2);break}case"berserker":case"dragon_lancer":{Fe(i,t,n-1,12,4,s),D(i,t-2,n-5,Oe,3,5),D(i,t-1,n-4,"#fef3c7",1,3),D(i,t+11,n-5,Oe,3,5),D(i,t+12,n-4,"#fef3c7",1,3),e==="dragon_lancer"&&D(i,t+5,n-3,"#ef4444",2,3);break}case"sky_raider":{Fe(i,t,n-1,12,4,s),D(i,t+11,n,Oe,4,4),D(i,t+12,n+1,"#f8fafc",2,2);break}case"aether_gunner":case"runic_sentinel":case"chrono_core":{Fe(i,t,n-1,12,3,{hi:s.trimHi,base:s.trim,dark:s.trimDark}),D(i,t+4,n-4,Oe,4,3),D(i,t+5,n-3,"#38bdf8",2,2);break}}}function du(i,e,t,n=!1){t==="cast0"?(D(i,e-10,12,"#38bdf8",2,2),D(i,e+8,12,"#fde047",2,2)):t==="cast1"?(D(i,e-12,9,"#38bdf8",2,2),D(i,e+10,8,"#fde047",2,2),D(i,e-10,26,"#c084fc",2,2),D(i,e+9,25,"#38bdf8",2,2)):t==="cast2"?(D(i,e-13,6,"#e0f2fe",3,3),D(i,e-12,7,"#38bdf8",1,1),D(i,e+10,5,"#fef9c3",3,3),D(i,e+11,6,"#fde047",1,1),D(i,e-8,34,"#38bdf8",16,1)):t==="cast3"?(D(i,e+11,10,"#ffffff",3,3),D(i,e+12,13,"#38bdf8",2,4),D(i,e+13,18,"#fde047",2,2)):t==="attack1"?(D(i,e+11,11,"#ffffff",2,7),D(i,e+12,13,n?"#f87171":"#fde047",2,6)):t==="attack2"?(D(i,e+11,13,"#ffffff",3,8),D(i,e+13,15,n?"#ef4444":"#38bdf8",2,6),D(i,e+10,20,"#fde047",3,2)):t==="hurt"&&(D(i,e-11,10,"#fca5a5",2,2),D(i,e+9,12,"#ef4444",2,2))}function hu(i,e,t,n,s,a){const{canvas:r,ctx:o}=ou(au,ru),l=Gr(a),c=lu[t],d=a1(i,e),h=cu(l),u=16+h.dx,f=36,p=h.dy;o.fillStyle="rgba(10, 8, 18, 0.45)",o.fillRect(u-7,f,14,2),o.fillStyle="rgba(10, 8, 18, 0.25)",o.fillRect(u-8,f+1,16,1);const _=s==="player"?"#93c5fd":"#fca5a5",g=s==="player"?"#3b82f6":"#ef4444";if(i==="elf"){const x=16+p+h.wingShift;D(o,u-12,x,Oe,5,8),D(o,u-11,x+1,"#34d399",3,6),D(o,u-10,x+2,"#d1fae5",2,4),D(o,u+7,x,Oe,5,8),D(o,u+8,x+1,"#34d399",3,6),D(o,u+8,x+2,"#d1fae5",2,4)}else if(i==="beastfolk"&&e==="avian"){const x=16+p+h.wingShift;D(o,u-13,x,Oe,6,9),D(o,u-12,x+1,"#cbd5e1",4,7),D(o,u-11,x+2,"#ffffff",2,4),D(o,u+7,x,Oe,6,9),D(o,u+8,x+1,"#cbd5e1",4,7),D(o,u+9,x+2,"#ffffff",2,4)}else if(i==="beastfolk"&&e==="dragonkin")D(o,u-10,27+p,Oe,6,4),D(o,u-9,28+p,"#991b1b",4,2),D(o,u-12,28+p,Oe,3,3),D(o,u-11,29+p,"#dc2626",2,1);else if(i==="automaton"){const x=13+p+h.wingShift;D(o,u-9,x,Oe,18,3),D(o,u-8,x+1,"#fbbf24",16,1),D(o,u-10,x+2,Oe,3,4),D(o,u-9,x+2,"#f59e0b",1,3),D(o,u+7,x+2,Oe,3,4),D(o,u+8,x+2,"#f59e0b",1,3)}if(c.cape){const v=u-6+h.capeSwing;D(o,v,19+p,Oe,13,13),D(o,v+1,20+p,c.cape,11,11),D(o,v+2,20+p,c.dark,9,9)}i==="automaton"?(Fe(o,u-5+h.legLX,29+p+h.legLY,4,4,{hi:"#64748b",base:"#334155",dark:"#1e293b"}),Fe(o,u+1+h.legRX,29+p+h.legRY,4,4,{hi:"#64748b",base:"#334155",dark:"#1e293b"}),D(o,u-4+h.legLX,33+p+h.legLY,"#38bdf8",2,2),D(o,u+2+h.legRX,33+p+h.legRY,"#38bdf8",2,2)):(Fe(o,u-5+h.legLX,28+p+h.legLY,4,8,{hi:"#475569",base:"#1e293b",dark:"#0f172a"}),D(o,u-4+h.legLX,33+p+h.legLY,"#78350f",2,2),Fe(o,u+1+h.legRX,28+p+h.legRY,4,8,{hi:"#475569",base:"#1e293b",dark:"#0f172a"}),D(o,u+2+h.legRX,33+p+h.legRY,"#78350f",2,2)),Fe(o,u-6,18+p,12,11,c),D(o,u-5,25+p,c.trimDark,10,2),D(o,u-5,25+p,c.trim,10,1),D(o,u-1,25+p,c.trimHi,2,2),D(o,u-1,20+p,g,2,3),D(o,u-1,20+p,_,1,1),i==="automaton"&&(D(o,u-2,20+p,"#0284c7",4,4),D(o,u-1,21+p,"#38bdf8",2,2),D(o,u-1,21+p,"#f0f9ff",1,1),Fe(o,u-9,17+p,3,5,{hi:"#94a3b8",base:"#64748b",dark:"#334155"}),Fe(o,u+6,17+p,3,5,{hi:"#94a3b8",base:"#64748b",dark:"#334155"})),Fe(o,u-6,7+p,12,11,d),D(o,u-5,15+p,d.dark,10,2),i==="automaton"?(D(o,u-4,11+p,"#0f172a",8,4),D(o,u-3,12+p,"#38bdf8",6,2),D(o,u-2,12+p,"#e0f2fe",3,1)):(D(o,u-4,12+p,"#ffffff",1,2),D(o,u-3,12+p,"#1e1b4b",2,2),D(o,u+1,12+p,"#1e1b4b",2,2),D(o,u+3,12+p,"#ffffff",1,2),i==="elf"?(D(o,u-9,11+p,Oe,3,3),D(o,u-8,12+p,d.base,2,1),D(o,u+6,11+p,Oe,3,3),D(o,u+6,12+p,d.base,2,1)):i==="beastfolk"&&e==="dragonkin"?(D(o,u-6,3+p,Oe,3,5),D(o,u-5,4+p,"#fef3c7",1,3),D(o,u+3,3+p,Oe,3,5),D(o,u+4,4+p,"#fef3c7",1,3)):i==="beastfolk"&&e==="avian"&&(D(o,u-1,13+p,"#d97706",2,2),D(o,u-1,13+p,"#fbbf24",2,1),D(o,u-2,5+p,"#ffffff",4,2))),r1(o,t,u-6,7+p);const m=19+p+h.armLY,y=19+p+h.armRY;return Fe(o,u-8+h.armLX,m,3,6,d),Fe(o,u+5+h.armRX,y,3,6,d),Ss(o,n,u+7+h.armRX,y+2,l),du(o,u,l,!1),r}function uu(i,e){const{canvas:t,ctx:n}=ou(au,ru),s=Gr(e),a=cu(s),r=16+a.dx,o=a.dy,l=36;switch(n.fillStyle="rgba(10, 8, 18, 0.5)",n.fillRect(r-8,l,16,2),i){case"imperial_knight":{D(n,r-8+a.capeSwing,18+o,Oe,16,15),D(n,r-7+a.capeSwing,19+o,"#7f1d1d",14,13),Fe(n,r-5+a.legLX,28+o+a.legLY,4,8,{hi:"#475569",base:"#1e293b",dark:"#0f172a"}),Fe(n,r+1+a.legRX,28+o+a.legRY,4,8,{hi:"#475569",base:"#1e293b",dark:"#0f172a"}),Fe(n,r-7,17+o,14,12,{hi:"#64748b",base:"#334155",dark:"#1e293b"}),D(n,r-4,19+o,"#991b1b",8,2),Fe(n,r-6,6+o,12,11,{hi:"#94a3b8",base:"#475569",dark:"#1e293b"}),D(n,r-4,11+o,"#0f172a",8,3),D(n,r-3,12+o,"#ef4444",6,1),D(n,r-8,3+o,Oe,3,6),D(n,r-7,4+o,"#e2e8f0",1,4),D(n,r+5,3+o,Oe,3,6),D(n,r+6,4+o,"#e2e8f0",1,4),Fe(n,r-12+a.armLX,17+o+a.armLY,6,13,{hi:"#475569",base:"#1e293b",dark:"#0f172a"}),D(n,r-11+a.armLX,19+o+a.armLY,"#991b1b",4,9);const c=(s==="attack1"||s==="attack2"?10:s==="attack0"?8:14)+o+a.armRY;D(n,r+7+a.armRX,c,Oe,4,11),D(n,r+8+a.armRX,c+1,"#e2e8f0",2,9);break}case"imperial_archer":{Fe(n,r-5+a.legLX,28+o+a.legLY,4,8,{hi:"#334155",base:"#1e293b",dark:"#0f172a"}),Fe(n,r+1+a.legRX,28+o+a.legRY,4,8,{hi:"#334155",base:"#1e293b",dark:"#0f172a"}),Fe(n,r-7,17+o,14,12,{hi:"#22c55e",base:"#14532d",dark:"#052e16"}),Fe(n,r-6,6+o,12,11,{hi:"#16a34a",base:"#166534",dark:"#052e16"}),D(n,r-4,10+o,"#0f172a",8,6),D(n,r-3,12+o,"#facc15",2,1),D(n,r+1,12+o,"#facc15",2,1),Fe(n,r-9,16+o,5,5,{hi:"#ffffff",base:"#e2e8f0",dark:"#94a3b8"}),D(n,r-8,18+o,"#0f172a",1,1),D(n,r-6,18+o,"#0f172a",1,1),Ss(n,"bow",r+7+a.armRX,20+o+a.armRY,s);break}case"shadow_rogue":{Fe(n,r-5+a.legLX,28+o+a.legLY,4,8,{hi:"#334155",base:"#0f172a",dark:"#020617"}),Fe(n,r+1+a.legRX,28+o+a.legRY,4,8,{hi:"#334155",base:"#0f172a",dark:"#020617"}),Fe(n,r-6,18+o,12,11,{hi:"#4338ca",base:"#1e1b4b",dark:"#0f172a"}),Fe(n,r-6,7+o,12,11,{hi:"#4f46e5",base:"#312e81",dark:"#1e1b4b"}),D(n,r-5,13+o,"#7e22ce",10,4),D(n,r-10+a.capeSwing,14+o,"#9333ea",4,5),D(n,r-3,11+o,"#ef4444",2,1),D(n,r+1,11+o,"#ef4444",2,1),Ss(n,"dagger",r-10+a.armLX,22+o+a.armLY,s),Ss(n,"dagger",r+7+a.armRX,22+o+a.armRY,s);break}case"cult_mage":{Fe(n,r-7,17+o,14,17,{hi:"#3f3f46",base:"#18181b",dark:"#09090b"}),D(n,r-4,19+o,"#991b1b",8,14),D(n,r-3,19+o,"#dc2626",6,2),Fe(n,r-6,6+o,12,11,{hi:"#3f3f46",base:"#18181b",dark:"#09090b"}),Fe(n,r-4,9+o,8,7,{hi:"#ffffff",base:"#f5f5f4",dark:"#d6d3d1"}),D(n,r-3,12+o,"#a855f7",2,2),D(n,r+1,12+o,"#a855f7",2,2),Ss(n,"staff",r+8+a.armRX,21+o+a.armRY,s);break}case"crystal_golem":{const c=o-1+a.wingShift;Fe(n,r-10,14+c,20,15,{hi:"#475569",base:"#1e293b",dark:"#0f172a"}),D(n,r-4,18+c,"#db2777",8,7),D(n,r-3,19+c,"#f472b6",6,5),D(n,r-1,20+c,"#fbcfe8",2,2),Fe(n,r-6,6+c,12,8,{hi:"#64748b",base:"#334155",dark:"#1e293b"}),D(n,r-4,9+c,"#f472b6",8,2),Fe(n,r-14+a.armLX,17+c+a.armLY,4,9,{hi:"#64748b",base:"#475569",dark:"#1e293b"}),Fe(n,r+10+a.armRX,17+c+a.armRY,4,9,{hi:"#64748b",base:"#475569",dark:"#1e293b"}),D(n,r-7,2+c,"#db2777",3,5),D(n,r+4,2+c,"#db2777",3,5);break}case"void_illusionist":{const c=o-1+a.wingShift;Fe(n,r-6,17+c,12,16,{hi:"#4338ca",base:"#1e1b4b",dark:"#0f172a"}),D(n,r-3,19+c,"#ca8a04",6,12),D(n,r-2,19+c,"#facc15",4,2),Fe(n,r-5,7+c,10,10,{hi:"#4f46e5",base:"#312e81",dark:"#1e1b4b"}),Fe(n,r-6,5+c,12,3,{hi:"#fef08a",base:"#eab308",dark:"#854d0e"}),D(n,r-1,3+c,"#38bdf8",2,2),D(n,r-3,11+c,"#fde047",2,1),D(n,r+1,11+c,"#fde047",2,1),Ss(n,"orb",r+8+a.armRX,21+c+a.armRY,s);break}}return du(n,r,s,!0),t}function o1(i,e,t,n,s,a,r){const o=Gr(a),c=`${i}|${e??""}|${t}|${n}|${s}|${o}|${s==="enemy"&&r?r:""}`;let d=Ad.get(c);if(!d){const h=s==="enemy"&&r?uu(r,o):hu(i,e,t,n,s,o);d=s1(h),Ad.set(c,d)}return d}function ws(i,e,t,n,s,a="idle1",r){const o=Gr(a),c=`${i}|${e??""}|${t}|${n}|${s}|${o}|${s==="enemy"&&r?r:""}`;let d=Rd.get(c);return d||(d=(s==="enemy"&&r?uu(r,o):hu(i,e,t,n,s,o)).toDataURL("image/png"),Rd.set(c,d)),d}const Cd=new Map;function Id(i,e){const t=document.createElement("canvas");t.width=i,t.height=e;const n=t.getContext("2d");return n.imageSmoothingEnabled=!1,{canvas:t,ctx:n}}function kd(i){const e=new Dn(i);return e.magFilter=en,e.minFilter=en,e.generateMipmaps=!1,e.colorSpace=Pt,e.needsUpdate=!0,e}function ee(i,e,t,n,s=1,a=1){i.fillStyle=n,i.fillRect(Math.round(e),Math.round(t),Math.round(s),Math.round(a))}function Xn(i,e,t=1337){let n=i*374761393+e*668265263+t*1442695041|0;return n=(n^n>>>13)*1274126177,n=n^n>>>16,(n>>>0)/4294967296}function ns(i,e=.22){i.fillStyle=`rgba(10, 14, 24, ${e})`,i.fillRect(0,0,32,1),i.fillRect(0,31,32,1),i.fillRect(0,1,1,30),i.fillRect(31,1,1,30),i.fillStyle=`rgba(10, 14, 24, ${Math.min(.45,e*1.4)})`,i.fillRect(0,0,2,2),i.fillRect(30,0,2,2),i.fillRect(0,30,2,2),i.fillRect(30,30,2,2)}function is(i,e=.16,t=.3){i.fillStyle=`rgba(8, 12, 20, ${e})`,i.fillRect(0,0,32,1),i.fillStyle=`rgba(8, 12, 20, ${t})`,i.fillRect(0,30,32,2),i.fillStyle="rgba(8, 12, 20, 0.14)",i.fillRect(0,0,1,32),i.fillRect(31,0,1,32)}function l1(i,e){const t=["#387134","#417f3a","#4d9043","#5ba24d","#6fb658"];for(let a=0;a<32;a++)for(let r=0;r<32;r++){const o=Xn(r,a,11),l=o<.18?0:o<.45?1:o<.78?2:o<.93?3:4;ee(i,r,a,t[l])}const n=[[3,4,2],[11,3,3],[22,6,2],[7,13,3],[17,11,2],[26,15,3],[4,22,2],[13,25,3],[23,23,2],[28,27,2]];for(const[a,r,o]of n)ee(i,a,r+1,"#2a5627",2,o),ee(i,a,r,"#7ec85f",1,1),ee(i,a+1,r-1,"#a5de78",1,1);ee(i,9,18,"#bfe88e",1,1),ee(i,10,19,"#bfe88e",1,1),ee(i,20,19,"#6c685e",2,1),ee(i,21,18,"#8a8579",1,1),ns(i,.2),ee(e,0,0,"#4f9043",32,4),ee(e,0,0,"#78be59",32,1);for(let a=0;a<32;a++){const r=Xn(a,1,29)<.4?2:Xn(a,2,31)<.75?1:0;ee(e,a,4,"#2d5c29",1,r),r>0?ee(e,a,4+r,"#291a10",1,1):ee(e,a,4,"#291a10",1,1)}for(let a=5;a<32;a++)for(let r=0;r<32;r++){const o=Xn(r,a,47),l=a<14?0:a<23?1:2;let c="#5a3b26";l===0?c=o<.3?"#68462e":o<.75?"#5a3b26":"#4a2f1d":l===1?c=o<.25?"#573924":o<.72?"#492f1d":"#3a2416":c=o<.25?"#442b1b":o<.75?"#352013":"#29180e",ee(e,r,a,c)}const s=[[4,10,4,2],[16,8,3,2],[25,13,4,3],[9,19,5,3],[21,22,4,2],[3,26,3,2]];for(const[a,r,o,l]of s)ee(e,a,r,"#2e1d12",o,l),ee(e,a,r,"#7b746a",o-1,l-1),ee(e,a,r,"#9a9286",Math.max(1,o-2),1);is(e,.08,.34)}function Pd(i,e){ee(i,0,0,"#303642",32,32);const t=(s,a,r,o,l,c,d,h)=>{ee(i,s,a,l,r,o);for(let u=a+1;u<a+o-1;u++)for(let f=s+1;f<s+r-1;f++){const p=Xn(f,u,h);p<.14?ee(i,f,u,d):p>.88&&ee(i,f,u,c)}ee(i,s,a,c,r-1,1),ee(i,s,a,c,1,o-1),ee(i,s+1,a+o-1,d,r-1,1),ee(i,s+r-1,a+1,d,1,o-1)};t(1,1,14,14,"#88909e","#a9b1bf","#5c6473",101),t(16,1,15,9,"#7c8493","#9da5b3","#525a69",102),t(16,11,15,10,"#8f97a6","#b2bac7","#616978",103),t(1,16,9,15,"#7e8694","#9fa7b5","#555d6b",104),t(11,16,9,15,"#868e9c","#a8b0bd","#5b6370",105),t(21,22,10,9,"#7a8290","#9aa2b0","#505866",106),ee(i,14,13,"#437338",3,3),ee(i,15,14,"#639b4f",2,2),ee(i,9,24,"#437338",3,2),ee(i,10,24,"#6ca456",1,1),ee(i,25,9,"#437338",2,3),ee(i,25,10,"#639b4f",1,1),ns(i,.24),ee(e,0,0,"#252a34",32,32);const n=(s,a,r,o,l,c,d,h)=>{ee(e,s,a,l,r,o);for(let u=a+1;u<a+o-1;u++)for(let f=s+1;f<s+r-1;f++){const p=Xn(f,u,h);p<.16?ee(e,f,u,d):p>.9&&ee(e,f,u,c)}ee(e,s,a,c,r,1),ee(e,s,a+o-1,d,r,1),ee(e,s+r-1,a,d,1,o)};n(1,1,14,8,"#77808f","#9ba4b3","#4c5361",201),n(16,1,15,8,"#6e7786","#919aa8","#454c59",202),n(1,10,8,9,"#6a7280","#8c95a3","#424957",203),n(10,10,13,9,"#737c8b","#969fae","#49505e",204),n(24,10,7,9,"#666e7d","#87909e","#3f4654",205),n(1,20,16,10,"#5e6675","#7e8796","#39404d",206),n(18,20,13,10,"#58606e","#78808f","#353b47",207),ee(e,6,0,"#4a7d3e",4,2),ee(e,7,1,"#68a355",2,2),ee(e,21,0,"#4a7d3e",3,3),ee(e,22,1,"#68a355",1,2),is(e,.12,.32)}function c1(i,e){for(let n=0;n<32;n++)for(let s=0;s<32;s++){const a=Xn(s,n,301);ee(i,s,n,a<.35?"#151d36":a<.8?"#1c2747":"#243259")}ee(i,6,6,"#0c4a6e",20,20),ee(i,7,7,"#0369a1",18,18),ee(i,9,9,"#0ea5e9",14,14),ee(i,11,11,"#38bdf8",10,10),ee(i,12,12,"#bae6fd",4,5),ee(i,17,16,"#7dd3fc",4,4),ee(i,13,13,"#f0f9ff",2,2);const t=[[2,5,5,2],[5,7,3,2],[25,4,4,2],[23,6,3,2],[4,24,4,2],[24,25,5,2],[15,2,2,5],[16,25,2,5]];for(const[n,s,a,r]of t)ee(i,n,s,"#0284c7",a,r),ee(i,n,s,"#7dd3fc",Math.max(1,a-1),Math.max(1,r-1));ns(i,.25);for(let n=0;n<32;n++)for(let s=0;s<32;s++){const a=Xn(s,n,319);ee(e,s,n,a<.3?"#11172b":a<.8?"#18213d":"#202c4f")}ee(e,6,2,"#0369a1",4,22),ee(e,7,3,"#38bdf8",2,19),ee(e,7,5,"#e0f2fe",1,7),ee(e,19,6,"#0284c7",5,20),ee(e,20,7,"#38bdf8",3,17),ee(e,21,9,"#bae6fd",1,9),ee(e,12,14,"#0ea5e9",3,12),ee(e,13,16,"#7dd3fc",1,7),is(e,.14,.34)}function d1(i,e){ee(i,0,0,"#2a1609",32,32);const t=[["#8d5529","#a66836","#72421d"],["#834d24","#9c5f30","#693b19"],["#945a2d","#ad6f3c","#784620"],["#7f4921","#975b2d","#643817"]];for(let n=0;n<4;n++){const s=n*8+1,a=t[n];ee(i,0,s,a[0],32,6),ee(i,0,s,a[1],32,1),ee(i,0,s+5,a[2],32,1);for(let r=0;r<32;r++){const o=Xn(r,n,401);o<.22?ee(i,r,s+2,a[2],2,1):o>.84&&ee(i,r,s+3,a[1],2,1)}ee(i,3,s+1,"#334155",2,2),ee(i,3,s+1,"#94a3b8",1,1),ee(i,3,s+4,"#334155",2,2),ee(i,3,s+4,"#94a3b8",1,1),ee(i,27,s+1,"#334155",2,2),ee(i,27,s+1,"#94a3b8",1,1),ee(i,27,s+4,"#334155",2,2),ee(i,27,s+4,"#94a3b8",1,1)}ee(i,0,2,"#4a7038",2,4),ee(i,29,18,"#4a7038",2,3),ns(i,.22),ee(e,0,0,"#6d3f1d",32,10),ee(e,0,0,"#8f562b",32,2),ee(e,0,8,"#3f220e",32,2),ee(e,0,10,"#4f2c13",32,22),ee(e,0,10,"#2a1507",32,2);for(const n of[2,14,26])ee(e,n,10,"#693c1b",4,22),ee(e,n,10,"#854e25",1,22),ee(e,n+3,10,"#381e0c",1,22);ee(e,2,3,"#475569",4,4),ee(e,3,4,"#94a3b8",1,1),ee(e,26,3,"#475569",4,4),ee(e,27,4,"#94a3b8",1,1),is(e,.1,.36)}function h1(i,e){for(let n=0;n<32;n++)for(let s=0;s<32;s++){const a=Xn(s,n,503),r=Math.sin((s+n*.6)*.35);let o="#0891b2";r>.45?o=a>.5?"#06b6d4":"#22d3ee":r<-.45&&(o="#0e7490"),ee(i,s,n,o)}const t=[[3,5,7,"#67e8f9"],[5,5,3,"#cffafe"],[18,8,8,"#67e8f9"],[20,8,4,"#ecfeff"],[8,16,9,"#67e8f9"],[11,16,4,"#cffafe"],[21,23,7,"#67e8f9"],[22,23,3,"#ecfeff"],[4,27,6,"#22d3ee"],[6,27,2,"#cffafe"]];for(const[n,s,a,r]of t)ee(i,n,s,r,a,1);ns(i,.14);for(let n=0;n<32;n++){const s=n<8?"#0891b2":n<18?"#0e7490":n<26?"#155e75":"#164e63";ee(e,0,n,s,32,1)}ee(e,0,0,"#67e8f9",32,1),ee(e,5,3,"#22d3ee",2,14),ee(e,14,5,"#67e8f9",2,11),ee(e,24,4,"#22d3ee",2,16),is(e,.05,.28)}function u1(i,e){ee(i,0,0,"#1e2430",32,32),ee(i,2,2,"#475266",28,28),ee(i,2,2,"#64728a",27,1),ee(i,2,2,"#64728a",1,27),ee(i,5,5,"#364052",22,22),ee(i,6,6,"#3f4a5e",20,20),ee(i,5,15,"#242b38",22,1),ee(i,15,5,"#242b38",1,22),ns(i,.28),ee(e,0,0,"#181d26",32,32);for(let t=0;t<4;t++){const n=t*8+1,s=t%2===0?0:8;for(let a=0;a<3;a++){const r=(a*16+s)%32,o=Math.min(15,31-r);o>2&&(ee(e,r+1,n,"#2f3847",o-1,6),ee(e,r+1,n,"#475368",o-1,1))}}is(e,.16,.36)}function f1(i,e){ee(i,0,0,"#090d1a",32,32),ee(i,5,7,"#191840",6,3),ee(i,19,14,"#242159",7,3),ee(i,10,22,"#1c1a47",8,2),ee(i,8,9,"#4f46e5",1,1),ee(i,23,18,"#38bdf8",1,1),ns(i,.3),ee(e,0,0,"#050811",32,32),ee(e,0,0,"#0e1326",32,6),is(e,.2,.4)}function Cn(i){const e=Cd.get(i);if(e)return e;const{canvas:t,ctx:n}=Id(32,32),{canvas:s,ctx:a}=Id(32,32);switch(i){case"grass":l1(n,a);break;case"stone":Pd(n,a);break;case"crystal":c1(n,a);break;case"bridge":d1(n,a);break;case"water":h1(n,a);break;case"wall":u1(n,a);break;case"roof":Pd(n,a);break;case"chasm":default:f1(n,a);break}const r={top:kd(t),side:kd(s)};return Cd.set(i,r),r}const p1=new Jl,Ld=new Map;function Gn(i){let e=Ld.get(i);return e||(e=p1.load(i),e.colorSpace=Pt,e.wrapS=es,e.wrapT=es,e.magFilter=en,e.minFilter=pr,Ld.set(i,e)),e}function Mn(i){switch(i){case"grass":return{top:Gn("./assets/maps/tile_grass_top.jpg"),side:Gn("./assets/maps/tile_stone_masonry.jpg")};case"stone":case"wall":return{top:Gn("./assets/maps/tile_stone_masonry.jpg"),side:Gn("./assets/maps/tile_stone_masonry.jpg")};case"roof":return{top:Gn("./assets/maps/tile_roof_shingles.jpg"),side:Gn("./assets/maps/tile_house_wall.jpg")};case"bridge":return{top:Gn("./assets/maps/tile_wood_bridge.jpg"),side:Gn("./assets/maps/tile_wood_bridge.jpg")};case"water":return{top:Gn("./assets/maps/tile_water.jpg"),side:Gn("./assets/maps/tile_water.jpg")};default:return Cn(i)}}const Ii=new Map;let cr=null;function Ra(i,e){const t=document.createElement("canvas");t.width=i,t.height=e;const n=t.getContext("2d");return n.imageSmoothingEnabled=!1,{canvas:t,ctx:n}}function S(i,e,t,n,s=1,a=1){i.fillStyle=n,i.fillRect(Math.round(e),Math.round(t),Math.round(s),Math.round(a))}function fu(i){return{r:i>>16&255,g:i>>8&255,b:i&255}}function Dd(i,e){const{r:t,g:n,b:s}=fu(i),a=c=>Math.max(0,Math.min(255,Math.round(c))),r=a(t*e),o=a(n*e),l=a(s*e);return`#${r.toString(16).padStart(2,"0")}${o.toString(16).padStart(2,"0")}${l.toString(16).padStart(2,"0")}`}function Ud(i,e){const{r:t,g:n,b:s}=fu(i),a=c=>Math.max(0,Math.min(255,Math.round(c))),r=a(t+(255-t)*e),o=a(n+(255-n)*e),l=a(s+(255-s)*e);return`#${r.toString(16).padStart(2,"0")}${o.toString(16).padStart(2,"0")}${l.toString(16).padStart(2,"0")}`}const de="#0f172a";function ia(i,e=14870768){const t=`wpn24|${i}|${e}`,n=Ii.get(t);if(n)return n;const{canvas:s,ctx:a}=Ra(24,24),r=Dd(e,1),o=Dd(e,.65),l=Ud(e,.45),c=Ud(e,.8);switch(i){case"sword":{for(let h=0;h<12;h++){const u=7+h,f=15-h;S(a,u-1,f-1,de,4,4)}S(a,18,2,de,4,4);for(let h=0;h<12;h++){const u=7+h,f=15-h;S(a,u,f,o,2,2),S(a,u,f-1,r,2,1),S(a,u+1,f-1,l,1,1)}S(a,19,3,c,2,2),S(a,5,13,de,7,7),S(a,5,14,"#b45309",2,2),S(a,6,15,"#fbbf24",3,2),S(a,8,17,"#b45309",2,2),S(a,7,15,"#fef08a",1,1),S(a,3,17,de,5,5),S(a,4,18,"#78350f",2,2),S(a,3,19,"#fbbf24",2,2);break}case"rapier":{for(let h=0;h<14;h++){const u=7+h,f=16-h;S(a,u-1,f-1,de,3,3)}for(let h=0;h<14;h++){const u=7+h,f=16-h;S(a,u,f,r,1,2),S(a,u+1,f,c,1,1)}S(a,4,13,de,7,7),S(a,5,14,"#d97706",5,5),S(a,6,15,"#fbbf24",3,3),S(a,6,16,"#38bdf8",1,1),S(a,2,18,de,4,4),S(a,3,19,"#78350f",2,2),S(a,2,20,"#fbbf24",1,1);break}case"staff":{for(let h=0;h<14;h++){const u=4+h,f=19-h;S(a,u-1,f-1,de,3,3)}for(let h=0;h<14;h++){const u=4+h,f=19-h;S(a,u,f,"#78350f",2,2),S(a,u,f,"#b45309",1,1)}S(a,13,3,de,8,8),S(a,14,7,"#fbbf24",3,3),S(a,17,7,"#d97706",2,2),S(a,15,3,o,5,5),S(a,15,3,r,4,4),S(a,16,4,l,2,2),S(a,16,4,"#ffffff",1,1),S(a,3,19,"#fbbf24",2,2);break}case"fist":{S(a,4,6,de,16,14),S(a,5,7,o,14,9),S(a,6,7,r,12,7),S(a,7,8,l,10,3),S(a,6,5,de,3,3),S(a,10,4,de,4,4),S(a,15,5,de,3,3),S(a,7,6,"#fbbf24",1,2),S(a,11,5,"#fef08a",2,3),S(a,16,6,"#fbbf24",1,2),S(a,9,10,de,1,4),S(a,12,10,de,1,4),S(a,15,10,de,1,4),S(a,6,16,"#78350f",12,3),S(a,8,17,"#fbbf24",8,1);break}case"bow":{S(a,6,2,de,8,4),S(a,11,5,de,5,14),S(a,6,18,de,8,4),S(a,7,3,"#78350f",5,2),S(a,10,4,"#92400e",3,2),S(a,12,6,"#b45309",3,12),S(a,13,9,"#fbbf24",2,6),S(a,10,18,"#92400e",3,2),S(a,7,19,"#78350f",5,2),S(a,7,5,"#e2e8f0",1,14),S(a,4,11,de,16,3),S(a,5,12,"#cbd5e1",11,1),S(a,4,11,"#ef4444",3,3),S(a,16,11,r,3,3),S(a,18,12,c,2,1);break}case"dagger":{for(let h=0;h<8;h++)S(a,9+h-1,12-h-1,de,4,4);S(a,16,3,de,4,4);for(let h=0;h<8;h++)S(a,9+h,12-h,o,2,2),S(a,9+h,11-h,r,2,1),S(a,10+h,11-h,c,1,1);S(a,17,4,"#ffffff",1,1),S(a,6,12,de,6,6),S(a,7,13,"#64748b",4,2),S(a,8,15,"#94a3b8",2,2),S(a,4,16,de,5,5),S(a,5,17,"#334155",3,3),S(a,4,19,"#fbbf24",2,2);break}case"harp":{S(a,4,3,de,16,18),S(a,5,4,"#b45309",13,3),S(a,6,4,"#fbbf24",11,2),S(a,7,5,"#fef08a",6,1),S(a,5,6,"#d97706",3,13),S(a,6,7,"#fbbf24",1,11),S(a,16,6,o,3,12),S(a,16,7,r,2,10),S(a,5,17,"#b45309",13,3),S(a,6,18,"#fbbf24",11,1),S(a,8,7,"#0f172a",8,10),S(a,9,7,"#e0f2fe",1,10),S(a,11,7,"#bae6fd",1,10),S(a,13,7,"#e0f2fe",1,10),S(a,15,7,"#fef08a",1,10);break}case"orb":{S(a,5,3,de,14,14),S(a,6,4,o,12,12),S(a,7,5,r,10,10),S(a,8,6,l,6,6),S(a,9,7,"#ffffff",3,3),S(a,12,11,c,3,2),S(a,4,16,de,16,5),S(a,6,17,"#b45309",12,3),S(a,7,17,"#fbbf24",10,2),S(a,10,18,"#fef08a",4,1);break}}const d=s.toDataURL();return Ii.set(t,d),d}function sa(i){const e=`arm24|${i}`,t=Ii.get(e);if(t)return t;const{canvas:n,ctx:s}=Ra(24,24),a=(o,l,c,d)=>{S(s,5,3,de,14,18),S(s,3,5,de,18,7),S(s,9,3,"#0b1120",6,3),S(s,4,6,l,16,5),S(s,4,6,c,4,3),S(s,16,6,c,4,3),S(s,6,6,l,12,14),S(s,7,6,o,10,12),S(s,8,7,c,3,6),S(s,6,15,d,12,2),S(s,10,14,"#fef08a",4,3)};switch(i){case"arm_leather":{a("#b45309","#78350f","#d97706","#451a03"),S(s,9,7,"#d97706",2,8),S(s,13,7,"#d97706",2,8),S(s,10,15,"#fbbf24",4,2);break}case"arm_iron_plate":{a("#94a3b8","#475569","#e2e8f0","#fbbf24"),S(s,11,7,"#f8fafc",2,8),S(s,7,8,"#cbd5e1",1,1),S(s,16,8,"#cbd5e1",1,1);break}case"arm_leather_vest":{a("#16a34a","#14532d","#4ade80","#78350f"),S(s,10,8,"#fde047",4,4),S(s,11,9,"#fef9c3",2,2);break}case"arm_mage_robe":{S(s,6,3,de,12,19),S(s,3,6,de,18,8),S(s,4,7,"#5b21b6",16,6),S(s,7,4,"#6d28d9",10,17),S(s,8,5,"#7c3aed",8,15),S(s,9,4,"#fbbf24",6,3),S(s,11,7,"#fde047",2,13),S(s,10,10,"#38bdf8",4,2);break}case"arm_wing_boots":{S(s,4,5,de,11,15),S(s,9,13,de,8,7),S(s,5,6,"#0284c7",7,12),S(s,6,6,"#38bdf8",4,10),S(s,5,16,"#0369a1",11,3),S(s,6,17,"#7dd3fc",8,1),S(s,12,4,de,9,9),S(s,13,5,"#e0f2fe",7,3),S(s,12,8,"#bae6fd",6,2),S(s,12,10,"#ffffff",4,2);break}case"arm_mithril_mail":{a("#bae6fd","#0284c7","#f0f9ff","#38bdf8");for(let o=7;o<=13;o+=2)for(let l=8;l<=15;l+=2)S(s,l,o,"#7dd3fc",1,1);break}case"arm_shadow_cloak":{S(s,6,2,de,12,20),S(s,3,7,de,18,13),S(s,7,3,"#1e1b4b",10,18),S(s,4,8,"#312e81",16,11),S(s,8,5,"#0f172a",8,5),S(s,10,10,"#a855f7",4,3),S(s,11,11,"#e9d5ff",2,1);break}case"arm_dragon_scale":{a("#dc2626","#7f1d1d","#f87171","#fbbf24"),S(s,3,3,"#fef08a",2,4),S(s,19,3,"#fef08a",2,4),S(s,9,8,"#f59e0b",6,2),S(s,9,11,"#fbbf24",6,2);break}case"arm_astral_mantle":{S(s,5,2,de,14,20),S(s,3,6,de,18,12),S(s,6,3,"#1e1b4b",12,18),S(s,4,7,"#312e81",16,10),S(s,7,5,"#4338ca",10,12),S(s,10,7,"#38bdf8",4,4),S(s,11,8,"#e0f2fe",2,2),S(s,7,13,"#fde047",2,2),S(s,15,11,"#fde047",2,2),S(s,11,15,"#fbbf24",2,4);break}default:{a("#475569","#1e293b","#94a3b8","#38bdf8"),S(s,10,8,de,4,5),S(s,10,9,"#06b6d4",4,3),S(s,11,9,"#e0f2fe",2,2);break}}const r=n.toDataURL();return Ii.set(e,r),r}function aa(i){const e=`itm24|${i}`,t=Ii.get(e);if(t)return t;const{canvas:n,ctx:s}=Ra(24,24);i.includes("repair")?(S(s,6,3,de,12,18),S(s,3,6,de,18,12),S(s,7,4,"#64748b",10,16),S(s,4,7,"#475569",16,10),S(s,6,6,"#94a3b8",12,12),S(s,10,4,"#fbbf24",4,2),S(s,10,18,"#fbbf24",4,2),S(s,4,10,"#fbbf24",2,4),S(s,18,10,"#fbbf24",2,4),S(s,8,8,de,8,8),S(s,9,9,"#0284c7",6,6),S(s,10,10,"#38bdf8",4,4),S(s,11,10,"#e0f2fe",2,2)):i.includes("mp")||i.includes("ether")?(S(s,9,2,de,6,4),S(s,7,5,de,10,12),S(s,9,16,de,6,5),S(s,10,3,"#60a5fa",4,3),S(s,8,6,"#2563eb",8,10),S(s,9,7,"#3b82f6",5,8),S(s,9,7,"#93c5fd",2,6),S(s,10,17,"#1d4ed8",4,3),S(s,10,6,"#ffffff",1,2),S(s,4,7,"#bae6fd",2,2),S(s,18,13,"#bae6fd",2,2)):i.includes("panacea")?(S(s,9,2,de,6,4),S(s,5,7,de,14,14),S(s,10,3,"#fde047",4,3),S(s,9,6,"#b45309",6,2),S(s,6,8,"#d97706",12,12),S(s,7,9,"#eab308",10,10),S(s,8,10,"#fef08a",4,6),S(s,11,11,"#22c55e",2,6),S(s,9,13,"#22c55e",6,2),S(s,11,13,"#bbf7d0",2,2)):(S(s,9,2,de,6,4),S(s,5,7,de,14,14),S(s,10,3,"#b45309",4,2),S(s,9,5,"#cbd5e1",6,3),S(s,6,8,"#991b1b",12,12),S(s,7,10,"#dc2626",10,9),S(s,8,11,"#ef4444",6,6),S(s,8,11,"#fca5a5",2,4),S(s,8,9,"#ffffff",2,1));const a=n.toDataURL();return Ii.set(e,a),a}function m1(){if(cr)return cr;const{canvas:i,ctx:e}=Ra(64,32);S(e,0,0,"#090f1d",64,32);const t=(n,s,a,r,o)=>{for(let l=-7;l<=7;l++){const c=14-Math.abs(l)*2;if(c>0){S(e,n-c,s+l,a,c*2,1);const d=l<0?r:o;S(e,n-c,s+l,d,1,1),S(e,n+c-1,s+l,d,1,1)}}S(e,n-3,s-1,r,2,1),S(e,n+2,s+2,o,2,1)};return t(32,16,"#1e293b","#334155","#0f172a"),t(0,0,"#172033","#2d3b52","#0f172a"),t(64,0,"#172033","#2d3b52","#0f172a"),t(0,32,"#172033","#2d3b52","#0f172a"),t(64,32,"#172033","#2d3b52","#0f172a"),cr=i.toDataURL(),cr}function Ro(i){const e=`sts24|${i}`,t=Ii.get(e);if(t)return t;const{canvas:n,ctx:s}=Ra(24,24);switch(i){case"poison":{S(s,6,3,de,12,13),S(s,5,5,de,14,8),S(s,7,4,"#a855f7",10,9),S(s,6,6,"#c084fc",12,5),S(s,8,13,"#9333ea",8,3),S(s,8,8,de,3,3),S(s,13,8,de,3,3),S(s,11,11,de,2,2),S(s,7,17,"#a855f7",3,4),S(s,14,18,"#c084fc",2,3);break}case"bleed":{S(s,10,3,de,4,4),S(s,8,7,de,8,12),S(s,11,4,"#ef4444",2,3),S(s,9,8,"#dc2626",6,10),S(s,10,10,"#ef4444",4,6),S(s,10,9,"#fca5a5",2,3),S(s,5,13,"#b91c1c",3,5),S(s,16,14,"#ef4444",3,4);break}case"sleep":{S(s,11,3,de,9,7),S(s,12,4,"#bfdbfe",7,1),S(s,16,5,"#93c5fd",2,1),S(s,14,6,"#93c5fd",2,1),S(s,12,7,"#60a5fa",2,1),S(s,12,8,"#60a5fa",7,1),S(s,5,9,de,7,6),S(s,6,10,"#93c5fd",5,1),S(s,8,11,"#60a5fa",2,1),S(s,7,12,"#60a5fa",2,1),S(s,6,13,"#3b82f6",5,1),S(s,12,15,de,6,6),S(s,13,16,"#60a5fa",4,1),S(s,14,17,"#3b82f6",2,1),S(s,13,19,"#3b82f6",4,1);break}case"silence":{S(s,3,4,de,18,12),S(s,6,16,de,5,4),S(s,4,5,"#e2e8f0",16,10),S(s,7,15,"#cbd5e1",3,3);for(let r=0;r<8;r++)S(s,8+r,6+r,"#ef4444",2,2),S(s,15-r,6+r,"#ef4444",2,2);break}case"blind":{S(s,3,8,de,18,8),S(s,6,6,de,12,12),S(s,4,9,"#cbd5e1",16,6),S(s,7,7,"#f8fafc",10,10),S(s,10,10,"#334155",4,4),S(s,11,11,"#0f172a",2,2);for(let r=0;r<14;r++)S(s,4+r,18-r,de,3,2),S(s,5+r,18-r,"#ef4444",2,2);break}case"slow":{S(s,5,3,de,14,18),S(s,6,4,"#94a3b8",12,2),S(s,6,18,"#94a3b8",12,2),S(s,7,6,"#38bdf8",10,4),S(s,9,10,"#0284c7",6,4),S(s,7,14,"#38bdf8",10,4),S(s,9,15,"#bae6fd",6,2);break}case"immobilize":{S(s,3,7,de,7,10),S(s,14,7,de,7,10),S(s,4,8,"#94a3b8",5,8),S(s,15,8,"#94a3b8",5,8),S(s,5,10,"#0f172a",3,4),S(s,16,10,"#0f172a",3,4),S(s,9,10,de,6,4),S(s,10,11,"#f59e0b",4,2);break}case"disable":{for(let r=0;r<10;r++)S(s,16-r,4+r,"#cbd5e1",2,2);S(s,5,13,"#78350f",4,4),S(s,7,12,"#fbbf24",3,3);for(let r=0;r<14;r++)S(s,4+r,4+r,de,3,2),S(s,5+r,4+r,"#ef4444",2,2);break}case"petrify":{S(s,4,4,de,16,16),S(s,5,5,"#64748b",14,14),S(s,6,6,"#94a3b8",11,11),S(s,6,6,"#cbd5e1",5,3),S(s,11,5,"#1e293b",2,4),S(s,12,9,"#1e293b",2,3),S(s,10,12,"#1e293b",2,4),S(s,11,16,"#1e293b",2,3);break}case"charm":{S(s,4,5,de,7,7),S(s,13,5,de,7,7),S(s,5,8,de,14,8),S(s,8,15,de,8,5),S(s,5,6,"#f472b6",5,5),S(s,14,6,"#f472b6",5,5),S(s,6,9,"#ec4899",12,6),S(s,9,15,"#db2777",6,3),S(s,11,18,"#be185d",2,2),S(s,6,7,"#fbcfe8",2,2);break}case"haste":{S(s,3,12,de,14,5),S(s,6,8,de,13,5),S(s,10,4,de,10,5),S(s,4,13,"#f59e0b",12,3),S(s,7,9,"#fbbf24",11,3),S(s,11,5,"#fde047",8,3),S(s,13,6,"#fef9c3",4,1);break}case"regen":{S(s,6,5,de,12,12),S(s,5,13,de,5,6),S(s,7,6,"#16a34a",10,10),S(s,9,7,"#22c55e",7,7),S(s,11,8,"#4ade80",4,4),S(s,6,15,"#15803d",3,3),S(s,16,4,"#fde047",4,2),S(s,17,3,"#fde047",2,4),S(s,4,6,"#fef08a",2,2);break}case"shield":{S(s,4,3,de,16,12),S(s,6,14,de,12,5),S(s,9,18,de,6,3),S(s,5,4,"#0891b2",14,10),S(s,7,14,"#0e7490",10,4),S(s,10,18,"#155e75",4,2),S(s,6,5,"#06b6d4",12,8),S(s,7,6,"#67e8f9",4,6),S(s,8,7,"#cffafe",2,3);break}case"performing":{S(s,7,4,de,11,15),S(s,4,13,de,7,6),S(s,12,11,de,7,6),S(s,8,5,"#fbbf24",9,3),S(s,9,5,"#fef08a",7,1),S(s,8,7,"#f59e0b",2,9),S(s,15,7,"#f59e0b",2,7),S(s,5,14,"#fde047",5,4),S(s,13,12,"#fde047",5,4),S(s,6,15,"#ffffff",2,1),S(s,14,13,"#ffffff",2,1);break}}const a=n.toDataURL();return Ii.set(e,a),a}const zd=new Map,kn=64,$n="#16121e";function g1(){const i=document.createElement("canvas");i.width=kn,i.height=kn;const e=i.getContext("2d");return e.imageSmoothingEnabled=!1,{canvas:i,ctx:e}}function Se(i,e,t,n,s=1,a=1){i.fillStyle=n,i.fillRect(Math.round(e),Math.round(t),Math.round(s),Math.round(a))}function wn(i,e,t,n,s,a){Se(i,e,t,$n,n,s),n>2&&s>2&&(Se(i,e+1,t+1,a.base,n-2,s-2),Se(i,e+1,t+1,a.hi,n-2,1),Se(i,e+1,t+1,a.hi,1,Math.max(1,s-3)),Se(i,e+1,t+s-2,a.dark,n-2,1),Se(i,e+n-2,t+2,a.dark,1,Math.max(1,s-3)))}function _1(i,e,t,n){Se(i,0,0,e,kn,kn),Se(i,0,22,t,kn,42),Se(i,6,4,n,10,1),Se(i,8,6,n,14,1),Se(i,44,8,n,12,1),Se(i,0,0,"rgba(10,8,16,0.35)",kn,2),Se(i,0,kn-2,"rgba(10,8,16,0.45)",kn,2),Se(i,0,0,"rgba(10,8,16,0.35)",2,kn),Se(i,kn-2,0,"rgba(10,8,16,0.35)",2,kn)}function v1(i,e,t){const n=i.trim();if(n.includes("雷恩"))return{bgTop:"#1e293b",bgMid:"#334155",bgAccent:"rgba(96,165,250,0.22)",skin:{hi:"#fde6c8",base:"#f2c28e",dark:"#c68652"},hair:{hi:"#b45309",base:"#78350f",dark:"#451a03"},outfit:{hi:"#60a5fa",base:"#2563eb",dark:"#1e3a8a"},trim:{hi:"#fef08a",base:"#f59e0b",dark:"#b45309"},cape:"#991b1b",eyeColor:"#1d4ed8",circlet:!0};if(n.includes("希爾薇亞"))return{bgTop:"#134e4a",bgMid:"#1e1b4b",bgAccent:"rgba(110,231,183,0.24)",skin:{hi:"#fff4eb",base:"#f7d8c4",dark:"#cfa082"},hair:{hi:"#ecfdf5",base:"#a7f3d0",dark:"#34d399"},outfit:{hi:"#a78bfa",base:"#6d28d9",dark:"#3b0764"},trim:{hi:"#fef08a",base:"#eab308",dark:"#a16207"},cape:"#065f46",eyeColor:"#059669",elfEars:!0,circlet:!0};if(n.includes("巴爾克"))return{bgTop:"#450a0a",bgMid:"#292524",bgAccent:"rgba(251,146,60,0.24)",skin:{hi:"#f87171",base:"#dc2626",dark:"#881337"},hair:{hi:"#451a03",base:"#1c1917",dark:"#0c0a09"},outfit:{hi:"#fb923c",base:"#d97706",dark:"#78350f"},trim:{hi:"#fef9c3",base:"#fde047",dark:"#ca8a04"},eyeColor:"#facc15",horns:!0,headband:!0};if(n.includes("艾可"))return{bgTop:"#0f172a",bgMid:"#1e293b",bgAccent:"rgba(56,189,248,0.28)",skin:{hi:"#e2e8f0",base:"#94a3b8",dark:"#475569"},hair:{hi:"#f8fafc",base:"#cbd5e1",dark:"#64748b"},outfit:{hi:"#fbbf24",base:"#b45309",dark:"#451a03"},trim:{hi:"#7dd3fc",base:"#38bdf8",dark:"#0284c7"},eyeColor:"#38bdf8",automaton:!0,halo:!0};if(n.includes("凱因"))return{bgTop:"#1e1b4b",bgMid:"#312e81",bgAccent:"rgba(248,113,113,0.22)",skin:{hi:"#f1f5f9",base:"#e2c9b0",dark:"#b59276"},hair:{hi:"#ffffff",base:"#cbd5e1",dark:"#64748b"},outfit:{hi:"#475569",base:"#1e293b",dark:"#0f172a"},trim:{hi:"#fca5a5",base:"#dc2626",dark:"#7f1d1d"},cape:"#7f1d1d",eyeColor:"#ef4444",scar:!0};if(n.includes("星骸")||n.includes("神偶"))return{bgTop:"#09090b",bgMid:"#1e1b4b",bgAccent:"rgba(192,132,252,0.28)",skin:{hi:"#e0e7ff",base:"#a5b4fc",dark:"#4338ca"},hair:{hi:"#fef08a",base:"#eab308",dark:"#854d0e"},outfit:{hi:"#4f46e5",base:"#312e81",dark:"#1e1b4b"},trim:{hi:"#fef08a",base:"#facc15",dark:"#a16207"},eyeColor:"#38bdf8",crown:!0,halo:!0};if(n.includes("酒館")||n.includes("老闆"))return{bgTop:"#451a03",bgMid:"#292524",bgAccent:"rgba(251,191,36,0.22)",skin:{hi:"#fde6c8",base:"#eab885",dark:"#b87d4b"},hair:{hi:"#e7e5e4",base:"#a8a29e",dark:"#57534e"},outfit:{hi:"#a16207",base:"#78350f",dark:"#451a03"},trim:{hi:"#fef08a",base:"#f59e0b",dark:"#92400e"},eyeColor:"#292524",beard:!0,monocle:!0};if(n.includes("教國")||n.includes("指揮官")||n.includes("魔導")||n.includes("敵"))return{bgTop:"#2a0a12",bgMid:"#18181b",bgAccent:"rgba(239,68,68,0.24)",skin:{hi:"#94a3b8",base:"#475569",dark:"#1e293b"},hair:{hi:"#334155",base:"#1e293b",dark:"#0f172a"},outfit:{hi:"#64748b",base:"#334155",dark:"#1e293b"},trim:{hi:"#f87171",base:"#991b1b",dark:"#450a0a"},cape:"#7f1d1d",eyeColor:"#ef4444",helm:!0,horns:!0};const s=e==="elf",a=e==="beastfolk",r=e==="automaton",o=t==="mage"||t==="astral_sage"||t==="summoner",l=t==="knight"||t==="paladin"||t==="runic_sentinel";return{bgTop:"#1e293b",bgMid:"#292524",bgAccent:"rgba(251,191,36,0.18)",skin:r?{hi:"#cbd5e1",base:"#94a3b8",dark:"#475569"}:s?{hi:"#fff4eb",base:"#f7d8c4",dark:"#cfa082"}:a?{hi:"#f87171",base:"#dc2626",dark:"#881337"}:{hi:"#fde6c8",base:"#f2c28e",dark:"#c68652"},hair:s?{hi:"#ecfdf5",base:"#a7f3d0",dark:"#34d399"}:{hi:"#b45309",base:"#78350f",dark:"#451a03"},outfit:o?{hi:"#a78bfa",base:"#6d28d9",dark:"#3b0764"}:l?{hi:"#cbd5e1",base:"#64748b",dark:"#334155"}:{hi:"#60a5fa",base:"#2563eb",dark:"#1e3a8a"},trim:{hi:"#fef08a",base:"#f59e0b",dark:"#b45309"},eyeColor:r?"#38bdf8":"#1e1b4b",elfEars:s,horns:a,automaton:r,halo:r,wizardHat:o,helm:l}}function b1(i){const{canvas:e,ctx:t}=g1();return _1(t,i.bgTop,i.bgMid,i.bgAccent),i.halo&&(Se(t,16,10,$n,32,6),Se(t,17,11,"#fbbf24",30,4),Se(t,19,12,i.bgTop,26,4)),i.cape&&(Se(t,8,40,$n,48,24),Se(t,10,42,i.cape,44,22)),wn(t,12,42,40,22,i.outfit),wn(t,8,40,14,14,i.trim),wn(t,42,40,14,14,i.trim),Se(t,24,44,i.trim.base,16,4),Se(t,26,45,i.trim.hi,12,2),i.automaton&&(Se(t,27,50,$n,10,10),Se(t,28,51,"#0284c7",8,8),Se(t,30,53,"#38bdf8",4,4),Se(t,31,54,"#f0f9ff",2,2)),wn(t,26,36,12,9,i.skin),!i.automaton&&!i.helm&&wn(t,16,14,32,26,i.hair),i.elfEars&&(Se(t,11,24,$n,8,6),Se(t,12,25,i.skin.base,6,4),Se(t,45,24,$n,8,6),Se(t,46,25,i.skin.base,6,4)),wn(t,19,14,26,24,i.skin),Se(t,21,34,i.skin.dark,22,3),i.automaton?(Se(t,22,22,"#0f172a",20,8),Se(t,24,24,"#38bdf8",16,4),Se(t,26,25,"#e0f2fe",8,2)):i.helm?(wn(t,18,11,28,17,i.outfit),Se(t,22,23,"#0f172a",20,5),Se(t,25,25,i.eyeColor,4,2),Se(t,35,25,i.eyeColor,4,2)):(Se(t,24,24,"#ffffff",5,4),Se(t,26,24,i.eyeColor,3,4),Se(t,26,25,"#0f172a",2,2),Se(t,26,24,"#ffffff",1,1),Se(t,35,24,"#ffffff",5,4),Se(t,35,24,i.eyeColor,3,4),Se(t,36,25,"#0f172a",2,2),Se(t,36,24,"#ffffff",1,1),Se(t,23,22,i.hair.dark,6,2),Se(t,35,22,i.hair.dark,6,2),Se(t,31,28,i.skin.dark,2,3),Se(t,29,33,i.skin.dark,6,1),i.scar&&Se(t,38,21,"#b91c1c",2,7),i.monocle&&(Se(t,34,23,"#fbbf24",7,6),Se(t,35,24,"rgba(186,230,253,0.45)",5,4)),i.beard&&wn(t,21,31,22,10,i.hair),wn(t,18,11,28,10,i.hair),Se(t,21,19,i.hair.base,6,4),Se(t,37,19,i.hair.base,6,4)),i.horns&&(Se(t,13,5,$n,7,11),Se(t,14,6,"#fef3c7",5,9),Se(t,44,5,$n,7,11),Se(t,45,6,"#fef3c7",5,9)),i.headband&&(Se(t,18,16,$n,28,5),Se(t,19,17,"#ef4444",26,3),Se(t,21,17,"#fca5a5",10,1)),i.circlet&&(Se(t,18,15,$n,28,4),Se(t,19,16,i.trim.base,26,2),Se(t,30,15,"#38bdf8",4,4)),i.crown&&(wn(t,19,6,26,8,i.trim),Se(t,30,4,"#38bdf8",4,4)),i.wizardHat&&(wn(t,12,12,40,6,i.outfit),wn(t,20,4,24,9,i.outfit),Se(t,22,11,i.trim.base,20,2)),e}function x1(i,e,t){const n=i.trim();return n.includes("雷歐")||n.includes("雷恩")?"./assets/portraits/leon.jpg":n.includes("莉莉絲")||n.includes("希爾薇亞")?"./assets/portraits/sylvia.jpg":n.includes("卡爾")||n.includes("巴爾克")?"./assets/portraits/balk.jpg":n.includes("零式")||n.includes("艾可")?"./assets/portraits/echo07.jpg":n.includes("艾莉亞")?"./assets/portraits/aria.jpg":n.includes("萊拉")?"./assets/portraits/lyra.jpg":n.includes("加洛克")?"./assets/portraits/garok.jpg":n.includes("九號機")?"./assets/portraits/unit9.jpg":n.includes("瓦爾德")?"./assets/portraits/boss_wald.jpg":n.includes("星骸神偶")?"./assets/portraits/boss_astral_colossus.jpg":n.includes("塞勒斯")||n.includes("大主教")||n.includes("邪教")?"./assets/portraits/enemy_cult_mage.jpg":n.includes("魔像")?"./assets/portraits/enemy_crystal_golem.jpg":n.includes("暗影")||n.includes("刺客")||n.includes("盜賊")?"./assets/portraits/enemy_shadow_rogue.jpg":n.includes("虛空")||n.includes("幻術")?"./assets/portraits/enemy_void_illusionist.jpg":n.includes("亞瑟")||n.includes("騎士")||n.includes("指揮官")?"./assets/portraits/enemy_imperial_knight.jpg":n.includes("弓手")||n.includes("獵人")?"./assets/portraits/enemy_imperial_archer.jpg":n.includes("法師")?"./assets/portraits/human_mage.jpg":t==="hunter"&&e==="elf"?"./assets/portraits/elf_hunter.jpg":t==="wind_dancer"?"./assets/portraits/lyra.jpg":t==="berserker"?"./assets/portraits/garok.jpg":t==="knight"||t==="paladin"?"./assets/portraits/aria.jpg":t==="aether_gunner"?"./assets/portraits/unit9.jpg":t==="thief"||t==="sky_raider"?"./assets/portraits/enemy_shadow_rogue.jpg":t==="illusionist"?"./assets/portraits/enemy_void_illusionist.jpg":t==="mage"||t==="summoner"||t==="alchemist"?"./assets/portraits/human_mage.jpg":e==="elf"?"./assets/portraits/sylvia.jpg":e==="beastfolk"?"./assets/portraits/balk.jpg":e==="automaton"?"./assets/portraits/echo07.jpg":e==="human"?"./assets/portraits/leon.jpg":null}function ai(i,e,t){const n=x1(i,e,t);if(n)return n;const s=`${i}|${e??""}|${t??""}`;let a=zd.get(s);if(!a){const r=v1(i,e,t);a=b1(r).toDataURL("image/png"),zd.set(s,a)}return a}const Nd=new Map,y1=new Jl;function Ql(i){let e=Nd.get(i);return e||(e=y1.load(i),e.colorSpace=Pt,e.magFilter=dn,e.minFilter=jn,Nd.set(i,e)),e}const Fd={"./assets/sprites/leon_hd2d.png":"./assets/sprites/leon_hd2d_back.png","./assets/sprites/sylvia_hd2d.png":"./assets/sprites/sylvia_hd2d_back.png","./assets/sprites/balk_hd2d.png":"./assets/sprites/balk_hd2d_back.png","./assets/sprites/echo07_hd2d.png":"./assets/sprites/echo07_hd2d_back.png","./assets/sprites/enemy_imperial_knight_hd2d.png":"./assets/sprites/enemy_imperial_knight_hd2d_back.png","./assets/sprites/enemy_imperial_archer_hd2d.png":"./assets/sprites/enemy_imperial_archer_hd2d_back.png","./assets/sprites/enemy_cult_mage_hd2d.png":"./assets/sprites/enemy_cult_mage_hd2d_back.png","./assets/sprites/enemy_shadow_rogue_hd2d.png":"./assets/sprites/enemy_shadow_rogue_hd2d_back.png","./assets/sprites/enemy_crystal_golem_hd2d.png":"./assets/sprites/enemy_crystal_golem_hd2d_back.png"},M1=new Set(["./assets/sprites/leon_hd2d_back.png","./assets/sprites/sylvia_hd2d_back.png","./assets/sprites/balk_hd2d_back.png","./assets/sprites/echo07_hd2d_back.png","./assets/sprites/enemy_imperial_knight_hd2d_back.png","./assets/sprites/enemy_imperial_archer_hd2d_back.png","./assets/sprites/enemy_cult_mage_hd2d_back.png"]);function pu(i){return mu(i).path}function mu(i){const e=i.team==="enemy"&&(i.id.includes("boss")||i.id.includes("commander")||i.id.includes("archbishop")||i.id.includes("god_idol"));if(i.team==="enemy"){const n=i.name;if(i.id.includes("god_idol")||n.includes("神偶")||n.includes("機神"))return{path:"./assets/sprites/boss_astral_colossus_hd2d.png",tint:16777215,isBoss:!0};if(i.id.includes("archbishop")||n.includes("大主教")||n.includes("沃爾德")||n.includes("塞勒斯"))return{path:"./assets/sprites/boss_wald_hd2d.png",tint:16777215,isBoss:!0};switch(i.enemyVisual){case"imperial_knight":return{path:"./assets/sprites/enemy_imperial_knight_hd2d.png",tint:16777215,isBoss:e};case"imperial_archer":return{path:"./assets/sprites/enemy_imperial_archer_hd2d.png",tint:16777215,isBoss:e};case"cult_mage":return{path:"./assets/sprites/enemy_cult_mage_hd2d.png",tint:16777215,isBoss:e};case"shadow_rogue":return{path:"./assets/sprites/enemy_shadow_rogue_hd2d.png",tint:16777215,isBoss:e};case"crystal_golem":return{path:"./assets/sprites/enemy_crystal_golem_hd2d.png",tint:16777215,isBoss:e};case"void_illusionist":return{path:"./assets/sprites/enemy_void_illusionist_hd2d.png",tint:16777215,isBoss:e}}return i.job==="thief"||i.job==="sky_raider"?{path:"./assets/sprites/enemy_shadow_rogue_hd2d.png",tint:16777215,isBoss:e}:i.job==="hunter"?{path:"./assets/sprites/enemy_imperial_archer_hd2d.png",tint:16777215,isBoss:e}:i.job==="illusionist"?{path:"./assets/sprites/enemy_void_illusionist_hd2d.png",tint:16777215,isBoss:e}:i.job==="mage"||i.job==="summoner"?{path:"./assets/sprites/enemy_cult_mage_hd2d.png",tint:16777215,isBoss:e}:i.race==="automaton"?{path:"./assets/sprites/enemy_crystal_golem_hd2d.png",tint:16777215,isBoss:e}:{path:"./assets/sprites/enemy_imperial_knight_hd2d.png",tint:16777215,isBoss:e}}const t=i.name;return i.id==="hero_leo"||t.includes("雷歐")||t.includes("雷恩")?{path:"./assets/sprites/leon_hd2d.png",tint:16777215,isBoss:!1}:i.id==="hero_lilith"||t.includes("莉莉絲")||t.includes("希爾薇亞")?{path:"./assets/sprites/sylvia_hd2d.png",tint:16777215,isBoss:!1}:i.id==="hero_karl"||t.includes("卡爾")||t.includes("巴爾克")?{path:"./assets/sprites/balk_hd2d.png",tint:16777215,isBoss:!1}:i.id==="hero_zero"||t.includes("零式")||t.includes("艾可")?{path:"./assets/sprites/echo07_hd2d.png",tint:16777215,isBoss:!1}:i.id.includes("aria")||t.includes("艾莉亞")?{path:"./assets/sprites/aria_hd2d.png",tint:16777215,isBoss:!1}:i.id.includes("lyra")||t.includes("萊拉")?{path:"./assets/sprites/lyra_hd2d.png",tint:16777215,isBoss:!1}:i.id.includes("garok")||t.includes("加洛克")?{path:"./assets/sprites/garok_hd2d.png",tint:16777215,isBoss:!1}:i.id.includes("unit9")||t.includes("九號機")?{path:"./assets/sprites/unit9_hd2d.png",tint:16777215,isBoss:!1}:i.race==="elf"?{path:"./assets/sprites/lyra_hd2d.png",tint:16777215,isBoss:!1}:i.race==="beastfolk"?{path:"./assets/sprites/garok_hd2d.png",tint:16777215,isBoss:!1}:i.race==="automaton"?{path:"./assets/sprites/unit9_hd2d.png",tint:16777215,isBoss:!1}:{path:"./assets/sprites/aria_hd2d.png",tint:16777215,isBoss:!1}}function w1(i,e){i.userData.unitId=e,i.traverse(t=>{t.userData.unitId=e})}function S1(i){const e=new it,t=new it,n=new it;e.add(n),e.add(t);const s=mu(i),a=s.path,r=s.isBoss?1.92:1.68,o=s.isBoss?2.4:2.1,l=s.isBoss?1.18:1.04,c=Ql(a),d=new qi({map:c,transparent:!0,alphaTest:.22,color:s.tint}),h=new As(d);h.scale.set(r,o,1),h.position.set(0,l,0),t.add(h);const u=i.team==="player"?3718648:s.isBoss?16096779:16281969,f=new ae(new ln(s.isBoss?.48:.42,s.isBoss?.6:.52,24),new Ke({color:u,side:ot}));f.rotation.x=-Math.PI/2,f.position.y=.025;const p=new Pn(.12,.24,3);p.rotateX(Math.PI/2);const _=new ae(p,new Ke({color:16707722}));_.position.set(0,.05,.54);const g=new ae(new ln(.54,.64,24),new Ke({color:16436245,side:ot,transparent:!0,opacity:.9}));g.rotation.x=-Math.PI/2,g.position.y=.035,g.visible=!1;const m=new ae(new Xl(.36,16),new Ke({color:132631,transparent:!0,opacity:.45,depthWrite:!1}));m.rotation.x=-Math.PI/2,m.position.y=.02,n.add(f,_,g,m);let y;if(i.canFly){const M=document.createElement("canvas");M.width=128,M.height=128;const b=M.getContext("2d"),I=64,L=64,U=b.createRadialGradient(I,L,18,I,L,58);U.addColorStop(0,"rgba(165, 243, 252, 0)"),U.addColorStop(.55,"rgba(125, 211, 252, 0.22)"),U.addColorStop(.75,"rgba(186, 230, 253, 0.52)"),U.addColorStop(.92,"rgba(224, 242, 254, 0.12)"),U.addColorStop(1,"rgba(165, 243, 252, 0)"),b.fillStyle=U,b.beginPath(),b.arc(I,L,58,0,Math.PI*2),b.fill(),b.strokeStyle="rgba(224, 242, 254, 0.72)",b.lineWidth=2.5,b.beginPath(),b.arc(I,L,42,.2,1.8),b.stroke(),b.beginPath(),b.arc(I,L,42,Math.PI+.2,Math.PI+1.8),b.stroke();const W=new Dn(M);W.colorSpace=Pt,y=new ae(new Vt(1.18,1.18),new Ke({map:W,transparent:!0,opacity:.65,depthWrite:!1,blending:dt,side:ot})),y.rotation.x=-Math.PI/2,y.position.y=.08,n.add(y)}const x=document.createElement("canvas");x.width=128,x.height=32;const v=x.getContext("2d"),C=new Dn(x);C.minFilter=dn;const E=new qi({map:C,transparent:!0,depthTest:!1}),A=new As(E);A.scale.set(s.isBoss?1.18:1.05,.26,1),A.position.set(0,s.isBoss?2.42:2.12,0),t.add(A);const R={unitId:i.id,root:e,bodyGroup:t,facingGroup:n,sprite:h,spriteMaterial:d,hd2dTexturePath:a,hd2dBackTexturePath:M1.has(Fd[a]??"")?Fd[a]:void 0,showingBack:!1,baseScaleW:r,baseScaleH:o,baseY:l,baseTint:s.tint,baseRing:f,activeRing:g,shadowDisc:m,flyAura:y,hpSprite:A,hpCanvas:x,hpCtx:v,currentWeaponId:i.weaponId,currentJobId:i.job,isFlying:i.canFly,pose:"idle1",poseTimer:0,flashTimer:0,idlePhase:Math.random()*2};return gu(R,i),w1(e,i.id),R}function ga(i,e,t,n=0){var r;if(i.pose=t,i.poseTimer=n,i.hd2dTexturePath){const o=i.showingBack&&i.hd2dBackTexturePath?i.hd2dBackTexturePath:i.hd2dTexturePath,l=Ql(o);i.spriteMaterial.map!==l&&(i.spriteMaterial.map=l,i.spriteMaterial.needsUpdate=!0);return}const s=(e.weaponId?(r=st[e.weaponId])==null?void 0:r.weaponType:void 0)??"fist",a=o1(e.race,e.subRace,e.job,s,e.team,t,e.enemyVisual);i.spriteMaterial.map!==a&&(i.spriteMaterial.map=a,i.spriteMaterial.needsUpdate=!0)}function dr(i,e,t,n=0,s=0){const a=(n%4+4)%4,r=t==="hurt"?"hurt":`${t}${a}`;ga(i,e,r,s)}function T1(i,e){const t=e&&!!i.hd2dBackTexturePath;if(i.showingBack!==t){i.showingBack=t;const n=t?i.hd2dBackTexturePath:i.hd2dTexturePath;n&&(i.spriteMaterial.map=Ql(n),i.spriteMaterial.needsUpdate=!0)}return t}function E1(i,e){const t=Math.abs(i.sprite.scale.x);i.sprite.scale.x=e?-t:t}function A1(i,e=16777215){const t=n=>i.statuses.some(s=>s.id===n);return t("petrify")?{color:10265519,opacity:1}:t("sleep")?{color:8490232,opacity:.78}:t("charm")?{color:16361684,opacity:1}:t("performing")?{color:16707722,opacity:1}:t("poison")?{color:14202110,opacity:1}:{color:e,opacity:1}}const Bd=new $e,Od=new $e;function Co(i,e,t=16777215){if(i.flashTimer>0)return;const n=A1(e,i.baseTint);Bd.setHex(n.color),Od.setHex(t),i.spriteMaterial.color.copy(Bd).multiply(Od),i.spriteMaterial.opacity=n.opacity}function R1(i,e=.22){i.flashTimer=e,i.spriteMaterial.color.setHex(16755370),i.spriteMaterial.opacity=.85}function C1(i,e){i.currentWeaponId===e.weaponId&&i.currentJobId===e.job||(i.currentWeaponId=e.weaponId,i.currentJobId=e.job,ga(i,e,i.pose,i.poseTimer))}function I1(i,e,t){if(!i.hd2dTexturePath)return;const n=i.sprite.scale.x<0?-1:1,s=i.baseScaleW,a=i.baseScaleH,r=i.baseY;if(i.pose.startsWith("walk")){const o=Math.abs(Math.sin(t*11));i.sprite.scale.set(n*(s*(1+o*.05)),a*(1-o*.04),1),i.sprite.position.y=r+o*.16,i.spriteMaterial.rotation=Math.sin(t*11)*.06}else if(i.pose.startsWith("attack")){const o=Math.sin(t*18)*.09;i.sprite.scale.set(n*(s*(1.08+o)),a*(1.04-o*.5),1),i.sprite.position.y=r+.04,i.spriteMaterial.rotation=n*-.14}else if(i.pose.startsWith("cast")){const o=Math.sin(t*8)*.06;i.sprite.scale.set(n*(s*1.04),a*1.06,1),i.sprite.position.y=r+.1+o,i.spriteMaterial.rotation=0}else if(i.pose==="hurt")i.sprite.scale.set(n*(s*.94),a*.94,1),i.sprite.position.y=r-.02,i.spriteMaterial.rotation=n*.16;else{const o=Math.sin(t*2.8+i.idlePhase);i.sprite.scale.set(n*(s*(1-o*.018)),a*(1+o*.022),1),i.sprite.position.y=r+o*.015,i.spriteMaterial.rotation=0}}function gu(i,e){const t=i.hpCtx,n=i.hpCanvas.width,s=i.hpCanvas.height;t.clearRect(0,0,n,s),t.fillStyle="rgba(15, 23, 42, 0.85)",t.fillRect(10,8,n-20,14);const a=Math.max(0,Math.min(1,e.stats.hp/Math.max(1,e.stats.maxHp)));t.fillStyle=e.team==="player"?"#22c55e":"#ef4444",t.fillRect(12,10,Math.round((n-24)*a),10),t.strokeStyle=e.team==="player"?"#93c5fd":"#fca5a5",t.lineWidth=2,t.strokeRect(10,8,n-20,14);const r=i.hpSprite.material.map;r&&(r.needsUpdate=!0)}const Hd={uniforms:{tDiffuse:{value:null},direction:{value:new he(1,0)},resolution:{value:new he(1,1)},focusCenter:{value:.51},focusHalfBand:{value:.27},focusFalloff:{value:.28},maxBlurPx:{value:4}},vertexShader:`
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,fragmentShader:`
    uniform sampler2D tDiffuse;
    uniform vec2 direction;
    uniform vec2 resolution;
    uniform float focusCenter;
    uniform float focusHalfBand;
    uniform float focusFalloff;
    uniform float maxBlurPx;
    varying vec2 vUv;

    void main() {
      float d = abs(vUv.y - focusCenter);
      float amt = smoothstep(focusHalfBand, focusHalfBand + focusFalloff, d);
      vec4 base = texture2D(tDiffuse, vUv);
      if (amt < 0.01) {
        gl_FragColor = base;
        return;
      }
      vec2 stepUv = direction * (amt * maxBlurPx) / resolution;
      // 9-tap gaussian
      vec4 sum = base * 0.2270270270;
      sum += texture2D(tDiffuse, vUv + stepUv * 1.3846153846) * 0.3162162162;
      sum += texture2D(tDiffuse, vUv - stepUv * 1.3846153846) * 0.3162162162;
      sum += texture2D(tDiffuse, vUv + stepUv * 3.2307692308) * 0.0702702703;
      sum += texture2D(tDiffuse, vUv - stepUv * 3.2307692308) * 0.0702702703;
      gl_FragColor = sum;
    }
  `},k1={uniforms:{tDiffuse:{value:null},resolution:{value:new he(1,1)},time:{value:0},shadowTint:{value:new $e(.88,.94,1.08)},highlightTint:{value:new $e(1.06,1,.9)},saturation:{value:1.06},contrast:{value:1.05},vignette:{value:.38},grain:{value:.022}},vertexShader:`
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,fragmentShader:`
    uniform sampler2D tDiffuse;
    uniform vec2 resolution;
    uniform float time;
    uniform vec3 shadowTint;
    uniform vec3 highlightTint;
    uniform float saturation;
    uniform float contrast;
    uniform float vignette;
    uniform float grain;
    varying vec2 vUv;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
    }

    void main() {
      vec4 src = texture2D(tDiffuse, vUv);
      vec3 c = src.rgb;
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c = mix(vec3(l), c, saturation);
      // Split toning: cool shadows, warm highlights
      c *= mix(shadowTint, highlightTint, smoothstep(0.02, 0.55, l));
      // Gentle S-curve contrast around mid-grey (linear space)
      c = max(vec3(0.0), (c - 0.18) * contrast + 0.18);
      // Vignette (aspect-corrected)
      vec2 d = vUv - 0.5;
      d.x *= resolution.x / max(1.0, resolution.y);
      float v = smoothstep(0.95, 0.32, length(d));
      c *= mix(1.0 - vignette, 1.0, v);
      // Fine animated film grain
      float n = hash(floor(vUv * resolution) + fract(time) * 91.7) - 0.5;
      c += n * grain * (0.35 + l);
      gl_FragColor = vec4(c, src.a);
    }
  `},Gd={rainy_bridge:{shadowTint:15135487,highlightTint:16775392,saturation:1.24,contrast:1.04,vignette:.16},crystal_canyon:{shadowTint:15262975,highlightTint:15793407,saturation:1.22,contrast:1.04,vignette:.18},cathedral:{shadowTint:16116706,highlightTint:16774872,saturation:1.18,contrast:1.05,vignette:.2},astral_citadel:{shadowTint:14868735,highlightTint:16774366,saturation:1.22,contrast:1.05,vignette:.22},snowfall:{shadowTint:15004671,highlightTint:16777215,saturation:1.12,contrast:1.03,vignette:.15},thunderstorm:{shadowTint:13163254,highlightTint:15397631,saturation:1.06,contrast:1.08,vignette:.28}};class P1{constructor(){K(this,"tiltH");K(this,"tiltV");K(this,"grade");K(this,"enabled",!0);this.tiltH=new yr(Hd),this.tiltV=new yr(Hd),this.tiltV.uniforms.direction.value=new he(0,1),this.grade=new yr(k1)}setSize(e,t,n){const s=e*n,a=t*n;for(const c of[this.tiltH,this.tiltV,this.grade])c.uniforms.resolution.value.set(s,a);const r=Math.max(1.8,Math.min(3.4,a/280));this.tiltH.uniforms.maxBlurPx.value=r,this.tiltV.uniforms.maxBlurPx.value=r;const l=t>e?.34:.3;this.tiltH.uniforms.focusHalfBand.value=l,this.tiltV.uniforms.focusHalfBand.value=l}setZoom(e){const t=Hi.clamp(.34/e,.18,.45);this.tiltH.uniforms.focusFalloff.value=t,this.tiltV.uniforms.focusFalloff.value=t}setProfile(e){const t=Gd[e]??Gd.rainy_bridge;this.grade.uniforms.shadowTint.value.setHex(t.shadowTint).multiplyScalar(1.04),this.grade.uniforms.highlightTint.value.setHex(t.highlightTint).multiplyScalar(1.03),this.grade.uniforms.saturation.value=t.saturation,this.grade.uniforms.contrast.value=t.contrast,this.grade.uniforms.vignette.value=t.vignette}setEnabled(e){this.enabled=e,this.tiltH.enabled=e,this.tiltV.enabled=e,this.grade.enabled=e}isEnabled(){return this.enabled}tick(e){this.grade.uniforms.time.value=e}}const Vd=new Map;new Jl;function Cl(i,e,t=!0){const n=document.createElement("canvas");n.width=i,n.height=e;const s=n.getContext("2d");return t&&(s.imageSmoothingEnabled=!1),{canvas:n,ctx:s}}let Io=null;function ko(){if(Io)return Io;const{canvas:i,ctx:e}=Cl(64,64,!1),t=e.createRadialGradient(32,32,2,32,32,30);t.addColorStop(0,"rgba(255, 255, 255, 1)"),t.addColorStop(.28,"rgba(255, 250, 230, 0.85)"),t.addColorStop(.62,"rgba(255, 235, 190, 0.25)"),t.addColorStop(1,"rgba(255, 235, 190, 0)"),e.fillStyle=t,e.fillRect(0,0,64,64);const n=new Dn(i);return n.magFilter=dn,n.minFilter=jn,n.colorSpace=Pt,Io=n,n}function $d(i){const e=new Dn(i);return e.magFilter=dn,e.minFilter=jn,e.colorSpace=Pt,e.needsUpdate=!0,e}function Wd(i){const e=Vd.get(i);if(e)return e;const{canvas:t,ctx:n}=Cl(64,64,!1),{canvas:s,ctx:a}=Cl(64,64,!1);if(i==="bird"){const o=(l,c)=>{l.strokeStyle="#1b2434",l.fillStyle="#2a364b",l.lineWidth=4,l.lineCap="round",l.lineJoin="round",l.beginPath(),c?(l.moveTo(10,20),l.quadraticCurveTo(24,18,32,34),l.quadraticCurveTo(40,18,54,20)):(l.moveTo(12,42),l.quadraticCurveTo(24,30,32,32),l.quadraticCurveTo(40,30,52,42)),l.stroke()};o(n,!0),o(a,!1)}else{const o=(l,c)=>{const d=c?14:7;l.fillStyle="rgba(186, 230, 253, 0.85)",l.strokeStyle="#120e18",l.lineWidth=2,l.beginPath(),l.ellipse(32-d,30,d,11,-.3,0,Math.PI*2),l.ellipse(32+d,30,d,11,.3,0,Math.PI*2),l.fill(),l.stroke()};o(n,!0),o(a,!1)}const r=[$d(t),$d(s)];return Vd.set(i,r),r}const wt=1.6,jd=.55,L1=38,hr=[Math.PI*.25,Math.PI*.75,Math.PI*1.25,Math.PI*1.75],D1={move:3900150,attack:15680580,skill:11032055,ally:1096065,deploy:440020,selected:16498468,danger:14427686};function Xd(i){return 1-Math.pow(1-i,3)}function qd(i){switch(i){case 0:return Math.PI;case 1:return Math.PI*.5;case 2:return 0;case 3:return-Math.PI*.5}}class U1{constructor(e){K(this,"container");K(this,"backdropEl");K(this,"scene");K(this,"camera");K(this,"renderer");K(this,"composer");K(this,"bloomPass");K(this,"hd2dPost");K(this,"bgTexture",null);K(this,"chasmMistTex",null);K(this,"sceneSpriteAmbient",14477562);K(this,"mapGroup",new it);K(this,"decorGroup",new it);K(this,"wildlifeGroup",new it);K(this,"weatherGroup",new it);K(this,"highlightGroup",new it);K(this,"pathPreviewGroup",new it);K(this,"mapObjectGroup",new it);K(this,"unitGroup",new it);K(this,"facingArrowGroup",new it);K(this,"fxGroup",new it);K(this,"hemiLight");K(this,"dirLight");K(this,"rimLight");K(this,"baseDirIntensity",1.85);K(this,"currentStageTheme","rainy_bridge");K(this,"currentWeather","sunny_breeze");K(this,"sunbeams",[]);K(this,"windRibbons",[]);K(this,"snowPoints",null);K(this,"leafPoints",null);K(this,"lightningBolt",null);K(this,"lightningTimer",3.2);K(this,"lightningFlash",0);K(this,"onThunderFlash");K(this,"swayProps",[]);K(this,"birds",[]);K(this,"butterflies",[]);K(this,"critters",[]);K(this,"fireflyPoints",null);K(this,"fireflyBaseY",null);K(this,"rainPoints",null);K(this,"currentMap",null);K(this,"tileTopY",new Map);K(this,"tileMeshes",[]);K(this,"unitRigs",new Map);K(this,"unitCoords",new Map);K(this,"unitStates",new Map);K(this,"hoverOutline");K(this,"hoveredTile",null);K(this,"angleIndex",0);K(this,"currentYaw",hr[0]);K(this,"animStartYaw",hr[0]);K(this,"animTargetYaw",hr[0]);K(this,"yawAnimProgress",1);K(this,"zoomFactor",1);K(this,"floatingTexts",[]);K(this,"bursts",[]);K(this,"lunges",[]);K(this,"vfxList",[]);K(this,"shakeTimer",0);K(this,"shakeIntensity",0);K(this,"hitStopTimer",0);K(this,"magicCircleTex",null);K(this,"raycaster",new qv);K(this,"pointer",new he);K(this,"lastTime",performance.now());K(this,"rafId",0);K(this,"onTileClick");K(this,"onTileHover");K(this,"onCameraAngleChange");K(this,"onFacingArrowClick");K(this,"onPrepUnitDrop");K(this,"facingArrowUnitId",null);K(this,"hoveredFacingArrow",null);K(this,"prepDragEnabled",!1);K(this,"draggingUnit",null);K(this,"suppressNextClick",!1);K(this,"panX",0);K(this,"panZ",0);K(this,"pinchStartDist",0);K(this,"pinchStartZoom",1);K(this,"touchPanLast",null);K(this,"touchPanDist",0);K(this,"handleTouchStart",e=>{e.touches.length===2?(e.preventDefault(),this.pinchStartDist=this.getTouchDistance(e.touches[0],e.touches[1]),this.pinchStartZoom=this.zoomFactor,this.touchPanLast=null):e.touches.length===1&&(this.touchPanLast={x:e.touches[0].clientX,y:e.touches[0].clientY},this.touchPanDist=0)});K(this,"handleTouchMove",e=>{if(e.touches.length===2&&this.pinchStartDist>0){e.preventDefault();const n=this.getTouchDistance(e.touches[0],e.touches[1])/this.pinchStartDist;this.zoomFactor=Math.max(.55,Math.min(2.2,this.pinchStartZoom*n)),this.handleResize();return}if(e.touches.length===1&&this.touchPanLast&&!this.draggingUnit){const t=e.touches[0].clientX-this.touchPanLast.x,n=e.touches[0].clientY-this.touchPanLast.y;if(this.touchPanDist+=Math.hypot(t,n),this.touchPanLast={x:e.touches[0].clientX,y:e.touches[0].clientY},this.touchPanDist>8){e.preventDefault();const s=.025/this.zoomFactor,a=Math.cos(this.currentYaw),r=Math.sin(this.currentYaw),o=(-t*a-n*r)*s,l=(t*r-n*a)*s;this.panX=Math.max(-10,Math.min(10,this.panX+o)),this.panZ=Math.max(-10,Math.min(10,this.panZ+l)),this.updateCameraTransform()}}});K(this,"handleTouchEnd",()=>{this.touchPanDist>8&&(this.suppressNextClick=!0),this.pinchStartDist=0,this.touchPanLast=null,this.touchPanDist=0});K(this,"handleResize",()=>{const e=this.container.clientWidth||window.innerWidth,t=this.container.clientHeight||window.innerHeight,n=e/Math.max(1,t),s=11.5/this.zoomFactor;this.camera.left=-s*n,this.camera.right=s*n,this.camera.top=s,this.camera.bottom=-s,this.camera.updateProjectionMatrix(),this.renderer.setSize(e,t),this.composer.setSize(e,t),this.bloomPass.setSize(e,t),this.hd2dPost.setSize(e,t,this.renderer.getPixelRatio()),this.hd2dPost.setZoom(this.zoomFactor)});K(this,"handleWheel",e=>{const t=e.deltaY>0?-.08:.08;this.zoomFactor=Math.max(.55,Math.min(2.2,this.zoomFactor+t)),this.handleResize()});K(this,"handlePointerDown",e=>{if(!this.prepDragEnabled||e.button!==0)return;this.updatePointer(e),this.raycaster.setFromCamera(this.pointer,this.camera);const t=this.raycaster.intersectObjects(this.unitGroup.children,!0);for(const n of t){const s=n.object.userData.unitId;if(!s)continue;const a=this.unitStates.get(s),r=this.unitCoords.get(s);if(a&&a.team==="player"&&r){this.draggingUnit={unitId:s,fromX:r.x,fromZ:r.z},this.renderer.domElement.style.cursor="grabbing";return}}});K(this,"handlePointerUp",e=>{var s;if(!this.draggingUnit)return;const t=this.draggingUnit;this.draggingUnit=null,this.renderer.domElement.style.cursor="default",this.updatePointer(e);const n=this.pickGroundTileOnly();n&&(n.x!==t.fromX||n.z!==t.fromZ)&&(this.suppressNextClick=!0,(s=this.onPrepUnitDrop)==null||s.call(this,t.fromX,t.fromZ,n.x,n.z))});K(this,"handlePointerMove",e=>{var s,a;if(this.updatePointer(e),this.draggingUnit){const r=this.pickGroundTileOnly();if(r){const o=this.gridToWorld(r.x,r.z),l=this.tileTopY.get(`${r.x},${r.z}`)??.5;this.hoverOutline.position.set(o.x,l+.045,o.z),this.hoverOutline.visible=!0;const c=this.unitRigs.get(this.draggingUnit.unitId);c&&c.root.position.set(o.x,l+.45,o.z)}return}const t=this.pickFacingArrowAtPointer();if(t!==null){if(this.hoveredFacingArrow=t,this.updateFacingArrowHighlights(),this.facingArrowUnitId){const r=this.unitRigs.get(this.facingArrowUnitId);r&&(r.facingGroup.rotation.y=qd(t))}this.hoverOutline.visible=!1,this.renderer.domElement.style.cursor="pointer";return}else this.hoveredFacingArrow!==null&&(this.hoveredFacingArrow=null,this.updateFacingArrowHighlights(),this.renderer.domElement.style.cursor="default");const n=this.pickTileAtPointer();if(!n){this.hoveredTile&&(this.hoveredTile=null,this.hoverOutline.visible=!1,(s=this.onTileHover)==null||s.call(this,null,null));return}if(!this.hoveredTile||this.hoveredTile.x!==n.x||this.hoveredTile.z!==n.z){this.hoveredTile=n;const r=this.gridToWorld(n.x,n.z),o=this.tileTopY.get(`${n.x},${n.z}`)??0;this.hoverOutline.position.set(r.x,o+.045,r.z),this.hoverOutline.visible=!0,(a=this.onTileHover)==null||a.call(this,n.x,n.z)}});K(this,"handleClick",e=>{var s,a;if(this.suppressNextClick){this.suppressNextClick=!1;return}this.updatePointer(e);const t=this.pickFacingArrowAtPointer();if(t!==null){(s=this.onFacingArrowClick)==null||s.call(this,t);return}const n=this.pickTileAtPointer();n&&((a=this.onTileClick)==null||a.call(this,n.x,n.z))});K(this,"animate",()=>{var r,o;this.rafId=requestAnimationFrame(this.animate);const e=performance.now(),t=Math.min(.05,(e-this.lastTime)/1e3);this.lastTime=e;const n=e*.001;let s=t;if(this.hitStopTimer>0&&(this.hitStopTimer=Math.max(0,this.hitStopTimer-t),s=t*.12),this.yawAnimProgress<1){this.yawAnimProgress=Math.min(1,this.yawAnimProgress+t/.3);const l=Xd(this.yawAnimProgress);this.currentYaw=this.animStartYaw+(this.animTargetYaw-this.animStartYaw)*l,this.updateCameraTransform()}else if(this.shakeTimer>0&&(this.shakeTimer=Math.max(0,this.shakeTimer-t),this.updateCameraTransform(),this.shakeTimer>0)){const l=Math.min(1,this.shakeTimer*4);this.camera.position.x+=(Math.random()-.5)*this.shakeIntensity*(.6+l*.6),this.camera.position.y+=(Math.random()-.5)*this.shakeIntensity*(.6+l*.6)}for(const[l,c]of this.unitRigs.entries()){let d=!1;const h=this.unitCoords.get(l);if(h&&((r=this.draggingUnit)==null?void 0:r.unitId)!==l){const f=this.gridToWorld(h.x,h.z),p=this.tileTopY.get(`${h.x},${h.z}`)??.5;d=Math.hypot(f.x-c.root.position.x,f.z-c.root.position.z)>.08,c.root.position.x=Hi.lerp(c.root.position.x,f.x,Math.min(1,s*12)),c.root.position.y=Hi.lerp(c.root.position.y,p,Math.min(1,s*12)),c.root.position.z=Hi.lerp(c.root.position.z,f.z,Math.min(1,s*12))}if(c.isFlying){const f=d?.48:.2+Math.sin(n*2.6+c.idlePhase)*.055;c.bodyGroup.position.y=Hi.lerp(c.bodyGroup.position.y,f,Math.min(1,s*8));const p=Hi.clamp(c.bodyGroup.position.y/.5,0,1);if(c.shadowDisc.scale.setScalar(1.06-p*.28),c.shadowDisc.material.opacity=.44-p*.18,c.flyAura){c.flyAura.rotation.z=n*1.15;const _=.94+Math.sin(n*3.4+c.idlePhase)*.08;c.flyAura.scale.setScalar(_),c.flyAura.material.opacity=d?.82:.55}}else c.bodyGroup.position.y=d?Math.abs(Math.sin(n*14))*.08:0;if(c.flashTimer>0&&(c.flashTimer=Math.max(0,c.flashTimer-s),c.sprite.position.x=(Math.random()-.5)*.12,c.flashTimer<=0)){const f=this.unitStates.get(l);f?Co(c,f,this.sceneSpriteAmbient):(c.spriteMaterial.color.setHex(c.baseTint),c.spriteMaterial.opacity=1),c.sprite.position.x=0}const u=this.unitStates.get(l);if(u){const f=u.facing===1?1:u.facing===3?-1:0,p=u.facing===2?1:u.facing===0?-1:0,_=f*Math.cos(this.currentYaw)-p*Math.sin(this.currentYaw),g=f*Math.sin(this.currentYaw)+p*Math.cos(this.currentYaw);if(T1(c,g<0),E1(c,_>0),c.poseTimer>0){if(c.poseTimer=Math.max(0,c.poseTimer-s),c.pose.startsWith("attack")){const m=Math.min(3,Math.floor((.28-c.poseTimer)/.28*4));dr(c,u,"attack",m,c.poseTimer)}else if(c.pose.startsWith("cast")){const m=Math.min(3,Math.floor((.36-c.poseTimer)/.36*4));dr(c,u,"cast",m,c.poseTimer)}}else if(d){const m=Math.floor((n+c.idlePhase)*9)%4;dr(c,u,"walk",m,0)}else{const m=Math.floor((n+c.idlePhase)*3.5)%4;dr(c,u,"idle",m,0)}I1(c,u,n)}}for(let l=this.vfxList.length-1;l>=0;l--){const c=this.vfxList[l];c.age+=s;const d=Math.min(1,c.age/c.duration);c.onUpdate(d,s),d>=1&&(this.fxGroup.remove(c.obj),this.vfxList.splice(l,1))}for(let l=this.lunges.length-1;l>=0;l--){const c=this.lunges[l];c.age+=s;const d=Math.min(1,c.age/c.duration),h=this.unitRigs.get(c.unitId);if(h){const u=Math.sin(d*Math.PI);h.root.position.x+=c.dx*u*.35,h.root.position.z+=c.dz*u*.35}d>=1&&this.lunges.splice(l,1)}for(let l=this.floatingTexts.length-1;l>=0;l--){const c=this.floatingTexts[l];if(c.age+=s,c.age<0){c.sprite.visible=!1;continue}c.sprite.visible=!0;const d=c.age/c.duration,h=d<.18?.65+Math.sin(d/.18*Math.PI*.75)*.65:1,u=c.sprite.userData.baseW??(c.sprite.userData.baseW=c.sprite.scale.x),f=c.sprite.userData.baseH??(c.sprite.userData.baseH=c.sprite.scale.y);c.sprite.scale.set(u*h,f*h,1),c.sprite.position.y=c.startY+Xd(d)*.95,c.sprite.material.opacity=Math.max(0,1-Math.pow(d,2.2)),d>=1&&(this.fxGroup.remove(c.sprite),this.floatingTexts.splice(l,1))}for(let l=this.bursts.length-1;l>=0;l--){const c=this.bursts[l];c.age+=s;const d=c.age/c.duration,h=c.points.geometry.getAttribute("position"),u=h.array;for(let f=0;f<u.length/3;f++)u[f*3]+=c.velocities[f*3]*s,u[f*3+1]+=c.velocities[f*3+1]*s,u[f*3+2]+=c.velocities[f*3+2]*s,c.velocities[f*3+1]-=3.5*s;h.needsUpdate=!0,c.points.material.opacity=Math.max(0,1-d),d>=1&&(this.fxGroup.remove(c.points),this.bursts.splice(l,1))}for(const l of this.swayProps)l.sprite.position.x=l.baseX+Math.sin(n*1.8+l.phase)*.035;for(const l of this.birds){l.angle+=l.speed*s,l.sprite.position.set(l.centerX+Math.cos(l.angle)*l.radius,l.baseY+Math.sin(n*2.2+l.phase)*.25,l.centerZ+Math.sin(l.angle)*l.radius);const c=Math.floor((n+l.phase)*5)%2;l.sprite.material.map!==l.textures[c]&&(l.sprite.material.map=l.textures[c],l.sprite.material.needsUpdate=!0)}for(const l of this.butterflies){l.sprite.position.set(l.baseX+Math.sin(n*1.4+l.phase)*.65,l.baseY+Math.sin(n*2.8+l.phase)*.35,l.baseZ+Math.cos(n*1.1+l.phase)*.65);const c=Math.floor((n+l.phase)*7)%2;l.sprite.material.map!==l.textures[c]&&(l.sprite.material.map=l.textures[c],l.sprite.material.needsUpdate=!0)}for(const l of this.critters){const c=(n+l.phase)%2.6,d=c<.45,h=d?Math.sin(c/.45*Math.PI)*.38:0;l.sprite.position.y=l.baseY+h;const u=d?1:0;l.sprite.material.map!==l.textures[u]&&(l.sprite.material.map=l.textures[u],l.sprite.material.needsUpdate=!0)}if(this.fireflyPoints&&this.fireflyBaseY){const l=this.fireflyPoints.geometry.getAttribute("position"),c=l.array;for(let d=0;d<this.fireflyBaseY.length;d++)c[d*3+1]=this.fireflyBaseY[d]+Math.sin(n*2+d*1.3)*.28;l.needsUpdate=!0}if(this.rainPoints){const l=this.rainPoints.geometry.getAttribute("position"),c=l.array,d=this.currentWeather==="thunderstorm"?4.8:2.2,h=this.currentWeather==="thunderstorm"?15.5:11.5;for(let u=0;u<c.length/3;u++)c[u*3]-=d*s,c[u*3+1]-=h*s,c[u*3+1]<0&&(c[u*3]=(Math.random()-.5)*24,c[u*3+1]=14);l.needsUpdate=!0}if(this.sunbeams.length>0){const l=.92+Math.sin(n*.65)*.12+Math.sin(n*1.15)*.05;this.dirLight.intensity=this.baseDirIntensity*l;for(const c of this.sunbeams){const d=.72+Math.sin(n*1.1+c.phase)*.28;c.mesh.material.opacity=c.baseOpacity*d,c.mesh.position.x+=Math.sin(n*.4+c.phase)*s*.18}}for(const l of this.windRibbons)l.mesh.position.x+=l.speed*s,l.mesh.position.y=l.baseY+Math.sin(n*2.2+l.phase)*.28,l.mesh.position.z=l.baseZ+Math.cos(n*1.4+l.phase)*.35,l.mesh.position.x>14&&(l.mesh.position.x=-14);if(this.leafPoints){const l=this.leafPoints.geometry.getAttribute("position"),c=l.array;for(let d=0;d<c.length/3;d++)c[d*3]+=(1.8+d%3*.4)*s,c[d*3+1]-=(.35+d%2*.2)*s,c[d*3+2]+=Math.sin(n*2+d)*.7*s,(c[d*3]>11||c[d*3+1]<.2)&&(c[d*3]=-11,c[d*3+1]=2.5+Math.random()*5.5);l.needsUpdate=!0}if(this.snowPoints){const l=this.snowPoints.geometry.getAttribute("position"),c=l.array;for(let d=0;d<c.length/3;d++)c[d*3]+=Math.sin(n*1.4+d*.7)*.85*s,c[d*3+1]-=(1.55+d%3*.35)*s,c[d*3+2]+=Math.cos(n*1.1+d*.5)*.55*s,c[d*3+1]<0&&(c[d*3]=(Math.random()-.5)*24,c[d*3+1]=14);l.needsUpdate=!0}if(this.currentWeather==="thunderstorm")if(this.lightningTimer-=t,this.lightningTimer<=0&&(this.lightningFlash=1,this.lightningTimer=4.2+Math.random()*4.5,this.lightningBolt&&(this.lightningBolt.position.x=(Math.random()-.5)*10),(o=this.onThunderFlash)==null||o.call(this)),this.lightningFlash>0){this.lightningFlash=Math.max(0,this.lightningFlash-t*3.4);const l=this.lightningFlash>.65||this.lightningFlash>.25&&this.lightningFlash<.42?1:.2;this.dirLight.intensity=this.baseDirIntensity+this.lightningFlash*l*3.8,this.lightningBolt&&(this.lightningBolt.material.opacity=this.lightningFlash*l)}else this.dirLight.intensity=this.baseDirIntensity,this.lightningBolt&&(this.lightningBolt.material.opacity=0);this.chasmMistTex&&(this.chasmMistTex.offset.x=n*.028%1,this.chasmMistTex.offset.y=Math.sin(n*.25)*.04);const a=Mn("water").top;a.offset.x=n*.055%1,a.offset.y=(n*.025+Math.sin(n*.9)*.015)%1,this.hd2dPost.tick(n),this.composer.render()});this.container=e,this.backdropEl=document.createElement("div"),this.backdropEl.className="stage-backdrop",e.appendChild(this.backdropEl),this.scene=new xv,this.scene.background=null,this.scene.fog=new ji(725280,.012);const t=e.clientWidth||window.innerWidth,n=e.clientHeight||window.innerHeight,s=t/Math.max(1,n),a=11.5;this.camera=new Or(-a*s,a*s,a,-a,.1,120),this.renderer=new bv({antialias:!1,alpha:!0,powerPreference:"high-performance"}),this.renderer.setSize(t,n),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=vh,e.appendChild(this.renderer.domElement),this.composer=new Qv(this.renderer),this.composer.addPass(new e1(this.scene,this.camera)),this.bloomPass=new Hs(new he(t,n),.34,.3,.8),this.composer.addPass(this.bloomPass),this.hd2dPost=new P1,this.hd2dPost.setSize(t,n,this.renderer.getPixelRatio()),this.hd2dPost.setProfile("rainy_bridge"),this.composer.addPass(this.hd2dPost.tiltH),this.composer.addPass(this.hd2dPost.tiltV),this.composer.addPass(this.hd2dPost.grade),this.composer.addPass(new i1),this.hemiLight=new $v(12314367,7050328,1.35),this.scene.add(this.hemiLight),this.dirLight=new Md(16775650,1.85),this.dirLight.position.set(14,24,12),this.dirLight.castShadow=!0,this.dirLight.shadow.mapSize.set(1024,1024),this.dirLight.shadow.bias=-.001,this.dirLight.shadow.camera.near=1,this.dirLight.shadow.camera.far=60;const r=14;this.dirLight.shadow.camera.left=-r,this.dirLight.shadow.camera.right=r,this.dirLight.shadow.camera.top=r,this.dirLight.shadow.camera.bottom=-r,this.scene.add(this.dirLight),this.rimLight=new Md(8246268,.55),this.rimLight.position.set(-14,10,-14),this.scene.add(this.rimLight),this.hoverOutline=new ae(new ln(wt*.36,wt*.46,4),new Ke({color:16777215,side:ot,transparent:!0,opacity:.9})),this.hoverOutline.rotation.x=-Math.PI/2,this.hoverOutline.rotation.z=Math.PI/4,this.hoverOutline.visible=!1,this.scene.add(this.mapGroup,this.decorGroup,this.wildlifeGroup,this.weatherGroup,this.highlightGroup,this.pathPreviewGroup,this.mapObjectGroup,this.unitGroup,this.facingArrowGroup,this.fxGroup,this.hoverOutline),this.updateCameraTransform(),this.bindEvents(),this.animate()}bindEvents(){const e=this.renderer.domElement;e.style.touchAction="none",e.addEventListener("pointerdown",this.handlePointerDown),e.addEventListener("pointermove",this.handlePointerMove),window.addEventListener("pointerup",this.handlePointerUp),e.addEventListener("click",this.handleClick),e.addEventListener("wheel",this.handleWheel,{passive:!0}),e.addEventListener("touchstart",this.handleTouchStart,{passive:!1}),e.addEventListener("touchmove",this.handleTouchMove,{passive:!1}),e.addEventListener("touchend",this.handleTouchEnd),e.addEventListener("touchcancel",this.handleTouchEnd),window.addEventListener("resize",this.handleResize)}zoomIn(){this.zoomFactor=Math.min(2.2,this.zoomFactor+.18),this.handleResize()}zoomOut(){this.zoomFactor=Math.max(.55,this.zoomFactor-.18),this.handleResize()}resetCameraView(){this.zoomFactor=1,this.panX=0,this.panZ=0,this.handleResize(),this.updateCameraTransform()}getTouchDistance(e,t){return Math.hypot(e.clientX-t.clientX,e.clientY-t.clientY)}setPrepDragEnabled(e){this.prepDragEnabled=e,!e&&this.draggingUnit&&(this.draggingUnit=null,this.renderer.domElement.style.cursor="default")}updatePointer(e){const t=this.renderer.domElement.getBoundingClientRect();this.pointer.x=(e.clientX-t.left)/t.width*2-1,this.pointer.y=-((e.clientY-t.top)/t.height)*2+1}pickTileAtPointer(){this.raycaster.setFromCamera(this.pointer,this.camera);const e=this.raycaster.intersectObjects(this.unitGroup.children,!0);for(const n of e){const s=n.object.userData.unitId;if(s&&this.unitCoords.has(s))return this.unitCoords.get(s)}const t=this.raycaster.intersectObjects(this.tileMeshes,!1);if(t.length>0){const{tileX:n,tileZ:s}=t[0].object.userData;if(typeof n=="number"&&typeof s=="number")return{x:n,z:s}}return null}pickFacingArrowAtPointer(){if(this.facingArrowGroup.children.length===0)return null;this.raycaster.setFromCamera(this.pointer,this.camera);const e=this.raycaster.intersectObjects(this.facingArrowGroup.children,!0);for(const t of e){const n=t.object.userData.facingArrow;if(n!==void 0)return n}return null}pickGroundTileOnly(){this.raycaster.setFromCamera(this.pointer,this.camera);const e=this.raycaster.intersectObjects(this.tileMeshes,!1);if(e.length>0){const{tileX:t,tileZ:n}=e[0].object.userData;if(typeof t=="number"&&typeof n=="number")return{x:t,z:n}}return null}updateFacingArrowHighlights(){for(const e of this.facingArrowGroup.children){const t=e.userData.facingArrow,n=e,s=n.material;t===this.hoveredFacingArrow?(s.color.setHex(16777215),n.scale.setScalar(1.3)):(s.color.setHex(16436245),n.scale.setScalar(1))}}showFacingArrows(e){if(this.facingArrowUnitId===e||(this.facingArrowUnitId=e,this.hoveredFacingArrow=null,this.clearAndDisposeGroup(this.facingArrowGroup),!e))return;const t=this.unitCoords.get(e);if(!t)return;const n=this.gridToWorld(t.x,t.z),s=this.tileTopY.get(`${t.x},${t.z}`)??.5,a=[{facing:0,dx:0,dz:-.95,rotY:Math.PI},{facing:1,dx:.95,dz:0,rotY:Math.PI*.5},{facing:2,dx:0,dz:.95,rotY:0},{facing:3,dx:-.95,dz:0,rotY:-Math.PI*.5}];for(const r of a){const o=new Pn(.24,.44,4);o.rotateX(Math.PI/2);const l=new Ke({color:16436245,transparent:!0,opacity:.92}),c=new ae(o,l);c.position.set(n.x+r.dx,s+.18,n.z+r.dz),c.rotation.y=r.rotY,c.userData.facingArrow=r.facing,this.facingArrowGroup.add(c)}}rotateLeft(){this.setCameraAngle((this.angleIndex+3)%4)}rotateRight(){this.setCameraAngle((this.angleIndex+1)%4)}setCameraAngle(e){var a;const t=(e%4+4)%4;if(t===this.angleIndex&&this.yawAnimProgress>=1)return;this.angleIndex=t,this.animStartYaw=this.currentYaw;let s=hr[t]-this.animStartYaw;for(;s>Math.PI;)s-=Math.PI*2;for(;s<-Math.PI;)s+=Math.PI*2;this.animTargetYaw=this.animStartYaw+s,this.yawAnimProgress=0,this.backdropEl.style.backgroundPosition=`${20+this.angleIndex*20}% 50%`,(a=this.onCameraAngleChange)==null||a.call(this,this.angleIndex)}getCameraAngle(){return this.angleIndex}updateCameraTransform(){const t=Hi.degToRad(L1),n=Math.cos(t)*28,s=Math.sin(t)*28+1.5,a=this.panX+Math.sin(this.currentYaw)*n,r=this.panZ+Math.cos(this.currentYaw)*n;this.camera.position.set(a,s,r),this.camera.lookAt(this.panX,1,this.panZ)}gridToWorld(e,t){var a,r;const n=((a=this.currentMap)==null?void 0:a.width)??10,s=((r=this.currentMap)==null?void 0:r.depth)??10;return{x:(e-(n-1)/2)*wt,z:(t-(s-1)/2)*wt}}clearAndDisposeGroup(e){for(;e.children.length>0;){const t=e.children[0];e.remove(t),t.traverse(n=>{n.geometry&&n.geometry.dispose();const s=n.material;Array.isArray(s)?s.forEach(a=>a.dispose()):s&&s.dispose()})}}loadMap(e){this.currentMap=e,this.tileTopY.clear(),this.tileMeshes=[],this.clearAndDisposeGroup(this.mapGroup),this.clearAndDisposeGroup(this.decorGroup),this.clearAndDisposeGroup(this.wildlifeGroup),this.swayProps=[],this.birds=[],this.butterflies=[],this.critters=[],this.fireflyPoints=null,this.fireflyBaseY=null,this.rainPoints=null,this.setHighlights([]);const t=e.name.includes("大聖堂")||e.name.includes("聖城")||e.id.includes("cathedral")?"cathedral":e.name.includes("星骸")||e.name.includes("神偶")||e.id.includes("astral")?"astral_citadel":e.id.includes("crystal")||e.name.includes("峽谷")||e.name.includes("機晶")?"crystal_canyon":"rainy_bridge";this.currentStageTheme=t;const n=t==="crystal_canyon"?"snowfall":t==="astral_citadel"?"thunderstorm":"sunny_breeze";for(const s of e.tiles){const a=this.gridToWorld(s.x,s.z),r=this.buildTileMesh(s,a.x,a.z);this.tileTopY.set(`${s.x},${s.z}`,r)}this.buildChasmMist(e,t),this.populateScenery(e,t),this.populateWildlifeAndWeather(e,t),this.setWeather(n)}getWeather(){return this.currentWeather}createBrightSkyBackdrop(e){const t=document.createElement("canvas");t.width=512,t.height=288;const n=t.getContext("2d"),s=n.createLinearGradient(0,0,0,288);e==="snowfall"?(s.addColorStop(0,"#4c8fd6"),s.addColorStop(.48,"#93c8f4"),s.addColorStop(.82,"#dceeff"),s.addColorStop(1,"#c4dcf2")):(s.addColorStop(0,"#1d86e8"),s.addColorStop(.42,"#5ec2ff"),s.addColorStop(.76,"#bde8ff"),s.addColorStop(1,"#fff3cf")),n.fillStyle=s,n.fillRect(0,0,512,288);const a=n.createRadialGradient(96,46,8,96,46,175);a.addColorStop(0,"rgba(255, 252, 224, 0.72)"),a.addColorStop(.35,"rgba(255, 244, 194, 0.28)"),a.addColorStop(1,"rgba(255, 240, 178, 0)"),n.fillStyle=a,n.fillRect(0,0,512,288);const r=n.createLinearGradient(0,150,0,288);return r.addColorStop(0,"rgba(255, 255, 255, 0)"),r.addColorStop(.65,e==="snowfall"?"rgba(235, 246, 255, 0.36)":"rgba(255, 248, 222, 0.32)"),r.addColorStop(1,e==="snowfall"?"rgba(205, 226, 244, 0.55)":"rgba(182, 224, 198, 0.38)"),n.fillStyle=r,n.fillRect(0,150,512,138),n.fillStyle=e==="snowfall"?"rgba(136, 175, 214, 0.65)":"rgba(92, 160, 188, 0.52)",n.beginPath(),n.moveTo(0,226),n.lineTo(74,152),n.lineTo(148,194),n.lineTo(246,142),n.lineTo(342,190),n.lineTo(432,148),n.lineTo(512,198),n.lineTo(512,288),n.lineTo(0,288),n.closePath(),n.fill(),n.fillStyle=e==="snowfall"?"rgba(176, 206, 232, 0.72)":"rgba(104, 172, 128, 0.45)",n.beginPath(),n.moveTo(0,248),n.lineTo(118,202),n.lineTo(222,232),n.lineTo(356,198),n.lineTo(476,226),n.lineTo(512,214),n.lineTo(512,288),n.lineTo(0,288),n.closePath(),n.fill(),t.toDataURL("image/png")}buildSunbeamTexture(){const e=document.createElement("canvas");e.width=128,e.height=256;const t=e.getContext("2d"),n=t.createLinearGradient(0,0,0,256);n.addColorStop(0,"rgba(255, 248, 200, 0.0)"),n.addColorStop(.18,"rgba(255, 246, 192, 0.48)"),n.addColorStop(.65,"rgba(255, 236, 165, 0.24)"),n.addColorStop(1,"rgba(255, 236, 165, 0.0)"),t.fillStyle=n;const s=t.createLinearGradient(0,0,128,0);s.addColorStop(0,"rgba(255,255,255,0)"),s.addColorStop(.35,"rgba(255,255,255,1)"),s.addColorStop(.65,"rgba(255,255,255,1)"),s.addColorStop(1,"rgba(255,255,255,0)"),t.fillRect(0,0,128,256),t.globalCompositeOperation="destination-in",t.fillStyle=s,t.fillRect(0,0,128,256);const a=new Dn(e);return a.colorSpace=Pt,a}buildWindRibbonTexture(){const e=document.createElement("canvas");e.width=256,e.height=64;const t=e.getContext("2d");t.clearRect(0,0,256,64);const n=t.createLinearGradient(0,32,256,32);n.addColorStop(0,"rgba(255,255,255,0)"),n.addColorStop(.28,"rgba(235, 250, 255, 0.78)"),n.addColorStop(.7,"rgba(255, 255, 255, 0.55)"),n.addColorStop(1,"rgba(255,255,255,0)"),t.strokeStyle=n,t.lineWidth=5,t.lineCap="round",t.beginPath(),t.moveTo(8,38),t.bezierCurveTo(74,14,152,50,246,22),t.stroke(),t.lineWidth=2.5,t.beginPath(),t.moveTo(28,46),t.bezierCurveTo(96,24,168,54,232,34),t.stroke();const s=new Dn(e);return s.colorSpace=Pt,s}setWeather(e){this.currentWeather=e,this.clearAndDisposeGroup(this.weatherGroup),this.sunbeams=[],this.windRibbons=[],this.snowPoints=null,this.leafPoints=null,this.rainPoints=null,this.lightningBolt=null,this.lightningFlash=0;const t=this.currentStageTheme,n=ko();let s=t==="crystal_canyon"?"./assets/maps/stage_crystal_canyon_backdrop.jpg":t==="cathedral"?"./assets/maps/stage_cathedral_backdrop.jpg":t==="astral_citadel"?"./assets/maps/stage_astral_citadel_backdrop.jpg":"./assets/maps/stage0_backdrop.jpg";e==="sunny_breeze"?(this.hemiLight.color.setHex(12314367),this.hemiLight.groundColor.setHex(7247958),this.hemiLight.intensity=1.42,this.dirLight.color.setHex(16775646),this.baseDirIntensity=1.92,this.dirLight.intensity=this.baseDirIntensity,this.rimLight.color.setHex(8968447),this.rimLight.intensity=.6,this.sceneSpriteAmbient=16777215,this.scene.fog=new ji(12904703,.0055),this.hd2dPost.setProfile(t),t==="rainy_bridge"&&(s=this.createBrightSkyBackdrop("sunny_breeze"))):e==="snowfall"?(this.hemiLight.color.setHex(14085887),this.hemiLight.groundColor.setHex(8166584),this.hemiLight.intensity=1.38,this.dirLight.color.setHex(15923711),this.baseDirIntensity=1.65,this.dirLight.intensity=this.baseDirIntensity,this.rimLight.color.setHex(12248829),this.rimLight.intensity=.65,this.sceneSpriteAmbient=16054783,this.scene.fog=new ji(14085375,.0085),this.hd2dPost.setProfile("snowfall"),t==="rainy_bridge"&&(s=this.createBrightSkyBackdrop("snowfall"))):e==="thunderstorm"?(this.hemiLight.color.setHex(9414868),this.hemiLight.groundColor.setHex(2635080),this.hemiLight.intensity=1.05,this.dirLight.color.setHex(14215423),this.baseDirIntensity=1.28,this.dirLight.intensity=this.baseDirIntensity,this.rimLight.color.setHex(6333946),this.rimLight.intensity=.72,this.sceneSpriteAmbient=14477562,this.scene.fog=new ji(1450552,.011),this.hd2dPost.setProfile("thunderstorm")):(this.hemiLight.color.setHex(11060968),this.hemiLight.groundColor.setHex(3821148),this.hemiLight.intensity=1.18,this.dirLight.color.setHex(15266559),this.baseDirIntensity=1.48,this.dirLight.intensity=this.baseDirIntensity,this.rimLight.color.setHex(8246268),this.rimLight.intensity=.62,this.sceneSpriteAmbient=15397631,this.scene.fog=new ji(1912132,.009),this.hd2dPost.setProfile(t)),this.backdropEl.style.backgroundImage=`url("${s}")`,this.backdropEl.style.backgroundPosition=`${20+this.angleIndex*20}% 50%`;const a=new Image;a.onload=()=>{this.bgTexture&&this.bgTexture.dispose();const r=new Xt(a);r.colorSpace=Pt,r.needsUpdate=!0,this.bgTexture=r,this.scene.background=r},a.src=s;for(const[r,o]of this.unitRigs.entries()){const l=this.unitStates.get(r);l&&Co(o,l,this.sceneSpriteAmbient)}if(e==="sunny_breeze"){const r=this.buildSunbeamTexture();[[-4.5,5.2,-3,.24],[-.8,5.8,-.5,.28],[3.2,5.4,2.2,.22],[6,5,-2.5,.19]].forEach(([f,p,_,g],m)=>{const y=new Ke({map:r,color:16774594,transparent:!0,opacity:g,depthWrite:!1,blending:dt,side:ot}),x=new ae(new Vt(3.8,16.5),y);x.position.set(f,p,_),x.rotation.z=-.44,x.rotation.y=Math.PI*.25,this.weatherGroup.add(x),this.sunbeams.push({mesh:x,baseOpacity:g,phase:m*1.4})});const l=this.buildWindRibbonTexture();for(let f=0;f<4;f++){const p=new Ke({map:l,color:16777215,transparent:!0,opacity:.48,depthWrite:!1,blending:dt,side:ot}),_=new ae(new Vt(4.6,1),p),g=1.6+f*.95,m=-5.5+f*3.8;_.position.set(-14+f*7,g,m),_.rotation.x=-.35,this.weatherGroup.add(_),this.windRibbons.push({mesh:_,speed:5.2+f*.85,baseZ:m,baseY:g,phase:f*1.7})}const c=26,d=new Float32Array(c*3);for(let f=0;f<c;f++)d[f*3]=(Math.random()-.5)*20,d[f*3+1]=1+Math.random()*6.5,d[f*3+2]=(Math.random()-.5)*20;const h=new St;h.setAttribute("position",new Nt(d,3));const u=new Vn({map:n,color:14285213,size:.28,transparent:!0,opacity:.88,depthWrite:!1});this.leafPoints=new ii(h,u),this.weatherGroup.add(this.leafPoints)}if(e==="rain_storm"||e==="thunderstorm"){const r=e==="thunderstorm"?180:115,o=new Float32Array(r*3);for(let d=0;d<r;d++)o[d*3]=(Math.random()-.5)*24,o[d*3+1]=Math.random()*14,o[d*3+2]=(Math.random()-.5)*24;const l=new St;l.setAttribute("position",new Nt(o,3));const c=new Vn({map:n,color:14412542,size:e==="thunderstorm"?.22:.18,transparent:!0,opacity:.62,depthWrite:!1});if(this.rainPoints=new ii(l,c),this.weatherGroup.add(this.rainPoints),e==="thunderstorm"){const d=this.buildWindRibbonTexture();for(let p=0;p<3;p++){const _=new Ke({map:d,color:12248829,transparent:!0,opacity:.42,depthWrite:!1,blending:dt,side:ot}),g=new ae(new Vt(5.2,1.1),_),m=2+p*1.2,y=-4+p*4;g.position.set(-14+p*8,m,y),g.rotation.x=-.35,this.weatherGroup.add(g),this.windRibbons.push({mesh:g,speed:8.5+p*1.2,baseZ:y,baseY:m,phase:p*2.1})}const h=[new P(-4,15,-11),new P(-3.1,11.8,-11),new P(-4.4,9.2,-11),new P(-2.6,6.4,-11),new P(-3.8,3.2,-11),new P(-2.2,.5,-11)],u=new St().setFromPoints(h),f=new El({color:14742270,transparent:!0,opacity:0});this.lightningBolt=new tu(u,f),this.weatherGroup.add(this.lightningBolt),this.lightningTimer=1.6}}if(e==="snowfall"){const o=new Float32Array(570);for(let d=0;d<190;d++)o[d*3]=(Math.random()-.5)*24,o[d*3+1]=Math.random()*14,o[d*3+2]=(Math.random()-.5)*24;const l=new St;l.setAttribute("position",new Nt(o,3));const c=new Vn({map:n,color:16777215,size:.34,transparent:!0,opacity:.92,depthWrite:!1});this.snowPoints=new ii(l,c),this.weatherGroup.add(this.snowPoints)}}getChasmMistTexture(){if(this.chasmMistTex)return this.chasmMistTex;const e=document.createElement("canvas");e.width=256,e.height=256;const t=e.getContext("2d");t.clearRect(0,0,256,256);const n=[[64,70,68,.24],[172,62,74,.2],[120,140,86,.28],[215,175,62,.22],[42,196,66,.22],[148,224,58,.18]];for(const[a,r,o,l]of n){const c=t.createRadialGradient(a,r,4,a,r,o);c.addColorStop(0,`rgba(210, 228, 255, ${l})`),c.addColorStop(.55,`rgba(164, 192, 232, ${l*.45})`),c.addColorStop(1,"rgba(130, 160, 210, 0)"),t.fillStyle=c,t.beginPath(),t.arc(a,r,o,0,Math.PI*2),t.fill()}const s=new Dn(e);return s.wrapS=es,s.wrapT=es,s.repeat.set(3,1.2),s.colorSpace=Pt,this.chasmMistTex=s,s}buildChasmMist(e,t){const n=e.tiles.filter(g=>g.terrain==="chasm");if(n.length===0)return;let s=1/0,a=-1/0,r=1/0,o=-1/0;for(const g of n){const m=this.gridToWorld(g.x,g.z);m.x<s&&(s=m.x),m.x>a&&(a=m.x),m.z<r&&(r=m.z),m.z>o&&(o=m.z)}const l=a-s+wt,c=o-r+wt,d=(s+a)*.5,h=(r+o)*.5,u=t==="crystal_canyon"?6809849:t==="astral_citadel"?14202110:t==="cathedral"?16639626:9746664,f=this.getChasmMistTexture(),p=new ae(new Vt(l,c),new Ke({map:f,color:u,transparent:!0,opacity:.46,depthWrite:!1}));p.rotation.x=-Math.PI/2,p.position.set(d,-.35,h),this.mapGroup.add(p);const _=new ae(new Vt(l,c),new Ke({map:f,color:u,transparent:!0,opacity:.28,depthWrite:!1}));_.rotation.x=-Math.PI/2,_.position.set(d,-.95,h),this.mapGroup.add(_)}add3DOakTreeProp(e,t,n,s,a){const r=new it;r.position.set(e,t,n),r.rotation.y=s%16*.4;const o=.88+s%5*.06;r.scale.setScalar(o);const l=a?Mn("bridge").top:Cn("bridge").top,c=a?Mn("grass").top:Cn("grass").top,d=new ct({map:l,color:10255200,roughness:.92}),h=new ct({map:c,color:8300162,roughness:.9}),u=new ct({map:c,color:10273944,roughness:.86}),f=new ct({map:c,color:12443826,roughness:.82}),p=new ae(new Dt(.11,.2,.24,7),d);p.position.y=.12;const _=new ae(new Dt(.08,.12,.72,7),d);_.position.y=.56,_.rotation.z=.05;const g=new ae(new Dt(.045,.07,.42,6),d);g.position.set(-.14,.88,.04),g.rotation.z=.58;const m=new ae(new Dt(.04,.065,.38,6),d);m.position.set(.15,.84,-.05),m.rotation.z=-.52,r.add(p,_,g,m);const y=[[0,1.18,0,.42,.34,.4,h],[-.3,1.08,.14,.3,.26,.28,h],[.32,1.06,-.1,.29,.25,.29,u],[-.14,1.32,-.16,.31,.26,.3,u],[.18,1.28,.18,.28,.24,.27,u],[-.04,1.48,.04,.27,.22,.26,f]];for(const[x,v,C,E,A,R,M]of y){const b=new ae(new pa(1,1),M);b.scale.set(E,A,R),b.position.set(x,v,C),b.rotation.set(x*2,C*3,v),r.add(b)}r.traverse(x=>{x.isMesh&&(x.castShadow=!0,x.receiveShadow=!0)}),this.decorGroup.add(r)}add3DPineTreeProp(e,t,n,s,a){const r=new it;r.position.set(e,t,n),r.rotation.y=s%14*.45;const o=.86+s%5*.07;r.scale.setScalar(o);const l=a?Mn("bridge").top:Cn("bridge").top,c=a?Mn("grass").top:Cn("grass").top,d=new ct({map:l,color:9400150,roughness:.92}),h=new ct({map:c,color:7248258,roughness:.9}),u=new ct({map:c,color:9222299,roughness:.86}),f=new ct({map:c,color:11523768,roughness:.82}),p=new ae(new Dt(.055,.12,.72,7),d);p.position.y=.36,r.add(p);const _=[[.64,.46,.42,h],[.92,.39,.38,h],[1.18,.32,.35,u],[1.42,.24,.32,u],[1.64,.15,.28,f]];for(let g=0;g<_.length;g++){const[m,y,x,v]=_[g],C=new ae(new Pn(y,x,7),v);C.position.set((g%2===0?1:-1)*.02,m,(g%3===0?-1:1)*.015),C.rotation.y=g*.85,C.rotation.z=(g%2===0?1:-1)*.03,r.add(C)}r.traverse(g=>{g.isMesh&&(g.castShadow=!0,g.receiveShadow=!0)}),this.decorGroup.add(r)}add3DFlowerClusterProp(e,t,n,s,a,r){const o=new it;o.position.set(e,t,n),o.rotation.y=a%10*.62;const l=r?Mn("grass").top:Cn("grass").top,c=new ct({map:l,color:9747087,roughness:.9}),d=new ae(new pa(.16,1),c);d.scale.set(1.15,.55,1.05),d.position.set(0,.07,0);const h=new ae(new pa(.11,1),c);if(h.scale.set(1.1,.6,1),h.position.set(.14,.05,.08),o.add(d,h),s!==null){const u=new ct({color:s,emissive:s,emissiveIntensity:.25,roughness:.6}),f=[[-.05,.15,.02],[.06,.14,-.05],[.14,.11,.09],[-.08,.12,-.06]];for(const[p,_,g]of f){const m=new ae(new ma(.036,0),u);m.position.set(p,_,g),o.add(m)}}o.traverse(u=>{u.isMesh&&(u.castShadow=!0,u.receiveShadow=!0)}),this.decorGroup.add(o)}add3DBarrelCrateProp(e,t,n,s,a){const r=new it;r.position.set(e,t,n),r.rotation.y=s%8*.78;const o=a?Mn("bridge").top:Cn("bridge").top,l=new ct({map:o,color:10912610,roughness:.85}),c=new ct({color:2435892,roughness:.45,metalness:.7}),d=new ae(new Dt(.13,.12,.34,8),l);d.position.set(-.1,.17,0);const h=new ae(new Dt(.136,.136,.03,8),c);h.position.set(-.1,.26,0);const u=new ae(new Dt(.132,.132,.03,8),c);u.position.set(-.1,.09,0);const f=new ae(new ft(.24,.24,.24),l);f.position.set(.14,.12,.06),f.rotation.y=.25,r.add(d,h,u,f),r.traverse(p=>{p.isMesh&&(p.castShadow=!0,p.receiveShadow=!0)}),this.decorGroup.add(r)}add3DLanternProp(e,t,n,s,a=!0){const r=new it;r.position.set(e,t,n);const o=a?Mn("stone").top:Cn("stone").top,l=new ct({map:o,color:10134709,roughness:.88,metalness:.05}),c=new ct({color:2041134,roughness:.46,metalness:.74}),d=new ct({color:10912578,roughness:.4,metalness:.68}),h=new ct({color:16771240,emissive:16754470,emissiveIntensity:2,roughness:.18}),u=new ae(new ft(.16,.22,wt*.94),l);u.position.set(0,.11,0);const f=new ae(new ft(.26,.38,.26),l);f.position.set(0,.19,0);const p=new ae(new ft(.3,.07,.3),l);p.position.set(0,.41,0);const _=new ae(new Dt(.08,.11,.1,6),c);_.position.y=.49;const g=new ae(new Dt(.032,.045,.74,6),c);g.position.y=.88;const m=new ae(new ft(.26,.038,.038),c);m.position.set(s*.11,1.24,0);const y=new ae(new ft(.16,.025,.025),c);y.position.set(s*.07,1.17,0),y.rotation.z=s*.65;const x=new ae(new Pn(.115,.11,6),d);x.position.set(s*.21,1.18,0);const v=new ae(new Dt(.078,.058,.19,6),h);v.position.set(s*.21,1.05,0);const C=new ae(new Pn(.062,.06,6),d);C.rotation.x=Math.PI,C.position.set(s*.21,.94,0),r.add(u,f,p,_,g,m,y,x,v,C),r.traverse(E=>{E.isMesh&&(E.castShadow=!0,E.receiveShadow=!0)}),this.decorGroup.add(r)}add3DRuinedMerlonProp(e,t,n,s){const a=new it;a.position.set(e,t,n);const r=s?Mn("stone").top:Cn("stone").top,o=new ct({map:r,color:9739950,roughness:.9,metalness:.04}),l=new ae(new ft(wt*.88,.34,.22),o);l.position.set(0,.17,-.62);const c=new ae(new ft(.38,.24,.24),o);c.position.set(-.42,.44,-.62);const d=new ae(new ft(.36,.18,.24),o);d.position.set(.42,.41,-.62),a.add(l,c,d),a.traverse(h=>{h.isMesh&&(h.castShadow=!0,h.receiveShadow=!0)}),this.decorGroup.add(a)}add3DMossyRockProp(e,t,n,s,a){const r=new it;r.position.set(e,t,n),r.rotation.y=s%12*.52;const o=a?Mn("stone").top:Cn("stone").top,l=new ct({map:o,color:10134450,roughness:.92,metalness:.04}),c=new ct({color:3692349,roughness:.95}),d=new ae(new fa(.22,0),l);d.scale.set(1.15,.72,.95),d.position.y=.13;const h=new ae(new fa(.13,0),l);h.position.set(.16,.08,.08);const u=new ae(new kr(.11,6,5),c);u.scale.set(1.3,.35,1.1),u.position.set(-.04,.24,.02),r.add(d,h,u),r.traverse(f=>{f.isMesh&&(f.castShadow=!0,f.receiveShadow=!0)}),this.decorGroup.add(r)}add3DCrystalProp(e,t,n,s){const a=new it;a.position.set(e,t,n),a.rotation.y=s%10*.62;const r=new ct({color:s%2===0?3718648:14239471,emissive:s%2===0?959977:10624175,emissiveIntensity:1.35,roughness:.18,metalness:.2,transparent:!0,opacity:.9}),o=new ct({color:2369590,roughness:.9}),l=new ae(new fa(.16,0),o);l.scale.set(1.2,.5,1.1),l.position.y=.06;const c=new ae(new Pn(.08,.46,5),r);c.position.set(0,.24,0),c.rotation.z=.08;const d=new ae(new Pn(.06,.32,5),r);d.position.set(.1,.16,.05),d.rotation.z=-.32;const h=new ae(new Pn(.055,.28,5),r);h.position.set(-.1,.14,-.04),h.rotation.z=.38,a.add(l,c,d,h),a.traverse(u=>{u.isMesh&&(u.castShadow=!0,u.receiveShadow=!0)}),this.decorGroup.add(a)}populateScenery(e,t){const n=(a,r)=>a===0||r===0||a===e.width-1||r===e.depth-1,s=t==="rainy_bridge";for(const a of e.tiles){const r=a.x*73856093^a.z*19349663,o=Math.abs(r)%100,l=this.gridToWorld(a.x,a.z),c=this.tileTopY.get(`${a.x},${a.z}`)??.5;if(a.terrain==="grass"&&n(a.x,a.z)&&o<44){const d=a.x===0?-.46:a.x===e.width-1?.46:o%2===0?-.42:.42,h=a.z===0?-.46:a.z===e.depth-1?.46:o%3===0?-.42:.42;o%2===0?this.add3DPineTreeProp(l.x+d,c,l.z+h,o,s):this.add3DOakTreeProp(l.x+d,c,l.z+h,o,s)}else if(a.terrain==="grass"&&o<32){const d=o%2===0?-.48:.48,h=o%3===0?-.48:.48,u=o<11?15913083:o<22?9356796:null;this.add3DFlowerClusterProp(l.x+d,c,l.z+h,u,o,s)}else if(a.terrain==="stone"&&a.z===0&&s)this.add3DRuinedMerlonProp(l.x,c,l.z,s);else if(a.terrain==="stone"&&a.z===7&&(a.x===2||a.x===7)&&s)this.add3DBarrelCrateProp(l.x+(a.x===7?-.42:.42),c,l.z+.42,o,s);else if(a.terrain==="stone"&&o<24){const d=o%2===0?-.46:.46,h=o%3===0?-.46:.46;this.add3DMossyRockProp(l.x+d,c,l.z+h,o,s)}else if(a.terrain==="bridge"&&t==="rainy_bridge"&&(a.x===4||a.x===5)){const d=a.x===4,h=d?-.66:.66;if(this.add3DLanternProp(l.x+h,c,l.z,d?1:-1,s),a.z%2===0){const u=new Hn(16758605,1.55,6.2,1.7);u.position.set(l.x+h,c+1.08,l.z),this.decorGroup.add(u)}}else if(a.terrain==="crystal"&&t==="crystal_canyon"&&o<45){const d=o%2===0?-.48:.48,h=o%3===0?-.48:.48;if(this.add3DCrystalProp(l.x+d,c,l.z+h,o),o<18){const u=o%2===0?3718648:15235577,f=new Hn(u,1.35,5.2,1.7);f.position.set(l.x+d,c+.55,l.z+h),this.decorGroup.add(f)}}}}populateWildlifeAndWeather(e,t){const n=ko(),s=Wd("bird");for(let a=0;a<3;a++){const r=new qi({map:s[0],transparent:!0,opacity:.72,alphaTest:.1}),o=new As(r);o.scale.set(.75,.75,1),this.wildlifeGroup.add(o),this.birds.push({sprite:o,textures:s,centerX:(a-1)*1.5,centerZ:(a-1)*1.2,radius:5.5+a*1.8,speed:.32+a*.07,angle:a*2.1,baseY:6.4+a*.7,phase:a*1.3})}if(t==="rainy_bridge"){const r=new Float32Array(42);this.fireflyBaseY=new Float32Array(14);for(let c=0;c<14;c++){r[c*3]=(Math.random()-.5)*e.width*wt*.9;const d=1.1+Math.random()*2.4;r[c*3+1]=d,this.fireflyBaseY[c]=d,r[c*3+2]=(Math.random()-.5)*e.depth*wt*.9}const o=new St;o.setAttribute("position",new Nt(r,3));const l=new Vn({map:n,color:16771235,size:.36,transparent:!0,opacity:.9,depthWrite:!1,blending:dt});this.fireflyPoints=new ii(o,l),this.wildlifeGroup.add(this.fireflyPoints)}else if(t==="cathedral"){const r=new Float32Array(54);this.fireflyBaseY=new Float32Array(18);for(let d=0;d<18;d++){r[d*3]=(Math.random()-.5)*e.width*wt*.85;const h=1+Math.random()*3.2;r[d*3+1]=h,this.fireflyBaseY[d]=h,r[d*3+2]=(Math.random()-.5)*e.depth*wt*.85}const o=new St;o.setAttribute("position",new Nt(r,3));const l=new Vn({map:n,color:16639626,size:.34,transparent:!0,opacity:.85,depthWrite:!1,blending:dt});this.fireflyPoints=new ii(o,l),this.wildlifeGroup.add(this.fireflyPoints);const c=[[-4.2,2.4,-3.2],[4.2,2.4,-3.2],[0,2.8,3.6]];for(const[d,h,u]of c){const f=new Hn(16096779,1.45,7.5,1.6);f.position.set(d,h,u),this.decorGroup.add(f)}}else if(t==="astral_citadel"){const r=new Float32Array(66);this.fireflyBaseY=new Float32Array(22);for(let d=0;d<22;d++){r[d*3]=(Math.random()-.5)*e.width*wt*.9;const h=.9+Math.random()*3.8;r[d*3+1]=h,this.fireflyBaseY[d]=h,r[d*3+2]=(Math.random()-.5)*e.depth*wt*.9}const o=new St;o.setAttribute("position",new Nt(r,3));const l=new Vn({map:n,color:15772668,size:.36,transparent:!0,opacity:.9,depthWrite:!1,blending:dt});this.fireflyPoints=new ii(o,l),this.wildlifeGroup.add(this.fireflyPoints);const c=[[12616956,-4,2.6,0],[16436245,0,3.4,-3.5],[12616956,4,2.6,2.5]];for(const[d,h,u,f]of c){const p=new Hn(d,1.5,8,1.6);p.position.set(h,u,f),this.decorGroup.add(p)}}else{const a=Wd("butterfly");for(let d=0;d<4;d++){const h=new qi({map:a[0],transparent:!0,alphaTest:.15}),u=new As(h);u.scale.set(.42,.42,1);const f=(Math.random()-.5)*e.width*wt*.7,p=1.6+Math.random()*2,_=(Math.random()-.5)*e.depth*wt*.7;u.position.set(f,p,_),this.wildlifeGroup.add(u),this.butterflies.push({sprite:u,textures:a,baseX:f,baseY:p,baseZ:_,phase:d*1.4})}const r=14,o=new Float32Array(r*3);this.fireflyBaseY=new Float32Array(r);for(let d=0;d<r;d++){o[d*3]=(Math.random()-.5)*e.width*wt*.85;const h=.8+Math.random()*3;o[d*3+1]=h,this.fireflyBaseY[d]=h,o[d*3+2]=(Math.random()-.5)*e.depth*wt*.85}const l=new St;l.setAttribute("position",new Nt(o,3));const c=new Vn({map:n,color:6809849,size:.34,transparent:!0,opacity:.85,depthWrite:!1,blending:dt});this.fireflyPoints=new ii(l,c),this.wildlifeGroup.add(this.fireflyPoints)}}buildTileMesh(e,t,n){const s=e.terrain!=="crystal"&&e.terrain!=="chasm",a=s?Mn(e.terrain):Cn(e.terrain),r=-1.65,o=e.terrain==="chasm"?.05:e.height*jd;if(e.terrain==="chasm"){const b=new ae(new ft(wt*.98,.2,wt*.98),new ct({map:a.top,color:1778744,roughness:.96}));return b.position.set(t,r-.1,n),b.userData={tileX:e.x,tileZ:e.z},this.mapGroup.add(b),this.tileMeshes.push(b),.05}const l=e.terrain==="wall"?1.2:0,c=o+l,d=Math.max(.6,c-r),h=e.terrain==="water",u=e.terrain==="crystal",f=Math.abs(e.x*73856093^e.z*19349663),p=e.terrain==="grass"||e.terrain==="stone"||e.terrain==="roof"?.94+f%14/100:1,_=e.terrain==="grass"?13628826:e.terrain==="stone"?16051160:e.terrain==="water"?8053503:e.terrain==="roof"?16177338:16777215,g=new $e(_).multiplyScalar(p),m=new ct({map:a.side,color:e.terrain==="roof"?15919836:s?14997955:16777215,vertexColors:!0,roughness:.86}),y=new ct({map:a.top,color:g,emissive:u?959977:0,emissiveIntensity:u?.25:0,transparent:h,opacity:h?.86:1,roughness:h?.22:.78}),x=new ft(wt*.985,d,wt*.985),v=x.getAttribute("position"),C=new Float32Array(v.count*3);for(let b=0;b<v.count;b++){const I=v.getY(b)>0,L=I?1:.34,U=I?1:.38,W=I?1:.48;C[b*3]=L,C[b*3+1]=U,C[b*3+2]=W}if(x.setAttribute("color",new Nt(C,3)),e.terrain==="grass"||e.terrain==="stone"){const b=e.x*7+e.z*13&3;if(b>0){const I=x.getAttribute("uv");for(let L=8;L<12;L++){let U=I.getX(L)-.5,W=I.getY(L)-.5;for(let Z=0;Z<b;Z++){const q=-W,se=U;U=q,W=se}I.setXY(L,U+.5,W+.5)}I.needsUpdate=!0}}const E=new ae(x,[m,m,y,m,m,m]),A=r+d/2;E.position.set(t,A,n),E.receiveShadow=!0,E.castShadow=!0,E.userData={tileX:e.x,tileZ:e.z},this.mapGroup.add(E),this.tileMeshes.push(E);const R=new Bv(new ft(wt*.985,.015,wt*.985)),M=new Mv(R,new El({color:725024,transparent:!0,opacity:.16}));if(M.position.set(t,c+.01,n),this.mapGroup.add(M),u){const b=new ae(new ma(.18,0),new ct({color:8246268,emissive:3718648,emissiveIntensity:.8,flatShading:!0}));b.position.set(t+.45,o+.22,n-.45),this.mapGroup.add(b)}return e.terrain==="roof"&&this.currentMap&&this.add3DBuildingDetails(this.currentMap,e,t,o,n),o}add3DBuildingDetails(e,t,n,s,a){const r=(_,g)=>_>=0&&g>=0&&_<e.width&&g<e.depth?e.tiles[g*e.width+_]:void 0,o=new ct({color:3876892,roughness:.85,metalness:.06}),l=new ct({color:5191206,roughness:.82}),c=new ct({color:16770723,emissive:16754219,emissiveIntensity:1.55,roughness:.25}),d=new ct({color:6778749,roughness:.92}),h=[{dx:0,dz:-1,rotY:Math.PI},{dx:0,dz:1,rotY:0},{dx:-1,dz:0,rotY:-Math.PI/2},{dx:1,dz:0,rotY:Math.PI/2}],u=wt*.5;let f=!1,p=!1;for(const _ of h){const g=r(t.x+_.dx,t.z+_.dz);if((g==null?void 0:g.terrain)==="roof"&&g.height===t.height)continue;_.dz===-1&&(f=!0),_.dx===-1&&(p=!0);const y=new it;y.position.set(n+_.dx*u,s,a+_.dz*u),y.rotation.y=_.rotY;const x=new ae(new ft(wt*1.06,.13,.18),o);x.position.set(0,-.04,.04),x.castShadow=!0,y.add(x);for(const C of[-.52,.52]){const E=new ae(new ft(.11,.22,.14),l);E.position.set(C,-.18,.01),y.add(E)}const v=g&&g.walkable?t.height-g.height:99;if(g&&g.walkable&&v>=1&&v<=2){const C=v*jd+.15,E=new it;E.position.set(0,-C*.5,.06);for(const R of[-.2,.2]){const M=new ae(new ft(.06,C,.06),l);M.position.set(R,0,0),E.add(M)}const A=Math.max(3,Math.floor(C/.22));for(let R=0;R<A;R++){const M=-C*.42+R/Math.max(1,A-1)*(C*.84),b=new ae(new ft(.42,.045,.045),o);b.position.set(0,M,.01),E.add(b)}y.add(E)}else if(!g||!g.walkable||t.height-g.height>=2){const E=new ae(new ft(.54,.62,.08),o);E.position.set(0,-.68,.01);const A=new ae(new Vt(.42,.48),c);A.position.set(0,-.68,.056);const R=new ae(new ft(.045,.5,.03),o);R.position.set(0,-.68,.055);const M=new ae(new ft(.44,.045,.03),o);M.position.set(0,-.68,.055);const b=new ae(new ft(.62,.08,.14),d);b.position.set(0,-.68-.34,.04),y.add(E,A,R,M,b)}this.decorGroup.add(y)}if(f&&p){const _=new it;_.position.set(n-.46,s,a-.46);const g=new ae(new ft(.32,.62,.32),d);g.position.y=.31,g.castShadow=!0;const m=new ae(new ft(.4,.1,.4),o);m.position.y=.65,_.add(g,m),this.decorGroup.add(_)}}setHighlights(e){for(;this.highlightGroup.children.length>0;)this.highlightGroup.remove(this.highlightGroup.children[0]);for(const t of e){const n=this.gridToWorld(t.x,t.z),s=this.tileTopY.get(`${t.x},${t.z}`)??.1,a=t.kind==="danger",r=new ae(new Vt(wt*(a?.92:.86),wt*(a?.92:.86)),new Ke({color:D1[t.kind],transparent:!0,opacity:a?.24:t.kind==="selected"?.55:.42,side:ot,depthWrite:!1}));r.rotation.x=-Math.PI/2,r.position.set(n.x,s+(a?.018:.025),n.z),this.highlightGroup.add(r)}}setPathPreview(e){if(this.clearAndDisposeGroup(this.pathPreviewGroup),e.length<2)return;const t=new Ke({color:16707722,transparent:!0,opacity:.92,depthWrite:!1}),n=new Ke({color:3718648,side:ot,transparent:!0,opacity:.85,depthWrite:!1});for(let s=1;s<e.length;s++){const a=e[s-1],r=e[s],o=this.gridToWorld(a.x,a.z),l=this.gridToWorld(r.x,r.z),c=(this.tileTopY.get(`${a.x},${a.z}`)??.5)+.09,d=(this.tileTopY.get(`${r.x},${r.z}`)??.5)+.09,h=l.x-o.x,u=l.z-o.z,f=Math.hypot(h,u),p=new ae(new ft(.18,.04,f),t);p.position.set((o.x+l.x)*.5,Math.max(c,d),(o.z+l.z)*.5),p.rotation.y=Math.atan2(h,u),this.pathPreviewGroup.add(p);const _=s===e.length-1,g=new ae(new ln(_?.24:.14,_?.38:.22,_?4:12),_?t:n);g.rotation.x=-Math.PI/2,_&&(g.rotation.z=Math.PI/4),g.position.set(l.x,d+.02,l.z),this.pathPreviewGroup.add(g)}}syncMapObjects(e){if(this.clearAndDisposeGroup(this.mapObjectGroup),!e||e.length===0)return;const t=Mn("bridge").top,n=new ct({map:t,color:10183732,roughness:.72}),s=new ct({color:16436245,emissive:14251782,emissiveIntensity:.65,metalness:.72,roughness:.28}),a=new ct({map:t,color:12138540,roughness:.78}),r=new ct({color:1975340,metalness:.7,roughness:.45}),o=new ct({color:16707722,emissive:16347926,emissiveIntensity:2});for(const l of e){const c=this.gridToWorld(l.x,l.z),d=this.tileTopY.get(`${l.x},${l.z}`)??.5;if(l.kind==="chest"){const h=new it;h.position.set(c.x,d,c.z);const u=new ae(new ft(.68,.36,.48),n);u.position.y=.18;const f=new ae(new ft(.72,.08,.52),s);f.position.y=.34;const p=new ae(new Dt(.24,.24,.68,8,1,!1,0,Math.PI),n);if(p.rotation.z=Math.PI/2,l.triggered)p.position.set(0,.42,-.24),p.rotation.x=-1.1;else{p.position.set(0,.36,0);const _=new ae(new ft(.12,.16,.08),s);_.position.set(0,.32,.25);const g=new ae(new ln(.42,.54,20),new Ke({color:16638023,side:ot,transparent:!0,opacity:.55,depthWrite:!1,blending:dt}));g.rotation.x=-Math.PI/2,g.position.y=.03,h.add(_,g)}h.add(u,f,p),h.traverse(_=>{_.isMesh&&(_.castShadow=!0,_.receiveShadow=!0)}),this.mapObjectGroup.add(h)}else if(l.kind==="barrel"&&!l.triggered){const h=new it;h.position.set(c.x,d,c.z);const u=new ae(new Dt(.28,.25,.66,10),a);u.position.y=.33;const f=new ae(new Dt(.295,.295,.06,10),r);f.position.y=.5;const p=new ae(new Dt(.285,.285,.06,10),r);p.position.y=.18;const _=new ae(new ma(.1,0),o);_.position.y=.74,h.add(u,f,p,_),h.traverse(g=>{g.isMesh&&(g.castShadow=!0,g.receiveShadow=!0)}),this.mapObjectGroup.add(h)}}}syncUnits(e,t){const n=new Set;for(const s of e){if(!s.alive)continue;n.add(s.id),this.unitCoords.set(s.id,{x:s.x,z:s.z}),this.unitStates.set(s.id,s);let a=this.unitRigs.get(s.id);if(a&&(a.currentJobId!==s.job||a.isFlying!==s.canFly)&&(this.unitGroup.remove(a.root),this.unitRigs.delete(s.id),a=void 0),!a){a=S1(s);const r=this.gridToWorld(s.x,s.z),o=this.tileTopY.get(`${s.x},${s.z}`)??.5;a.root.position.set(r.x,o,r.z),this.unitGroup.add(a.root),this.unitRigs.set(s.id,a)}C1(a,s),gu(a,s),Co(a,s,this.sceneSpriteAmbient),this.hoveredFacingArrow!==null&&s.id===this.facingArrowUnitId||(a.facingGroup.rotation.y=qd(s.facing)),a.activeRing.visible=s.id===t,a.shadowDisc.visible=!0,a.shadowDisc.scale.setScalar(s.canFly?1.12:.92),a.shadowDisc.material.opacity=s.canFly?.36:.48}for(const[s,a]of this.unitRigs.entries())n.has(s)||(this.unitGroup.remove(a.root),this.unitRigs.delete(s),this.unitCoords.delete(s),this.unitStates.delete(s))}playAttackLunge(e,t,n){const s=this.unitCoords.get(e),a=this.unitRigs.get(e),r=this.unitStates.get(e);if(a&&r&&ga(a,r,"attack",.28),!s)return;const o=Math.sign(t-s.x)*.45,l=Math.sign(n-s.z)*.45;if(this.lunges.push({unitId:e,dx:o,dz:l,age:0,duration:.24}),a){const d=(r==null?void 0:r.team)==="player"?9684477:16557477;for(let h=1;h<=2;h++){const u=new qi({map:a.spriteMaterial.map,color:d,transparent:!0,opacity:h===1?.46:.26,depthWrite:!1,blending:dt}),f=new As(u),p=new P;a.sprite.getWorldPosition(p),f.position.set(p.x-o*.28*h,p.y,p.z-l*.28*h),f.scale.copy(a.sprite.scale),this.fxGroup.add(f);const _=u.opacity;this.vfxList.push({obj:f,age:0,duration:.24+h*.07,onUpdate:g=>{u.opacity=Math.max(0,_*(1-g)),f.position.y+=.002}})}}}playChainAssistLink(e,t,n){const s=this.unitCoords.get(e);if(!s)return;this.playAttackLunge(e,t,n);const a=this.gridToWorld(s.x,s.z),r=(this.tileTopY.get(`${s.x},${s.z}`)??.5)+.95,o=this.gridToWorld(t,n),l=(this.tileTopY.get(`${t},${n}`)??.5)+.95,c=new P((a.x+o.x)*.5,Math.max(r,l)+.85,(a.z+o.z)*.5),d=new jl(new P(a.x,r,a.z),c,new P(o.x,l,o.z)),h=new ql(d,18,.065,8,!1),u=new Ke({color:16638023,transparent:!0,opacity:.95,depthWrite:!1,blending:dt}),f=new ae(h,u);this.fxGroup.add(f),this.spawnSparkSpray(o.x,l,o.z,16638023,18,1.05,.45),this.vfxList.push({obj:f,age:0,duration:.42,onUpdate:p=>{u.opacity=Math.max(0,.95*(1-p))}})}getMagicCircleTexture(){if(this.magicCircleTex)return this.magicCircleTex;const e=document.createElement("canvas");e.width=256,e.height=256;const t=e.getContext("2d"),n=128,s=128;t.clearRect(0,0,256,256);const a=t.createRadialGradient(n,s,12,n,s,122);a.addColorStop(0,"rgba(255,255,255,0.45)"),a.addColorStop(.55,"rgba(255,255,255,0.16)"),a.addColorStop(1,"rgba(255,255,255,0)"),t.fillStyle=a,t.beginPath(),t.arc(n,s,122,0,Math.PI*2),t.fill(),t.strokeStyle="rgba(255,255,255,0.95)",t.lineWidth=4,t.beginPath(),t.arc(n,s,114,0,Math.PI*2),t.stroke(),t.lineWidth=2,t.beginPath(),t.arc(n,s,98,0,Math.PI*2),t.stroke(),t.beginPath(),t.arc(n,s,52,0,Math.PI*2),t.stroke();for(let o=0;o<2;o++){t.beginPath();for(let l=0;l<=3;l++){const c=l*Math.PI*2/3+o*Math.PI/3,d=n+Math.cos(c)*96,h=s+Math.sin(c)*96;l===0?t.moveTo(d,h):t.lineTo(d,h)}t.stroke()}for(let o=0;o<24;o++){const l=o/24*Math.PI*2;t.beginPath(),t.moveTo(n+Math.cos(l)*100,s+Math.sin(l)*100),t.lineTo(n+Math.cos(l)*112,s+Math.sin(l)*112),t.stroke()}const r=new Dn(e);return r.colorSpace=Pt,this.magicCircleTex=r,r}spawnSparkSpray(e,t,n,s,a=24,r=1,o=.55){const l=new Float32Array(a*3),c=new Float32Array(a*3);for(let f=0;f<a;f++){l[f*3]=e,l[f*3+1]=t,l[f*3+2]=n;const p=Math.random()*Math.PI*2,_=(1.6+Math.random()*2.8)*r;c[f*3]=Math.cos(p)*_,c[f*3+1]=(1.4+Math.random()*3)*r,c[f*3+2]=Math.sin(p)*_}const d=new St;d.setAttribute("position",new Nt(l,3));const h=new Vn({map:ko(),color:s,size:.34*Math.min(1.4,r),transparent:!0,opacity:1,depthWrite:!1,blending:dt}),u=new ii(d,h);this.fxGroup.add(u),this.bursts.push({points:u,velocities:c,age:0,duration:o})}playCastAnimation(e,t){const n=this.unitRigs.get(e),s=this.unitStates.get(e),a=this.unitCoords.get(e);if(n&&s&&ga(n,s,"cast",.44),!a)return;const r=this.gridToWorld(a.x,a.z),o=this.tileTopY.get(`${a.x},${a.z}`)??.5,l=new it;l.position.set(r.x,o+.06,r.z);const c=new ae(new Vt(2.15,2.15),new Ke({map:this.getMagicCircleTexture(),color:t,side:ot,transparent:!0,opacity:.95,depthWrite:!1,blending:dt}));c.rotation.x=-Math.PI/2;const d=new ae(new Dt(.65,.78,2.4,16,1,!0),new Ke({color:t,side:ot,transparent:!0,opacity:.38,depthWrite:!1,blending:dt}));d.position.y=1.2;const h=new Hn(t,2.8,7,1.5);h.position.y=1.1,l.add(c,d,h),this.fxGroup.add(l),this.spawnSparkSpray(r.x,o+.25,r.z,t,16,.75,.48),this.vfxList.push({obj:l,age:0,duration:.48,onUpdate:u=>{c.rotation.z=u*Math.PI*2.2,d.rotation.y=-u*Math.PI*2.5;const f=.65+Math.sin(u*Math.PI)*.55;c.scale.set(f,f,1),d.scale.set(1-u*.25,.6+u*.8,1-u*.25),c.material.opacity=Math.max(0,1-u*.85),d.material.opacity=Math.max(0,.42*(1-u)),h.intensity=2.8*(1-u)}})}playAttackVfx(e,t,n,s,a,r,o=!1){const l=this.gridToWorld(t,n),c=(this.tileTopY.get(`${t},${n}`)??.5)+.85,d=this.gridToWorld(s,a),h=this.tileTopY.get(`${s},${a}`)??.5,u=h+.85,f=o?1.55:1;if(e==="arrow"){const C=new it,E=new ae(new Pn(.11,.85,6),new Ke({color:16777215})),A=new ae(new Dt(.04,.14,1.35,6),new Ke({color:r,transparent:!0,opacity:.82,blending:dt,depthWrite:!1}));A.position.y=-.75,C.add(E,A),C.position.set(l.x,c,l.z);const R=new P(d.x-l.x,u-c,d.z-l.z);R.lengthSq()>.001&&C.quaternion.setFromUnitVectors(new P(0,1,0),R.clone().normalize()),this.fxGroup.add(C),this.vfxList.push({obj:C,age:0,duration:.22,onUpdate:M=>{C.position.lerpVectors(new P(l.x,c,l.z),new P(d.x,u,d.z),M),C.position.y+=Math.sin(M*Math.PI)*.85,M>.92&&this.spawnSparkSpray(d.x,u,d.z,r,o?28:14,f,.42)}});return}if(e==="slash"||e==="heavy_slash"){const C=e==="heavy_slash"||o,E=new it;E.position.set(d.x,u+.1,d.z);const A=new ae(new ln(.45*f,(C?1.15:.88)*f,22,1,0,Math.PI*1.3),new Ke({color:r,side:ot,transparent:!0,opacity:.98,depthWrite:!1,blending:dt}));A.rotation.x=-Math.PI/3;const R=new ae(new ln(.62*f,(C?.92:.76)*f,22,1,0,Math.PI*1.25),new Ke({color:16777215,side:ot,transparent:!0,opacity:.95,depthWrite:!1,blending:dt}));R.rotation.x=-Math.PI/3,E.add(A,R);let M=null;C&&(M=new ae(new ln(.55*f,1.22*f,22,1,0,Math.PI*1.25),new Ke({color:16707722,side:ot,transparent:!0,opacity:.92,depthWrite:!1,blending:dt})),M.rotation.x=Math.PI/3,M.rotation.y=Math.PI/4,E.add(M));const b=new Hn(r,C?4.2:2.5,8,1.4);E.add(b),this.fxGroup.add(E),this.spawnSparkSpray(d.x,u,d.z,r,C?32:16,C?1.35:.95,.48),this.vfxList.push({obj:E,age:0,duration:C?.34:.25,onUpdate:I=>{A.rotation.z=-1.6+I*3.8,R.rotation.z=-1.5+I*3.8,M&&(M.rotation.z=1.6-I*3.6);const L=.78+I*.75;E.scale.set(L,L,L),A.material.opacity=Math.max(0,1-I*1.05),R.material.opacity=Math.max(0,1-I*1.2),M&&(M.material.opacity=Math.max(0,1-I)),b.intensity=(C?4.2:2.5)*Math.max(0,1-I*1.3)}});return}if(e==="fire"){const C=new it;C.position.set(d.x,h+.08,d.z);const E=new ae(new Vt(2.6*f,2.6*f),new Ke({map:this.getMagicCircleTexture(),color:16347926,side:ot,transparent:!0,opacity:.9,depthWrite:!1,blending:dt}));E.rotation.x=-Math.PI/2;const A=new ae(new kr(.55*f,14,10),new Ke({color:16707722,transparent:!0,opacity:.95,depthWrite:!1,blending:dt}));A.position.y=.75;const R=new ae(new Dt(.45*f,1.15*f,3.8*f,16,1,!0),new Ke({color:16347926,side:ot,transparent:!0,opacity:.85,depthWrite:!1,blending:dt}));R.position.y=1.9*f;const M=new ae(new ln(.4,.85,28),new Ke({color:16498468,side:ot,transparent:!0,opacity:.95,depthWrite:!1,blending:dt}));M.rotation.x=-Math.PI/2,M.position.y=.14;const b=new Hn(16742938,5*f,11,1.4);b.position.y=1.5,C.add(E,A,R,M,b),this.fxGroup.add(C),this.spawnSparkSpray(d.x,u,d.z,16486972,o?44:28,1.35*f,.7),this.shakeTimer=Math.max(this.shakeTimer,o?.36:.22),this.shakeIntensity=Math.max(this.shakeIntensity,o?.28:.16),this.vfxList.push({obj:C,age:0,duration:o?.56:.42,onUpdate:I=>{E.rotation.z=I*Math.PI*2.5,R.rotation.y=-I*Math.PI*4;const L=.6+I*2.4;A.scale.setScalar(L),M.scale.setScalar(.7+I*3.4*f),R.scale.set(1+I*.65,.5+I*.95,1+I*.65),E.material.opacity=Math.max(0,.95*(1-I)),A.material.opacity=Math.max(0,1-I*1.15),R.material.opacity=Math.max(0,.9*(1-I)),M.material.opacity=Math.max(0,1-I),b.intensity=5*f*Math.max(0,1-I)}});return}if(e==="heal"||e==="buff"){const C=e==="heal"?4906624:3718648,E=new it;E.position.set(d.x,h+.08,d.z);const A=new ae(new Vt(2.1,2.1),new Ke({map:this.getMagicCircleTexture(),color:C,side:ot,transparent:!0,opacity:.92,depthWrite:!1,blending:dt}));A.rotation.x=-Math.PI/2;const R=new ae(new Dt(.5,.65,3,18,1,!0),new Ke({color:C,side:ot,transparent:!0,opacity:.72,depthWrite:!1,blending:dt}));R.position.y=1.5;const M=new ae(new ln(.55,.78,24),new Ke({color:16707722,side:ot,transparent:!0,opacity:.9,depthWrite:!1,blending:dt}));M.rotation.x=-Math.PI/2;const b=new Hn(C,3,8,1.5);b.position.y=1.4,E.add(A,R,M,b),this.fxGroup.add(E),this.spawnSparkSpray(d.x,h+.3,d.z,C,22,.9,.65),this.vfxList.push({obj:E,age:0,duration:.48,onUpdate:I=>{A.rotation.z=I*Math.PI*2,R.rotation.y=I*Math.PI*2.5,M.position.y=I*2.4,M.scale.setScalar(.8+Math.sin(I*Math.PI)*.5),R.scale.set(1-I*.3,.7+I*.6,1-I*.3),A.material.opacity=Math.max(0,.95*(1-I)),R.material.opacity=Math.max(0,.75*(1-I)),M.material.opacity=Math.max(0,1-I),b.intensity=3*(1-I)}});return}const p=new it;p.position.set(d.x,h+.08,d.z);const _=(e==="summon"?1.25:.72)*f,g=new ae(new Vt(_*3.6,_*3.6),new Ke({map:this.getMagicCircleTexture(),color:r,side:ot,transparent:!0,opacity:.96,depthWrite:!1,blending:dt}));g.rotation.x=-Math.PI/2;const m=new ae(new Dt(_*.55,_*1.15,7.5,20,1,!0),new Ke({color:r,side:ot,transparent:!0,opacity:.78,depthWrite:!1,blending:dt}));m.position.y=3.75;const y=new ae(new Dt(_*.22,_*.45,7.5,14,1,!0),new Ke({color:16777215,side:ot,transparent:!0,opacity:.92,depthWrite:!1,blending:dt}));y.position.y=3.75;const x=new ae(new ln(_*.85,_*1.35,28),new Ke({color:16707722,side:ot,transparent:!0,opacity:.95,depthWrite:!1,blending:dt}));x.rotation.x=-Math.PI/2;const v=new Hn(r,5.2*f,12,1.35);v.position.y=2,p.add(g,m,y,x,v),this.fxGroup.add(p),this.spawnSparkSpray(d.x,u,d.z,r,o||e==="summon"?46:26,1.3*f,.72),this.shakeTimer=Math.max(this.shakeTimer,o||e==="summon"?.42:.2),this.shakeIntensity=Math.max(this.shakeIntensity,o||e==="summon"?.32:.15),this.vfxList.push({obj:p,age:0,duration:e==="summon"||o?.62:.42,onUpdate:C=>{g.rotation.z=C*Math.PI*3.2,m.rotation.y=-C*Math.PI*4,x.position.y=C*3.8,x.scale.setScalar(.8+C*2.2);const E=.72+C*.65;m.scale.set(E,1,E),y.scale.set(Math.max(.1,1-C*.7),1,Math.max(.1,1-C*.7)),g.material.opacity=Math.max(0,1-C*.9),m.material.opacity=Math.max(0,.85*(1-C)),y.material.opacity=Math.max(0,.95*(1-C*1.2)),x.material.opacity=Math.max(0,1-C),v.intensity=5.2*f*Math.max(0,1-C)}})}playHitImpact(e,t=!1){const n=this.unitRigs.get(e),s=this.unitStates.get(e),a=this.unitCoords.get(e);if(n&&s&&(ga(n,s,"hurt",t?.36:.28),R1(n,t?.3:.24)),this.hitStopTimer=Math.max(this.hitStopTimer,t?.085:.042),this.shakeTimer=Math.max(this.shakeTimer,t?.3:.16),this.shakeIntensity=Math.max(this.shakeIntensity,t?.28:.14),a){const r=this.gridToWorld(a.x,a.z),o=this.tileTopY.get(`${a.x},${a.z}`)??.5,l=o+.9,c=new it;c.position.set(r.x,l,r.z);const d=new Ke({color:t?16707722:16777215,transparent:!0,opacity:1,depthWrite:!1,blending:dt,side:ot}),h=new ae(new Vt(t?1.85:1.25,t?.26:.18),d);h.rotation.z=Math.PI/4;const u=new ae(new Vt(t?1.85:1.25,t?.26:.18),d);u.rotation.z=-Math.PI/4;const f=new ae(new ln(.28,t?.62:.45,24),new Ke({color:t?16096779:16707722,side:ot,transparent:!0,opacity:.92,depthWrite:!1,blending:dt}));f.rotation.x=-Math.PI/2,f.position.y=o-l+.08;const p=new Hn(t?16498468:16777215,t?4.5:2.8,7.5,1.5);c.add(h,u,f,p),this.fxGroup.add(c),this.spawnSparkSpray(r.x,l,r.z,t?16498468:16776171,t?28:14,t?1.3:.9,.44),this.vfxList.push({obj:c,age:0,duration:t?.28:.2,onUpdate:_=>{h.lookAt(this.camera.position),u.lookAt(this.camera.position),h.rotation.z+=Math.PI/4,u.rotation.z-=Math.PI/4;const g=.7+_*1.45;h.scale.set(g,Math.max(.1,1-_*.7),1),u.scale.set(g,Math.max(.1,1-_*.7),1),f.scale.setScalar(.6+_*(t?2.6:1.8)),d.opacity=Math.max(0,1-_*1.15),f.material.opacity=Math.max(0,.95*(1-_)),p.intensity=(t?4.5:2.8)*Math.max(0,1-_*1.4)}})}}spawnFloatingText(e,t,n,s="#ffffff"){const a=n.includes("背刺")||n.includes("暴擊")||n.includes("奧義")||n.includes("精通"),r=document.createElement("canvas");r.width=320,r.height=80;const o=r.getContext("2d");o.font=`900 ${a?36:32}px "Noto Serif TC", "Georgia", "Microsoft JhengHei", serif`,o.textAlign="center",o.textBaseline="middle",o.lineJoin="round",o.lineWidth=7,o.strokeStyle="rgba(12, 8, 14, 0.96)",o.strokeText(n,160,40),o.fillStyle=s,o.fillText(n,160,40);const l=new Dn(r);l.colorSpace=Pt;const c=new qi({map:l,transparent:!0,depthTest:!1}),d=new As(c),h=this.gridToWorld(e,t),u=this.tileTopY.get(`${e},${t}`)??.5,f=this.floatingTexts.filter(g=>g.gx===e&&g.gz===t).length,p=f*.36,_=u+2.05+f*.34;d.position.set(h.x,_,h.z),d.scale.set(a?2.75:2.35,a?.68:.58,1),d.visible=p===0,this.fxGroup.add(d),this.floatingTexts.push({sprite:d,gx:e,gz:t,startY:_,age:-p,duration:1.2})}spawnMasteryBurst(e,t){const s=new Float32Array(84),a=new Float32Array(84),r=this.gridToWorld(e,t),o=this.tileTopY.get(`${e},${t}`)??.5;for(let h=0;h<28;h++){s[h*3]=r.x,s[h*3+1]=o+.9,s[h*3+2]=r.z;const u=h/28*Math.PI*2,f=1.2+Math.random()*1.6;a[h*3]=Math.cos(u)*f,a[h*3+1]=1.8+Math.random()*2,a[h*3+2]=Math.sin(u)*f}const l=new St;l.setAttribute("position",new Nt(s,3));const c=new Vn({color:16638023,size:.22,transparent:!0,opacity:1,depthWrite:!1}),d=new ii(l,c);this.fxGroup.add(d),this.bursts.push({points:d,velocities:a,age:0,duration:.95})}dispose(){cancelAnimationFrame(this.rafId),this.bgTexture&&(this.bgTexture.dispose(),this.bgTexture=null),this.composer.dispose();const e=this.renderer.domElement;e.removeEventListener("pointerdown",this.handlePointerDown),e.removeEventListener("pointermove",this.handlePointerMove),window.removeEventListener("pointerup",this.handlePointerUp),e.removeEventListener("click",this.handleClick),e.removeEventListener("wheel",this.handleWheel),e.removeEventListener("touchstart",this.handleTouchStart),e.removeEventListener("touchmove",this.handleTouchMove),e.removeEventListener("touchend",this.handleTouchEnd),e.removeEventListener("touchcancel",this.handleTouchEnd),window.removeEventListener("resize",this.handleResize),this.renderer.dispose()}}function V(i){return i.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function ur(i){var t;const e=((t=_n[i.race])==null?void 0:t.name)??i.race;return i.race==="beastfolk"&&i.subRace?`${e}・${i.subRace==="dragonkin"?"龍裔":"羽族"}`:e}function z1(i){switch(i){case 0:return"北 (-Z)";case 1:return"東 (+X)";case 2:return"南 (+Z)";case 3:return"西 (-X)"}}function Si(i,e){return e===0?"":`${i}${e>0?`+${e}`:`${e}`}`}function N1(i){return ai(i.name,i.race,i.job)}function Yd(i,e){return i.masteredSkills.includes(pt[e].innateSkillId)?!0:Object.values(st).some(t=>{const n=t.jobSkillMap[e];return n?i.masteredSkills.includes(n):!1})}function fr(i,e=!1){return`<div class="stat-bars-list">
    ${(e?[{label:"生命",val:i.maxHp,cap:xn.hp,color:"#22c55e"},{label:"魔力",val:i.maxMp,cap:xn.mp,color:"#3b82f6"},{label:"攻擊",val:i.atk,cap:xn.atk,color:"#ef4444"},{label:"防禦",val:i.def,cap:xn.def,color:"#f59e0b"},{label:"敏捷",val:i.spd,cap:xn.spd,color:"#06b6d4"}]:[{label:"生命",val:i.maxHp,cap:xn.hp,color:"#22c55e"},{label:"魔力",val:i.maxMp,cap:xn.mp,color:"#3b82f6"},{label:"攻擊",val:i.atk,cap:xn.atk,color:"#ef4444"},{label:"魔攻",val:i.mag,cap:xn.mag,color:"#a855f7"},{label:"防禦",val:i.def,cap:xn.def,color:"#f59e0b"},{label:"魔防",val:i.mdef,cap:xn.mdef,color:"#14b8a6"},{label:"敏捷",val:i.spd,cap:xn.spd,color:"#06b6d4"}]).map(n=>{const s=Math.min(100,Math.round(n.val/Math.max(1,n.cap)*100));return`
          <div class="stat-bar-row">
            <span class="stat-bar-label">${n.label}</span>
            <div class="stat-bar-track"><div class="stat-bar-fill" style="width:${s}%;background:${n.color};"></div></div>
            <span class="stat-bar-val">${n.val}/${n.cap}</span>
          </div>`}).join("")}
  </div>`}class F1{constructor(e,t){K(this,"root");K(this,"cb");K(this,"jobRingOpen",!1);K(this,"jobModalTab","tree");K(this,"jobRingPreviewJob",null);K(this,"backpackOpen",!1);K(this,"backpackTab","all");K(this,"saveModalOpen",!1);K(this,"confirmDeleteSlot",null);K(this,"compendiumOpen",!1);K(this,"compendiumTab","races");K(this,"tavernOpen",!1);K(this,"tavernTab","weapon");K(this,"prepDrawerOpen",!1);K(this,"battleLogOpen",!1);K(this,"sysMenuOpen",!1);K(this,"unitStatsExpanded",!1);K(this,"skillFilter","all");K(this,"prologueTipDismissed",!1);K(this,"lastCtx",null);this.root=e,this.cb=t}render(e){this.lastCtx=e;const{state:t}=e;t.phase!=="prep"&&(this.jobRingOpen=!1);const n=[];t.phase==="title"?n.push(this.renderTitleScreen(e)):((t.phase==="prep"||t.phase==="battle"||t.phase==="worldmap")&&n.push(this.renderTopBar(e)),t.phase==="worldmap"?n.push(this.renderWorldMap(e)):t.phase==="dialogue"?n.push(this.renderDialogue(e)):t.phase==="prep"?(n.push(this.renderPrepPanels(e)),this.jobRingOpen&&n.push(this.renderJobRingModal(e))):t.phase==="battle"?n.push(this.renderBattleHud(e)):(t.phase==="victory"||t.phase==="defeat")&&n.push(this.renderEndModal(e))),this.backpackOpen&&t.phase!=="title"&&n.push(this.renderBackpackModal(e)),this.tavernOpen&&t.phase!=="title"&&n.push(this.renderTavernModal(e)),this.saveModalOpen&&n.push(this.renderSaveModal(e)),this.compendiumOpen&&n.push(this.renderCompendiumModal()),this.root.innerHTML=n.join(""),this.bindDomEvents(e)}renderTitleScreen(e){const t=e.state.units.filter(s=>s.team==="player").slice(0,4),n=e.latestSaveSlotId!=null;return`
      <div class="title-screen">
        <div class="title-showcase">
          <div class="title-crest">
            <div class="title-eyebrow">ASTRAL CHRONICLES · TACTICAL RPG</div>
            <div class="title-heading">星紋斷章：艾爾多利亞戰記</div>
            <div class="title-divider">
              <span></span><i>◆</i><em class="title-ver">VER 2.7</em><i>◆</i><span></span>
            </div>
          </div>
          <div class="title-heroes">
            ${t.map((s,a)=>`<div class="title-hero-slot" style="--hero-delay:${a*.35}s">
                    <img class="title-hero-hd2d" src="${pu(s)}" alt="${V(s.name)}" title="${V(s.name)}" />
                    <div class="title-hero-pedestal"></div>
                    <span class="title-hero-name">${V(s.name)}</span>
                  </div>`).join("")}
          </div>
          <div class="title-menu">
            ${n?'<button class="btn btn-gold title-blade" id="btn-continue-latest"><span class="blade-gem">◆</span> 繼續冒險</button>':""}
            <button class="btn ${n?"btn-primary":"btn-gold"} title-blade" id="btn-new-game"><span class="blade-gem">◆</span> 開新遊戲</button>
            <button class="btn btn-primary title-blade" id="btn-title-load"><span class="blade-gem">◆</span> 讀取存檔</button>
            <button class="btn title-blade" id="btn-title-compendium"><span class="blade-gem">◆</span> 冒險圖鑑</button>
            <button class="btn title-blade" id="btn-title-mute"><span class="blade-gem">◆</span> ${e.isMuted?"音效：關閉":"音效：開啟"}</button>
          </div>
        </div>
      </div>
    `}renderTopBar(e){const{state:t,turnOrderPreview:n,isMuted:s}=e,a=t.map.victoryCondition,r=a?a.type==="survive"&&t.phase==="battle"&&a.surviveTurns?`🏆 ${a.label} (${t.turnCount}/${a.surviveTurns} 回合)`:`🏆 ${a.label}`:"",o=r?`<span class="badge badge-gold">${V(r)}</span>`:"",l=t.phase==="battle"?`<div class="ct-strip">
            ${n.slice(0,7).map((f,p)=>`
                <div class="ct-medallion ${f.team} ${p===0?"active":""}" title="${V(f.name)} (${f.stats.hp}/${f.stats.maxHp} HP)">
                  ${p===0?'<span class="ct-crown">▼</span>':`<span class="ct-order">${p+1}</span>`}
                  <div class="ct-avatar-ring">
                    <img src="${ai(f.name,f.race,f.job)}" alt="${V(f.name)}" />
                  </div>
                  <div class="ct-med-name">${V(f.name)}</div>
                  ${f.statuses.length>0?`<span class="ct-status-icons">${f.statuses.slice(0,2).map(_=>`<img src="${Ro(_.id)}" title="${V(`${Wt[_.id].name} (${_.turns}回合): ${Wt[_.id].description}`)}" alt="${V(Wt[_.id].shortName)}" />`).join("")}</span>`:""}
                </div>`).join("")}
          </div>`:t.phase==="worldmap"?'<div class="badge badge-gold">🗺️ 艾爾多利亞大陸 — 選擇主線戰役、支線委託或銀秤酒館</div>':'<div class="badge badge-gold">戰前整備階段 — 可拖曳/旋轉視角偵察地形與敵軍配置</div>',c=e.weatherKind==="snowfall"?"❄️ 飄雪":e.weatherKind==="thunderstorm"?"⚡ 雷暴":e.weatherKind==="rain_storm"?"🌧️ 細雨":"☀️ 晴風",d=t.phase!=="worldmap"?`<button class="btn weather-pill" id="btn-weather-toggle" title="點擊切換戰場天候">${c}${e.weatherBonusText?` <span class="weather-bonus">${V(e.weatherBonusText)}</span>`:""}</button>`:"",h=this.sysMenuOpen?`<div class="panel sys-menu-popover">
          ${t.phase==="prep"?'<button class="btn" id="btn-open-worldmap">🗺️ 世界地圖</button>':""}
          ${t.phase==="worldmap"||t.phase==="prep"?'<button class="btn" id="btn-open-tavern">🍺 銀秤酒館</button>':""}
          <button class="btn" id="btn-open-backpack">🎒 公用背包</button>
          <button class="btn" id="btn-open-compendium">📖 冒險圖鑑</button>
          <button class="btn" id="btn-open-save">💾 存檔／讀檔</button>
          ${t.phase==="battle"?`<button class="btn ${this.battleLogOpen?"btn-active":""}" id="btn-toggle-battle-log">📜 戰鬥紀錄</button>`:""}
          <button class="btn" id="btn-mute">${s?"🔇 音效：關閉":"🎵 音效：開啟"}</button>
          <button class="btn" id="btn-return-title">🏠 返回標題</button>
        </div>`:"",u=t.phase==="prep"||t.phase==="battle"?`<div class="map-dock">
            <button class="dock-btn" id="btn-rot-left" title="左轉 90° (Q)">↺</button>
            <button class="dock-btn" id="btn-rot-right" title="右轉 90° (E)">↻</button>
            <button class="dock-btn" id="btn-zoom-in" title="放大地圖">＋</button>
            <button class="dock-btn" id="btn-zoom-out" title="縮小地圖">－</button>
            ${t.phase==="battle"?`<button class="dock-btn ${e.battleSpeed===2?"dock-active":""}" id="btn-speed-toggle" title="戰鬥速度">${e.battleSpeed===2?"2x":"1x"}</button>
                   <button class="dock-btn ${e.showDangerZone?"dock-danger":""}" id="btn-danger-zone" title="顯示敵軍危險範圍">⚠️</button>`:""}
          </div>`:"";return`
      <div class="panel top-bar top-bar-slim">
        <div class="stage-title">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <h1>${t.phase==="worldmap"?"艾爾多利亞・戰略地圖":V(t.map.name)}${t.phase==="battle"?` · 第 ${t.turnCount} 回合`:""}</h1>
            ${t.phase==="prep"||t.phase==="battle"?o:""}
            <span class="badge badge-gold" style="font-size:11px;">💰 ${t.gold} G</span>
            ${d}
          </div>
        </div>
        ${l}
        <div class="camera-controls">
          ${t.phase==="prep"?'<button class="btn btn-gold" id="btn-start-battle">⚔️ 開始戰鬥</button>':""}
          <button class="btn ${this.sysMenuOpen?"btn-active":""}" id="btn-sys-menu" title="開啟系統選單">⚙ 選單</button>
        </div>
      </div>
      ${h}
      ${u}
    `}renderDialogueStage(e,t,n,s){var g;const a=t[n]??t[0];if(!a)return"";let r=null;for(let m=n-1;m>=0;m--)if(t[m].speaker!==a.speaker){r=t[m];break}if(!r){for(let m=n+1;m<t.length;m++)if(t[m].speaker!==a.speaker){r=t[m];break}}const o=m=>{const y=e.state.units.find(x=>x.name===m.speaker);return ai(m.speaker,m.race??(y==null?void 0:y.race),y==null?void 0:y.job)},c=(m=>{var v;const y=e.state.units.find(C=>C.name===m.speaker);if((y==null?void 0:y.team)==="enemy"||m.speaker.includes("沃爾德")||m.speaker.includes("主教")||m.speaker.includes("騎士長")||m.speaker.includes("虛空")||m.speaker.includes("機神"))return!0;const x=(v=t[0])==null?void 0:v.speaker;return m.speaker!==x})(a),d=c?r:a,h=c?a:r,u=a.race?`<span class="badge">${V(((g=_n[a.race])==null?void 0:g.name)??"")}</span>`:"",f=s?"btn-mid-dlg-skip":"btn-dlg-skip",p=s?"btn-mid-dlg-next":"btn-dlg-next",_=n>=t.length-1?s?"繼續戰鬥 ▶":"進入戰前整備 ▶":"下一句 ▶";return`
      <div class="dialogue-stage-wrap" ${s?'style="z-index:40;"':""}>
        <div class="dialogue-portraits-bar">
          <div class="dialogue-stage-actor left ${d&&d.speaker===a.speaker?"active-speaker":"dimmed-speaker"}">
            ${d?`<div class="dialogue-portrait-frame">
                     <img class="dialogue-portrait" src="${o(d)}" alt="${V(d.speaker)}" />
                   </div>
                   <div class="dialogue-actor-tag">${V(d.speaker)}</div>`:""}
          </div>
          <div class="dialogue-stage-actor right ${h&&h.speaker===a.speaker?"active-speaker":"dimmed-speaker"}">
            ${h?`<div class="dialogue-portrait-frame">
                     <img class="dialogue-portrait" src="${o(h)}" alt="${V(h.speaker)}" />
                   </div>
                   <div class="dialogue-actor-tag">${V(h.speaker)}</div>`:""}
          </div>
        </div>
        <div class="panel dialogue-overlay dialogue-stage-box">
          <div class="dialogue-body">
            <div class="dialogue-speaker">${s?"⚔️ ":""}${V(a.speaker)} ${u}</div>
            <div class="dialogue-text">${V(a.text)}</div>
            <div class="dialogue-actions">
              <button class="btn" id="${f}">${s?"跳過對話":"跳過劇情"}</button>
              <button class="btn btn-gold" id="${p}">${_}</button>
            </div>
          </div>
        </div>
      </div>
    `}renderDialogue(e){return this.renderDialogueStage(e,e.state.map.introDialogue,e.dialogueIndex,!1)}renderPrepPanels(e){const{state:t,prepSelectedUnitId:n}=e,s=t.units.filter(L=>L.team==="player"),a=s.find(L=>L.id===n)??s[0];if(!a)return"";const r=pt[a.job],o=st[a.weaponId],l=Zt[a.armorId],c=o==null?void 0:o.jobSkillMap[a.job],d=c?zt[c]:null,h=c?Mr(a.race,c):0,u=c?a.skillUsage[c]??0:0,f=c?a.masteredSkills.includes(c):!1,p=Uo(a.race),_=p.map(L=>{const U=L.jobId,W=ri(t,a,U),Z=a.jobLevels[U]??1,q=pt[U].exclusiveRace?"★專屬·":"";return`<option value="${U}" ${U===a.job?"selected":""} ${W.unlocked?"":"disabled"}>
          ${W.unlocked?"":"🔒 "}${q}${V(pt[U].name)}（Lv.${Z} · ${V(pt[U].role)}）${W.unlocked?"":` [${V(L.prereqDesc)}]`}
        </option>`}).join(""),g=t.ownedWeapons.map(L=>{var ve;const U=st[L];if(!U)return"";const W=U.allowedJobs.includes(a.job),Z=U.jobSkillMap[a.job],q=Z?(ve=zt[Z])==null?void 0:ve.name:"無專屬技",se=U.atk-((o==null?void 0:o.atk)??0),Y=U.mag-((o==null?void 0:o.mag)??0),ue=[Si("ΔATK ",se),Si("ΔMAG ",Y)].filter(Boolean).join(" ");return`<option value="${L}" ${L===a.weaponId?"selected":""} ${W?"":"disabled"}>
          ${V(U.name)} (${W?`共鳴: ${V(q)}${ue?` · ${ue}`:""}`:"此職業不可裝備"})
        </option>`}).join(""),m=t.ownedArmors.map(L=>{const U=Zt[L];if(!U)return"";const W=U.def-((l==null?void 0:l.def)??0),Z=U.mdef-((l==null?void 0:l.mdef)??0),q=[Si("ΔDEF ",W),Si("ΔMDEF ",Z)].filter(Boolean).join(" ");return`<option value="${L}" ${L===a.armorId?"selected":""}>
          ${V(U.name)} (DEF+${U.def} MDEF+${U.mdef}${q?` · ${q}`:""}${U.grantsFly?" · 賦予飛行":""})
        </option>`}).join(""),y=a.masteredSkills.length>0?a.masteredSkills.map(L=>{const U=zt[L];return U?`<div class="badge badge-gold" style="margin:2px;">★ ${V(U.name)}</div>`:""}).join(""):'<span style="color:var(--text-muted);">尚未永久精通任何武器戰技（施展武器技達指定次數即可永久習得）</span>',x=Object.entries(t.inventory).filter(([,L])=>L>0).map(([L,U])=>{const W=Kt[L];return W?`
          <div class="icon-row" style="margin-bottom:4px;">
            <img class="px-icon" src="${aa(L)}" alt="${V(W.name)}" />
            <span>${V(W.name)} × ${U}</span>
          </div>`:""}).join(""),v=o?ia(o.weaponType,o.colorHex):"",C=l?sa(l.id):"",E=p.filter(L=>L.jobId!==a.job&&ri(t,a,L.jobId).unlocked).map(L=>{const U=L.jobId,W=a.jobLevels[U]??1;return`<option value="${U}" ${U===a.subJob?"selected":""}>${V(pt[U].name)}（Lv.${W}）</option>`}).join(""),A=Object.values(Po).map(L=>`<option value="${V(L.id)}" ${L.id===a.reactionSkillId?"selected":""}>${V(L.name)}</option>`).join(""),R=Object.values(Lo).map(L=>`<option value="${V(L.id)}" ${L.id===a.passiveSkillId?"selected":""}>${V(L.name)}</option>`).join(""),M=a.reactionSkillId?Po[a.reactionSkillId]:null,b=a.passiveSkillId?Lo[a.passiveSkillId]:null,I=s.filter(L=>L.deployed!==!1).length;return`
      <button class="btn btn-gold prep-mobile-toggle" id="btn-toggle-prep-drawer">
        ${this.prepDrawerOpen?"▼ 收合整備面板（拖曳角色）":`▲ 展開整備：${V(a.name)}`}
      </button>
      <div class="panel prep-sidebar-left ${this.prepDrawerOpen?"drawer-open":""}">
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:13px;font-weight:700;color:var(--accent-gold);margin-bottom:2px;">
          <span>我方隊伍 (${s.length})</span>
          <span class="badge badge-green">出戰中 (${I}/4)</span>
        </div>
        <div class="prep-drag-hint">⚔️ 可直接拖曳角色調整部署站位（可與隊友互換）</div>
        ${s.map(L=>{const U=L.deployed!==!1;return`
          <div class="party-slot ${L.id===a.id?"selected":""}" data-prep-unit="${V(L.id)}">
            <div class="icon-row">
              <img class="unit-portrait-frame" style="width:46px;height:46px;flex-shrink:0;" src="${N1(L)}" alt="${V(L.name)}" />
              <div style="flex:1;min-width:0;">
                <div style="display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:13px;gap:4px;">
                  <span>${V(L.name)}</span>
                  <span class="badge ${U?"badge-green":""}">${U?"出戰中":"候補"}</span>
                </div>
                <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">
                  ${V(ur(L))} · ${V(pt[L.job].name)}${L.canFly?" · 飛行":""}
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#93c5fd;margin-top:3px;">
                  <span>HP ${L.stats.maxHp} / MP ${L.stats.maxMp}</span>
                  <button class="btn" data-toggle-deploy="${V(L.id)}" style="padding:1px 6px;font-size:10px;">${U?"下陣":"上陣"}</button>
                </div>
              </div>
            </div>
          </div>`}).join("")}
        <div class="prep-box" style="margin-top:auto;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <span style="font-weight:700;color:var(--accent-gold);">公用補給背包</span>
            <button class="btn" id="btn-prep-backpack" style="padding:2px 7px;font-size:11px;">🎒 展開</button>
          </div>
          ${x||'<span style="color:var(--text-muted);">目前無消耗品（擊敗敵人可掉落）</span>'}
        </div>
      </div>

      <div class="panel prep-sidebar-right ${this.prepDrawerOpen?"drawer-open":""}">
        <div class="icon-row" style="justify-content:space-between;">
          <div class="icon-row">
            <img class="px-portrait painted-portrait" src="${ai(a.name,a.race,a.job)}" alt="${V(a.name)}" />
            <div>
              <div style="font-size:16px;font-weight:800;">${V(a.name)} <span class="badge badge-gold">Lv.${a.level}</span></div>
              <div style="font-size:12px;color:var(--text-muted);">${V(ur(a))}</div>
            </div>
          </div>
          ${a.canFly?'<span class="badge badge-green">可飛行跨越斷崖</span>':'<span class="badge">地面步行</span>'}
        </div>

        <div class="bar-row" style="margin-bottom:2px;">
          <div class="bar-label"><span>EXP 經驗值</span><span>${a.exp} / ${a.nextLevelExp}</span></div>
          <div class="bar-track"><div class="bar-fill-exp" style="width:${Math.min(100,a.exp/Math.max(1,a.nextLevelExp)*100)}%"></div></div>
        </div>

        ${fr(a.stats)}

        <div class="form-group">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <label for="sel-job">職業切換（3 階職業樹）</label>
            <button class="btn btn-gold" id="btn-open-job-ring" style="padding:3px 9px;font-size:11px;">
              ✦ 職業樹 / 職階環
            </button>
          </div>
          <select class="select-input" id="sel-job">${_}</select>
          <div style="font-size:11px;color:var(--text-muted);">${V(r.description)}</div>
        </div>

        <div class="form-group">
          <label for="sel-subjob">副職業 (Sub-Job)</label>
          <select class="select-input" id="sel-subjob">
            <option value="">-- 無副職業 --</option>
            ${E}
          </select>
        </div>

        <div class="form-group">
          <label for="sel-reaction">反應技 (Reaction)</label>
          <select class="select-input" id="sel-reaction">
            <option value="">-- 無反應技 --</option>
            ${A}
          </select>
          ${M?`<div style="font-size:11px;color:var(--text-muted);">${V(M.description)}</div>`:""}
        </div>

        <div class="form-group">
          <label for="sel-passive">被動技 (Passive)</label>
          <select class="select-input" id="sel-passive">
            <option value="">-- 無被動技 --</option>
            ${R}
          </select>
          ${b?`<div style="font-size:11px;color:var(--text-muted);">${V(b.description)}</div>`:""}
        </div>

        <div class="form-group">
          <label for="sel-weapon">武器欄位（不同職業共鳴不同戰技）</label>
          ${o?`<div class="equip-slot">
                  <div class="icon-row">
                    <img class="px-icon" src="${v}" alt="${V(o.name)}" />
                    <div>
                      <div style="font-size:12px;font-weight:700;">${V(o.name)}</div>
                      <div style="font-size:10px;color:#93c5fd;">攻擊+${o.atk} 魔攻+${o.mag}</div>
                    </div>
                  </div>
                  <button class="btn" id="btn-unequip-weapon" style="padding:3px 8px;font-size:11px;">卸下</button>
                </div>`:'<div class="equip-slot empty">未裝備武器（空手攻擊）</div>'}
          ${t.ownedWeapons.length>0?`<select class="select-input" id="sel-weapon">
                  <option value="">-- 選擇或更換武器 --</option>
                  ${g}
                </select>`:'<div style="font-size:11px;color:var(--text-muted);">背包尚無武器，擊敗敵人即可掉落！</div>'}
        </div>

        <div class="prep-box">
          <div style="font-weight:700;color:#93c5fd;margin-bottom:3px;">當前武器 × 職業共鳴技</div>
          ${d?`
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <strong>${V(d.name)} (MP ${d.mpCost})</strong>
                  ${f?'<span class="badge badge-gold">★ 永久習得</span>':`<span class="badge">${u}/${h} 次精通</span>`}
                </div>
                <div style="color:var(--text-muted);margin-top:3px;">${V(d.description)}</div>
              `:'<div style="color:var(--text-muted);">此武器在當前職業下無特殊共鳴技</div>'}
        </div>

        <div class="form-group">
          <label for="sel-armor">防具欄位（裝備防具賦予專屬防具技）</label>
          ${l?`<div class="equip-slot">
                  <div class="icon-row">
                    <img class="px-icon" src="${C}" alt="${V(l.name)}" />
                    <div>
                      <div style="font-size:12px;font-weight:700;">${V(l.name)}</div>
                      <div style="font-size:10px;color:#93c5fd;">防禦+${l.def} 魔防+${l.mdef}${l.grantsFly?" · 賦予飛行":""}</div>
                    </div>
                  </div>
                  <button class="btn" id="btn-unequip-armor" style="padding:3px 8px;font-size:11px;">卸下</button>
                </div>`:'<div class="equip-slot empty">未裝備防具</div>'}
          ${t.ownedArmors.length>0?`<select class="select-input" id="sel-armor">
                  <option value="">-- 選擇或更換防具 --</option>
                  ${m}
                </select>`:'<div style="font-size:11px;color:var(--text-muted);">背包尚無防具，擊敗敵人即可掉落！</div>'}
        </div>
        ${l&&zt[l.armorSkillId]?(()=>{const L=zt[l.armorSkillId],U=Mr(a.race,L.id),W=a.skillUsage[L.id]??0,Z=a.masteredSkills.includes(L.id);return`
                  <div class="prep-box">
                    <div style="font-weight:700;color:#86efac;margin-bottom:3px;">當前防具專屬技</div>
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                      <strong>${V(L.name)} (MP ${L.mpCost})</strong>
                      ${Z?'<span class="badge badge-gold">★ 永久習得</span>':`<span class="badge">${W}/${U} 次精通</span>`}
                    </div>
                    <div style="color:var(--text-muted);margin-top:3px;">${V(L.description)}</div>
                  </div>`})():""}

        <div class="prep-box">
          <div style="font-weight:700;color:var(--accent-gold);margin-bottom:4px;">
            已永久銘刻技能（換武器/轉職仍保留）
          </div>
          <div>${y}</div>
        </div>
      </div>
    `}renderJobRingModal(e){const t=e.state.units.filter(A=>A.team==="player"),n=t.find(A=>A.id===e.prepSelectedUnitId)??t[0];if(!n)return"";const s=this.jobRingPreviewJob??n.job,a=Uo(n.race),r=a.map(A=>A.jobId),o=pt[s],l=st[n.weaponId],c=l&&l.allowedJobs.includes(s)?n.weaponId:e.state.ownedWeapons.find(A=>{var R;return(R=st[A])==null?void 0:R.allowedJobs.includes(s)})??n.weaponId,d=st[c],h=tn(n.race,s,c,n.armorId,void 0,n.level),u=d==null?void 0:d.jobSkillMap[s],f=u?zt[u]:null,p=ri(e.state,n,s),_=new Map(a.map(A=>[A.jobId,A])),g=A=>{const R=_.get(A),M=(R==null?void 0:R.col)??0,b=(R==null?void 0:R.row)??0;return{x:13+M*24,y:12+b*19}},m=a.flatMap(A=>{const R=g(A.jobId);return A.prereqJobs.map(M=>{const b=g(M.jobId);return`<line x1="${b.x}%" y1="${b.y}%" x2="${R.x}%" y2="${R.y}%" stroke="#78350f" stroke-width="2" stroke-dasharray="4,2" marker-end="url(#tree-arrow)" />`})}).join(""),y=a.map(A=>{const R=A.jobId,M=g(R),b=ri(e.state,n,R),I=n.jobLevels[R]??1,L=pt[R].allowedWeapons[0]??"sword",U=ws(n.race,n.subRace,R,L,"player","idle1"),W=Yd(n,R),Z=pt[R].exclusiveRace===n.race;return`
          <button class="job-tree-node ${R===s?"selected":""} ${b.unlocked?"":"locked"}"
                  data-ring-job="${R}"
                  style="left:${M.x}%;top:${M.y}%;">
            ${b.unlocked?"":'<span class="job-lock-badge">🔒</span>'}
            ${W?'<span class="job-ring-star">★</span>':""}
            <img class="px-sprite" src="${U}" alt="${V(pt[R].name)}" />
            <div style="min-width:0;flex:1;">
              <div style="font-size:11px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                ${Z?"✦":""}${V(pt[R].name)} <span style="font-size:10px;opacity:0.8;">Lv.${I}</span>
              </div>
              <div style="font-size:9px;opacity:0.8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${V(A.prereqDesc)}</div>
            </div>
          </button>`}).join(""),x=r.map((A,R)=>{const M=R/r.length*Math.PI*2-Math.PI/2,b=50+Math.cos(M)*37,I=50+Math.sin(M)*34,L=ri(e.state,n,A),U=pt[A].allowedWeapons[0]??"sword",W=ws(n.race,n.subRace,A,U,"player","idle1"),Z=Yd(n,A);return`
          <button class="job-ring-node ${A===s?"selected":""} ${L.unlocked?"":"locked"}"
                  data-ring-job="${A}"
                  style="left:${b.toFixed(1)}%;top:${I.toFixed(1)}%;">
            ${L.unlocked?"":'<span class="job-lock-badge">🔒</span>'}
            ${Z?'<span class="job-ring-star">★</span>':""}
            <img class="px-sprite" src="${W}" alt="${V(pt[A].name)}" />
            <span class="job-ring-label">${V(pt[A].name)}</span>
          </button>`}).join(""),v=ws(n.race,n.subRace,s,(d==null?void 0:d.weaponType)??"sword","player","idle2"),C=p.conditions.map(A=>`<span class="prereq-item ${A.met?"met":"unmet"}">${A.met?"✓":"✗"} ${V(A.label)}</span>`).join(""),E=this.jobModalTab==="tree"?`
          <div class="job-tree-scroll">
            <div class="job-tree-parchment">
              <svg class="job-tree-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
                <defs>
                  <marker id="tree-arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                    <path d="M0,0 L6,3 L0,6 Z" fill="#78350f" />
                  </marker>
                </defs>
                ${m}
              </svg>
              ${y}
            </div>
          </div>`:`
          <div class="job-tree-scroll">
            <div class="job-ring-stage" style="background-image:url('${m1()}');">
              ${x}
              <div class="job-ring-center">
                <img class="px-sprite" src="${v}" alt="${V(o.name)}" />
              </div>
            </div>
          </div>`;return`
      <div class="modal-backdrop" data-backdrop-close="job">
        <div class="panel job-ring-modal">
          <div class="modal-header">
            <strong style="font-size:16px;color:var(--accent-gold);">✦ 轉職系統 — ${V(n.name)} (${V(ur(n))})</strong>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <div class="job-modal-tabs">
                <button class="btn ${this.jobModalTab==="tree"?"btn-gold":""}" id="btn-tab-tree">職業樹</button>
                <button class="btn ${this.jobModalTab==="ring"?"btn-gold":""}" id="btn-tab-ring">職階環</button>
              </div>
              <button class="btn modal-close-x" id="btn-job-ring-x" aria-label="關閉">✕</button>
            </div>
          </div>

          <div class="modal-body">
            ${E}

            <div class="job-ring-nameplate">
            <div style="flex:1;">
              <div style="font-size:15px;font-weight:800;color:var(--accent-gold);">
                ${p.unlocked?"":"🔒 "}${V(o.name)}
                <span class="badge">${V(o.role)}</span>
                ${o.exclusiveRace?`<span class="badge badge-gold">${V(_n[o.exclusiveRace].name)}專屬</span>`:'<span class="badge">通用職業</span>'}
                <span class="badge">Lv.${n.jobLevels[s]??1}</span>
              </div>
              <div style="color:var(--text-muted);margin-top:3px;">${V(o.description)}</div>
              <div style="margin-top:4px;color:#93c5fd;">
                武器共鳴預覽：${f?`<strong>${V(f.name)}</strong> (MP ${f.mpCost})`:"無專屬武器技"}
              </div>
              <div class="prereq-checklist">${C}</div>
            </div>
            <div style="min-width:215px;">
              ${fr(h,!0)}
            </div>
          </div>

          </div>

          <div class="modal-actions">
            <button class="btn" id="btn-job-ring-cancel">取消</button>
            <button class="btn btn-gold" id="btn-job-ring-confirm" ${p.unlocked?"":"disabled"}>${p.unlocked?`確認轉職為「${V(o.name)}」`:"尚未達成轉職條件"}</button>
          </div>
        </div>
      </div>
    `}renderBattleHud(e){const{state:t,hoveredUnit:n,hoveredTile:s,targetPreview:a,targetUnit:r}=e,o=t.units.find(_=>_.id===t.activeUnitId)??null,l=n??o,c=l?this.renderUnitCard(l,s):"",d=o&&o.team==="player"?this.renderActionMenu(e,o):'<div class="panel action-menu"><div style="font-size:13px;color:var(--accent-gold);text-align:center;">敵方行動回合思考中...</div></div>',h=a&&r?this.renderTargetPreview(a,r,o):"",u=e.midBattleDialogueLines&&e.midBattleDialogueLines.length>0?this.renderMidBattleDialogue(e,e.midBattleDialogueLines,e.midBattleDialogueIndex??0):"",f=t.stageIndex===0&&t.turnCount<=2&&!this.prologueTipDismissed?`<div class="panel tactical-tip-banner">
            <span>💡 戰術提示：繞背攻擊傷害 1.35× · 待機時可點 3D 箭頭調整朝向 · 重複施放武器/防具技可永久精通！</span>
            <button class="btn" id="btn-dismiss-tip" style="padding:2px 7px;font-size:11px;">✕</button>
          </div>`:"",p=this.battleLogOpen?`<div class="panel battle-log-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <strong style="font-size:12px;color:var(--accent-gold);">📜 戰鬥紀錄</strong>
            <button class="btn" id="btn-close-battle-log" style="padding:1px 6px;font-size:11px;">✕</button>
          </div>
          <div class="battle-log-list">
            ${t.battleLog&&t.battleLog.length>0?[...t.battleLog].reverse().map(_=>`<div class="battle-log-item">${V(_)}</div>`).join(""):'<div style="color:var(--text-muted);font-size:11px;">尚無戰鬥紀錄</div>'}
          </div>
        </div>`:"";return`${f}${p}${c}${h}${d}${u}`}renderMidBattleDialogue(e,t,n){return this.renderDialogueStage(e,t,n,!0)}renderUnitCard(e,t){const n=Math.max(0,Math.min(100,e.stats.hp/Math.max(1,e.stats.maxHp)*100)),s=Math.max(0,Math.min(100,e.stats.mp/Math.max(1,e.stats.maxMp)*100)),a=st[e.weaponId],r=Zt[e.armorId];return`
      <div class="panel unit-card">
        <div class="icon-row" style="margin-bottom:6px;">
          <img class="px-portrait painted-portrait" src="${ai(e.name,e.race,e.job)}" alt="${V(e.name)}" />
          <div style="flex:1;min-width:0;">
            <div class="unit-card-header" style="margin-bottom:2px;">
              <span class="unit-card-name">${V(e.name)} <span class="badge badge-gold">Lv.${e.level}</span></span>
              ${e.koCountdown!==void 0&&e.koCountdown>0?`<span class="badge badge-red">💀 倒數 ${e.koCountdown} 回合</span>`:`<span class="badge ${e.team==="player"?"":"badge-red"}">${e.team==="player"?"我方":"敵方"}</span>`}
            </div>
            <div class="unit-card-sub" style="margin-bottom:0;">
              ${V(ur(e))} · ${V(pt[e.job].name)} ${e.canFly?"· 🪽飛行":""}
            </div>
          </div>
        </div>
        <div class="bar-row">
          <div class="bar-label"><span>生命 HP</span><span>${e.stats.hp} / ${e.stats.maxHp}</span></div>
          <div class="bar-track"><div class="bar-fill-hp" style="width:${n}%"></div></div>
        </div>
        <div class="bar-row">
          <div class="bar-label"><span>魔力 MP</span><span>${e.stats.mp} / ${e.stats.maxMp}</span></div>
          <div class="bar-track"><div class="bar-fill-mp" style="width:${s}%"></div></div>
        </div>
        ${e.team==="player"?`<div class="bar-row">
                <div class="bar-label"><span>經驗 EXP</span><span>${e.exp} / ${e.nextLevelExp}</span></div>
                <div class="bar-track"><div class="bar-fill-exp" style="width:${Math.min(100,e.exp/Math.max(1,e.nextLevelExp)*100)}%"></div></div>
              </div>`:""}
        ${this.unitStatsExpanded?fr(e.stats,!0):""}
        <div class="icon-row" style="margin-top:6px;font-size:11px;color:#e0f2fe;justify-content:space-between;">
          <div class="icon-row" style="gap:4px;">
            ${a?`<img class="px-icon" style="width:18px;height:18px;" src="${ia(a.weaponType,a.colorHex)}" alt="" /><span>${V(a.name)}</span>`:'<span style="color:#bfdbfe;">空手</span>'}
          </div>
          <div class="icon-row" style="gap:4px;">
            ${r?`<img class="px-icon" style="width:18px;height:18px;" src="${sa(r.id)}" alt="" /><span>${V(r.name)}</span>`:'<span style="color:#bfdbfe;">無防具</span>'}
          </div>
          <button class="btn" id="btn-toggle-unit-stats" style="padding:1px 6px;font-size:10px;">${this.unitStatsExpanded?"收合 ▴":"數值 ▾"}</button>
        </div>
        <div style="font-size:11px;color:var(--text-muted);margin-top:5px;display:flex;justify-content:space-between;">
          <span>朝向: ${z1(e.facing)}</span>
          <span>${t?`地形 H:${t.height} (${t.terrain})`:`座標 (${e.x},${e.z})`}</span>
        </div>
        ${e.statuses.length>0?`<div class="status-strip">
                ${e.statuses.map(o=>{const l=Wt[o.id];return`
                      <span class="status-badge" style="border-color:${l.colorHex};color:${l.colorHex};"
                            title="${V(`${l.name}（剩餘 ${o.turns} 回合）：${l.description}`)}">
                        <img src="${Ro(o.id)}" alt="${V(l.shortName)}" />
                        <span>${V(l.shortName)} ${o.turns}t</span>
                      </span>`}).join("")}
              </div>`:""}
      </div>
    `}renderTargetPreview(e,t,n=null){const s=e.isHeal?"#4ade80":"#fca5a5",a=e.isHeal?"+":"-",r=e.statusPreview,o=r?Wt[r.status]:null,l=r&&o?r.immune?`<span class="badge badge-red">${V(o.name)}（免疫）</span>`:`<span class="badge badge-gold">${V(o.name)} ${Math.round(r.chance*100)}%</span>`:"",c=Math.max(0,Math.min(100,t.stats.hp/Math.max(1,t.stats.maxHp)*100)),d=e.isHeal?Math.min(t.stats.maxHp,t.stats.hp+e.expectedAmount):Math.max(0,t.stats.hp-e.expectedAmount),h=Math.max(0,Math.min(100,d/Math.max(1,t.stats.maxHp)*100)),u=!e.isHeal&&!e.isBlocked&&d<=0;return`
      <div class="panel target-preview clash-forecast">
        <div class="clash-row">
          ${n?`<div class="clash-side">
                  <img class="clash-avatar" src="${ai(n.name,n.race,n.job)}" alt="${V(n.name)}" />
                  <div class="clash-name">${V(n.name)}</div>
                </div>`:""}
          <div class="clash-center">
            ${e.isBlocked?`<div class="preview-amount" style="color:#fbbf24;font-size:13px;">無法施放：${V(e.blockReason??"超出射程")}</div>`:`<div class="clash-numbers">
                    <span class="preview-amount" style="color:${s};">${a}${e.expectedAmount}</span>
                    ${e.hitChance!==void 0?`<span class="clash-hit">HIT ${e.hitChance}%</span>`:""}
                    ${u?'<span class="badge badge-red">💀 擊殺預告</span>':""}
                    ${e.counterWarning?'<span class="badge badge-red">⚠️ 反擊</span>':""}
                  </div>`}
            <div class="clash-hp-bar">
              <div class="clash-hp-after" style="width:${e.isHeal?c:h}%"></div>
              ${!e.isHeal&&!e.isBlocked?`<div class="clash-hp-loss" style="left:${h}%;width:${Math.max(0,c-h)}%"></div>`:""}
              <span class="clash-hp-label">HP ${t.stats.hp} → ${d} / ${t.stats.maxHp}</span>
            </div>
            <div class="preview-tags">
              <span class="badge">${V(e.elevationLabel)}</span>
              <span class="badge ${e.facingRelation==="back"?"badge-red":e.facingRelation==="side"?"badge-gold":""}">
                ${V(e.facingLabel)}
              </span>
              ${e.weatherLabel?`<span class="badge badge-gold">${V(e.weatherLabel)}</span>`:""}
              ${e.assistAllyName&&e.assistBonusDamage?`<span class="badge badge-gold">🤝 合擊 +${e.assistBonusDamage} (${V(e.assistAllyName)})</span>`:""}
              ${l}
            </div>
          </div>
          <div class="clash-side">
            <img class="clash-avatar enemy" src="${ai(t.name,t.race,t.job)}" alt="${V(t.name)}" />
            <div class="clash-name">${V(t.name)}</div>
          </div>
        </div>
      </div>
    `}renderActionMenu(e,t){const{battleMode:n,availableSkills:s,selectedSkillId:a,selectedItemId:r,state:o}=e,l=t.statuses.some(f=>f.id==="immobilize"),c=t.statuses.some(f=>f.id==="disable"),d=t.statuses.some(f=>f.id==="silence"),h=t.statuses.some(f=>f.id==="performing");let u="";if(n==="skill"){const f=[{id:"all",label:"全部"},{id:"innate",label:"本職"},{id:"subjob",label:"副職"},{id:"equip",label:"裝備"},{id:"mastered",label:"★精通"}],p=s.filter(_=>this.skillFilter==="all"?!0:this.skillFilter==="equip"?_.source==="weapon"||_.source==="armor":_.source===this.skillFilter);u=`
        <div class="skill-filter-pills">
          ${f.map(_=>`<button class="btn ${this.skillFilter===_.id?"btn-gold":""}" data-skill-filter="${_.id}">${_.label}</button>`).join("")}
        </div>
        <div class="sub-list">
          ${p.length===0?'<div style="font-size:12px;color:var(--text-muted);padding:6px;">此分類目前無可用技能</div>':p.map(_=>{const g=zt[_.skillId];if(!g)return"";const m=rh(t,g),y=t.stats.mp>=m,x=d&&m>0,v=x?'<span class="badge badge-red">🔇 沉默中</span>':_.source==="mastered"?'<span class="badge badge-gold">★ 已精通</span>':_.source==="subjob"?'<span class="badge badge-gold">[副職]</span>':_.source==="weapon"?`<span class="badge">武器技 ${_.used}/${_.required}</span>`:_.source==="armor"?`<span class="badge badge-green">防具技 ${_.used}/${_.required}</span>`:'<span class="badge">職業技</span>';return`
                <button class="skill-item ${a===g.id?"btn-active":""}" data-skill-id="${V(g.id)}" ${!y||x?"disabled":""}>
                  <div class="skill-item-top">
                    <span>${V(g.name)}</span>
                    <span>MP ${m} ${v}</span>
                  </div>
                  <div class="skill-item-desc">${V(g.description)}</div>
                </button>`}).join("")}
        </div>`}else if(n==="item"){const f=Object.entries(o.inventory).filter(([,p])=>p>0);u=`
        <div class="sub-list">
          ${f.length===0?'<div style="font-size:12px;color:var(--text-muted);">背包無消耗品</div>':f.map(([p,_])=>{const g=Kt[p];return g?`
                      <button class="skill-item ${r===p?"btn-active":""}" data-item-id="${V(p)}">
                        <div class="skill-item-top" style="align-items:center;">
                          <span class="icon-row">
                            <img class="px-icon" style="width:18px;height:18px;" src="${aa(p)}" alt="" />
                            <span>${V(g.name)}</span>
                          </span>
                          <span>× ${_}</span>
                        </div>
                        <div class="skill-item-desc">${V(g.description)}</div>
                      </button>`:""}).join("")}
        </div>`}else n==="facing"&&(u=`
        <div style="font-size:12px;color:var(--accent-gold);margin-bottom:4px;">
          ✨ 請直接點擊地圖上角色周圍的 <strong>4 個發光 3D 方向箭頭</strong>（或點選下方按鈕）：
        </div>
        <div class="action-buttons">
          <button class="btn" data-facing="0">北 (-Z)</button>
          <button class="btn" data-facing="1">東 (+X)</button>
          <button class="btn" data-facing="2">南 (+Z)</button>
          <button class="btn" data-facing="3">西 (-X)</button>
        </div>`);return`
      <div class="panel action-menu">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong style="font-size:13px;color:var(--accent-gold);">${V(t.name)} 行動指令</strong>
          ${n!=="idle"?'<button class="btn" id="btn-cancel-mode" style="padding:3px 8px;font-size:11px;">取消</button>':""}
        </div>
        ${h?'<button class="btn btn-gold" id="btn-cancel-performing">🎵 中斷演奏</button>':""}
        <div class="action-buttons">
          <button class="btn ${n==="move"?"btn-active":""}" id="btn-act-move" ${t.hasMoved||l?"disabled":""}>${l?"⛓ 足止中":"移動"}</button>
          <button class="btn ${n==="attack"?"btn-active":""}" id="btn-act-attack" ${t.hasActed||c?"disabled":""}>${c?"🚫 封動中":"普通攻擊"}</button>
          <button class="btn ${n==="skill"?"btn-active":""}" id="btn-act-skill" ${t.hasActed||c?"disabled":""}>${c?"🚫 封動中":d?"🔇 戰技(沉默)":"戰技 / 魔法"}</button>
          <button class="btn ${n==="item"?"btn-active":""}" id="btn-act-item" ${t.hasActed||c?"disabled":""}>${c?"🚫 封動中":"消耗道具"}</button>
        </div>
        ${t.hasMoved&&!t.hasActed?'<button class="btn" id="btn-undo-move">↩ 撤銷移動</button>':""}
        <button class="btn btn-gold" id="btn-act-wait">待機 / 決定朝向</button>
        ${u}
      </div>
    `}renderEndModal(e){const t=e.state.phase==="victory",n=e.state.map.rewardWeapons.map(s=>{var a;return((a=st[s])==null?void 0:a.name)??s}).join("、");return`
      <div class="modal-backdrop">
        <div class="panel modal-card">
          <h2>${t?"✦ 戰役勝利 ✦":"✖ 全軍覆沒 ✖"}</h2>
          <p>
            ${t?`成功突破「${V(e.state.map.name)}」！${n?`<br>獲得戰利品武器：<strong>${V(n)}</strong>`:""}`:"隊伍全數倒下，請調整職業、裝備與高地站位後再次挑戰。"}
          </p>
          <div class="modal-actions">
            ${t&&e.state.isTrialMode?`<button class="btn btn-gold" id="btn-next-trial">▲ 挑戰第 ${e.state.trialFloor??2} 層 ▶</button>`:""}
            ${t&&e.hasNextStage?`<button class="btn ${e.state.isTrialMode?"":"btn-gold"}" id="btn-next-stage">${e.state.isTrialMode?"返回世界地圖":"前往下一關整備 ▶"}</button>`:""}
            <button class="btn btn-primary" id="btn-retry-stage">重新整備本關</button>
            <button class="btn" id="btn-restart-campaign">從序章重開</button>
          </div>
        </div>
      </div>
    `}renderBackpackModal(e){const{state:t}=e,n=new Set(t.units.filter(o=>o.team==="player").map(o=>o.weaponId)),s=new Set(t.units.filter(o=>o.team==="player").map(o=>o.armorId)),a=[];if(this.backpackTab==="all"||this.backpackTab==="weapon")for(const o of t.ownedWeapons){const l=st[o];l&&a.push(`
          <div class="backpack-card">
            <img class="px-icon" src="${ia(l.weaponType,l.colorHex)}" alt="${V(l.name)}" />
            <div style="flex:1;min-width:0;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
                <strong style="font-size:13px;">${V(l.name)}</strong>
                ${n.has(o)?'<span class="badge badge-gold">裝備中</span>':'<span class="badge">武器</span>'}
              </div>
              <div style="font-size:11px;color:#93c5fd;margin-top:2px;">攻擊+${l.atk} 魔攻+${l.mag} 射程 ${l.rangeMin}-${l.rangeMax}</div>
              <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">${V(l.description)}</div>
            </div>
          </div>`)}if(this.backpackTab==="all"||this.backpackTab==="armor")for(const o of t.ownedArmors){const l=Zt[o];l&&a.push(`
          <div class="backpack-card">
            <img class="px-icon" src="${sa(o)}" alt="${V(l.name)}" />
            <div style="flex:1;min-width:0;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
                <strong style="font-size:13px;">${V(l.name)}</strong>
                ${s.has(o)?'<span class="badge badge-gold">裝備中</span>':'<span class="badge">防具</span>'}
              </div>
              <div style="font-size:11px;color:#93c5fd;margin-top:2px;">防禦+${l.def} 魔防+${l.mdef}${l.grantsFly?" · 賦予飛行":""}</div>
              <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">${V(l.description)}</div>
            </div>
          </div>`)}if(this.backpackTab==="all"||this.backpackTab==="item")for(const[o,l]of Object.entries(t.inventory)){if(l<=0)continue;const c=Kt[o];c&&a.push(`
          <div class="backpack-card">
            <img class="px-icon" src="${aa(o)}" alt="${V(c.name)}" />
            <div style="flex:1;min-width:0;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
                <strong style="font-size:13px;">${V(c.name)}</strong>
                <span class="badge badge-green">× ${l}</span>
              </div>
              <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">${V(c.description)}</div>
            </div>
          </div>`)}return`
      <div class="modal-backdrop" data-backdrop-close="backpack">
        <div class="panel backpack-modal">
          <div class="modal-header">
            <strong style="font-size:16px;color:var(--accent-gold);">🎒 冒險者背包</strong>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <div class="job-modal-tabs">
                ${[{id:"all",label:"全部"},{id:"weapon",label:"武器"},{id:"armor",label:"防具"},{id:"item",label:"消耗品"}].map(o=>`<button class="btn ${this.backpackTab===o.id?"btn-gold":""}" data-bp-tab="${o.id}">${o.label}</button>`).join("")}
              </div>
              <button class="btn modal-close-x" id="btn-backpack-x" aria-label="關閉">✕</button>
            </div>
          </div>
          <div class="modal-body">
            ${a.length>0?`<div class="backpack-grid">${a.join("")}</div>`:'<div class="backpack-empty">目前背包空空如也，擊敗敵人或過關即可掉落道具！</div>'}
          </div>
          <div class="modal-actions">
            <button class="btn btn-gold" id="btn-backpack-close">關閉背包</button>
          </div>
        </div>
      </div>
    `}renderSaveModal(e){const t=e.saveSlots??[null,null,null],n=e.state.phase!=="title";return`
      <div class="modal-backdrop" data-backdrop-close="save">
        <div class="panel save-modal">
          <div class="modal-header">
            <strong style="font-size:16px;color:var(--accent-gold);">💾 冒險紀錄（3 欄位存檔 / 讀檔）</strong>
            <button class="btn modal-close-x" id="btn-save-x" aria-label="關閉">✕</button>
          </div>
          <div class="modal-body" style="display:flex;flex-direction:column;gap:10px;">
            ${[0,1,2].map(a=>{const r=t[a]??null,o=this.confirmDeleteSlot===a;if(!r)return`
            <div class="save-slot-card empty">
              <div>
                <strong style="font-size:14px;">欄位 ${a+1}</strong>
                <div style="font-size:12px;color:var(--text-muted);margin-top:2px;">空存檔欄位</div>
              </div>
              <div style="display:flex;gap:6px;">
                ${n?`<button class="btn btn-gold" data-save-slot="${a}">💾 存檔</button>`:""}
              </div>
            </div>`;const l=new Date(r.savedAt).toLocaleString("zh-TW",{month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"});return`
          <div class="save-slot-card">
            <div>
              <div style="font-size:14px;font-weight:700;color:var(--accent-gold);">
                欄位 ${a+1} · ${V(r.stageName)}
              </div>
              <div style="font-size:12px;color:#cbd5e1;margin-top:3px;">
                最高 Lv.${r.maxLevel} · 隊伍 ${r.partyCount} 人 · 道具 ${r.itemCount} 件
              </div>
              <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">
                儲存時間：${V(l)}
              </div>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;">
              ${n?`<button class="btn btn-gold" data-save-slot="${a}">💾 覆寫</button>`:""}
              <button class="btn btn-primary" data-load-slot="${a}">📂 讀檔</button>
              ${o?`<button class="btn" style="border-color:#ef4444;color:#fca5a5;" data-confirm-del="${a}">確認刪除</button>
                     <button class="btn" id="btn-cancel-del">取消</button>`:`<button class="btn" data-del-slot="${a}">🗑 刪除</button>`}
            </div>
          </div>`}).join("")}
          </div>
          <div class="modal-actions">
            <button class="btn" id="btn-save-close">關閉</button>
          </div>
        </div>
      </div>
    `}renderCompendiumModal(){const e=[{id:"races",label:"種族"},{id:"jobs",label:"職業與技能"},{id:"statuses",label:"異常狀態"},{id:"items",label:"道具裝備"},{id:"enemies",label:"敵人"}];let t="";if(this.compendiumTab==="races")t=Object.values(_n).map(n=>{const s=ws(n.id,n.id==="beastfolk"?"dragonkin":void 0,"swordsman","sword","player","idle1"),a=n.immuneStatuses.length>0?n.immuneStatuses.map(r=>{var o;return((o=Wt[r])==null?void 0:o.name)??r}).join("、"):"無";return`
            <div class="compendium-card">
              <div class="icon-row">
                <img class="px-portrait" src="${s}" alt="${V(n.name)}" />
                <div>
                  <strong style="font-size:14px;color:var(--accent-gold);">${V(n.name)}</strong>
                  <div style="font-size:11px;color:#93c5fd;">${n.defaultFly?"🪽 天生飛行":"地面步行"} · 熟練減免 ${Math.round(n.masteryDiscount*100)}%</div>
                </div>
              </div>
              <div style="color:#cbd5e1;">${V(n.description)}</div>
              <div style="font-size:11px;color:var(--text-muted);">免疫狀態：${V(a)}</div>
            </div>`}).join("");else if(this.compendiumTab==="jobs")t=Object.keys(pt).map(n=>{const s=pt[n],a=tn("human",n,"","",void 0,1),r=ws("human",void 0,n,s.allowedWeapons[0]??"sword","player","idle1"),o=s.jobSkills.map(l=>{var h;const c=zt[l.skillId];if(!c)return"";const d=c.statusEffect?(h=Wt[c.statusEffect])==null?void 0:h.name:null;return`
                <div style="padding:4px 6px;border-radius:4px;background:rgba(30,41,59,0.7);border:1px solid rgba(148,163,184,0.2);">
                  <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;">
                    <strong>Lv.${l.level} ${V(c.name)}</strong>
                    <span style="color:#93c5fd;">MP ${c.mpCost} · 射程 ${c.rangeMin}-${c.rangeMax}${d?` · ${V(d)}`:""}</span>
                  </div>
                  <div style="font-size:10px;color:var(--text-muted);margin-top:1px;">${V(c.description)}</div>
                </div>`}).join("");return`
            <div class="compendium-card">
              <div class="icon-row">
                <img class="px-portrait" src="${r}" alt="${V(s.name)}" />
                <div>
                  <strong style="font-size:14px;color:var(--accent-gold);">${V(s.name)}</strong>
                  <div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:2px;">
                    <span class="badge">Tier ${s.tier}</span>
                    ${s.exclusiveRace?`<span class="badge badge-gold">${V(_n[s.exclusiveRace].name)}專屬</span>`:'<span class="badge">通用職業</span>'}
                  </div>
                  <div style="font-size:10px;color:var(--text-muted);margin-top:2px;">${V(s.role)} · ${V(s.prereqDesc)}</div>
                </div>
              </div>
              <div style="color:#cbd5e1;">${V(s.description)}</div>
              ${fr(a,!0)}
              <div style="display:flex;flex-direction:column;gap:4px;margin-top:4px;">
                <div style="font-size:11px;font-weight:700;color:var(--accent-gold);">職業階梯技能（Lv.1–Lv.5）</div>
                ${o}
              </div>
            </div>`}).join("");else if(this.compendiumTab==="statuses")t=Object.values(Wt).map(n=>{const s=n.category==="buff"?"增益":n.category==="debuff"?"減益":"特殊";return`
            <div class="compendium-card">
              <div class="icon-row" style="justify-content:space-between;">
                <div class="icon-row">
                  <img class="px-icon" src="${Ro(n.id)}" alt="${V(n.name)}" />
                  <strong style="color:${n.colorHex};">${V(n.name)}</strong>
                </div>
                <span class="badge">${s} · ${n.defaultTurns}t</span>
              </div>
              <div style="color:#cbd5e1;">${V(n.description)}</div>
            </div>`}).join("");else if(this.compendiumTab==="items"){const n=Object.values(st).map(r=>{const o=r.defaultSkillId?zt[r.defaultSkillId]:null;return`
          <div class="compendium-card">
            <div class="icon-row">
              <img class="px-icon" src="${ia(r.weaponType,r.colorHex)}" alt="${V(r.name)}" />
              <div>
                <strong style="color:var(--accent-gold);">${V(r.name)}</strong>
                <div style="font-size:11px;color:#93c5fd;">武器 · ATK+${r.atk} MAG+${r.mag} 射程 ${r.rangeMin}-${r.rangeMax}</div>
              </div>
            </div>
            <div style="color:#cbd5e1;">${V(r.description)}</div>
            ${o?`<div style="font-size:11px;color:#fde047;">代表共鳴技：<strong>${V(o.name)}</strong> — ${V(o.description)}</div>`:""}
          </div>`}),s=Object.values(Zt).map(r=>{const o=zt[r.armorSkillId];return`
          <div class="compendium-card">
            <div class="icon-row">
              <img class="px-icon" src="${sa(r.id)}" alt="${V(r.name)}" />
              <div>
                <strong style="color:#93c5fd;">${V(r.name)}</strong>
                <div style="font-size:11px;color:#cbd5e1;">防具 · DEF+${r.def} MDEF+${r.mdef}${r.grantsFly?" · 飛行":""}</div>
              </div>
            </div>
            <div style="color:#cbd5e1;">${V(r.description)}</div>
            ${o?`<div style="font-size:11px;color:#86efac;">防具專屬技：<strong>${V(o.name)}</strong> — ${V(o.description)}</div>`:""}
          </div>`}),a=Object.values(Kt).map(r=>`
          <div class="compendium-card">
            <div class="icon-row">
              <img class="px-icon" src="${aa(r.id)}" alt="${V(r.name)}" />
              <div>
                <strong style="color:#86efac;">${V(r.name)}</strong>
                <div style="font-size:11px;color:#cbd5e1;">消耗品 · 射程 ${r.range}</div>
              </div>
            </div>
            <div style="color:#cbd5e1;">${V(r.description)}</div>
          </div>`);t=[...n,...s,...a].join("")}else{const n=new Set;t=Ki.flatMap(a=>a.enemies).filter(a=>n.has(a.name)?!1:(n.add(a.name),!0)).map(a=>{var d;const r=((d=st[a.weaponId])==null?void 0:d.weaponType)??"sword",o=ws(a.race,a.subRace,a.job,r,"enemy","idle1",a.enemyVisual),l=[];if(a.dropWeaponId&&st[a.dropWeaponId]&&l.push(st[a.dropWeaponId].name),a.dropArmorId&&Zt[a.dropArmorId]&&l.push(Zt[a.dropArmorId].name),a.dropItems)for(const h of a.dropItems)Kt[h.itemId]&&l.push(`${Kt[h.itemId].name}×${h.qty}`);const c=(a.extraSkills??[]).map(h=>{var u;return((u=zt[h])==null?void 0:u.name)??h}).join("、");return`
            <div class="compendium-card">
              <div class="icon-row">
                <img class="px-portrait" src="${o}" alt="${V(a.name)}" />
                <div>
                  <strong style="color:#fca5a5;">${V(a.name)}</strong>
                  <div style="font-size:11px;color:#cbd5e1;">${V(pt[a.job].name)} · EXP ${a.expReward??75}</div>
                </div>
              </div>
              <div style="font-size:11px;color:#93c5fd;">特技：${V(c||"職業基礎技")}</div>
              <div style="font-size:11px;color:#fde047;">掉落：${V(l.join("、")||"無")}</div>
            </div>`}).join("")}return`
      <div class="modal-backdrop" data-backdrop-close="compendium">
        <div class="panel compendium-modal">
          <div class="modal-header">
            <strong style="font-size:16px;color:var(--accent-gold);">📖 冒險者圖鑑</strong>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <div class="job-modal-tabs" style="flex-wrap:wrap;">
                ${e.map(n=>`<button class="btn ${this.compendiumTab===n.id?"btn-gold":""}" data-comp-tab="${n.id}">${n.label}</button>`).join("")}
              </div>
              <button class="btn modal-close-x" id="btn-compendium-x" aria-label="關閉">✕</button>
            </div>
          </div>
          <div class="modal-body">
            <div class="compendium-body">${t}</div>
          </div>
          <div class="modal-actions">
            <button class="btn btn-gold" id="btn-compendium-close">關閉圖鑑</button>
          </div>
        </div>
      </div>
    `}renderWorldMap(e){const{state:t}=e,n=new Map(Ts.map(o=>[o.id,o])),s=Ts.flatMap(o=>o.connectedTo.map(l=>{const c=n.get(l);if(!c)return"";const d=c.kind==="side"||o.kind==="side",h=d?"#0891b2":"#b45309",u=d?'stroke-dasharray="5,3"':"";return`<line x1="${o.xPct}%" y1="${o.yPct}%" x2="${c.xPct}%" y2="${c.yPct}%" stroke="${h}" stroke-width="2.5" ${u} />`})).join(""),a=Ts.map(o=>{const l=ah(t,o.id),c=o.stageIndex!==void 0&&t.completedStages.includes(o.stageIndex),d=o.kind==="tavern"?"🍺 銀秤酒館":o.kind==="trial"?"🗼 無盡試煉":o.kind==="side"?"🌿 支線":"⚔️ 主線",h=l?o.kind==="trial"?`第 ${t.trialFloor??1} 層`:c?"✓ 已通關":o.kind==="tavern"?"點擊進入商店":"點擊出戰":"🔒 未解鎖";return`
        <button class="worldmap-node ${o.kind} ${c?"cleared":""} ${l?"":"locked"}"
                data-world-node="${V(o.id)}"
                style="left:${o.xPct}%;top:${o.yPct}%;"
                ${l?"":"disabled"}>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;font-size:10px;font-weight:800;">
            <span>${d}</span>
            <span style="color:${c?"#15803d":l?"#92400e":"#573b26"};">${h}</span>
          </div>
          <div style="font-size:13px;font-weight:800;margin-top:2px;">${V(o.name)}</div>
          <div style="font-size:10px;opacity:0.82;margin-top:1px;">${V(o.subtitle)}</div>
        </button>`}).join(""),r=t.units.filter(o=>o.team==="player").map(o=>`${o.name} Lv.${o.level}`).join(" · ");return`
      <div class="worldmap-screen">
        <div class="panel worldmap-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <div>
              <strong style="font-size:16px;color:var(--accent-gold);">🗺️ 艾爾多利亞大陸 — 分歧路線地圖</strong>
              <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">隊伍：${V(r)}</div>
            </div>
            <div style="display:flex;gap:8px;align-items:center;">
              <span class="badge badge-gold">💰 ${t.gold} G</span>
              <span class="badge">實線：主線劇情</span>
              <span class="badge" style="border-color:#06b6d4;color:#67e8f9;">虛線：支線委託</span>
            </div>
          </div>
          <div class="worldmap-scroll">
            <div class="worldmap-canvas">
              <svg class="worldmap-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
                ${s}
              </svg>
              ${a}
            </div>
          </div>
        </div>
      </div>
    `}renderTavernModal(e){const{state:t}=e,n=[{id:"weapon",label:"武器"},{id:"armor",label:"防具"},{id:"item",label:"消耗品"},{id:"recruit",label:"招募夥伴"}];let s="";if(this.tavernTab==="recruit")s=Pl.map(a=>{var h;const r=t.recruitedIds.includes(a.id),o=t.gold>=a.cost,l=pt[a.startingJob],c=((h=_n[a.race])==null?void 0:h.name)??a.race,d=r||!o;return`
          <div class="backpack-card" style="justify-content:space-between;">
            <div class="icon-row" style="align-items:flex-start;flex:1;">
              <img class="px-portrait painted-portrait" src="${ai(a.name,a.race,a.startingJob)}" alt="${V(a.name)}" />
              <div style="min-width:0;">
                <strong style="font-size:13px;">${V(a.name)}</strong>
                <div style="font-size:11px;color:#93c5fd;margin-top:2px;">${V(c)} · ${V(l.name)}</div>
                <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">${V(a.bio)}</div>
              </div>
            </div>
            <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px;flex-shrink:0;">
              <span class="badge badge-gold">${a.cost} G</span>
              <button class="btn btn-gold" data-recruit-id="${V(a.id)}" style="padding:4px 10px;font-size:11px;" ${d?"disabled":""}>${r?"已入隊":o?"招募":"金幣不足"}</button>
            </div>
          </div>`}).join("");else{const a=t.units.find(c=>c.id===e.prepSelectedUnitId&&c.team==="player")??t.units.find(c=>c.team==="player"),r=a?st[a.weaponId]:null,o=a?Zt[a.armorId]:null;s=cc.filter(c=>c.kind===this.tavernTab).map((c,d)=>{const h=t.gold>=c.price;let u=c.id,f="",p="",_="",g=!1;if(c.kind==="weapon"&&st[c.id]){const y=st[c.id],x=y.defaultSkillId?zt[y.defaultSkillId]:null,v=y.atk-((r==null?void 0:r.atk)??0),C=y.mag-((r==null?void 0:r.mag)??0),E=[Si("ΔATK ",v),Si("ΔMAG ",C)].filter(Boolean).join(" ");u=y.name,f=x?`專屬技【${x.name}】：${x.description}`:y.description,p=`攻擊+${y.atk} 魔攻+${y.mag} 射程 ${y.rangeMin}-${y.rangeMax}${E?` (${E})`:""}`,_=ia(y.weaponType,y.colorHex),g=t.ownedWeapons.includes(c.id)}else if(c.kind==="armor"&&Zt[c.id]){const y=Zt[c.id],x=zt[y.armorSkillId],v=y.def-((o==null?void 0:o.def)??0),C=y.mdef-((o==null?void 0:o.mdef)??0),E=[Si("ΔDEF ",v),Si("ΔMDEF ",C)].filter(Boolean).join(" ");u=y.name,f=x?`防具技【${x.name}】：${x.description}`:y.description,p=`防禦+${y.def} 魔防+${y.mdef}${y.grantsFly?" · 賦予飛行":""}${E?` (${E})`:""}`,_=sa(c.id),g=t.ownedArmors.includes(c.id)}else if(c.kind==="item"&&Kt[c.id]){const y=Kt[c.id];u=y.name,f=y.description,p=`持有：${t.inventory[c.id]??0} 個`,_=aa(c.id)}const m=!h||g;return`
            <div class="backpack-card" style="justify-content:space-between;">
              <div class="icon-row" style="align-items:flex-start;flex:1;">
                ${_?`<img class="px-icon" src="${_}" alt="${V(u)}" />`:""}
                <div style="min-width:0;">
                  <strong style="font-size:13px;">${V(u)}</strong>
                  <div style="font-size:11px;color:#93c5fd;margin-top:2px;">${V(p)}</div>
                  <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">${V(f)}</div>
                </div>
              </div>
              <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px;flex-shrink:0;">
                <span class="badge badge-gold">${c.price} G</span>
                <button class="btn btn-gold" data-buy-idx="${d}" style="padding:4px 10px;font-size:11px;" ${m?"disabled":""}>${g?"已擁有":h?"購買":"金幣不足"}</button>
              </div>
            </div>`}).join("")}return`
      <div class="modal-backdrop" data-backdrop-close="tavern">
        <div class="panel tavern-modal">
          <div class="modal-header">
            <div>
              <strong style="font-size:16px;color:var(--accent-gold);">🍺 銀秤星紋酒館</strong>
              <span class="badge badge-gold" style="margin-left:8px;">💰 ${t.gold} G</span>
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <div class="job-modal-tabs" style="flex-wrap:wrap;">
                ${n.map(a=>`<button class="btn ${this.tavernTab===a.id?"btn-gold":""}" data-tavern-tab="${a.id}">${a.label}</button>`).join("")}
              </div>
              <button class="btn modal-close-x" id="btn-tavern-x" aria-label="關閉">✕</button>
            </div>
          </div>
          <div class="modal-body">
            <div class="backpack-grid">${s}</div>
          </div>
          <div class="modal-actions">
            <button class="btn btn-gold" id="btn-tavern-close">離開酒館</button>
          </div>
        </div>
      </div>
    `}bindDomEvents(e){var f,p,_,g,m,y,x,v,C,E,A,R,M,b,I,L,U,W,Z,q,se,Y,ue,ve,Ie,Ye,mt,te,le,Te,ge,Be,Ve,Je,At,at,Lt,O,nn,et,tt,Ue,Mt,Le,k,w,$,ne,re,Q,Ee,_e,ye,rt,oe,Me,Ne,Ge,we,nt,je,bt,N,pe,J,ie;const t=z=>this.root.querySelector(`#${z}`);(f=t("btn-rot-left"))==null||f.addEventListener("click",()=>this.cb.onRotateLeft()),(p=t("btn-rot-right"))==null||p.addEventListener("click",()=>this.cb.onRotateRight()),(_=t("btn-zoom-in"))==null||_.addEventListener("click",()=>{var z,F;return(F=(z=this.cb).onZoomIn)==null?void 0:F.call(z)}),(g=t("btn-zoom-out"))==null||g.addEventListener("click",()=>{var z,F;return(F=(z=this.cb).onZoomOut)==null?void 0:F.call(z)}),(m=t("btn-speed-toggle"))==null||m.addEventListener("click",()=>{var z,F;return(F=(z=this.cb).onToggleSpeed)==null?void 0:F.call(z)}),(y=t("btn-weather-toggle"))==null||y.addEventListener("click",()=>{var z,F;return(F=(z=this.cb).onCycleWeather)==null?void 0:F.call(z)}),(x=t("btn-danger-zone"))==null||x.addEventListener("click",()=>{var z,F;return(F=(z=this.cb).onToggleDangerZone)==null?void 0:F.call(z)}),(v=t("btn-sys-menu"))==null||v.addEventListener("click",()=>{this.sysMenuOpen=!this.sysMenuOpen,this.lastCtx&&this.render(this.lastCtx)}),(C=t("btn-toggle-unit-stats"))==null||C.addEventListener("click",()=>{this.unitStatsExpanded=!this.unitStatsExpanded,this.lastCtx&&this.render(this.lastCtx)}),(E=t("btn-mute"))==null||E.addEventListener("click",()=>this.cb.onToggleMute()),(A=t("btn-title-mute"))==null||A.addEventListener("click",()=>this.cb.onToggleMute()),(R=t("btn-start-battle"))==null||R.addEventListener("click",()=>this.cb.onStartBattle()),(M=t("btn-new-game"))==null||M.addEventListener("click",()=>{var z,F;return(F=(z=this.cb).onNewGame)==null?void 0:F.call(z)}),(b=t("btn-continue-latest"))==null||b.addEventListener("click",()=>{var z,F;return(F=(z=this.cb).onContinueLatest)==null?void 0:F.call(z)}),(I=t("btn-return-title"))==null||I.addEventListener("click",()=>{var z,F;return(F=(z=this.cb).onReturnTitle)==null?void 0:F.call(z)}),(L=t("btn-open-worldmap"))==null||L.addEventListener("click",()=>{var z,F;return(F=(z=this.cb).onOpenWorldMap)==null?void 0:F.call(z)}),this.root.querySelectorAll("[data-world-node]").forEach(z=>{z.addEventListener("click",()=>{var ze,Ct;const F=z.getAttribute("data-world-node");if(!F)return;const fe=Ts.find(lt=>lt.id===F);(fe==null?void 0:fe.kind)==="tavern"?(this.tavernOpen=!0,this.lastCtx&&this.render(this.lastCtx)):(Ct=(ze=this.cb).onEnterWorldNode)==null||Ct.call(ze,F)})}),(U=t("btn-open-tavern"))==null||U.addEventListener("click",()=>{this.tavernOpen=!0,this.lastCtx&&this.render(this.lastCtx)});const n=()=>{this.tavernOpen=!1,this.lastCtx&&this.render(this.lastCtx)};(W=t("btn-tavern-close"))==null||W.addEventListener("click",n),(Z=t("btn-tavern-x"))==null||Z.addEventListener("click",n),this.root.querySelectorAll("[data-tavern-tab]").forEach(z=>{z.addEventListener("click",()=>{const F=z.getAttribute("data-tavern-tab");F&&(this.tavernTab=F,this.lastCtx&&this.render(this.lastCtx))})}),this.root.querySelectorAll("[data-recruit-id]").forEach(z=>{z.addEventListener("click",()=>{var fe,ze;const F=z.getAttribute("data-recruit-id");F&&((ze=(fe=this.cb).onRecruitHero)==null||ze.call(fe,F))})}),this.root.querySelectorAll("[data-buy-idx]").forEach(z=>{z.addEventListener("click",()=>{var Ct,lt;const F=Number(z.getAttribute("data-buy-idx")),ze=cc.filter(fn=>fn.kind===this.tavernTab)[F];ze&&((lt=(Ct=this.cb).onBuyShopItem)==null||lt.call(Ct,ze))})});const s=()=>{this.saveModalOpen=!0,this.confirmDeleteSlot=null,this.lastCtx&&this.render(this.lastCtx)};(q=t("btn-open-save"))==null||q.addEventListener("click",s),(se=t("btn-title-load"))==null||se.addEventListener("click",s);const a=()=>{this.saveModalOpen=!1,this.confirmDeleteSlot=null,this.lastCtx&&this.render(this.lastCtx)};(Y=t("btn-save-close"))==null||Y.addEventListener("click",a),(ue=t("btn-save-x"))==null||ue.addEventListener("click",a),this.root.querySelectorAll("[data-save-slot]").forEach(z=>{z.addEventListener("click",()=>{var fe,ze;const F=Number(z.getAttribute("data-save-slot"));(ze=(fe=this.cb).onSaveSlot)==null||ze.call(fe,F)})}),this.root.querySelectorAll("[data-load-slot]").forEach(z=>{z.addEventListener("click",()=>{var fe,ze;const F=Number(z.getAttribute("data-load-slot"));this.saveModalOpen=!1,(ze=(fe=this.cb).onLoadSlot)==null||ze.call(fe,F)})}),this.root.querySelectorAll("[data-del-slot]").forEach(z=>{z.addEventListener("click",()=>{this.confirmDeleteSlot=Number(z.getAttribute("data-del-slot")),this.lastCtx&&this.render(this.lastCtx)})}),(ve=t("btn-cancel-del"))==null||ve.addEventListener("click",()=>{this.confirmDeleteSlot=null,this.lastCtx&&this.render(this.lastCtx)}),this.root.querySelectorAll("[data-confirm-del]").forEach(z=>{z.addEventListener("click",()=>{var fe,ze;const F=Number(z.getAttribute("data-confirm-del"));this.confirmDeleteSlot=null,(ze=(fe=this.cb).onDeleteSlot)==null||ze.call(fe,F)})});const r=()=>{this.compendiumOpen=!0,this.lastCtx&&this.render(this.lastCtx)};(Ie=t("btn-open-compendium"))==null||Ie.addEventListener("click",r),(Ye=t("btn-title-compendium"))==null||Ye.addEventListener("click",r);const o=()=>{this.compendiumOpen=!1,this.lastCtx&&this.render(this.lastCtx)};(mt=t("btn-compendium-close"))==null||mt.addEventListener("click",o),(te=t("btn-compendium-x"))==null||te.addEventListener("click",o),this.root.querySelectorAll("[data-comp-tab]").forEach(z=>{z.addEventListener("click",()=>{const F=z.getAttribute("data-comp-tab");F&&(this.compendiumTab=F,this.lastCtx&&this.render(this.lastCtx))})});const l=()=>{this.backpackOpen=!this.backpackOpen,this.lastCtx&&this.render(this.lastCtx)};(le=t("btn-open-backpack"))==null||le.addEventListener("click",l),(Te=t("btn-prep-backpack"))==null||Te.addEventListener("click",l);const c=()=>{this.backpackOpen=!1,this.lastCtx&&this.render(this.lastCtx)};(ge=t("btn-backpack-close"))==null||ge.addEventListener("click",c),(Be=t("btn-backpack-x"))==null||Be.addEventListener("click",c),this.root.querySelectorAll("[data-bp-tab]").forEach(z=>{z.addEventListener("click",()=>{const F=z.getAttribute("data-bp-tab");F&&(this.backpackTab=F,this.lastCtx&&this.render(this.lastCtx))})}),(Ve=t("btn-dlg-next"))==null||Ve.addEventListener("click",()=>this.cb.onDialogueNext()),(Je=t("btn-dlg-skip"))==null||Je.addEventListener("click",()=>this.cb.onDialogueSkip()),(At=t("btn-mid-dlg-next"))==null||At.addEventListener("click",()=>{var z,F;return(F=(z=this.cb).onMidDialogueNext)==null?void 0:F.call(z)}),(at=t("btn-mid-dlg-skip"))==null||at.addEventListener("click",()=>{var z,F;return(F=(z=this.cb).onMidDialogueSkip)==null?void 0:F.call(z)}),this.root.querySelectorAll("[data-backdrop-close]").forEach(z=>{z.addEventListener("click",F=>{if(F.target!==z)return;const fe=z.getAttribute("data-backdrop-close");fe==="tavern"?this.tavernOpen=!1:fe==="save"?(this.saveModalOpen=!1,this.confirmDeleteSlot=null):fe==="compendium"?this.compendiumOpen=!1:fe==="backpack"?this.backpackOpen=!1:fe==="job"&&(this.jobRingOpen=!1,this.jobRingPreviewJob=null),this.lastCtx&&this.render(this.lastCtx)})}),(Lt=t("btn-toggle-prep-drawer"))==null||Lt.addEventListener("click",()=>{this.prepDrawerOpen=!this.prepDrawerOpen,this.lastCtx&&this.render(this.lastCtx)}),this.root.querySelectorAll("[data-toggle-deploy]").forEach(z=>{z.addEventListener("click",F=>{var ze,Ct;F.stopPropagation();const fe=z.getAttribute("data-toggle-deploy");fe&&((Ct=(ze=this.cb).onToggleDeploy)==null||Ct.call(ze,fe))})}),this.root.querySelectorAll("[data-prep-unit]").forEach(z=>{z.addEventListener("click",()=>{const F=z.getAttribute("data-prep-unit");F&&this.cb.onPrepSelectUnit(F)})});const d=e.state.units.find(z=>z.id===e.prepSelectedUnitId)??e.state.units.find(z=>z.team==="player"),h=(d==null?void 0:d.id)??"";(O=t("btn-open-job-ring"))==null||O.addEventListener("click",()=>{this.jobRingOpen=!0,this.jobModalTab="tree",this.jobRingPreviewJob=(d==null?void 0:d.job)??"swordsman",this.lastCtx&&this.render(this.lastCtx)}),(nn=t("btn-tab-tree"))==null||nn.addEventListener("click",()=>{this.jobModalTab="tree",this.lastCtx&&this.render(this.lastCtx)}),(et=t("btn-tab-ring"))==null||et.addEventListener("click",()=>{this.jobModalTab="ring",this.lastCtx&&this.render(this.lastCtx)});const u=()=>{this.jobRingOpen=!1,this.jobRingPreviewJob=null,this.lastCtx&&this.render(this.lastCtx)};(tt=t("btn-job-ring-cancel"))==null||tt.addEventListener("click",u),(Ue=t("btn-job-ring-x"))==null||Ue.addEventListener("click",u),(Mt=t("btn-job-ring-confirm"))==null||Mt.addEventListener("click",()=>{const z=this.jobRingPreviewJob;this.jobRingOpen=!1,this.jobRingPreviewJob=null,h&&z?this.cb.onPrepChangeJob(h,z):this.lastCtx&&this.render(this.lastCtx)}),this.root.querySelectorAll("[data-ring-job]").forEach(z=>{z.addEventListener("click",()=>{const F=z.getAttribute("data-ring-job");F&&(this.jobRingPreviewJob=F,this.lastCtx&&this.render(this.lastCtx))})}),(Le=t("sel-job"))==null||Le.addEventListener("change",z=>{const F=z.target.value;h&&this.cb.onPrepChangeJob(h,F)}),(k=t("sel-subjob"))==null||k.addEventListener("change",z=>{var fe,ze;const F=z.target.value;h&&((ze=(fe=this.cb).onSetSubJob)==null||ze.call(fe,h,F||void 0))}),(w=t("sel-reaction"))==null||w.addEventListener("change",z=>{var fe,ze;const F=z.target.value;h&&((ze=(fe=this.cb).onSetReaction)==null||ze.call(fe,h,F||void 0))}),($=t("sel-passive"))==null||$.addEventListener("change",z=>{var fe,ze;const F=z.target.value;h&&((ze=(fe=this.cb).onSetPassive)==null||ze.call(fe,h,F||void 0))}),(ne=t("sel-weapon"))==null||ne.addEventListener("change",z=>{const F=z.target.value;h&&F&&this.cb.onPrepChangeWeapon(h,F)}),(re=t("sel-armor"))==null||re.addEventListener("change",z=>{const F=z.target.value;h&&F&&this.cb.onPrepChangeArmor(h,F)}),(Q=t("btn-unequip-weapon"))==null||Q.addEventListener("click",()=>{var z,F;h&&((F=(z=this.cb).onPrepUnequipWeapon)==null||F.call(z,h))}),(Ee=t("btn-unequip-armor"))==null||Ee.addEventListener("click",()=>{var z,F;h&&((F=(z=this.cb).onPrepUnequipArmor)==null||F.call(z,h))}),(_e=t("btn-act-move"))==null||_e.addEventListener("click",()=>this.cb.onSelectActionMode("move")),(ye=t("btn-act-attack"))==null||ye.addEventListener("click",()=>this.cb.onSelectActionMode("attack")),(rt=t("btn-act-skill"))==null||rt.addEventListener("click",()=>this.cb.onSelectActionMode("skill")),(oe=t("btn-act-item"))==null||oe.addEventListener("click",()=>this.cb.onSelectActionMode("item")),(Me=t("btn-act-wait"))==null||Me.addEventListener("click",()=>this.cb.onSelectActionMode("facing")),(Ne=t("btn-undo-move"))==null||Ne.addEventListener("click",()=>{var z,F;return(F=(z=this.cb).onUndoMove)==null?void 0:F.call(z)}),(Ge=t("btn-cancel-mode"))==null||Ge.addEventListener("click",()=>this.cb.onSelectActionMode("idle")),(we=t("btn-cancel-performing"))==null||we.addEventListener("click",()=>{var z,F;return(F=(z=this.cb).onCancelPerforming)==null?void 0:F.call(z)}),(nt=t("btn-toggle-battle-log"))==null||nt.addEventListener("click",()=>{this.battleLogOpen=!this.battleLogOpen,this.lastCtx&&this.render(this.lastCtx)}),(je=t("btn-close-battle-log"))==null||je.addEventListener("click",()=>{this.battleLogOpen=!1,this.lastCtx&&this.render(this.lastCtx)}),(bt=t("btn-dismiss-tip"))==null||bt.addEventListener("click",()=>{this.prologueTipDismissed=!0,this.lastCtx&&this.render(this.lastCtx)}),this.root.querySelectorAll("[data-skill-filter]").forEach(z=>{z.addEventListener("click",()=>{const F=z.getAttribute("data-skill-filter");F&&(this.skillFilter=F,this.lastCtx&&this.render(this.lastCtx))})}),this.root.querySelectorAll("[data-skill-id]").forEach(z=>{z.addEventListener("click",()=>{const F=z.getAttribute("data-skill-id");F&&this.cb.onSelectSkill(F)})}),this.root.querySelectorAll("[data-item-id]").forEach(z=>{z.addEventListener("click",()=>{const F=z.getAttribute("data-item-id");F&&this.cb.onSelectItem(F)})}),this.root.querySelectorAll("[data-facing]").forEach(z=>{z.addEventListener("click",()=>{const F=Number(z.getAttribute("data-facing"));this.cb.onConfirmWaitFacing(F)})}),(N=t("btn-next-trial"))==null||N.addEventListener("click",()=>{var z,F;return(F=(z=this.cb).onNextTrialFloor)==null?void 0:F.call(z)}),(pe=t("btn-next-stage"))==null||pe.addEventListener("click",()=>this.cb.onNextStage()),(J=t("btn-retry-stage"))==null||J.addEventListener("click",()=>this.cb.onRetryStage()),(ie=t("btn-restart-campaign"))==null||ie.addEventListener("click",()=>this.cb.onRestartCampaign())}}function B1(i){return i.mpCost>=12||i.aoeRadius>=1||i.power>=1.4||i.id.includes("astral")||i.id.includes("fireball")||i.id.includes("meteor")||i.id.includes("dragon")||i.id.includes("holy")||i.id.includes("void")}function O1(i,e){if(i.team==="enemy")return e.damageType==="magical"?"「墜入虛空與星骸的深淵吧！」":"「在帝國的鐵蹄之下顫抖吧！」";const t=i.name;return t.includes("雷歐")?"「星紋呀，匯聚於吾劍之上——！」":t.includes("莉莉絲")?"「聆聽星靈的低語，綻放吧！」":t.includes("卡爾")?"「龍血沸騰——這一擊粉碎一切！」":t.includes("零式")?"「星核超頻解放——最大出力！」":i.race==="elf"?"「疾風與星光，指引吾之刃！」":i.race==="beastfolk"?"「感受太古血脈的咆哮吧！」":i.race==="automaton"?"「戰術殲滅協定——即刻執行！」":"「以榮耀與信念，斬斷命運！」"}function H1(i){return`#${i.toString(16).padStart(6,"0")}`}function G1(i,e,t,n=1){return new Promise(s=>{if(typeof document>"u"){s();return}const a=document.getElementById("ult-cutin-overlay");a&&a.remove();const r=H1(t),o=ai(i.name,i.race,i.job),l=pu(i),c=O1(i,e),d=e.aoeRadius>=1||e.mpCost>=18?"SECRET ART · 秘傳奧義":"ARCANE ART · 戰技解放",h=document.createElement("div");h.id="ult-cutin-overlay",h.className=`ult-cutin-overlay ${i.team==="enemy"?"ult-enemy":"ult-ally"}`,h.style.setProperty("--ult-accent",r),h.innerHTML=`
      <div class="ult-bar ult-bar-top"></div>
      <div class="ult-speedlines"></div>
      <div class="ult-band">
        <img class="ult-bg-sprite" src="${l}" alt="" />
        <div class="ult-portrait-wrap">
          <img class="ult-portrait" src="${o}" alt="${i.name}" />
        </div>
        <div class="ult-text-block">
          <div class="ult-kicker">${d}</div>
          <div class="ult-skill-name">${e.name}</div>
          <div class="ult-quote">${c}</div>
          <div class="ult-caster-tag">— ${i.name}</div>
        </div>
      </div>
      <div class="ult-flash"></div>
      <div class="ult-bar ult-bar-bottom"></div>
    `,document.body.appendChild(h);const u=Math.round(1150/Math.max(1,n)),f=Math.round(920/Math.max(1,n));window.setTimeout(()=>{h.classList.add("ult-exit")},f),window.setTimeout(()=>{h.remove(),s()},u)})}const V1=document.getElementById("app");V1.innerHTML='<div id="canvas-container"></div><div id="hud-root"></div>';const _u=document.getElementById("canvas-container"),$1=document.getElementById("hud-root");let G=Dr(0);G.phase="title";let In=0;var Zd;let cn=((Zd=G.units.find(i=>i.team==="player"))==null?void 0:Zd.id)??null,Qe="idle",hn=null,zn=null,Il=null,Jt=null,Ut=!1,ya=1,Pr=!1,Yi=null,Rs=0;const De=new U1(_u);De.onThunderFlash=()=>xe.playThunder();De.loadMap(G.map);De.syncUnits(G.units,G.activeUnitId);function Ls(i){return new Promise(e=>setTimeout(e,Math.round(i/ya)))}function ki(){return G.activeUnitId?G.units.find(i=>i.id===G.activeUnitId&&i.alive)??null:null}function W1(i){return i.id==="skl_astral_ramuh"?{kind:"summon",color:16436245}:i.id==="skl_fireball"?{kind:"fire",color:16347926}:i.id==="skl_star_bolt"||i.id==="skl_pin_shot"?{kind:"arrow",color:4906624}:i.damageType==="heal"||i.damageType==="repair"?{kind:"heal",color:4906624}:i.damageType==="buff"?{kind:"buff",color:3718648}:i.damageType==="magical"||i.damageType==="debuff"?{kind:"magic",color:11032055}:{kind:i.power>=1.5?"heavy_slash":"slash",color:16707722}}function Pi(i){for(const e of i){if(e.x!==void 0&&e.z!==void 0)if(De.spawnFloatingText(e.x,e.z,e.text,e.color),e.assistUnitId&&(De.playChainAssistLink(e.assistUnitId,e.x,e.z),xe.playMastery()),e.type==="skill_mastered")De.spawnMasteryBurst(e.x,e.z),xe.playMastery();else if(e.type==="damage"){const t=e.text.includes("背刺");e.unitId&&De.playHitImpact(e.unitId,t),xe.playHit(t)}else e.type==="heal"&&xe.playHeal();e.type==="phase_change"&&(e.text==="MID_BATTLE_DIALOGUE"&&G.map.midBattleDialogue?(Yi=G.map.midBattleDialogue.lines,Rs=0):G.phase==="victory"?(xe.playVictory(),$t(G)):G.phase==="defeat"&&xe.playDefeat())}}async function vu(i,e,t){const n=i.weaponId?st[i.weaponId]:void 0,s=(n==null?void 0:n.weaponType)??"fist",a=s==="bow"?"arrow":s==="staff"||s==="orb"||s==="harp"?"magic":"slash";De.playAttackLunge(i.id,e,t),xe.playAttack(s),De.playAttackVfx(a,i.x,i.z,e,t,(n==null?void 0:n.colorHex)??16707722),await Ls(230);const r=af(G,i.id,e,t);Pi(r)}async function bu(i,e,t,n){var c;const s=zt[e];if(!s)return;const{kind:a,color:r}=W1(s),o=B1(s);De.playCastAnimation(i.id,r),o?(xe.playUltimateCutIn(),await G1(i,s,r,ya)):(xe.playCast(),await Ls(260)),De.playAttackLunge(i.id,t,n),De.playAttackVfx(a,i.x,i.z,t,n,r,o),s.damageType==="heal"||s.damageType==="repair"||s.damageType==="buff"?xe.playHeal():s.damageType==="magical"?xe.playMagic():xe.playAttack((c=st[i.weaponId])==null?void 0:c.weaponType),await Ls(o?320:240);const l=rf(G,i.id,e,t,n);Pi(l)}function j1(){if(G.phase==="prep"){const t=G.map.deploymentTiles.map(s=>({x:s.x,z:s.z,kind:"deploy"})),n=G.units.find(s=>s.id===cn);n&&t.push({x:n.x,z:n.z,kind:"selected"}),De.setHighlights(t);return}if(G.phase!=="battle"||Ut){De.setHighlights([]);return}const i=ki();if(!i||i.team!=="player"||He(i,"charm")){De.setHighlights([]);return}const e=[{x:i.x,z:i.z,kind:"selected"}];if(Pr)for(const t of Vu(G))e.push({x:t.x,z:t.z,kind:"danger"});if(Qe==="move"&&!i.hasMoved){const t={...i,stats:{...i.stats,move:zr(G,i)}},n=Ma(G.map,G.units,t);for(const s of n)e.push({x:s.x,z:s.z,kind:"move"})}else if(Qe==="attack"&&!i.hasActed){const t=i.weaponId?st[i.weaponId]:void 0,n=wr(G,i),s=Fn(G.map,i.x,i.z,(t==null?void 0:t.rangeMin)??1,((t==null?void 0:t.rangeMax)??1)+n,(t==null?void 0:t.vRange)??1,(t==null?void 0:t.weaponType)==="bow");for(const a of s)e.push({x:a.x,z:a.z,kind:"attack"})}else if(Qe==="skill"&&hn&&!i.hasActed){const t=zt[hn];if(t){const n=t.heightRangeBonus?wr(G,i):0,s=Fn(G.map,i.x,i.z,t.rangeMin,t.rangeMax+n,t.vRange,t.heightRangeBonus),a=t.targetType==="ally"?"ally":"skill";for(const r of s)e.push({x:r.x,z:r.z,kind:a})}}else if(Qe==="item"&&zn&&!i.hasActed){const t=Kt[zn];if(t){const n=Fn(G.map,i.x,i.z,0,t.range,3,!1);for(const s of n)e.push({x:s.x,z:s.z,kind:"ally"})}}De.setHighlights(e)}function Pe(){const i=ki(),e=i&&i.team==="player"?dh(i).map(a=>({skillId:a.skill.id,source:a.source,used:a.currentCasts,required:a.requiredCasts,mastered:a.isMastered})):[];let t=null,n=null;if(G.phase==="battle"&&!Ut&&i&&i.team==="player"&&Jt&&(Qe==="attack"||Qe==="skill")){if(Qe==="attack"&&Jt.team!==i.team){const a=i.weaponId?st[i.weaponId]:void 0;Fn(G.map,i.x,i.z,(a==null?void 0:a.rangeMin)??1,(a==null?void 0:a.rangeMax)??1,(a==null?void 0:a.vRange)??1,(a==null?void 0:a.weaponType)==="bow").some(o=>o.x===Jt.x&&o.z===Jt.z)&&(n=Jt,t=Ds(G,i,Jt))}else if(Qe==="skill"&&hn){const a=zt[hn];if(a){const r=Fn(G.map,i.x,i.z,a.rangeMin,a.rangeMax,a.vRange,a.heightRangeBonus).some(l=>l.x===Jt.x&&l.z===Jt.z),o=a.targetType==="enemy"?Jt.team!==i.team:a.targetType==="ally"?Jt.team===i.team:Jt.id===i.id;r&&o&&(n=Jt,t=Ds(G,i,Jt,hn))}}}const s=G.units.filter(a=>a.team==="enemy"||a.deployed!==!1);De.syncUnits(s,G.activeUnitId),De.setPrepDragEnabled(G.phase==="prep"),kl.playForPhase(G.phase,G.stageIndex),De.showFacingArrows(G.phase==="battle"&&!Ut&&Qe==="facing"&&(i==null?void 0:i.team)==="player"?i.id:null),j1(),De.syncMapObjects(G.mapObjects),X1.render({state:G,dialogueIndex:In,prepSelectedUnitId:cn,battleMode:Qe,selectedSkillId:hn,selectedItemId:zn,hoveredUnit:Jt,hoveredTile:Il,targetPreview:t,targetUnit:n,turnOrderPreview:nf(G,6),availableSkills:e,hasNextStage:G.stageIndex+1<Ki.length,isMuted:xe.isMuted(),saveSlots:lf(),latestSaveSlotId:gh(),battleSpeed:ya,weatherKind:G.weather??De.getWeather(),weatherBonusText:Ur(G.weather??De.getWeather()).shortBonus,showDangerZone:Pr,midBattleDialogueLines:Yi,midBattleDialogueIndex:Rs})}async function Zi(){if(G.phase!=="battle"||Ut||Yi)return;const i=ki();if(!i)return;if(i.hasMoved&&i.hasActed){if(Ut=!0,Pe(),await Ls(550),G.phase==="battle"){const n=Bo(G,i.id,i.facing);Pi(n)}Qe="idle",Ut=!1,Pe(),Zi();return}if(!(i.team==="enemy"||He(i,"charm")))return;if(Ut=!0,Pe(),await Ls(380),G.phase!=="battle"){Ut=!1;return}const t=hf(G,i);if(t.moveTo&&(ph(G,i.id,t.moveTo.x,t.moveTo.z),xe.playMove(),De.syncUnits(G.units,G.activeUnitId),await Ls(340)),G.phase==="battle"&&(t.action.type==="attack"?await vu(i,t.action.targetX,t.action.targetZ):t.action.type==="skill"&&await bu(i,t.action.skillId,t.action.targetX,t.action.targetZ)),G.phase==="battle"){const n=Bo(G,i.id,t.endFacing);Pi(n)}Qe="idle",hn=null,zn=null,Ut=!1,Pe(),Zi()}function xu(i){if(Ut)return;const e=ki();if(!e||e.team!=="player")return;xe.playUiClick();const t=Bo(G,e.id,i);Pi(t),Qe="idle",hn=null,zn=null,Pe(),Zi()}const X1=new F1($1,{onRotateLeft:()=>{xe.playRotate(),De.rotateLeft()},onRotateRight:()=>{xe.playRotate(),De.rotateRight()},onToggleMute:()=>{const i=!xe.isMuted();xe.setMuted(i),kl.setMuted(i),Pe()},onDialogueNext:()=>{xe.playUiClick(),In+1<G.map.introDialogue.length?In+=1:G.phase="prep",Pe()},onDialogueSkip:()=>{xe.playUiClick(),G.phase="prep",Pe()},onPrepSelectUnit:i=>{xe.playUiClick(),cn=i,Pe()},onPrepChangeJob:(i,e)=>{if(xe.playUiClick(),ju(G,i,e)){const n=G.units.find(s=>s.id===i);n&&De.spawnFloatingText(n.x,n.z,"已轉職","#63b3ed")}$t(G),Pe()},onPrepChangeWeapon:(i,e)=>{xe.playUiClick(),oh(G,i,e),$t(G),Pe()},onPrepChangeArmor:(i,e)=>{xe.playUiClick(),lh(G,i,e),$t(G),Pe()},onStartBattle:()=>{xe.playUiClick();const i=tf(G);Pi(i),Qe="idle",Pe(),Zi()},onSelectActionMode:i=>{Ut||(xe.playUiClick(),Qe=i,i!=="skill"&&(hn=null),i!=="item"&&(zn=null),Pe())},onSelectSkill:i=>{Ut||(xe.playUiClick(),hn=i,Qe="skill",Pe())},onSelectItem:i=>{Ut||(xe.playUiClick(),zn=i,Qe="item",Pe())},onConfirmWaitFacing:i=>{xu(i)},onCancelPerforming:()=>{if(Ut)return;const i=ki();!i||i.team!=="player"||Hu(i)&&(xe.playUiClick(),De.spawnFloatingText(i.x,i.z,"中斷演奏","#cbd5e1"),Pe())},onNextStage:()=>{xe.playUiClick(),G.phase="worldmap",Qe="idle",$t(G),Pe()},onNextTrialFloor:()=>{var i;xe.playUiClick(),G=Wr(G,G.trialFloor??1),In=0,cn=((i=G.units.find(e=>e.team==="player"&&e.deployed!==!1))==null?void 0:i.id)??null,Qe="idle",De.loadMap(G.map),$t(G),Pe()},onEnterWorldNode:i=>{var t,n;if(!ah(G,i))return;const e=Ts.find(s=>s.id===i);if(e){if(e.kind==="trial"){xe.playUiClick(),G=Wr(G,G.trialFloor??1),In=0,cn=((t=G.units.find(s=>s.team==="player"&&s.deployed!==!1))==null?void 0:t.id)??null,Qe="idle",De.loadMap(G.map),$t(G),Pe();return}e.stageIndex!==void 0&&(xe.playUiClick(),G=Do(G,e.stageIndex),In=0,cn=((n=G.units.find(s=>s.team==="player"))==null?void 0:n.id)??null,Qe="idle",De.loadMap(G.map),$t(G),Pe())}},onOpenWorldMap:()=>{xe.playUiClick(),G.phase="worldmap",Qe="idle",Pe()},onBuyShopItem:i=>{Wu(G,i).ok?(xe.playMastery(),$t(G)):xe.playUiClick(),Pe()},onRetryStage:()=>{xe.playUiClick(),G.isTrialMode?G=Wr(G,G.trialFloor??1):G=Do(G,G.stageIndex),G.phase="prep",Qe="idle",De.loadMap(G.map),Pe()},onRestartCampaign:()=>{var i;xe.playUiClick(),G=dc(),In=0,cn=((i=G.units.find(e=>e.team==="player"))==null?void 0:i.id)??null,Qe="idle",De.loadMap(G.map),$t(G),Pe()},onNewGame:()=>{var i;xe.playUiClick(),G=dc(),In=0,cn=((i=G.units.find(e=>e.team==="player"))==null?void 0:i.id)??null,Qe="idle",De.loadMap(G.map),Pe()},onLoadSlot:i=>{var t;const e=hc(i);e&&(xe.playUiClick(),G=e,In=0,cn=((t=G.units.find(n=>n.team==="player"))==null?void 0:t.id)??null,Qe="idle",De.loadMap(G.map),Pe())},onSaveSlot:i=>{xe.playUiClick(),cf(G,i),Pe()},onDeleteSlot:i=>{xe.playUiClick(),df(i),Pe()},onReturnTitle:()=>{xe.playUiClick(),G=Dr(0),G.phase="title",In=0,Qe="idle",De.loadMap(G.map),Pe()},onPrepUnequipWeapon:i=>{xe.playUiClick(),Qu(G,i),$t(G),Pe()},onPrepUnequipArmor:i=>{xe.playUiClick(),ef(G,i),$t(G),Pe()},onZoomIn:()=>{xe.playUiClick(),De.zoomIn()},onZoomOut:()=>{xe.playUiClick(),De.zoomOut()},onToggleSpeed:()=>{xe.playUiClick(),ya=ya===1?2:1,Pe()},onCycleWeather:()=>{xe.playUiClick();const i=["sunny_breeze","rain_storm","snowfall","thunderstorm"],e=i.indexOf(G.weather??De.getWeather()),t=i[(e+1)%i.length];G.weather=t,De.setWeather(t),Pe()},onToggleDangerZone:()=>{xe.playUiClick(),Pr=!Pr,Pe()},onUndoMove:()=>{if(Ut)return;const i=ki();!i||i.team!=="player"||Ju(G,i.id)&&(xe.playMove(),Qe="idle",Pe())},onSetSubJob:(i,e)=>{xe.playUiClick(),Xu(G,i,e),$t(G),Pe()},onSetReaction:(i,e)=>{xe.playUiClick(),qu(G,i,e),$t(G),Pe()},onSetPassive:(i,e)=>{xe.playUiClick(),Yu(G,i,e),$t(G),Pe()},onRecruitHero:i=>{Zu(G,i).ok?(xe.playMastery(),$t(G)):xe.playUiClick(),Pe()},onContinueLatest:()=>{var t;const i=gh();if(i===null)return;const e=hc(i);e&&(xe.playUiClick(),G=e,In=0,cn=((t=G.units.find(n=>n.team==="player"&&n.deployed!==!1))==null?void 0:t.id)??null,Qe="idle",De.loadMap(G.map),Pe())},onToggleDeploy:i=>{xe.playUiClick(),Ku(G,i).ok&&$t(G),Pe()},onMidDialogueNext:()=>{xe.playUiClick(),Yi&&Rs+1<Yi.length?Rs+=1:(Yi=null,Rs=0,Zi()),Pe()},onMidDialogueSkip:()=>{xe.playUiClick(),Yi=null,Rs=0,Zi(),Pe()}});De.onPrepUnitDrop=(i,e,t,n)=>{if(G.phase!=="prep")return;const s=G.units.find(a=>a.team==="player"&&a.x===i&&a.z===e);s&&ch(G,s.id,t,n)&&(cn=s.id,xe.playMove(),Pe())};De.onFacingArrowClick=i=>{G.phase==="battle"&&Qe==="facing"&&xu(i)};De.onTileHover=(i,e)=>{if(i===null||e===null)Il=null,Jt=null,De.setPathPreview([]);else{Il=Qt(G.map,i,e)??null,Jt=qn(G.units,i,e)??null;const t=ki();if(G.phase==="battle"&&!Ut&&Qe==="move"&&t&&t.team==="player"&&!t.hasMoved){const n={...t,stats:{...t.stats,move:zr(G,t)}};Ma(G.map,G.units,n).some(a=>a.x===i&&a.z===e)?De.setPathPreview(zu(G.map,G.units,n,i,e)):De.setPathPreview([])}else De.setPathPreview([])}Ut||Pe()};De.onTileClick=async(i,e)=>{var n;if(G.phase==="prep"){const s=G.units.find(a=>a.team==="player"&&a.x===i&&a.z===e);if(s){xe.playUiClick(),cn=s.id,Pe();return}cn&&ch(G,cn,i,e)&&(xe.playMove(),Pe());return}if(G.phase!=="battle"||Ut)return;const t=ki();if(!(!t||t.team!=="player"||He(t,"charm"))){if(Qe==="move"&&!t.hasMoved){const s={...t,stats:{...t.stats,move:zr(G,t)}};if(Ma(G.map,G.units,s).some(r=>r.x===i&&r.z===e)){ph(G,t.id,i,e),xe.playMove(),De.setPathPreview([]);const r=$u(G,t);r.length>0&&Pi(r),Qe="idle",Pe()}return}if(Qe==="attack"&&!t.hasActed){const s=t.weaponId?st[t.weaponId]:void 0,a=qn(G.units,i,e),r=(n=G.mapObjects)==null?void 0:n.some(c=>!c.triggered&&c.kind==="barrel"&&c.x===i&&c.z===e);if((!a||a.team===t.team)&&!r)return;const o=wr(G,t);Fn(G.map,t.x,t.z,(s==null?void 0:s.rangeMin)??1,((s==null?void 0:s.rangeMax)??1)+o,(s==null?void 0:s.vRange)??1,(s==null?void 0:s.weaponType)==="bow").some(c=>c.x===i&&c.z===e)&&(Ut=!0,Qe="idle",Pe(),await vu(t,i,e),r&&(De.playAttackVfx("fire",t.x,t.z,i,e,16347926,!0),xe.playMagic()),Ut=!1,Pe());return}if(Qe==="skill"&&hn&&!t.hasActed){const s=zt[hn];if(!s)return;if(Fn(G.map,t.x,t.z,s.rangeMin,s.rangeMax,s.vRange,s.heightRangeBonus).some(r=>r.x===i&&r.z===e)){const r=hn;Ut=!0,Qe="idle",hn=null,Pe(),await bu(t,r,i,e),Ut=!1,Pe()}return}if(Qe==="item"&&zn&&!t.hasActed){const s=Kt[zn],a=(s==null?void 0:s.effectType)==="revive"?G.units.find(o=>o.x===i&&o.z===e&&!o.alive&&(o.koCountdown??0)>0)??qn(G.units,i,e):qn(G.units,i,e);if(!s||!a)return;if(Fn(G.map,t.x,t.z,0,s.range,3,!1).some(o=>o.x===i&&o.z===e)){De.playAttackVfx("heal",t.x,t.z,i,e,4906624);const o=of(G,t.id,zn,i,e);Pi(o),Qe="idle",zn=null,Pe()}}}};const ec=()=>{kl.unlock()};window.addEventListener("pointerdown",ec,{passive:!0});window.addEventListener("touchstart",ec,{passive:!0});window.addEventListener("keydown",ec,{passive:!0});const yu=i=>i instanceof Node&&_u.contains(i);document.addEventListener("gesturestart",i=>i.preventDefault(),{passive:!1});document.addEventListener("gesturechange",i=>i.preventDefault(),{passive:!1});document.addEventListener("gestureend",i=>i.preventDefault(),{passive:!1});document.addEventListener("touchstart",i=>{i.touches.length>1&&!yu(i.target)&&i.preventDefault()},{passive:!1});let Jd=0;document.addEventListener("touchend",i=>{if(yu(i.target))return;const e=Date.now();e-Jd<300&&i.preventDefault(),Jd=e},{passive:!1});window.addEventListener("keydown",i=>{i.key==="q"||i.key==="Q"?(xe.playRotate(),De.rotateLeft()):(i.key==="e"||i.key==="E")&&(xe.playRotate(),De.rotateRight())});Pe();Zi();

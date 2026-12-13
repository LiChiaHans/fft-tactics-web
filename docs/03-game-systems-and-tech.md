# 核心遊戲系統與 HTML5/WebGL 技術架構設計書
**文件編號**：`03-game-systems-and-tech.md`  
**語言**：繁體中文 (Traditional Chinese)  
**目標類型**：FFT 風格 3D 等角戰術 RPG（HTML 單檔可執行 / 瀏覽器即開即玩）

---

## 目錄
1. [3D 等角戰術網格系統 (3D Isometric Tactical Grid)](#1-3d-等角戰術網格系統-3d-isometric-tactical-grid)
2. [種族 × 職業矩陣 (Race × Job Matrix)](#2-種族--職業矩陣-race--job-matrix)
3. [元進度與戰前整備系統 (Meta-Progression & Pre-Battle Preparation)](#3-元進度與戰前整備系統-meta-progression--pre-battle-preparation)
4. [武器-技能熟練度與永久習得系統 (Weapon-Skill Mastery System)](#4-武器-技能熟練度與永久習得系統-weapon-skill-mastery-system)
5. [HTML 可執行技術架構與資料驅動設計 (HTML-Executable Architecture)](#5-html-可執行技術架構與資料驅動設計-html-executable-architecture)

---

## 1. 3D 等角戰術網格系統 (3D Isometric Tactical Grid)

### 1.1 網格與高度資料模型
戰場以離散的 2D 網格座標 $(x, z)$ 為基礎，並為每個格子賦予整數高度層級 $h$（Height Level）。

- **世界座標轉換**：
  - 格子尺寸：$W_{\text{tile}} = 1.0$ 單位
  - 單位高度層：$H_{\text{step}} = 0.5$ 單位（便於視覺區分「1 層可跳躍」與「2+ 層高台」）
  - 格面中心世界座標：$\vec{P}(x, z) = (x \cdot W_{\text{tile}},\; h_{x,z} \cdot H_{\text{step}},\; z \cdot W_{\text{tile}})$
- **格子屬性 (`TileData`)**：
  - `height: number`（整數高度 `0..16`）
  - `terrain: 'grass' | 'stone' | 'water' | 'void' | 'wall' | 'hazard' | 'magic'`
  - `walkable: boolean`、`flyable: boolean`、`blocksLOS: boolean`（是否阻擋視線/彈道）
  - `moveCost: number`（平地為 `1`，淺水/泥沼為 `2`）

### 1.2 高低差優勢 (Height / Elevation Advantage)
定義攻擊者與目標的高度差為：
$$\Delta H = H_{\text{attacker}} - H_{\text{target}}$$

1. **傷害倍率補正 (Elevation Damage Modifier)**：
   - 高打低（$\Delta H > 0$）：每高 1 層增加 `5%` 傷害，上限 `+25%`。
   - 低打高（$\Delta H < 0$）：每低 1 層減少 `5%` 傷害，下限 `-25%`。
   - 公式：$M_{\text{elev}} = \text{clamp}(1.0 + 0.05 \cdot \Delta H,\; 0.75,\; 1.25)$
2. **遠程射程補正 (Range Extension)**：
   - 僅適用於弓箭、投擲與部分直線/拋物線法術（具 `heightRangeBonus: true` 標籤之技能）。
   - 當 $\Delta H \ge 2$ 時，最大射程 $R_{\max}$ 增加 $\lfloor \Delta H / 2 \rfloor$（上限 `+2` 格）。
   - 當 $\Delta H \le -3$ 時，最大射程縮減 `1` 格。
3. **垂直容許值 (Vertical Tolerance / `vRange`)**：
   - 每個技能與武器皆定義可攻擊的高度差上限 `vRange`：
     - 一般近戰武器（劍、匕首）：`vRange = 1`（僅能攻擊高度差 $\pm 1$ 內目標）。
     - 長柄武器（長槍、鞭）：`vRange = 2`。
     - 遠程弓箭 / 魔法：`vRange = 4 ~ 8`（視拋物線或落雷類無彈道限制而定）。

### 1.3 面向、側擊與背刺 (Facing / Flanking / Backstab)
所有戰場單位皆具備 4 個離散朝向：`0: North (-Z)`, `1: East (+X)`, `2: South (+Z)`, `3: West (-X)`。單位於行動結束時可自由選擇最終朝向（不消耗額外資源）。

- **判定演算法**：
  計算從目標指向攻擊者的平面向量 $\vec{V} = (x_{\text{atk}} - x_{\text{tgt}},\; z_{\text{atk}} - z_{\text{tgt}})$，與目標當前朝向單位向量 $\vec{F}_{\text{tgt}}$ 取點積（或比較主軸方位）：
  - 若攻擊者位於目標正前方扇區（$\vec{V} \cdot \vec{F}_{\text{tgt}} > 0$ 且 $|\Delta_{\text{forward}}| \ge |\Delta_{\text{side}}|$）→ **正面 (Front)**
  - 若位於目標左右兩側 → **側面 (Flank)**
  - 若位於目標正後方扇區（$\vec{V} \cdot \vec{F}_{\text{tgt}} < 0$ 且 $|\Delta_{\text{backward}}| > |\Delta_{\text{side}}|$）→ **背面 (Back)**

| 攻擊方位 | 命中率補正 | 傷害倍率 ($M_{\text{dir}}$) | 目標格擋/閃避 | 特殊觸發 |
| :--- | :---: | :---: | :---: | :--- |
| **正面 (Front)** | `+0%` | `1.00x` | 正常觸發 | 可觸發目標「正面反擊」 |
| **側面 (Flank)** | `+15%` | `1.15x` | 閃避率減半 | — |
| **背面 (Back)** | `+30%` | `1.35x` | 無法格擋與正面迴避 | 盜賊被動《暗影背刺》可將倍率提升至 `1.60x` |

### 1.4 4 角度平滑 90° 相機旋轉 (4-Angle Smooth 90-Degree Camera Rotation)
- **投影模式**：採用 `THREE.OrthographicCamera`（正交相機），消除遠近透視變形，確保戰術網格方正且遠處單位尺寸一致，完美還原經典 FFT 等角視覺。
- **4 個離散視角狀態**：
  `viewIndex ∈ {0, 1, 2, 3}`，對應水平方位角 $\theta \in \{45^\circ, 135^\circ, 225^\circ, 315^\circ\}$，固定俯仰角 $\phi \approx 35.264^\circ$（標準等角視角 $\arctan(1/\sqrt{2})$）或微調至 $38^\circ$ 以提升前後排遮擋辨識度。
- **平滑補間控制**：
  - 玩家按下 `Q / E` 或點擊旋轉按鈕時，觸發 `targetAngle = viewIndex * (Math.PI / 2) + Math.PI / 4`。
  - 使用最短角度差插值搭配 `easeOutCubic` 緩動函數，過渡時間設定為 `300ms`。
  - **操作方向映射**：鍵盤 WASD/方向鍵游標移動需依據當前 `viewIndex` 旋轉對應的網格增量向量，確保「按右鍵永遠往螢幕右上方/右下方移動」。
- **遮擋處理 (Occlusion Handling)**：
  - 當高牆、樹木或高台方塊位於「相機至聚焦單位/游標」的視線路徑上時，透過 Shader 或材質透明度切換將遮擋方塊設為半透明（`opacity: 0.3`）或啟用單位輪廓描邊（Silhouette Outline），保證 4 個視角皆無死角可點選。

### 1.5 飛行 vs 步行移動規則 (Flying vs Walking Movement Rules)
系統於尋路與移動範圍計算時，依單位的 `movementType: 'walk' | 'fly'` 執行不同規則：

| 規則項目 | 步行單位 (`walk`) | 飛行單位 (`fly`) |
| :--- | :--- | :--- |
| **高度差限制** | 相鄰格需滿足 $\|H_{\text{next}} - H_{\text{curr}}\| \le \text{Jump}$ | **無視路徑上的高度差**（只要不超過地圖天空上限） |
| **地形阻擋** | 無法通過 `void`（深淵）、`wall`（高牆）、不可通行水域 | 可飛越 `void`、水域與一般高牆上空 |
| **移動消耗** | 受地形 `moveCost` 影響（如水域消耗 `2` 點移動力） | 所有可飛越格移動消耗固定為 `1` |
| **終點站立限制** | 終點格必須 `walkable === true` 且無其他單位佔據 | 終點格必須 `walkable === true`（不可停留在深淵/牆體內部）且無其他單位佔據 |
| **敵方單位阻擋** | 無法穿過敵方單位佔據格（除非擁有《穿行》被動） | 可從敵方單位頭頂飛越，但仍不可停留在同一格 |

---

## 2. 種族 × 職業矩陣 (Race × Job Matrix)

### 2.1 四大種族基礎定位與移動特性
為確保戰術多樣性與世界觀整合，資料架構以 `RaceId` 驅動，包含已確定的三大種族及第 4 種族的技術預留結構：

1. **人類 (`human`)**：全能均衡型，基礎屬性無短板，武器技能熟練度需求次數 `-1`（最低為 1）或獲取效率提升，具備最廣的通用轉職樹。
2. **精靈 (`elf`)**：高魔力 (`MAG`)、高敏捷 (`SPD`) 與高命中。包含雙分支移動特性：
   - **森靈體質**：步行移動力 `+1`，森林/魔法地形免額外消耗。
   - **翼靈／風之精靈體質**：天生擁有 `movementType = 'fly'`（飛行移動），或可透過種族天賦切換滑翔/飛行。
3. **獸人 (`beastfolk`)**：依亞種呈現鮮明戰術差異（透過 `subRace` 標籤區分）：
   - **鳥族 (Avian)**：天生 `fly` 飛行能力、高閃避與高跳躍。
   - **馬族 / 半人馬 (Equine)**：基礎移動力 `Move +2`、衝鋒直線傷害加成，但 `Jump` 較低。
   - **龍裔 (Draconic)**：高 `HP / DEF / MDEF`，自帶天然元素抗性與龍息基礎技能。
4. **第 4 種族 (`race_4` — 暫定結構：魔導構裝族 / 星裔族)**：
   - 技術層預留高魔導親和 (`MAG / MDEF` 突出) 與特殊機制標籤（例如：`immuneToPoisonAndBleed` 或 `manaShield`），待世界觀定案後僅需更新 `races.json` 即可無縫套用。

### 2.2 八大核心職業設計
| 職業 | 定位 | 主屬性 | 可用武器 | 移動/跳躍傾向 | 核心主動 / 被動 / 反應技 |
| :--- | :--- | :---: | :--- | :---: | :--- |
| **劍士 (Swordsman)** | 前排均衡輸出與護衛 | `ATK / HP` | 單手劍、大劍 | `Move 4 / Jump 2` | 主動：十字斬、破甲擊<br>反應：反擊 (Counter) |
| **盜賊 (Thief)** | 高機動刺殺與偷竊 | `SPD / ATK` | 匕首、短劍 | `Move 5 / Jump 3` | 主動：偷竊裝備/物品、背刺連擊<br>被動：暗影背刺（背擊倍率提升） |
| **獵人 (Hunter)** | 遠程物理壓制與陷阱 | `DEX / SPD` | 長弓、弩 | `Move 4 / Jump 2` | 主動：狙擊（無視部分閃避）、穿甲箭<br>被動：高地鷹眼（高地射程再+1） |
| **僧侶 (Monk)** | 治療、淨化與氣功近戰 | `MND / ATK` | 拳套、法杖 | `Move 4 / Jump 2` | 主動：治癒術、淨化波、氣功砲<br>反應：HP 危機時自動回復 |
| **法師 (Mage)** | 範圍元素魔法爆發 | `MAG / MP` | 魔杖、法書 | `Move 3 / Jump 1` | 主動：火球術、落雷、冰霜新星<br>被動：魔力節約（MP 消耗 -20%） |
| **吟遊詩人 (Bard)** | 戰場光環增益與控場 | `MND / SPD` | 豎琴、樂器 | `Move 4 / Jump 2` | 主動：勇氣戰歌（範圍+ATK/MAG）、催眠曲<br>被動：移動吟唱（光環半徑+1） |
| **幻術師 (Illusionist)** | 異常狀態、分身與干擾 | `MAG / SPD` | 魔導書、細劍 | `Move 4 / Jump 2` | 主動：幻影分身、混亂幻象、位置交換<br>反應：受擊時機率留下殘影閃避 |
| **召喚師 (Summoner)** | 大範圍高消耗召喚魔法 | `MAG / MND` | 召喚杖、寶珠 | `Move 3 / Jump 1` | 主動：召喚元素巨像/風神（敵我區分）<br>被動：召喚共鳴（召喚技詠唱/消耗優化） |

### 2.3 種族 × 職業相容性與專屬進階職業矩陣
符號說明：`◎` 擅長 / 推薦、`○` 可轉職、`★` 種族專屬職業、`—` 不可轉職

| 職業名稱 | 人類 (Human) | 精靈 (Elf) | 獸人-鳥族 | 獸人-馬族 | 獸人-龍裔 | 第 4 種族 (預留) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **劍士 / 盜賊 / 獵人 / 僧侶** | ◎ | ○ | ◎ (盜/獵) | ◎ (劍/獵) | ◎ (劍/僧) | ○ |
| **法師 / 幻術師 / 召喚師** | ○ | ◎ | ○ | — (法/召受限) | ○ (僅法師) | ◎ |
| **吟遊詩人** | ◎ | ◎ | ◎ (鳴禽歌者) | ○ | — | ○ |
| **聖騎士 (Paladin)** | ★ | — | — | ○ | — | — |
| **天翔法師 (Skyweaver)** | — | ★ (翼靈專屬) | — | — | — | — |
| **掠空獵手 (Sky Raider)** | — | — | ★ | — | — | — |
| **鐵蹄衝鋒者 (Charger)** | — | — | — | ★ | — | — |
| **龍息槍騎士 (Dragon Lancer)** | — | — | — | — | ★ | — |
| **星界魔導機師 (Artificer)** | — | — | — | — | — | ★ |

---

## 3. 元進度與戰前整備系統 (Meta-Progression & Pre-Battle Preparation)

### 3.1 元進度資源與裝備分類
1. **武器 (Weapons)**：
   - 決定基礎物理/魔法攻擊力、攻擊射程、傷害屬性（物理斬/刺/打或火/冰/雷/風/光/暗）。
   - **核心特色**：每把武器綁定一組「職業專屬技能解鎖表」（詳見第 4 節）。
2. **防具與飾品 (Armor & Accessories)**：
   - **護甲**：重甲（高 DEF、低迴避）、輕甲（均衡、加閃避）、法袍（高 MDEF、加 MP 上限與回復）。
   - **飾品**：提供戰術詞條，如《羽翼靴》（賦予步行單位 `fly` 移動）、《跳躍護符》（`Jump +1`）、《抗毒戒指》（免疫中毒）。
3. **消耗品 (Consumables)**：
   - **HP 恢復類**：小型藥草（+60 HP）、治療藥水（+150 HP）、全體治癒瓶（十字範圍 +100 HP）。
   - **MP 恢復類**：乙太結晶（+30 MP）、高純度乙太（+70 MP）。
   - **狀態與復活類**：萬能藥（解除毒/麻痺/睡眠/沉默/混亂）、鳳凰之羽（解除戰鬥不能並回復 30% HP）、加速藥劑（賦予 Haste 2 回合）。
   - **戰術攜帶限制**：為防止無限堆疊藥水破壞戰術難度，每位參戰角色戰前僅能於「個人戰術腰帶 (Item Pouch)」配置最多 **3 格（每格上限 2~3 個）** 消耗品帶入戰場。

### 3.2 戰前整備階段流程 (Pre-Battle Preparation Phase)
當玩家選擇關卡進入戰鬥前，系統不會直接開戰，而是進入「戰前整備狀態 (`PRE_BATTLE_PREP`)」：

1. **戰場偵察 (Map Recon)**：
   - 玩家可點擊「查看地圖」，自由旋轉 4 個相機角度，檢視地形高低差、水域/深淵、敵方配置、敵人職業與弱點屬性。
2. **出戰編隊與站位 (Squad Deployment)**：
   - 地圖上標示藍色高亮的「可部署格 (Deployment Tiles)」，玩家可從營地名單挑選出戰角色（通常 4~6 人）並點擊藍色格子放置或對調位置。
3. **戰前自由換職 (Job Switching)**：
   - 點選角色開啟整備面板，可隨時切換該角色已解鎖的職業。
   - **即時重算與合法性檢查**：切換職業時，系統即時重新計算 `HP / MP / ATK / MAG / Move / Jump`；若原裝備武器/防具不支援新職業，系統自動將該裝備卸下至倉庫並以黃色提示標註。
4. **裝備與消耗品配置**：
   - 更換武器時，UI 即時預覽「該武器在當前職業下可解鎖的技能」及「熟練度進度」。
   - 設定技能槽：**主職業技能組**（自動綁定當前職業）+ **1 個副職業技能組**（可選用該角色其他職業已「永久習得」的技能）+ **1 個反應技** + **1 個被動技**。
   - 確認配置後點擊「開始戰鬥 (`Start Battle`)」鎖定陣容並進入回合制戰鬥。

---

## 4. 武器-技能熟練度與永久習得系統 (Weapon-Skill Mastery System)

本系統是本作最核心的戰術構築與元進度驅動機制：**武器不僅提供數值，更是學習跨職業技能的載體；同一把武器在不同職業手中會激發出截然不同的專屬技能。**

### 4.1 雙層解鎖與永久習得邏輯
1. **武器 × 職業動態賦予 (Weapon-Job Skill Mapping)**：
   - 每把武器定義 `unlockMatrix: Record<JobId, SkillId[]>`。
   - **範例 —《秘銀長劍 (Mithril Blade)》**：
     - 裝備於 **劍士**：暫時獲得技能《破甲重斬》
     - 裝備於 **盜賊**：暫時獲得技能《迅影連刺》
     - 裝備於 **法師 / 幻術師**：暫時獲得技能《魔導劍氣》
2. **使用累積與永久習得 (Mastery Progression)**：
   - 當角色處於對應職業並裝備該武器時，即可在戰鬥中施放該專屬技能。
   - 每次**有效施放**該技能，該角色的 `skillMastery[skillId]` 計數器 `+1`。
   - 當計數器達到該技能的習得門檻 $N_{\text{req}}$ 時，該技能狀態永久轉為 `MASTERED`：
     - **卸下該武器後**：角色依然可以在該職業下使用此技能，不需再綁定原本的武器。
     - **切換其他職業後**：該技能仍可透過「副職業技能欄 (Secondary Skillset)」被帶入其他職業中使用，實現極高自由度的 Build 構築。

### 4.2 精確熟練度公式與防刷機制
- **基礎習得次數 ($N_{\text{base}}$)**：
  - 初階技能：`5` 次
  - 中階/戰術技能：`8` 次
  - 高階/奧義技能：`12` 次
- **實際需求次數公式**：
  $$N_{\text{req}} = \max\!\left(1,\; \left\lceil N_{\text{base}} \times (1 - R_{\text{race}} - R_{\text{equip}}) \right\rceil\right)$$
  - $R_{\text{race}}$：種族熟練加成（例如人類為 `0.20`，使 `5` 次降為 `4` 次；其餘種族為 `0`）。
  - $R_{\text{equip}}$：特定飾品加成（例如《賢者徽章》為 `0.20`）。
- **有效施放判定 (Anti-Exploit Rules)**：
  為避免玩家在戰場最後一隻敵人身上無限空放技能刷熟練度，必須滿足以下條件才計入 `+1`：
  1. **必須產生有效戰術交互**：
     - 攻擊/減益類技能：至少命中 1 名敵方單位（即使被閃避可計 `0` 或僅命中計 `1`，建議「實際命中敵人」才計 `+1`）。
     - 治療/淨化類技能：必須實際回復 `> 0 HP` 或解除至少 1 個異常狀態。
     - 增益類技能：必須為至少 1 名單位施加新狀態或延長回合。
  2. **單場單技能上限**：每場戰鬥中，同一角色對同一未精通技能最多僅能獲得 `3` 次熟練度（或設「重複對同一目標連續施放超過 3 次不再計數」），鼓勵玩家在多場戰鬥中自然推進，而非單場原地拖回合刷滿。

### 4.3 UI/UX 反饋設計
- **戰前整備介面**：
  - 武器卡片下方顯示「職業相性槽」：高亮顯示當前職業對應的解鎖技能與進度條（如 `[3/5]`），並以半透明小圖示顯示「此武器在其他職業可解鎖的技能」作為探索誘因。
  - 已精通技能標記金色皇冠圖示 `★ MASTERED`，未精通但依賴當前武器才可用的技能標記武器鎖鏈圖示 `⚔ Weapon-Bound`。
- **戰鬥中即時反饋**：
  - 每次有效施放後，角色頭頂浮現次要提示字樣：`+1 熟練 (4/5)`。
  - 當達成 `N / N` 的瞬間，角色周身爆發金色粒子特效、播放清脆提示音，並於畫面上方彈出橫幅：`★ 技能永久習得：【破甲重斬】！`。

### 4.4 核心資料結構 (TypeScript Schema)
```typescript
export type RaceId = 'human' | 'elf' | 'beastfolk' | 'race_4';
export type JobId =
  | 'swordsman' | 'thief' | 'hunter' | 'monk'
  | 'mage' | 'bard' | 'illusionist' | 'summoner'
  | 'paladin' | 'skyweaver' | 'sky_raider' | 'charger' | 'dragon_lancer' | 'artificer';

export interface WeaponDef {
  id: string;
  name: string;
  weaponType: 'sword' | 'dagger' | 'bow' | 'staff' | 'fist' | 'harp' | 'spear' | 'orb';
  atk: number;
  mag: number;
  range: { min: number; max: number; vRange: number };
  allowedJobs: JobId[];
  /** 武器在不同職業下賦予的專屬技能 */
  jobSkillMap: Partial<Record<JobId, string[]>>;
}

export interface SkillDef {
  id: string;
  name: string;
  jobOrigin: JobId;
  mpCost: number;
  range: { min: number; max: number; vRange: number; aoeRadius: number };
  masteryReqBase: number; // 例如 5, 8, 12
  effectType: 'damage' | 'heal' | 'buff' | 'debuff' | 'summon' | 'utility';
  heightRangeBonus: boolean;
}

export interface CharacterMasteryState {
  characterId: string;
  /** 記錄每個技能已累積的有效施放次數 */
  skillProgress: Record<string, number>;
  /** 已永久習得的技能 ID 集合 */
  masteredSkills: string[];
}
```

---

## 5. HTML 可執行技術架構與資料驅動設計 (HTML-Executable Architecture)

### 5.1 打包與執行方案選型
- **核心技術棧**：**Vite + TypeScript + Three.js** + 輕量 DOM/Preact HUD 層。
- **正式發布方案（強烈推薦）：`vite-plugin-singlefile` 單檔靜態 HTML**
  - 將所有 TypeScript 邏輯、CSS 樣式、JSON 設定檔與低多邊形/精靈圖集（Base64 / Inline DataURI）打包進單一 `dist/index.html`。
  - **優勢**：玩家下載單一 HTML 檔後，無論是雙擊透過 `file://` 本機開啟，或是上傳至 itch.io、GitHub Pages、Poki，皆可**零伺服器依賴、零 CORS 錯誤**立即遊玩。
- **備選方案**：Standalone HTML + ESM CDN（開發原型快速，但離線無法運行且受限於 CDN 連線）。

### 5.2 系統模組架構
```mermaid
flowchart TB
    subgraph Core["Core Engine (TS)"]
        SM["StateMachine (Title / Prep / Battle / Result)"]
        EB["EventBus (解耦戰鬥與 UI 事件)"]
        SV["SaveManager (LocalStorage 存檔/讀檔)"]
    end

    subgraph Data["Data-Driven Layer (JSON)"]
        D1["races.json / jobs.json"]
        D2["weapons.json / skills.json / items.json"]
        D3["maps/*.json"]
    end

    subgraph Logic["Tactical & Mastery Logic"]
        GRID["GridMap & Height/LOS"]
        PATH["A* Pathfinder (Walk / Fly)"]
        CALC["CombatCalculator (高低差 / 背刺 / 傷害)"]
        MAST["WeaponMasteryEngine"]
        AI["Utility AI (分幀思考)"]
    end

    subgraph Render["Three.js WebGL Renderer"]
        CAM["IsometricCamera (4角度 90° 平滑旋轉)"]
        TERR["InstancedMesh Terrain & Highlights"]
        UNIT["UnitRenderer (2.5D Billboard / Low-Poly)"]
        OCC["OcclusionFader & RaycastPicker"]
    end

    Data --> Logic
    Core --> Logic
    Logic --> Render
    EB --> Render
```

### 5.3 JSON 資料驅動範例
所有職業、武器、技能與地圖皆可透過 JSON 擴充，無需修改引擎程式碼：

#### 1) 武器設定 (`weapons.json` 片段)
```json
{
  "id": "wpn_mithril_blade",
  "name": "秘銀長劍",
  "weaponType": "sword",
  "atk": 28,
  "mag": 12,
  "range": { "min": 1, "max": 1, "vRange": 1 },
  "allowedJobs": ["swordsman", "thief", "mage", "paladin"],
  "jobSkillMap": {
    "swordsman": ["skl_armor_break"],
    "thief": ["skl_shadow_flurry"],
    "mage": ["skl_arcane_slash"]
  }
}
```

#### 2) 地圖設定 (`maps/stage_01.json` 片段)
```json
{
  "id": "stage_01_highland",
  "name": "風車高地交鋒",
  "width": 12,
  "depth": 12,
  "deploymentTiles": [[1, 8], [2, 8], [1, 9], [2, 9]],
  "tiles": [
    { "x": 5, "z": 5, "h": 3, "terrain": "stone", "walkable": true, "blocksLOS": true },
    { "x": 6, "z": 5, "h": 0, "terrain": "water", "walkable": true, "moveCost": 2 }
  ],
  "enemies": [
    { "race": "beastfolk", "subRace": "avian", "job": "sky_raider", "x": 9, "z": 2, "facing": 2, "weapon": "wpn_wind_bow" }
  ]
}
```

### 5.4 效能目標與最佳化策略 (Performance Targets)
| 指標項目 | 目標值 | 實現技術手段 |
| :--- | :---: | :--- |
| **幀率 (FPS)** | 桌面端穩定 `60 FPS` / 行動端 `30+ FPS` | 單一 `requestAnimationFrame` 迴圈，關閉多餘後處理 |
| **Draw Calls** | `< 80` 次 / 幀 | 使用 `THREE.InstancedMesh` 批次繪製所有地形方塊與移動/攻擊高亮格；單位貼圖合併為 Texture Atlas |
| **單檔體積** | `< 3 MB` (未壓縮) / `< 1.5 MB` (Gzip) | 程序化幾何體 + 低解析度像素/風格化貼圖，音效使用輕量 WebAudio 合成或壓縮 OGG/MP3 |
| **記憶體與 GC** | 戰鬥中無明顯掉幀 | 使用物件池 (Object Pool) 重用 A* 尋路節點、傷害飄字 DOM 與粒子特效 |
| **滑鼠點選 (Picking)** | `< 1 ms` | 僅對地形網格與單位碰撞盒 (Bounding Box) 執行 `Raycaster`，不對高精度模型逐三角面檢測 |

### 5.5 AI 與尋路演算法 (AI & Pathfinding)
1. **A* 尋路與移動範圍 (BFS / Dijkstra)**：
   - 支援步行 (`|ΔH| <= unit.jump`、地形阻擋、敵方不可穿越) 與飛行 (`flyable` 無視高度差、可越過敵人但終點不可重疊)。
   - 啟發函數採用曼哈頓距離：$h(n) = |x_n - x_{\text{goal}}| + |z_n - z_{\text{goal}}|$。
2. **效用評估 AI (Utility AI)**：
   - AI 行動時，先透過 BFS 取得所有可達格 $T_{\text{reach}}$，針對每個「目標格 $\times$ 可用技能/道具 $\times$ 目標單位」進行評分：
     $$\text{Score} = W_{\text{dmg}} \cdot \text{ExpectedDmg} + W_{\text{kill}} \cdot \text{IsKill} + W_{\text{elev}} \cdot \Delta H + W_{\text{back}} \cdot \text{IsBackstab} - W_{\text{risk}} \cdot \text{ExposedCount}$$
   - **防卡頓設計**：將候選組合評估分散於多幀執行（每幀計算時間預算 `< 4 ms`），計算完成後自動平順旋轉相機與顯示移動路徑。
   - **面對方向決策**：AI 移動並攻擊結束後，自動計算距離最近敵人的向量並將朝向設為正面對敵，避免無謂暴露背面。

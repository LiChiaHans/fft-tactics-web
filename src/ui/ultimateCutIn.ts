import { SkillDef, UnitState } from '../types/game';
import { getCharacterPortraitUrl } from '../render/pixelArt';
import { getHeroHd2dSpriteUrl } from '../render/models';

export function isUltimateSkill(skill: SkillDef): boolean {
  return (
    skill.mpCost >= 12 ||
    skill.aoeRadius >= 1 ||
    skill.power >= 1.4 ||
    skill.id.includes('astral') ||
    skill.id.includes('fireball') ||
    skill.id.includes('meteor') ||
    skill.id.includes('dragon') ||
    skill.id.includes('holy') ||
    skill.id.includes('void')
  );
}

function getBattleCry(unit: UnitState, skill: SkillDef): string {
  if (unit.team === 'enemy') {
    return skill.damageType === 'magical'
      ? '「墜入虛空與星骸的深淵吧！」'
      : '「在帝國的鐵蹄之下顫抖吧！」';
  }
  const n = unit.name;
  if (n.includes('雷歐')) return '「星紋呀，匯聚於吾劍之上——！」';
  if (n.includes('莉莉絲')) return '「聆聽星靈的低語，綻放吧！」';
  if (n.includes('卡爾')) return '「龍血沸騰——這一擊粉碎一切！」';
  if (n.includes('零式')) return '「星核超頻解放——最大出力！」';
  if (unit.race === 'elf') return '「疾風與星光，指引吾之刃！」';
  if (unit.race === 'beastfolk') return '「感受太古血脈的咆哮吧！」';
  if (unit.race === 'automaton') return '「戰術殲滅協定——即刻執行！」';
  return '「以榮耀與信念，斬斷命運！」';
}

function hexToCss(hex: number): string {
  return `#${hex.toString(16).padStart(6, '0')}`;
}

/**
 * Plays a full-screen JRPG Ultimate / Secret Art Cut-In overlay (Persona / FFT / Unicorn Overlord style).
 * Resolves right as the screen flashes into the 3D battlefield detonation.
 */
export function playUltimateCutIn(
  caster: UnitState,
  skill: SkillDef,
  colorHex: number,
  speedMultiplier = 1
): Promise<void> {
  return new Promise((resolve) => {
    if (typeof document === 'undefined') {
      resolve();
      return;
    }

    const existing = document.getElementById('ult-cutin-overlay');
    if (existing) existing.remove();

    const accent = hexToCss(colorHex);
    const portraitUrl = getCharacterPortraitUrl(caster.name, caster.race, caster.job);
    const spriteUrl = getHeroHd2dSpriteUrl(caster);
    const cry = getBattleCry(caster, skill);
    const label = skill.aoeRadius >= 1 || skill.mpCost >= 18 ? 'SECRET ART · 秘傳奧義' : 'ARCANE ART · 戰技解放';

    const overlay = document.createElement('div');
    overlay.id = 'ult-cutin-overlay';
    overlay.className = `ult-cutin-overlay ${caster.team === 'enemy' ? 'ult-enemy' : 'ult-ally'}`;
    overlay.style.setProperty('--ult-accent', accent);
    overlay.innerHTML = `
      <div class="ult-bar ult-bar-top"></div>
      <div class="ult-speedlines"></div>
      <div class="ult-band">
        <img class="ult-bg-sprite" src="${spriteUrl}" alt="" />
        <div class="ult-portrait-wrap">
          <img class="ult-portrait" src="${portraitUrl}" alt="${caster.name}" />
        </div>
        <div class="ult-text-block">
          <div class="ult-kicker">${label}</div>
          <div class="ult-skill-name">${skill.name}</div>
          <div class="ult-quote">${cry}</div>
          <div class="ult-caster-tag">— ${caster.name}</div>
        </div>
      </div>
      <div class="ult-flash"></div>
      <div class="ult-bar ult-bar-bottom"></div>
    `;

    document.body.appendChild(overlay);

    const totalMs = Math.round(1150 / Math.max(1, speedMultiplier));
    const exitMs = Math.round(920 / Math.max(1, speedMultiplier));

    window.setTimeout(() => {
      overlay.classList.add('ult-exit');
    }, exitMs);

    window.setTimeout(() => {
      overlay.remove();
      resolve();
    }, totalMs);
  });
}

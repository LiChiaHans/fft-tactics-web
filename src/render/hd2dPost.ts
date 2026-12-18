import * as THREE from 'three';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';

/**
 * HD-2D signature look (Octopath / Triangle Strategy):
 *  - Tilt-shift depth of field: a sharp horizontal focus band through the board,
 *    progressively blurred toward the top/bottom of the frame (miniature diorama feel).
 *  - Split-tone colour grading, gentle vignette and fine film grain.
 */

const TiltShiftShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    direction: { value: new THREE.Vector2(1, 0) },
    resolution: { value: new THREE.Vector2(1, 1) },
    focusCenter: { value: 0.51 },
    focusHalfBand: { value: 0.27 },
    focusFalloff: { value: 0.28 },
    maxBlurPx: { value: 4.0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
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
  `,
};

const GradeShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    resolution: { value: new THREE.Vector2(1, 1) },
    time: { value: 0 },
    shadowTint: { value: new THREE.Color(0.88, 0.94, 1.08) },
    highlightTint: { value: new THREE.Color(1.06, 1.0, 0.9) },
    saturation: { value: 1.06 },
    contrast: { value: 1.05 },
    vignette: { value: 0.38 },
    grain: { value: 0.022 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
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
  `,
};

export interface Hd2dGradeProfile {
  shadowTint: number;
  highlightTint: number;
  saturation: number;
  contrast: number;
  vignette: number;
}

export const HD2D_GRADE_PROFILES: Record<string, Hd2dGradeProfile> = {
  // Moonlit rain: blue-teal shadows, warm lantern highlights
  rainy_bridge: { shadowTint: 0xd8e6ff, highlightTint: 0xfff0d6, saturation: 1.05, contrast: 1.06, vignette: 0.42 },
  // Amethyst canyon: violet shadows, cyan-white highlights
  crystal_canyon: { shadowTint: 0xe6dcff, highlightTint: 0xe8fbff, saturation: 1.1, contrast: 1.05, vignette: 0.38 },
  // Candle-lit cathedral: deep crimson shadows, golden highlights
  cathedral: { shadowTint: 0xf2dcdc, highlightTint: 0xfff0cc, saturation: 1.04, contrast: 1.08, vignette: 0.46 },
  // Astral citadel: indigo shadows, rose-gold highlights
  astral_citadel: { shadowTint: 0xdcd8ff, highlightTint: 0xffeedd, saturation: 1.12, contrast: 1.06, vignette: 0.44 },
};

export class Hd2dPostFx {
  public readonly tiltH: ShaderPass;
  public readonly tiltV: ShaderPass;
  public readonly grade: ShaderPass;
  private enabled = true;

  constructor() {
    this.tiltH = new ShaderPass(TiltShiftShader);
    this.tiltV = new ShaderPass(TiltShiftShader);
    this.tiltV.uniforms.direction.value = new THREE.Vector2(0, 1);
    this.grade = new ShaderPass(GradeShader);
  }

  setSize(w: number, h: number, pixelRatio: number): void {
    const rw = w * pixelRatio;
    const rh = h * pixelRatio;
    for (const p of [this.tiltH, this.tiltV, this.grade]) {
      (p.uniforms.resolution.value as THREE.Vector2).set(rw, rh);
    }
    // Keep the blur radius visually consistent across phone / desktop sizes
    const blur = Math.max(2.2, Math.min(4.6, rh / 220));
    this.tiltH.uniforms.maxBlurPx.value = blur;
    this.tiltV.uniforms.maxBlurPx.value = blur;
    // Keep all tactical board units sharp while softly blurring distant sky and foreground ruins
    const portrait = h > w;
    const band = portrait ? 0.31 : 0.27;
    this.tiltH.uniforms.focusHalfBand.value = band;
    this.tiltV.uniforms.focusHalfBand.value = band;
  }

  /** Zooming in shrinks the diorama, so pull the focus band tighter for a stronger miniature effect. */
  setZoom(zoomFactor: number): void {
    const falloff = THREE.MathUtils.clamp(0.34 / zoomFactor, 0.18, 0.45);
    this.tiltH.uniforms.focusFalloff.value = falloff;
    this.tiltV.uniforms.focusFalloff.value = falloff;
  }

  setProfile(theme: string): void {
    const prof = HD2D_GRADE_PROFILES[theme] ?? HD2D_GRADE_PROFILES.rainy_bridge;
    (this.grade.uniforms.shadowTint.value as THREE.Color).setHex(prof.shadowTint).multiplyScalar(1.04);
    (this.grade.uniforms.highlightTint.value as THREE.Color).setHex(prof.highlightTint).multiplyScalar(1.03);
    this.grade.uniforms.saturation.value = prof.saturation;
    this.grade.uniforms.contrast.value = prof.contrast;
    this.grade.uniforms.vignette.value = prof.vignette;
  }

  setEnabled(on: boolean): void {
    this.enabled = on;
    this.tiltH.enabled = on;
    this.tiltV.enabled = on;
    this.grade.enabled = on;
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  tick(time: number): void {
    this.grade.uniforms.time.value = time;
  }
}

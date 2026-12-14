import fs from 'node:fs';
import path from 'node:path';

const SAMPLE_RATE = 22050;
const OUT_DIR = path.resolve('public/audio');
fs.mkdirSync(OUT_DIR, { recursive: true });

function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function writeWav(filename, samples) {
  const numSamples = samples.length;
  const buffer = Buffer.alloc(44 + numSamples * 2);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + numSamples * 2, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16); // PCM
  buffer.writeUInt16LE(1, 20); // Linear PCM
  buffer.writeUInt16LE(1, 22); // Mono
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(numSamples * 2, 40);

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }
  const outPath = path.join(OUT_DIR, filename);
  fs.writeFileSync(outPath, buffer);
  console.log(`Generated ${outPath} (${(buffer.length / 1024).toFixed(1)} KB)`);
}

function makeLoopBuffer(durationSec) {
  return new Float32Array(Math.floor(SAMPLE_RATE * durationSec));
}

function addNote(buf, startSec, durSec, freq, amp, timbre = 'harp') {
  const totalLen = buf.length;
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const len = Math.floor(durSec * SAMPLE_RATE);
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const idx = (startIdx + i) % totalLen; // wrap for seamless loop!
    let env = 1;
    if (timbre === 'harp' || timbre === 'lute') {
      const attack = Math.min(1, t / 0.015);
      env = attack * Math.exp(-t * (timbre === 'lute' ? 5.2 : 2.8));
    } else if (timbre === 'strings' || timbre === 'choir') {
      const att = Math.min(1, t / 0.18);
      const rel = Math.min(1, (durSec - t) / 0.2);
      env = att * Math.max(0, rel);
    } else if (timbre === 'flute') {
      const att = Math.min(1, t / 0.06);
      const rel = Math.min(1, (durSec - t) / 0.08);
      env = att * Math.max(0, rel);
    } else if (timbre === 'brass') {
      const att = Math.min(1, t / 0.035);
      const rel = Math.min(1, (durSec - t) / 0.07);
      env = att * Math.max(0, rel);
    }

    let wave = 0;
    if (timbre === 'harp') {
      wave = Math.sin(2 * Math.PI * freq * t) * 0.65 + Math.sin(4 * Math.PI * freq * t) * 0.25 + Math.sin(6 * Math.PI * freq * t) * 0.1;
    } else if (timbre === 'lute') {
      wave = Math.sin(2 * Math.PI * freq * t) * 0.55 + Math.sin(4 * Math.PI * freq * t) * 0.3 + Math.sin(6 * Math.PI * freq * t) * 0.15;
    } else if (timbre === 'strings') {
      const vib = Math.sin(2 * Math.PI * 5.2 * t) * 0.004;
      const f = freq * (1 + vib);
      wave = Math.sin(2 * Math.PI * f * t) * 0.5 + Math.sin(4 * Math.PI * f * t) * 0.25 + Math.sin(6 * Math.PI * f * t) * 0.12;
    } else if (timbre === 'choir') {
      const vib = Math.sin(2 * Math.PI * 4.5 * t) * 0.005;
      const f = freq * (1 + vib);
      wave = Math.sin(2 * Math.PI * f * t) * 0.6 + Math.sin(6 * Math.PI * f * t) * 0.18;
    } else if (timbre === 'flute') {
      const vib = Math.sin(2 * Math.PI * 5.5 * t) * 0.006;
      wave = Math.sin(2 * Math.PI * freq * (1 + vib) * t) * 0.8 + Math.sin(4 * Math.PI * freq * t) * 0.12;
    } else if (timbre === 'brass') {
      wave = Math.sin(2 * Math.PI * freq * t) * 0.45 + Math.sin(4 * Math.PI * freq * t) * 0.3 + Math.sin(6 * Math.PI * freq * t) * 0.18;
    }
    buf[idx] += wave * env * amp;
  }
}

function addDrum(buf, startSec, kind = 'bodhran') {
  const totalLen = buf.length;
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const dur = kind === 'timpani' ? 0.35 : kind === 'snare' ? 0.14 : 0.22;
  const len = Math.floor(dur * SAMPLE_RATE);
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const idx = (startIdx + i) % totalLen;
    let s = 0;
    if (kind === 'bodhran') {
      const f = 95 * Math.exp(-t * 8) + 48;
      s = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 14) * 0.32;
    } else if (kind === 'timpani') {
      const f = 110 * Math.exp(-t * 6) + 55;
      s = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 7.5) * 0.38;
    } else if (kind === 'snare') {
      const noise = Math.sin(i * 12.9898) * 43758.5453;
      const n = (noise - Math.floor(noise)) * 2 - 1;
      s = (n * 0.7 + Math.sin(2 * Math.PI * 185 * t) * 0.3) * Math.exp(-t * 22) * 0.22;
    }
    buf[idx] += s;
  }
}

function normalize(buf, peak = 0.72) {
  let max = 0;
  for (let i = 0; i < buf.length; i++) max = Math.max(max, Math.abs(buf[i]));
  if (max > 0) {
    const scale = peak / max;
    for (let i = 0; i < buf.length; i++) buf[i] *= scale;
  }
}

// 1. bgm_title.wav — Noble Celtic Harp & Warm Strings (D Dorian, 24s)
{
  const buf = makeLoopBuffer(24.0);
  const chords = [
    [50, 57, 62, 65], // Dm
    [48, 55, 60, 64], // C
    [46, 53, 58, 62], // Bb
    [48, 55, 60, 64], // C
    [50, 57, 62, 65], // Dm
    [45, 52, 57, 60], // Am
    [48, 55, 60, 64], // C
    [50, 57, 62, 65], // Dm
  ];
  const melody = [74, 76, 77, 74, 72, 74, 69, 72, 74, 77, 79, 77, 76, 74, 72, 69];
  for (let bar = 0; bar < 8; bar++) {
    const t0 = bar * 3.0;
    const ch = chords[bar];
    for (const m of ch) addNote(buf, t0, 3.0, midiToFreq(m), 0.14, 'strings');
    for (let step = 0; step < 8; step++) {
      const note = ch[step % ch.length] + (step >= 4 ? 12 : 0);
      addNote(buf, t0 + step * 0.375, 0.9, midiToFreq(note), 0.2, 'harp');
    }
    addNote(buf, t0, 1.4, midiToFreq(melody[bar * 2]), 0.22, 'flute');
    addNote(buf, t0 + 1.5, 1.4, midiToFreq(melody[bar * 2 + 1]), 0.22, 'flute');
  }
  normalize(buf, 0.65);
  writeWav('bgm_title.wav', buf);
}

// 2. bgm_tavern.wav — Cozy Medieval Lute, Flute & Light Bodhran (G Major, 20s)
{
  const buf = makeLoopBuffer(20.0);
  const chords = [
    [55, 59, 62], // G
    [50, 54, 57], // D
    [52, 55, 59], // Em
    [48, 52, 55], // C
    [55, 59, 62], // G
    [48, 52, 55], // C
    [50, 54, 57], // D
    [55, 59, 62], // G
  ];
  const melody = [79, 81, 83, 79, 78, 76, 74, 76, 79, 76, 74, 72, 74, 78, 79, 74];
  for (let bar = 0; bar < 8; bar++) {
    const t0 = bar * 2.5;
    const ch = chords[bar];
    for (let beat = 0; beat < 4; beat++) {
      addDrum(buf, t0 + beat * 0.625, 'bodhran');
      const m = ch[beat % ch.length];
      addNote(buf, t0 + beat * 0.625, 0.55, midiToFreq(m), 0.22, 'lute');
      addNote(buf, t0 + beat * 0.625 + 0.3125, 0.45, midiToFreq(ch[(beat + 1) % ch.length] + 12), 0.16, 'lute');
    }
    addNote(buf, t0, 1.1, midiToFreq(melody[bar * 2]), 0.24, 'flute');
    addNote(buf, t0 + 1.25, 1.1, midiToFreq(melody[bar * 2 + 1]), 0.24, 'flute');
  }
  normalize(buf, 0.68);
  writeWav('bgm_tavern.wav', buf);
}

// 3. bgm_battle.wav — Driving Tactical Strings, Brass & Snare March (A Minor, 20s)
{
  const buf = makeLoopBuffer(20.0);
  const chords = [
    [45, 52, 57, 60], // Am
    [41, 48, 53, 57], // F
    [43, 50, 55, 59], // G
    [45, 52, 57, 60], // Am
    [45, 52, 57, 60], // Am
    [40, 47, 52, 55], // Em
    [41, 48, 53, 57], // F
    [40, 47, 52, 56], // E
  ];
  const melody = [69, 72, 76, 74, 72, 71, 69, 72, 76, 79, 77, 76, 74, 72, 71, 69];
  for (let bar = 0; bar < 8; bar++) {
    const t0 = bar * 2.5;
    const ch = chords[bar];
    for (const m of ch) addNote(buf, t0, 2.45, midiToFreq(m), 0.13, 'strings');
    for (let beat = 0; beat < 4; beat++) {
      addDrum(buf, t0 + beat * 0.625, beat % 2 === 0 ? 'timpani' : 'snare');
      addDrum(buf, t0 + beat * 0.625 + 0.3125, 'snare');
      addNote(buf, t0 + beat * 0.625, 0.35, midiToFreq(ch[0]), 0.18, 'brass');
    }
    addNote(buf, t0, 1.15, midiToFreq(melody[bar * 2]), 0.24, 'brass');
    addNote(buf, t0 + 1.25, 1.15, midiToFreq(melody[bar * 2 + 1]), 0.24, 'brass');
  }
  normalize(buf, 0.7);
  writeWav('bgm_battle.wav', buf);
}

// 4. bgm_boss.wav — Dramatic Choir-Pad, Timpani & Fast Strings (D Minor, 20s)
{
  const buf = makeLoopBuffer(20.0);
  const chords = [
    [50, 57, 62, 65], // Dm
    [46, 53, 58, 62], // Bb
    [48, 55, 60, 64], // C
    [45, 52, 57, 61], // A
    [50, 57, 62, 65], // Dm
    [43, 50, 55, 58], // Gm
    [46, 53, 58, 62], // Bb
    [45, 52, 57, 61], // A
  ];
  const melody = [74, 77, 81, 79, 77, 76, 74, 77, 81, 82, 81, 79, 77, 76, 73, 74];
  for (let bar = 0; bar < 8; bar++) {
    const t0 = bar * 2.5;
    const ch = chords[bar];
    for (const m of ch) addNote(buf, t0, 2.48, midiToFreq(m), 0.15, 'choir');
    for (let step = 0; step < 8; step++) {
      addNote(buf, t0 + step * 0.3125, 0.28, midiToFreq(ch[step % ch.length] + 12), 0.16, 'strings');
      if (step % 2 === 0) addDrum(buf, t0 + step * 0.3125, 'timpani');
      else addDrum(buf, t0 + step * 0.3125, 'snare');
    }
    addNote(buf, t0, 1.15, midiToFreq(melody[bar * 2]), 0.26, 'brass');
    addNote(buf, t0 + 1.25, 1.15, midiToFreq(melody[bar * 2 + 1]), 0.26, 'brass');
  }
  normalize(buf, 0.72);
  writeWav('bgm_boss.wav', buf);
}

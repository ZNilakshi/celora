// Composes the short original melody used in previews, so no licensed music is
// needed. Usage: node scripts/make-sample-music.mjs out.wav
import { writeFileSync } from "node:fs";

const RATE = 32_000;
const BEAT = 0.5;
const chords = [
  [146.83, 220.0, 293.66, 369.99, 440.0],
  [123.47, 185.0, 246.94, 293.66, 369.99],
  [98.0, 196.0, 246.94, 293.66, 392.0],
  [110.0, 164.81, 220.0, 277.18, 329.63],
];
const pattern = [0, 2, 3, 4, 3, 2, 1, 2];
const melody = [739.99, 0, 659.25, 587.33, 0, 440, 493.88, 0, 587.33, 0, 493.88, 440, 0, 554.37, 659.25, 0];
const total = Math.ceil(RATE * BEAT * 32);
const mix = new Float32Array(total);

function pluck(start, frequency, gain, decay) {
  for (let i = 0; i < RATE * decay * 3; i++) {
    const t = i / RATE;
    const env = Math.min(1, t / 0.008) * Math.exp(-t / decay);
    const tone = Math.sin(2 * Math.PI * frequency * t) + 0.35 * Math.sin(4 * Math.PI * frequency * t) * Math.exp(-t * 4);
    mix[(Math.floor(start * RATE) + i) % total] += tone * env * gain; // wraps, so the loop is seamless
  }
}

for (let step = 0; step < 32; step++) pluck(step * BEAT, chords[Math.floor(step / 8)][pattern[step % 8]], 0.22, 0.9);
melody.forEach((frequency, i) => frequency && pluck(i * BEAT * 2, frequency, 0.13, 1.1));

const wav = Buffer.alloc(44 + total * 2);
wav.write("RIFF", 0); wav.writeUInt32LE(36 + total * 2, 4); wav.write("WAVEfmt ", 8);
wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
wav.writeUInt32LE(RATE, 24); wav.writeUInt32LE(RATE * 2, 28); wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34);
wav.write("data", 36); wav.writeUInt32LE(total * 2, 40);
const peak = mix.reduce((max, v) => Math.max(max, Math.abs(v)), 0);
mix.forEach((v, i) => wav.writeInt16LE(Math.round((v / peak) * 0.8 * 32767), 44 + i * 2));
writeFileSync(process.argv[2], wav);

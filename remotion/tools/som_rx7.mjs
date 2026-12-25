// Som do RX-7: node tools/som_rx7.mjs  → public/rx7/mix.wav
// Regras do canal: tema do canal, sfx −18 dB em relação à voz, média final −17 dB.
// Exceção: o ronco do fim ("escuta isso... é ele") é conteúdo e sobe quando a voz acaba.
import {execFileSync} from 'child_process'; import fs from 'fs'; import os from 'os'; import path from 'path';
const SR = 48000, DUR = 47.4, N = Math.round(DUR * SR), P = 'public/rx7/', tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rx7-'));
const bin = fs.readdirSync('node_modules/@remotion').filter((d) => d.startsWith('compositor-')).map((d) => `node_modules/@remotion/${d}`)[0];
const ff = fs.existsSync(`${bin}/ffmpeg.exe`) ? `${bin}/ffmpeg.exe` : `${bin}/ffmpeg`;
const le = (f) => { // estéreo intercalado
  const o = path.join(tmp, path.basename(f) + '.wav'); execFileSync(ff, ['-loglevel', 'error', '-y', '-i', f, '-ar', String(SR), '-ac', '2', '-c:a', 'pcm_s16le', o]);
  const b = fs.readFileSync(o); let p = 12; while (b.toString('latin1', p, p + 4) !== 'data') p += 8 + b.readUInt32LE(p + 4) + (b.readUInt32LE(p + 4) & 1);
  const n = Math.min(b.readUInt32LE(p + 4), b.length - p - 8) >> 1, a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = b.readInt16LE(p + 8 + i * 2) / 32768; return a;
};
const bus = () => new Float32Array(N * 2), db = (x) => 10 ** (x / 20);
const curva = (ps) => (t) => {if (t <= ps[0][0]) return ps[0][1]; for (let i = 1; i < ps.length; i++) if (t <= ps[i][0]) {const [a, x] = ps[i - 1], [b, y] = ps[i]; return x + (y - x) * (t - a) / (b - a);} return ps.at(-1)[1];};
const poe = (d, s, em, de, dur, g) => {const i0 = Math.round(em * SR), j0 = Math.round(de * SR), n = Math.round(dur * SR), f = 0.01 * SR; for (let i = 0; i < n; i++) {if (i0 + i >= N || (j0 + i) * 2 + 1 >= s.length) break; const w = Math.min(1, i / f, (n - i) / f) * g(em + i / SR); d[(i0 + i) * 2] += s[(j0 + i) * 2] * w; d[(i0 + i) * 2 + 1] += s[(j0 + i) * 2 + 1] * w;}};
const grave = (s, fc) => {const o = new Float32Array(s.length), k = 1 - Math.exp(-2 * Math.PI * fc / SR); for (let c = 0; c < 2; c++) {let a = 0, b = 0; for (let i = c; i < s.length; i += 2) {a += k * (s[i] - a); b += k * (a - b); o[i] = b;}} return o;};
const gera = (d, em, dur, f) => {const i0 = Math.round(em * SR), n = Math.round(dur * SR); for (let i = 0; i < n && i0 + i < N; i++) {const v = f(i / SR) * Math.min(1, (n - i) / 300); d[(i0 + i) * 2] += v; d[(i0 + i) * 2 + 1] += v;}};
let sem = 7; const ruido = () => ((sem = (sem * 16807) % 2147483647) / 1073741823.5) - 1;
const banda = (freq, q = 4) => {let l = 0, b = 0; return (t) => {const f = 2 * Math.sin(Math.PI * Math.min(freq(t), 7000) / SR); l += f * b; const h = ruido() - l - b / q; b += f * h; return b;};};
const rms = (s, a = 0, z = DUR) => {const q = SR / 10 * 2, v = []; for (let i = Math.round(a * SR) * 2; i + q < z * SR * 2 && i + q < s.length; i += q) {let e = 0; for (let j = 0; j < q; j++) e += s[i + j] ** 2; v.push(e / q);} const m = Math.max(...v) * 1e-3, u = v.filter((x) => x > m); return Math.sqrt(u.reduce((x, y) => x + y, 0) / u.length);};

const voz = bus(), mus = bus(), sfx = bus(), ronco = bus();
poe(voz, le(P + 'voz.mp3'), 0, 0, 46.25, () => 1);
poe(mus, le('public/musica/tema-canal.mp3'), 0, 0, DUR, curva([[0, 1], [44.6, 1], [45.6, 0.25], [46.4, 0]]));
const lenta = le(P + 'sons/rx7-marcha-lenta.wav'), abafada = grave(lenta, 420), laco = 9.3; // 10 s de som, emendado
for (let k = 0; k * laco < 24; k++) {
  poe(sfx, lenta, k * laco, 0.2, laco, curva([[0, 0], [0.15, 1], [6.7, 1], [8, 0]]));
  poe(sfx, abafada, k * laco, 0.2, laco, curva([[6.7, 0], [8, 1.7], [12.6, 1.7], [13.4, 0.7], [22, 0.6], [23.4, 0]]));
}
poe(sfx, lenta, 43.95, 1, 1.5, curva([[43.95, 0], [44.1, 1], [45, 1], [45.4, 0]]));
const v1 = banda((t) => 300 + 2600 * t, 2); gera(sfx, 6.73, 1.4, (t) => v1(t) * 0.5 * Math.sin(Math.PI * t / 1.4)); // varredura do raio-x
for (const [t0, g] of [[18.86, 0.9], [20.905, 1], [21.716, 1], [22.527, 1.15]]) {const n = banda(() => 260, 1); gera(sfx, t0, 0.55, (t) => g * (Math.sin(2 * Math.PI * (52 * t + 60 * (1 - Math.exp(-t * 18)) / 18)) * Math.exp(-t * 7) + n(t) * 0.8 * Math.exp(-t * 14)));}
const v2 = banda((t) => 900 + 700 * t, 9); gera(sfx, 26.2, 3.5, (t) => (v2(t) * 0.35 + 0.06 * Math.sin(2 * Math.PI * (1500 * t + 520 * t * t))) * Math.min(1, t / 2.2)); // turbo enchendo
poe(sfx, le(P + 'valvula-alivio.mp3'), 29.45, 0.65, 0.85, () => 0.8);
const v3 = banda((t) => 2300 + 500 * Math.sin(t * 23), 22); gera(sfx, 34.95, 0.95, (t) => v3(t) * 0.35 * Math.sin(Math.PI * t / 0.95) * (0.6 + 0.4 * Math.sin(2 * Math.PI * 31 * t))); // rangido
gera(sfx, 36.95, 0.22, (t) => 0.4 * Math.sin(2 * Math.PI * (520 * t + 1500 * t * t)) * Math.exp(-t * 18)); // gota
const v4 = banda(() => 900, 2); gera(sfx, 39.22, 0.25, (t) => (v4(t) * 1.1 + 0.7 * Math.sin(2 * Math.PI * 85 * t)) * Math.exp(-t * 26)); // trinco
const v5 = banda((t) => 350 + 250 * t, 1.5); gera(sfx, 39.35, 1.6, (t) => v5(t) * 0.22 * Math.sin(Math.PI * t / 1.6)); // tampa subindo
poe(ronco, le(P + 'sons/rx7-azul.wav'), 45.0, 8.7, 2.4, curva([[45, 0], [45.15, 0.16], [46.05, 0.2], [46.35, 0.85], [47.4, 1]]));

const vr = rms(voz), aj = (s, alvo, a, z) => {const g = vr * db(alvo) / rms(s, a, z); for (let i = 0; i < s.length; i++) s[i] *= g;};
aj(mus, -9); aj(sfx, -18); aj(ronco, 0, 46.4, DUR);
const mix = bus(); for (let i = 0; i < mix.length; i++) mix[i] = voz[i] + mus[i] + sfx[i] + ronco[i];
const media = (s) => 20 * Math.log10(Math.sqrt(s.reduce((a, x) => a + x * x, 0) / s.length));
const teto = db(-1.5); let g = db(-17 - media(mix)), out;
for (let k = 0; k < 6; k++) { // limitador com antecipação de 2 ms
  out = new Float32Array(mix.length); const la = 96; let r = 1; const rel = 1 - Math.exp(-1 / (0.08 * SR));
  const pk = new Float32Array(N); for (let i = 0; i < N; i++) pk[i] = Math.max(Math.abs(mix[i * 2]), Math.abs(mix[i * 2 + 1])) * g;
  for (let i = 0; i < N; i++) {let m = 0; for (let j = i; j < i + la && j < N; j++) if (pk[j] > m) m = pk[j]; const al = m > teto ? teto / m : 1; r = al < r ? al : r + (al - r) * rel; out[i * 2] = mix[i * 2] * g * r; out[i * 2 + 1] = mix[i * 2 + 1] * g * r;}
  g *= db(-17 - media(out));
}
const b = Buffer.alloc(44 + out.length * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + out.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(out.length * 2, 40);
out.forEach((x, i) => b.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(x * 32767))), 44 + i * 2)); fs.writeFileSync(P + 'mix.wav', b); fs.rmSync(tmp, {recursive: true});
const d = (x) => (20 * Math.log10(x)).toFixed(1);
console.log(`voz ${d(vr)} dB | música ${d(rms(mus) / vr)} | sfx ${d(rms(sfx) / vr)} | média ${media(out).toFixed(1)} dB | pico ${d(out.reduce((a, x) => Math.max(a, Math.abs(x)), 0))} dB`);

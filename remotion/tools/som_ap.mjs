// Som do motor AP: node tools/som_ap.mjs → public/ap/mix.wav (mesma receita do som_ea888.mjs).
// Sons reais conferidos pelo dono em public/ap/sons/. INICIO_RONCO e DUR têm que bater com T.ronco e AP_DURATION em src/ap/Video.tsx.
import {execFileSync} from 'child_process'; import fs from 'fs'; import os from 'os'; import path from 'path';
const SR = 48000, INICIO_RONCO = 45.1, DUR = 53.7, N = Math.round(DUR * SR), P = 'public/ap/', tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ap-'));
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

const voz = bus(), cama = bus(), sfx = bus(), partida = bus(), ronco = bus(), turbo = bus(), amb = bus();
poe(voz, le(P + 'voz.mp3'), 0, 0, 45.11, () => 1);
// cama: marcha lenta 2 abafada, em laço; morre junto com o motor (31,4–32,4) e volta depois da partida
const MORRE = 31.45, PEGA = 36.35, lenta = le(P + 'sons/ap-marcha-lenta-2.wav'), abafada = grave(lenta, 420), util = Math.min(12, lenta.length / 2 / SR - 0.6), X = 0.4;
for (let em = 0; em < 46; em += util - X) poe(cama, abafada, em, 0.3, util, (t) => Math.min(1, (t - em) / X, (em + util - t) / X) * curva([[0, 0], [0.5, 1], [MORRE, 1], [MORRE + 0.35, 0.75], [MORRE + 0.42, 0.2], [MORRE + 0.55, 0.65], [MORRE + 0.65, 0.1], [MORRE + 0.8, 0.45], [MORRE + 0.95, 0], [37.2, 0], [38.6, 1], [45, 1], [46, 0]])(t));
// motor parado: só o ambiente real da garagem, bem baixo
const ar = le(P + 'sons/ap-ambiente.wav'); for (let em = 32.2; em < 36.2; em += 2.5) poe(amb, ar, em, 0, 2.9, (t) => Math.min(1, (t - em) / X, (em + 2.9 - t) / X) * curva([[32.2, 0], [32.7, 1], [35.6, 1], [36.3, 0]])(t));
const clique = (em, p = 0) => {const b = banda(() => 3200, 3); gera(sfx, em, 0.06, (t) => (b(t) * 0.9 + 0.35 * Math.sin(2 * Math.PI * 2400 * t)) * Math.exp(-t * 90));
  const b2 = banda(() => 1400, 3); gera(sfx, em + 0.035, 0.05, (t) => b2(t) * 0.5 * Math.exp(-t * 110));
  if (p) {const b3 = banda(() => 260, 1.2); gera(sfx, em, 0.35, (t) => p * (0.8 * Math.sin(2 * Math.PI * 78 * t) + b3(t) * 0.6) * Math.exp(-t * 14));}};
const whoosh = (em, d, g, f0 = 300, f1 = 2600) => {const b = banda((t) => f0 + (f1 - f0) * t / d, 2); gera(sfx, em, d, (t) => b(t) * g * Math.sin(Math.PI * t / d));};
[6.95, 7.79, 9.39, 10.64, 11.83, 25.0, 29.1].forEach((x) => clique(x)); // rótulos
whoosh(6.6, 0.8, 0.18); whoosh(8.65, 0.7, 0.14); // bloco e cabeçote viram vidro
clique(17.85, 1); [24.55, 24.62, 24.69, 24.76].forEach((x) => clique(x, 0.25)); // turbo e bicos encaixam
const m1 = banda(() => 1350, 6), m2 = banda(() => 2900, 10); // metal girando
gera(sfx, 6.8, 7.8, (t) => (m1(t) * 0.16 + m2(t) * 0.05 + 0.04 * Math.sin(2 * Math.PI * 180 * t)) * (0.55 + 0.45 * Math.abs(Math.sin(Math.PI * 1.5 * t))) * Math.min(1, t / 0.8, (7.8 - t) / 0.8));
const sp = banda(() => 5200, 2); gera(sfx, 24.9, 0.9, (t) => sp(t) * 0.22 * (0.5 + 0.5 * Math.sign(Math.sin(2 * Math.PI * 6 * t))) * Math.min(1, (0.9 - t) / 0.2)); // jato dos bicos
const rg = banda((t) => 2100 + 500 * Math.sin(t * 9), 14); gera(sfx, 28.6, 3.1, (t) => rg(t) * 0.16 * Math.abs(Math.sin(Math.PI * 1.5 * t)) ** 3 * Math.min(1, t / 0.6, (3.1 - t) / 0.4)); // correia gasta rangendo
for (let k = 0; k < 14; k++) {const b = banda(() => 3000, 4), em = 19.95 + (1.4 * k) / 14; gera(sfx, em, 0.03, (t) => b(t) * 0.35 * Math.exp(-t * 160));} clique(21.36, 0.5); // contador
const luz = banda(() => 1800, 1.5); gera(sfx, PEGA, 0.2, (t) => (luz(t) * 0.8 + 0.5 * Math.sin(2 * Math.PI * 110 * t)) * Math.exp(-t * 30)); // luz acende
[25.82, 27.15, 38.06, 38.76, 40.57].forEach((x) => whoosh(x - 0.18, 0.42, 0.2, 250, 1500)); // trocas de carro (TROCA em Video.tsx)
// AP turbo de verdade, por trás da voz: espirro quando o turbo entra, puxada na pista nos "mil cavalos"
const esp = le(P + 'sons/ap-aceleradas-4.wav'), pux = le(P + 'sons/ap-aceleradas-3.wav'), nivel = (x, g) => {const r = rms(x, 0, 99); return x.map((v) => (v / r) * g);};
poe(turbo, nivel(esp, 0.75), 17.5, 2.3, 2.3, curva([[17.5, 0], [17.8, 1], [19.2, 0.9], [19.8, 0]]));
poe(turbo, nivel(pux, 1), 19.5, 0.2, 2.7, curva([[19.5, 0], [19.9, 0.7], [21.3, 1], [21.7, 1], [22.2, 0]]));
// partida: o arranque gira no fim do CTA e o motor pega (1,6 s do arquivo) junto de "AP"
poe(partida, le(P + 'sons/ap-partida.wav'), PEGA - 1.1, 0.5, 4, curva([[PEGA - 1.1, 1.6], [PEGA - 0.2, 1.6], [PEGA, 1], [37.2, 0.7], [38, 0.4], [39.2, 0]]));
// ronco: aspirado acelerando, do fim da voz até o fim das aceleradas
poe(ronco, le(P + 'sons/ap-aceleradas-1.wav'), INICIO_RONCO, 0, DUR - INICIO_RONCO, curva([[INICIO_RONCO, 0], [INICIO_RONCO + 0.12, 0.9], [48, 1], [DUR, 1.15]]));
const vr = rms(voz), aj = (s, alvo, a, z) => {const g = vr * db(alvo) / rms(s, a, z); for (let i = 0; i < s.length; i++) s[i] *= g;};
aj(cama, -24, 2, 31); aj(sfx, -18); aj(partida, -9, 36.4, 37.8); aj(turbo, -13); aj(amb, -34, 32.8, 35.5); aj(ronco, 0, INICIO_RONCO, DUR);
const mix = bus(); for (let i = 0; i < mix.length; i++) mix[i] = voz[i] + cama[i] + sfx[i] + partida[i] + ronco[i] + turbo[i] + amb[i];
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
console.log(`voz ${d(vr)} dB | cama ${d(rms(cama, 2, 31) / vr)} | sfx ${d(rms(sfx) / vr)} | partida ${d(rms(partida, 36.4, 37.8) / vr)} | turbo ${d(rms(turbo) / vr)} | ronco ${d(rms(ronco, INICIO_RONCO, DUR) / vr)} | média ${media(out).toFixed(1)} dB | pico ${d(out.reduce((a, x) => Math.max(a, Math.abs(x)), 0))} dB`);

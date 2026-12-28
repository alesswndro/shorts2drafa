// Som do EA888: node tools/som_ea888.mjs → public/ea888/mix.wav (cópia do som_911.mjs; as regras do canal são as mesmas de lá)
// Sons reais que ele procura em public/ea888/sons/ (.wav ou .mp3):
//   marcha-lenta      EA888 de série parado, 8 s ou mais → cama por baixo da explicação
//   partida           partida a frio, ~3 s               → "Parabéns, você montou um EA888"
//   aceleradas        EA888 modificado (downpipe/catless) → ronco do final; o pico tem que cair no fim do arquivo (corte seco)
// Sem a marcha lenta, usa a do 911 bem abafada só pra testar (PROVISÓRIO). Partida e ronco não têm substituto: ficam de fora até chegar o som certo.
import {execFileSync} from 'child_process'; import fs from 'fs'; import os from 'os'; import path from 'path';
const SR = 48000, DUR = 48.4, N = Math.round(DUR * SR), P = 'public/ea888/', tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ea888-'));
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

const acha = (n) => ['.wav', '.mp3'].map((e) => P + 'sons/' + n + e).find((f) => fs.existsSync(f));
const falta = [];
const voz = bus(), cama = bus(), sfx = bus(), partida = bus(), ronco = bus();
poe(voz, le(P + 'voz.mp3'), 0, 0, 45.36, () => 1);
// cama: marcha lenta abafada por baixo de tudo, em laço com emenda cruzada de 0,4 s
const fLenta = acha('marcha-lenta') ?? (falta.push('marcha-lenta (usando a do 911, PROVISÓRIO)'), 'public/p911/sons/992-marcha-lenta.wav');
const lenta = le(fLenta), abafada = grave(lenta, 420), util = Math.min(12, lenta.length / 2 / SR - 0.6), X = 0.4;
for (let em = 0; em < 46.2; em += util - X) poe(cama, abafada, em, 0.3, util, (t) => Math.min(1, (t - em) / X, (em + util - t) / X) * curva([[0, 0], [0.5, 1], [45.2, 1], [46.2, 0]])(t));
// clique de encaixe; p = peso (peça pesada tem mais corpo)
const clique = (em, p = 0) => {const b = banda(() => 3200, 3); gera(sfx, em, 0.06, (t) => (b(t) * 0.9 + 0.35 * Math.sin(2 * Math.PI * 2400 * t)) * Math.exp(-t * 90));
  const b2 = banda(() => 1400, 3); gera(sfx, em + 0.035, 0.05, (t) => b2(t) * 0.5 * Math.exp(-t * 110));
  if (p) {const b3 = banda(() => 260, 1.2); gera(sfx, em, 0.35, (t) => p * (0.8 * Math.sin(2 * Math.PI * 78 * t) + b3(t) * 0.6) * Math.exp(-t * 14));}};
const whoosh = (em, d, g, f0 = 300, f1 = 2600) => {const b = banda((t) => f0 + (f1 - f0) * t / d, 2); gera(sfx, em, d, (t) => b(t) * g * Math.sin(Math.PI * t / d));};
clique(5.57, 1); // bloco
clique(9.75, 0.9); [11.3, 11.38, 11.46, 11.54].forEach((x) => clique(x, 0.25)); // virabrequim e pistões encaixam
clique(13.1, 0.9); clique(15.9, 0.5); for (let k = 0; k < 9; k++) clique(16.5 + k * 0.09); // cabeçote, comandos, elos da corrente
[7.2, 14.12, 19.03, 21.9].forEach((x) => clique(x)); // rótulos
clique(23.2, 0.2); clique(25.15, 0.8); clique(25.85); // bicos, turbo, "2.0"
whoosh(8.75, 0.7, 0.18); whoosh(13.75, 0.7, 0.14); // bloco e cabeçote viram vidro
// metal girando enquanto o motor trabalha em câmera lenta (45 rpm)
const m1 = banda(() => 1350, 6), m2 = banda(() => 2900, 10);
gera(sfx, 11.7, 14.8, (t) => (m1(t) * 0.16 + m2(t) * 0.05 + 0.04 * Math.sin(2 * Math.PI * 180 * t)) * (0.55 + 0.45 * Math.abs(Math.sin(Math.PI * 1.5 * t))) * Math.min(1, t / 0.8, (14.8 - t) / 0.8));
const ag = banda((t) => 620 + 180 * Math.sin(t * 13) + 90 * Math.sin(t * 29), 5); gera(sfx, 21.2, 1.7, (t) => ag(t) * 0.22 * Math.sin(Math.PI * t / 1.7)); // água em volta do coletor
const tb = banda((t) => 900 + 900 * t, 9); gera(sfx, 25.2, 1.7, (t) => (tb(t) * 0.3 + 0.04 * Math.sin(2 * Math.PI * (1500 * t + 600 * t * t))) * Math.min(1, t / 0.9) * Math.min(1, (1.7 - t) / 0.4)); // turbo enchendo
const luz = banda(() => 1800, 1.5); gera(sfx, 30.38, 0.2, (t) => (luz(t) * 0.8 + 0.5 * Math.sin(2 * Math.PI * 110 * t)) * Math.exp(-t * 30)); // luz acende
// carros: whoosh leve em cada troca, um mais longo quando o Macan acende (mesmos tempos do TROCA e do ACENDE em Video.tsx)
[33.4, 34.51, 35.63, 36.32, 37.71, 42.64].forEach((x) => whoosh(x - 0.18, 0.42, 0.2, 250, 1500));
whoosh(38.1, 0.8, 0.2, 400, 2800); clique(38.15, 0.5); // Macan: luz acende e a pintura fecha
for (let n = 180; n < 300; n += 10) {const b = banda(() => 3000, 4), em = 39.86 + 1.09 * (n - 180) / 120; gera(sfx, em, 0.03, (t) => b(t) * 0.4 * Math.exp(-t * 160));} clique(40.95, 0.4); // contador
const fPart = acha('partida'), fAcel = acha('aceleradas');
if (fPart) poe(partida, le(fPart), 30.45, 0, 2.8, curva([[30.45, 1.3], [31.4, 1], [32.4, 0.6], [33.25, 0]])); else falta.push('partida');
if (fAcel) {const a = le(fAcel), d = Math.min(3.6, a.length / 2 / SR), em = DUR - d; poe(ronco, a, em, a.length / 2 / SR - d, d, curva([[em, 0], [45.3, 0.7], [47, 1], [DUR, 1.6]]));} else falta.push('aceleradas (ronco do final)');
const vr = rms(voz), aj = (s, alvo, a, z) => {const g = vr * db(alvo) / rms(s, a, z); for (let i = 0; i < s.length; i++) s[i] *= g;};
aj(cama, -24, 2, 44); aj(sfx, -18); if (fPart) aj(partida, -9, 30.6, 32.6); if (fAcel) aj(ronco, 0, 45.8, DUR);
const mix = bus(); for (let i = 0; i < mix.length; i++) mix[i] = voz[i] + cama[i] + sfx[i] + partida[i] + ronco[i];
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
console.log(`voz ${d(vr)} dB | cama ${d(rms(cama, 2, 44) / vr)} | sfx ${d(rms(sfx) / vr)} | média ${media(out).toFixed(1)} dB | pico ${d(out.reduce((a, x) => Math.max(a, Math.abs(x)), 0))} dB`);
if (falta.length) console.log('FALTAM em public/ea888/sons/: ' + falta.join(' | '));

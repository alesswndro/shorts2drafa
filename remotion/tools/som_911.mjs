// Som do 911: node tools/som_911.mjs → public/p911/mix.wav
// Regras do canal: sem música. Marcha lenta do carro bem baixa por baixo da voz o tempo todo (nunca silêncio),
// sons mecânicos discretos nas animações a −18 dB da voz, média final −17 dB, pico −1,5 dB.
// Exceções (são conteúdo): a partida na revelação e o ronco do fim, que sobe quando a voz acaba e é cortado no pico de giro.
import {execFileSync} from 'child_process'; import fs from 'fs'; import os from 'os'; import path from 'path';
const SR = 48000, DUR = 54.4, N = Math.round(DUR * SR), P = 'public/p911/', tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'p911-'));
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

const voz = bus(), cama = bus(), sfx = bus(), partida = bus(), ronco = bus();
poe(voz, le(P + 'voz.mp3'), 0, 0, 52.25, () => 1);
const lenta = le(P + 'sons/992-marcha-lenta.wav'), abafada = grave(lenta, 420), laco = 7.8;
const laca = (s, de, ate, g, d = sfx) => {for (let k = 0; de + k * laco < ate; k++) poe(d, s, de + k * laco, 0.3, Math.min(laco, ate - de - k * laco), g);};
// marcha lenta: aberta nos detalhes do começo; depois vira a cama, abafada e bem baixa, por baixo de toda a explicação
laca(lenta, 0, 6.9, curva([[0, 0], [0.12, 1], [2.62, 1], [3.6, 0.3], [6.9, 0.3]]));
laca(abafada, 2.6, 46.7, curva([[2.6, 0], [3.6, 1], [46.3, 1], [46.7, 0]]), cama);
// clique de encaixe: quando cada rótulo ou número entra na tela
const clique = (em) => {const b = banda(() => 3200, 3); gera(sfx, em, 0.06, (t) => (b(t) * 0.9 + 0.35 * Math.sin(2 * Math.PI * 2400 * t)) * Math.exp(-t * 90));
  const b2 = banda(() => 1400, 3); gera(sfx, em + 0.035, 0.05, (t) => b2(t) * 0.5 * Math.exp(-t * 110));};
[3.46, 9.13, 17.06, 19.77, 20.41, 22.5, 25.54, 34.32].forEach(clique);
// metal girando: virabrequim e bielas enquanto o boxer trabalha sozinho
const m1 = banda(() => 1350, 6), m2 = banda(() => 2900, 10);
gera(sfx, 6.93, 7.8, (t) => (m1(t) * 0.22 + m2(t) * 0.08 + 0.05 * Math.sin(2 * Math.PI * 180 * t)) * (0.55 + 0.45 * Math.abs(Math.sin(Math.PI * 4.5 * t))) * Math.min(1, t / 0.6, (7.8 - t) / 0.6));
const v1 = banda((t) => 300 + 2600 * t, 2); gera(sfx, 2.67, 1.25, (t) => v1(t) * 0.22 * Math.sin(Math.PI * t / 1.25)); // whoosh leve: carroceria virando vidro
const v6 = banda(() => 240, 1); gera(sfx, 6.9, 0.5, (t) => (Math.sin(2 * Math.PI * 55 * t) * 0.6 + v6(t) * 0.5) * Math.exp(-t * 9)); // corte pro motor
const v2 = banda((t) => 900 + 700 * t, 9); gera(sfx, 20.4, 3.4, (t) => (v2(t) * 0.35 + 0.05 * Math.sin(2 * Math.PI * (1500 * t + 480 * t * t))) * Math.min(1, t / 2.2) * Math.min(1, (3.4 - t) / 0.5)); // turbos enchendo
poe(sfx, le(P + 'sons/992-acelerada.wav'), 27.4, 2.9, 1.4, curva([[27.4, 0], [27.55, 0.8], [28.3, 1.3], [28.8, 0]])); // arrancada
// pneu chiando: dois formantes que tremem, mais forte quando a traseira escapa
const c1 = banda((t) => 980 + 70 * Math.sin(t * 9) + 40 * Math.sin(t * 31), 26), c2 = banda((t) => 1900 + 130 * Math.sin(t * 7 + 1), 20), escapa = curva([[30.0, 0], [30.6, 1], [31.2, 0.35], [31.7, 0.9], [32.2, 0.4], [33.4, 0.8], [35.3, 0.9], [35.95, 0]]);
gera(sfx, 30.0, 5.98, (t) => (c1(t) * 0.17 + c2(t) * 0.07) * escapa(30 + t));
const v4 = banda(() => 900, 2); gera(sfx, 36.7, 0.25, (t) => (v4(t) * 1.1 + 0.7 * Math.sin(2 * Math.PI * 85 * t)) * Math.exp(-t * 26)); // trinco do capô
const v5 = banda((t) => 350 + 250 * t, 1.5); gera(sfx, 36.85, 1.4, (t) => v5(t) * 0.25 * Math.sin(Math.PI * t / 1.4)); // capô subindo
gera(sfx, 42.48, 1.1, (t) => 0.6 * Math.sin(2 * Math.PI * (60 * t - 12 * t * t)) * Math.exp(-t * 4)); // luz apaga
const v7 = banda(() => 1800, 1.5); gera(sfx, 46.46, 0.2, (t) => (v7(t) * 0.8 + 0.5 * Math.sin(2 * Math.PI * 110 * t)) * Math.exp(-t * 30)); // luz acende
// partida: o arranque começa com a luz e o motor pega junto de "911"; depois fica na marcha lenta até o ronco
poe(partida, le(P + 'sons/992-partida.wav'), 46.36, 0, 3.15, curva([[46.36, 1.6], [47.25, 1.6], [47.4, 1], [48.0, 0.7], [49.1, 0.55], [49.5, 0]]));
poe(partida, lenta, 49.05, 0.3, 2.75, curva([[49.05, 0], [49.5, 0.6], [51.3, 0.6], [51.8, 0]]));
// ronco: subida até o pico de giro (4,5 s da gravação), nivelado pra crescer até o corte
poe(ronco, le(P + 'sons/992-acelerada.wav'), 51.4, 1.55, 3.0, () => 1);
{const e = new Float32Array(N), k = 1 - Math.exp(-1 / (0.12 * SR)); let a = 0; for (let i = 0; i < N; i++) {a += k * ((ronco[i * 2] ** 2 + ronco[i * 2 + 1] ** 2) / 2 - a); e[i] = Math.sqrt(a);}
  const g = curva([[51.4, 0], [51.6, 0.16], [52.15, 0.22], [52.5, 0.7], [54.4, 1.1]]); for (let i = Math.round(51.4 * SR); i < N; i++) {const w = g(i / SR) * 0.2 / Math.max(0.03, e[Math.min(N - 1, i + 2400)]); ronco[i * 2] *= w; ronco[i * 2 + 1] *= w;}}

const vr = rms(voz), aj = (s, alvo, a, z) => {const g = vr * db(alvo) / rms(s, a, z); for (let i = 0; i < s.length; i++) s[i] *= g;};
aj(cama, -24, 3.6, 46.3); aj(sfx, -18); aj(partida, -9, 47.3, 49); aj(ronco, 0, 52.5, DUR);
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
console.log(`voz ${d(vr)} dB | cama ${d(rms(cama, 3.6, 46.3) / vr)} | sfx ${d(rms(sfx) / vr)} | média ${media(out).toFixed(1)} dB | pico ${d(out.reduce((a, x) => Math.max(a, Math.abs(x)), 0))} dB`);

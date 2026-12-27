// Som do teste de 5 s do 911: node tools/som_911_teste.mjs → public/p911/mix-teste.wav
// Regras do canal: música −9 e sfx −18 dB em relação à voz, média final −17 dB, pico −1,5 dB.
import {execFileSync} from 'child_process'; import fs from 'fs'; import os from 'os'; import path from 'path';
const SR = 48000, DUR = 160 / 30, N = Math.round(DUR * SR), P = 'public/p911/', tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'p911-'));
const bin = fs.readdirSync('node_modules/@remotion').filter((d) => d.startsWith('compositor-')).map((d) => `node_modules/@remotion/${d}`)[0];
const ff = fs.existsSync(`${bin}/ffmpeg.exe`) ? `${bin}/ffmpeg.exe` : `${bin}/ffmpeg`;
const le = (f) => {
  const o = path.join(tmp, path.basename(f) + '.wav'); execFileSync(ff, ['-loglevel', 'error', '-y', '-i', f, '-ar', String(SR), '-ac', '2', '-c:a', 'pcm_s16le', o]);
  const b = fs.readFileSync(o); let p = 12; while (b.toString('latin1', p, p + 4) !== 'data') p += 8 + b.readUInt32LE(p + 4) + (b.readUInt32LE(p + 4) & 1);
  const n = Math.min(b.readUInt32LE(p + 4), b.length - p - 8) >> 1, a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = b.readInt16LE(p + 8 + i * 2) / 32768; return a;
};
const bus = () => new Float32Array(N * 2), db = (x) => 10 ** (x / 20);
const curva = (ps) => (t) => {if (t <= ps[0][0]) return ps[0][1]; for (let i = 1; i < ps.length; i++) if (t <= ps[i][0]) {const [a, x] = ps[i - 1], [b, y] = ps[i]; return x + (y - x) * (t - a) / (b - a);} return ps.at(-1)[1];};
const poe = (d, s, de, g) => {const j = Math.round(de * SR); for (let i = 0; i < N && (j + i) * 2 + 1 < s.length; i++) {const w = g(i / SR); d[i * 2] += s[(j + i) * 2] * w; d[i * 2 + 1] += s[(j + i) * 2 + 1] * w;}};
const grave = (s, fc) => {const o = new Float32Array(s.length), k = 1 - Math.exp(-2 * Math.PI * fc / SR); for (let c = 0; c < 2; c++) {let a = 0, b = 0; for (let i = c; i < s.length; i += 2) {a += k * (s[i] - a); b += k * (a - b); o[i] = b;}} return o;};
let sem = 7; const ruido = () => ((sem = (sem * 16807) % 2147483647) / 1073741823.5) - 1;
const rms = (s) => {const q = SR / 5, v = []; for (let i = 0; i + q <= s.length; i += q) {let e = 0; for (let j = 0; j < q; j++) e += s[i + j] ** 2; v.push(e / q);} const m = Math.max(...v) * 1e-3, u = v.filter((x) => x > m); return Math.sqrt(u.reduce((x, y) => x + y, 0) / u.length);};

const FIM = [[0, 1], [DUR - 0.12, 1], [DUR, 0]], voz = bus(), mus = bus(), sfx = bus();
poe(voz, le(P + 'voz.mp3'), 0, curva(FIM)); poe(mus, le('public/musica/tema-canal.mp3'), 0, curva(FIM));
const lenta = le(P + 'sons/992-marcha-lenta.wav');
poe(sfx, lenta, 0.3, curva([[0, 0], [0.15, 1], [2.62, 1], [3.6, 0.35], [DUR - 0.12, 0.35], [DUR, 0]]));
poe(sfx, grave(lenta, 420), 0.3, curva([[2.62, 0], [3.6, 1.5], [DUR - 0.12, 1.5], [DUR, 0]])); // abafada dentro do raio-x
{let l = 0, b = 0; const t0 = 2.67, d = 1.25; for (let i = 0; i < d * SR; i++) { // varredura do raio-x
  const t = i / SR, f = 2 * Math.sin(Math.PI * (300 + 2600 * t) / SR); l += f * b; const h = ruido() - l - b / 2; b += f * h;
  const v = b * 0.12 * Math.sin(Math.PI * t / d), k = Math.round(t0 * SR) + i; sfx[k * 2] += v; sfx[k * 2 + 1] += v;}}
const vr = rms(voz), aj = (s, alvo) => {const g = vr * db(alvo) / rms(s); for (let i = 0; i < s.length; i++) s[i] *= g;};
aj(mus, -9); aj(sfx, -18);
const mix = bus(); for (let i = 0; i < mix.length; i++) mix[i] = voz[i] + mus[i] + sfx[i];
const media = (s) => 20 * Math.log10(Math.sqrt(s.reduce((a, x) => a + x * x, 0) / s.length)), teto = db(-1.5);
let g = db(-17 - media(mix)), out;
for (let k = 0; k < 6; k++) { // limitador com antecipação de 2 ms
  out = bus(); const la = 96, rel = 1 - Math.exp(-1 / (0.08 * SR)); let r = 1;
  const pk = new Float32Array(N); for (let i = 0; i < N; i++) pk[i] = Math.max(Math.abs(mix[i * 2]), Math.abs(mix[i * 2 + 1])) * g;
  for (let i = 0; i < N; i++) {let m = 0; for (let j = i; j < i + la && j < N; j++) if (pk[j] > m) m = pk[j]; const al = m > teto ? teto / m : 1; r = al < r ? al : r + (al - r) * rel; out[i * 2] = mix[i * 2] * g * r; out[i * 2 + 1] = mix[i * 2 + 1] * g * r;}
  g *= db(-17 - media(out));
}
const b = Buffer.alloc(44 + out.length * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + out.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(out.length * 2, 40);
out.forEach((x, i) => b.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(x * 32767))), 44 + i * 2)); fs.writeFileSync(P + 'mix-teste.wav', b); fs.rmSync(tmp, {recursive: true});
const d = (x) => (20 * Math.log10(x)).toFixed(1);
console.log(`voz ${d(vr)} dB | música ${d(rms(mus) / vr)} | sfx ${d(rms(sfx) / vr)} | média ${media(out).toFixed(1)} dB | pico ${d(out.reduce((a, x) => Math.max(a, Math.abs(x)), 0))} dB`);

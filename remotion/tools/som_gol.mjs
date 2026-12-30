// Som do vídeo longo do Gol: node tools/som_gol.mjs → public/longogol/mix.wav e out/longo-gol/gol-final.mp4.
// Parte do áudio do vídeo já montado (voz, comerciais e motores, com os volumes e fades dos blocos) e soma drone, cama e efeitos.
import {execFileSync} from 'child_process'; import fs from 'fs'; import os from 'os'; import path from 'path';
const PARTES = ['p1', 'topico1', 'p2', 'topico2', 'bloco4', 'bloco5', 'topico3', 'bloco6', 'bloco7', 'topico4', 'bloco8', 'p9a', 'topico5', 'p9b', 'bloco10'], VIDEO = 'out/longo-gol/partes/gol-sem-mix.mp4', SAIDA = 'out/longo-gol/gol-final.mp4';
const SR = 48000, tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gol-')), P = 'public/longogol/sons/';
const bin = fs.readdirSync('node_modules/@remotion').filter((d) => d.startsWith('compositor-')).map((d) => `node_modules/@remotion/${d}`)[0];
const ff = fs.existsSync(`${bin}/ffmpeg.exe`) ? `${bin}/ffmpeg.exe` : `${bin}/ffmpeg`;
const le = (f) => { // estéreo intercalado
  const o = path.join(tmp, path.basename(f) + '.wav'); execFileSync(ff, ['-loglevel', 'error', '-y', '-i', f, '-ar', String(SR), '-ac', '2', '-c:a', 'pcm_s16le', o]);
  const b = fs.readFileSync(o); let p = 12; while (b.toString('latin1', p, p + 4) !== 'data') p += 8 + b.readUInt32LE(p + 4) + (b.readUInt32LE(p + 4) & 1);
  const n = Math.min(b.readUInt32LE(p + 4), b.length - p - 8) >> 1, a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = b.readInt16LE(p + 8 + i * 2) / 32768; return a;
};
const lista = path.join(tmp, 'lista.txt'); fs.writeFileSync(lista, PARTES.map((p) => `file '${path.resolve('out/longo-gol/partes/gol-' + p + '.mp4').replace(/\\/g, '/')}'`).join('\n'));
execFileSync(ff, ['-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lista, '-c', 'copy', VIDEO]);
// cada parte tem um resto de codificação (AAC) no áudio: decodificar o vídeo já juntado atrasa o som a cada emenda. Aqui cada parte entra no tempo da própria imagem.
const probe = ff.replace(/ffmpeg(\.exe)?$/, 'ffprobe$1'), num = (...x) => Number(execFileSync(probe, ['-v', 'error', ...x, '-of', 'csv=p=0']).toString().replace(/[^0-9.]/g, ''));
const ini = {}; {let t = 0; for (const p of PARTES) {ini[p] = t; t += num('-show_entries', 'format=duration', `out/longo-gol/partes/gol-${p}.mp4`);} ini.fim = t;}
const DUR = ini.fim, N = Math.round(DUR * SR), base = new Float32Array(N * 2);
for (const p of PARTES) {const x = le(`out/longo-gol/partes/gol-${p}.mp4`), o = Math.round(ini[p] * SR) * 2, n = Math.min(x.length, Math.round(num('-select_streams', 'v', '-show_entries', 'stream=duration', `out/longo-gol/partes/gol-${p}.mp4`) * SR) * 2, base.length - o); for (let i = 0; i < n; i++) base[o + i] = x[i];}
// respirações do narrador que ficaram soltas ao lado dos tópicos: [parte, de, até] em segundos da parte, com 30 ms de fade
for (const [p, de, ate] of [['p9a', 19.95, 20.6], ['p9b', 0, 0.13], ['bloco8', 0, 0.3]]) for (let i = Math.round(de * SR); i < Math.round(ate * SR); i++) {const t = i / SR, g = Math.max(0, de ? 1 - (t - de) / 0.03 : 0, 1 - (ate - t) / 0.03), k = (Math.round(ini[p] * SR) + i) * 2; base[k] *= g; base[k + 1] *= g;}
const bus = () => new Float32Array(N * 2), db = (x) => 10 ** (x / 20);
const curva = (ps) => (t) => {if (t <= ps[0][0]) return ps[0][1]; for (let i = 1; i < ps.length; i++) if (t <= ps[i][0]) {const [a, x] = ps[i - 1], [b, y] = ps[i]; return x + (y - x) * (t - a) / (b - a);} return ps.at(-1)[1];};
const poe = (d, s, em, de, dur, g) => {const i0 = Math.round(em * SR), j0 = Math.round(de * SR), n = Math.round(dur * SR), f = 0.01 * SR; for (let i = 0; i < n; i++) {if (i0 + i >= N || (j0 + i) * 2 + 1 >= s.length) break; const w = Math.min(1, i / f, (n - i) / f) * g(em + i / SR); d[(i0 + i) * 2] += s[(j0 + i) * 2] * w; d[(i0 + i) * 2 + 1] += s[(j0 + i) * 2 + 1] * w;}};
const grave = (s, fc) => {const o = new Float32Array(s.length), k = 1 - Math.exp(-2 * Math.PI * fc / SR); for (let c = 0; c < 2; c++) {let a = 0, b = 0; for (let i = c; i < s.length; i += 2) {a += k * (s[i] - a); b += k * (a - b); o[i] = b;}} return o;};
const gera = (d, em, dur, f) => {const i0 = Math.round(em * SR), n = Math.round(dur * SR); for (let i = 0; i < n && i0 + i < N; i++) {const v = f(i / SR) * Math.min(1, (n - i) / 300); d[(i0 + i) * 2] += v; d[(i0 + i) * 2 + 1] += v;}};
let sem = 7; const ruido = () => ((sem = (sem * 16807) % 2147483647) / 1073741823.5) - 1;
const banda = (freq, q = 4) => {let l = 0, b = 0; return (t) => {const f = 2 * Math.sin(Math.PI * Math.min(freq(t), 7000) / SR); l += f * b; const h = ruido() - l - b / q; b += f * h; return b;};};
const rms = (s, a = 0, z = DUR) => {const q = SR / 10 * 2, v = []; for (let i = Math.round(a * SR) * 2; i + q < z * SR * 2 && i + q < s.length; i += q) {let e = 0; for (let j = 0; j < q; j++) e += s[i + j] ** 2; v.push(e / q);} const m = Math.max(...v) * 1e-3, u = v.filter((x) => x > m); return Math.sqrt(u.reduce((x, y) => x + y, 0) / u.length);};


const cama = bus(), sfx = bus(), drone = bus();
const clique = (em, p = 0) => {const b = banda(() => 3200, 3); gera(sfx, em, 0.06, (t) => (b(t) * 0.9 + 0.35 * Math.sin(2 * Math.PI * 2400 * t)) * Math.exp(-t * 90));
  const b2 = banda(() => 1400, 3); gera(sfx, em + 0.035, 0.05, (t) => b2(t) * 0.5 * Math.exp(-t * 110));
  if (p) {const b3 = banda(() => 260, 1.2); gera(sfx, em, 0.35, (t) => p * (0.8 * Math.sin(2 * Math.PI * 78 * t) + b3(t) * 0.6) * Math.exp(-t * 14));}};
const whoosh = (em, d, g, f0 = 300, f1 = 2600) => {const b = banda((t) => f0 + (f1 - f0) * t / d, 2); gera(sfx, em, d, (t) => b(t) * g * Math.sin(Math.PI * t / d));};
const RESPIRO = JSON.parse(fs.readFileSync('src/longogol/Topico.tsx', 'utf8').match(/RESPIRO = (\[.*?\])/)[1]);
// drone (efeito enviado pelo dono, 5,4 s, cresce e corta): nos tópicos só o miolo, com fade dos dois lados; na tela final ele sobe e volta de trás pra frente
const som = le(P + 'drone-original.mp3'), CORTE = 5.15;
for (const p of PARTES.filter((x) => x.startsWith('topico'))) {const a = ini[p] + RESPIRO[p.slice(-1) - 1]; poe(drone, som, a - 0.1, 1.5, 3.2, curva([[a - 0.1, 0], [a + 0.7, 1], [a + 1.7, 0.95], [a + 3.05, 0]]));}
const m = Math.round(CORTE * SR), onda = new Float32Array(m * 4); for (let i = 0; i < m; i++) for (let c = 0; c < 2; c++) {onda[i * 2 + c] = som[i * 2 + c]; onda[(2 * m - 1 - i) * 2 + c] = som[i * 2 + c];}
const F = ini.bloco10 + 26; poe(drone, onda, F, 0, 2 * CORTE, curva([[F, 0.8], [F + 4, 0.5], [F + 6.5, 0.45], [F + 10.3, 0.3]]));
// cama: marcha lenta do próprio motor, abafada, só nas cenas de mecânica; sai antes do motor de verdade tocar
const leito = (arq, em, ate) => {const s = grave(le(arq), 420), u = Math.min(10, s.length / 2 / SR - 0.5), X = 0.5; for (let k = em; k < ate; k += u - X) poe(cama, s, k, 0.2, Math.min(u, ate - k), (t) => Math.min(1, (t - k) / X, (k + u - t) / X) * Math.min(1, (t - em) / 1.5, (ate - t) / 1.5));};
const b4 = ini.bloco4, b6 = ini.bloco6 - 58.3, b7 = ini.bloco7, b8 = ini.bloco8 - 35.9, b10 = ini.bloco10, AP = 'public/ap/sons/ap-marcha-lenta-2.wav';
leito(P + 'ar-lenta.wav', b4 + 0.3, b4 + 28); leito(AP, b6 + 75, b6 + 92.5); leito(AP, b8 + 37, b8 + 57.5);
[2.35, 2.6, 5.15, 5.9, 8.35, 9.95].forEach((x) => clique(b4 + x)); [77.2, 80.3, 83.2].forEach((x) => clique(b6 + x)); [18.7, 19.5, 20.2, 24.7, 26.4].forEach((x) => clique(b7 + x)); [38.9, 47.3, 47.9, 49.1, 49.7].forEach((x) => clique(b8 + x));
[1.7, 4.9, 6.0, 9.3].forEach((x) => whoosh(b10 + x, 1, 0.14)); whoosh(b4 + 26.35, 0.9, 0.14); // raio-x abrindo e fechando
{const a = b6 + 96.0, c = curva([[a, 1], [a + 0.25, 0.7], [a + 5, 0.7], [a + 5.1, 1]]); for (let i = Math.round(a * SR); i < Math.round((a + 4.1) * SR); i++) {const g = c(i / SR); base[i * 2] *= g; base[i * 2 + 1] *= g;}} // AP pegando: 3 dB mais baixo
const vr = rms(base, 0, 33), aj = (s, alvo, a, z) => {const g = vr * db(alvo) / rms(s, a, z); for (let i = 0; i < s.length; i++) s[i] *= g;};
aj(cama, -22); aj(sfx, -18); aj(drone, -1);
const mix = bus(); for (let i = 0; i < mix.length; i++) mix[i] = base[i] + cama[i] + sfx[i] + drone[i];
const media = (s) => 20 * Math.log10(Math.sqrt(s.reduce((a, x) => a + x * x, 0) / s.length));
const teto = db(-1.5); let g = db(-17 - media(mix)), out;
for (let k = 0; k < 6; k++) { // limitador com antecipação de 2 ms
  out = new Float32Array(mix.length); const la = 96; let r = 1; const rel = 1 - Math.exp(-1 / (0.08 * SR));
  const pk = new Float32Array(N); for (let i = 0; i < N; i++) pk[i] = Math.max(Math.abs(mix[i * 2]), Math.abs(mix[i * 2 + 1])) * g;
  for (let i = 0; i < N; i++) {let m = 0; for (let j = i; j < i + la && j < N; j++) if (pk[j] > m) m = pk[j]; const al = m > teto ? teto / m : 1; r = al < r ? al : r + (al - r) * rel; out[i * 2] = mix[i * 2] * g * r; out[i * 2 + 1] = mix[i * 2 + 1] * g * r;}
  g *= db(-17 - media(out));
}
const b = Buffer.alloc(44 + out.length * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + out.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(out.length * 2, 40);
out.forEach((x, i) => b.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(x * 32767))), 44 + i * 2)); fs.writeFileSync('public/longogol/mix.wav', b); fs.rmSync(tmp, {recursive: true});
execFileSync(ff, ['-loglevel', 'error', '-y', '-i', VIDEO, '-i', 'public/longogol/mix.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', '-t', String(ini.fim), SAIDA]);
const d = (x) => (20 * Math.log10(x)).toFixed(1);
console.log(Object.entries(ini).map(([k, v]) => k + ' ' + v.toFixed(1)).join(' | ')); console.log(`voz ${d(vr)} | cama ${d(rms(cama) / vr)} | sfx ${d(rms(sfx) / vr)} | drone ${d(rms(drone) / vr)} | média ${media(out).toFixed(1)} dB | pico ${d(out.reduce((a, x) => Math.max(a, Math.abs(x)), 0))}`);

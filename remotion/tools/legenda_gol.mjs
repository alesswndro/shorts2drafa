// Tempos da legenda do longo do Gol (partes do TikTok): node tools/legenda_gol.mjs → src/longogol/legendas.json
// Alinha o texto do roteiro com as pausas da narração (sem transcrição) e leva cada palavra pro tempo do vídeo final.
import {execFileSync, spawnSync} from 'child_process'; import fs from 'fs';
const bin = 'node_modules/@remotion/' + fs.readdirSync('node_modules/@remotion').find((d) => d.startsWith('compositor-')) + '/', exe = process.platform === 'win32' ? '.exe' : '';
const dur = (f) => Number(execFileSync(bin + 'ffprobe' + exe, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());
const PARTES = ['p1', 'topico1', 'p2', 'topico2', 'bloco4', 'bloco5', 'topico3', 'bloco6', 'bloco7', 'topico4', 'bloco8', 'p9a', 'topico5', 'p9b', 'bloco10'];
const ini = {}; {let t = 0; for (const p of PARTES) {ini[p] = t; t += dur(`out/longo-gol/partes/gol-${p}.mp4`);} ini.fim = t;}
const T13 = `Maio de 1980. A Volkswagen apresenta o carro que vai substituir o Fusca. Ele é novo. É bonito. E tem um problema. A revista Quatro Rodas leva ele pra pista e mede o tempo de zero a cem. Trinta segundos. Conta aí. Quando você chegar no trinta, ele chegou nos cem. Porque debaixo do capô desse carro novo... ainda é um Fusca. E mesmo assim, sete anos depois, ele era o carro mais vendido do Brasil. E ficou lá por vinte e sete anos. Essa é a história do carro que nasceu errado.
Nos anos setenta, a Volkswagen mandava no Brasil. E mandava com um carro só. Mas o Fusca era um projeto dos anos trinta, e a concorrência já chegava com carro moderno. A fábrica precisava de um substituto. O projeto ganhou um código: BX. No comando da engenharia, um alemão: Philipp Schmidt. E o desenho saiu bom. Reto, baixo, tração na frente. No papel, era o carro certo. Faltava escolher o motor.
E aqui vem a parte estranha. A Volkswagen já tinha um motor moderno no Brasil. Tava no Passat desde 1974, refrigerado a água. Só que ele custava mais. Então a fábrica foi na prateleira, e pegou o motor do Fusca.`;
const T46 = `É esse aqui. Quatro cilindros deitados, dois pra cada lado. Repara que não tem radiador nem mangueira. Quem esfria é o vento. Uma ventoinha sopra ar nessas aletas, e o calor vai embora. É simples, é barato e aguenta desaforo. Só que tem um preço. A temperatura sobe e desce o tempo todo, e motor que não controla o calor não pode ser muito apertado. Sobra barulho e falta força. No Fusca, ele ficava lá atrás. No Gol, veio pra frente. Escuta. O povo não perdoou. Apelidaram de batedeira.
No ano seguinte, a Volkswagen tentou consertar. Motor maior, 1600. De quarenta e dois, foi pra cinquenta e um cavalos. Melhorou. Mas ainda era motor a ar. E o golpe veio de dentro de casa. Em 1981 nasceu o Voyage. Mesma base, mesma fábrica, mesma família. E motor a água. Imagina você, com o Gol novo na garagem, vendo o irmão dele chegar com o motor que era pra ser seu.
Demorou até 1984. Gol GT, motor 1.8, a água. Na ficha, noventa e nove cavalos. Dizem que tinha mais, e que a fábrica declarou menos porque acima de cem o imposto subia. No ano seguinte, a água chegou no Gol comum. E olha a diferença. Agora os cilindros ficam em pé, em linha. Em volta deles, dentro do bloco, corre água. Ela pega o calor, vai até o radiador, esfria e volta. O tempo todo. Com a temperatura na mão, dá pra tirar muito mais força do mesmo tamanho de motor. Esse motor evoluiu, e ganhou um nome que você conhece. AP.`;
const T79 = `Em 1987, o Gol virou o carro mais vendido do Brasil. O motor não fez tudo sozinho. Mas repara na data. E no fim de 1988, no Salão do Automóvel, a Volkswagen mostrou isso aqui. Gol GTI. O primeiro carro nacional com injeção eletrônica. Até ali, quem misturava ar e combustível era o carburador. Funciona, mas é no olho. Na injeção, um sensor mede o ar que entra, uma central faz a conta, e o bico solta só o combustível que precisa. Várias vezes por segundo. Em oito anos, o mesmo carro foi do motor do Fusca até aqui.
Só que o melhor desse motor não tava no manual. O bloco é de ferro, grosso, simples de mexer. E o brasileiro descobriu que ele aguentava muito mais do que a fábrica pedia. Aí veio o turbo. Ele usa o próprio escape pra girar uma turbina e empurrar mais ar pra dentro. Mais ar, mais combustível, mais força. O carro que nasceu com quarenta e dois cavalos hoje tem motor preparado passando dos mil. A batedeira virou lenda.
Em 1994, ele ficou redondo, e o povo chamou de bolinha. Mudou de cara, mudou de motor, e continuou em primeiro. Foi carro de família, de autoescola, de firma, de pista. Até 2014. Naquele ano, o Palio vendeu mais. Quanto a mais? Trezentos e oitenta e cinco carros. No ano inteiro. Vinte e três de dezembro de 2022. Fábrica de Taubaté. Depois de quarenta e dois anos e uns oito milhões de carros, sai o último Gol. A Volkswagen tinha feito uma série especial de despedida, com mil unidades. Mas o último de todos não era dela. Era um Gol 1.0, básico. E foi vendido pra uma locadora. O carro mais importante do Brasil se despediu do jeito que viveu. Trabalhando.`;
const TF = `Ele nasceu errado. Com o motor de outro carro, e vendo o irmão sair na frente. Só que o Brasil consertou ele. Na fábrica, na oficina, na garagem de casa. Talvez seja por isso que quase todo mundo tem uma história com um Gol. Me conta a sua: qual foi o Gol da sua família? Escreve o ano e a cor. E se você quer ver outro carro aberto desse jeito, se inscreve no 8 Mil Giros. Até o próximo.`;
// letras faladas (número escrito em algarismo é mais comprido na voz)
const FALA = {1980: 24, 1974: 32, 1600: 13, 1981: 27, 1984: 30, 1987: 30, 1988: 30, 1994: 32, 2014: 17, 2022: 20, '1.8': 13, '1.0': 12, BX: 6, GT: 6, GTI: 8, AP: 5};
const peso = (w) => {const x = w.replace(/[.,:?]+$/, ''); return FALA[x] ?? x.length + 0.6;};
const alinha = (voz, texto, ate = 1e9) => {
  const f = `public/longogol/voz/${voz}.mp3`, D = Math.min(dur(f), ate), log = spawnSync(bin + 'ffmpeg' + exe, ['-hide_banner', '-i', f, '-af', 'silencedetect=noise=-36dB:d=0.13', '-f', 'null', '-']).stderr.toString();
  const st = [...log.matchAll(/silence_start: (-?[\d.]+)/g)].map((m) => +m[1]), en = [...log.matchAll(/silence_end: ([\d.]+)/g)].map((m) => +m[1]);
  let runs = [], p = 0; st.forEach((s, i) => {if (s - p > 0.02) runs.push([p, s]); p = en[i] ?? D;}); if (D - p > 0.1) runs.push([p, D]);
  runs = runs.filter((r) => r[1] - r[0] > 0.14 && r[0] < D - 0.1); // respiração curta não é fala
  const fr = texto.split(/(?<=[.,:?])\s+/).map((x) => x.trim().split(/\s+/)), c = fr.map((ws) => ws.reduce((a, w) => a + peso(w), 0)), R = runs.length, F = fr.length;
  const k = runs.reduce((a, r) => a + r[1] - r[0], 0) / c.reduce((a, b) => a + b, 0), best = Array.from({length: F + 1}, () => Array(R + 1).fill(null)); best[0][0] = [0, 0, 0];
  for (let i = 0; i <= F; i++) for (let j = 0; j <= R; j++) if (best[i][j]) for (let n = 1; n <= 4; n++) for (let m = 1; m <= 5; m++) {
    if (i + n > F || j + m > R) continue; let d = 0, x = 0; for (let q = 0; q < n; q++) x += c[i + q] * k; for (let q = 0; q < m; q++) {d += runs[j + q][1] - runs[j + q][0]; if (q) x -= 0, d += 0;}
    let z = best[i][j][0] + (d - x) ** 2 / (0.25 + 0.12 * x) + 0.12 * (n - 1) + 0.05 * (m - 1);
    for (let q = 1; q < m; q++) z += Math.max(0, runs[j + q][0] - runs[j + q - 1][1] - 0.3) * 1.5; if (!best[i + n][j + m] || z < best[i + n][j + m][0]) best[i + n][j + m] = [z, n, m];
  }
  const out = []; let i = F, j = R; const gs = []; while (i) {const [, n, m] = best[i][j]; gs.unshift([i - n, n, j - m, m]); i -= n; j -= m;}
  for (const [a, n, b, m] of gs) {
    const rs = runs.slice(b, b + m), D2 = rs.reduce((x, r) => x + r[1] - r[0], 0), ws = fr.slice(a, a + n).flatMap((x, q) => x.map((w, h) => ({w, fim: h === x.length - 1}))), tot = ws.reduce((x, y) => x + peso(y.w), 0);
    const em = (u, fim) => {for (const r of rs) {const l = r[1] - r[0]; if (u < l || (fim && u <= l + 1e-6)) return r[0] + u; u -= l;} return rs.at(-1)[1];};
    let u = 0; for (const x of ws) {const v = u + peso(x.w) / tot * D2; out.push({w: x.w, a: em(u), b: em(v, true), fim: x.fim}); u = v;}
    console.log(voz, rs[0][0].toFixed(2), (D2 / (tot * k)).toFixed(2), n, m, ws.map((x) => x.w).join(' '));
  }
  return out;
};
const leva = (ws, f) => ws.map((x) => ({...x, a: f(x.a), b: f(x.b)}));
const P2 = 1017 / 30, P9B = 608 / 30;
const todas = [
  ...leva(alinha('voz-01-03', T13), (x) => (x < P2 - 0.05 ? x : ini.p2 + x - P2)),
  ...leva(alinha('voz-04-06', T46), (x) => (x < 28.95 ? ini.bloco4 + x : x < 32.6 ? ini.bloco4 + x + 5 : x < 58.3 ? ini.bloco5 + x - 32.6 : ini.bloco6 + x - 58.3)),
  ...leva(alinha('voz-07-09', T79, 104.5), (x) => (x < 35.9 ? ini.bloco7 + x : x < 58.68 ? ini.bloco8 + x - 35.9 : x < 60.42 ? ini.bloco8 + x + 5 - 35.9 : x < 60.42 + P9B - 0.05 ? ini.p9a + x - 60.42 : ini.p9b + x - 60.42 - P9B)),
  ...leva(alinha('voz-final', TF), (x) => ini.bloco10 + (x < 9.76 ? 0.7 + x : x < 18.26 ? 11.6 + x - 9.76 : 20.8 + x - 18.26)),
];
// blocos de 2 a 4 palavras, sem atravessar pontuação forte
const bl = []; let at = []; const fecha = () => {if (at.length) bl.push({a: +at[0].a.toFixed(2), b: +at.at(-1).b.toFixed(2), t: at.map((x) => x.w).join(' ')}); at = [];};
const LIGA = new Set('de do da o a e em no na um uma que os dos com pra por ele não mais era foi é'.split(' '));
todas.forEach((x, i) => {at.push(x); const n = at.map((y) => y.w).join(' ').length, pr = todas[i + 1]; if (x.fim || !pr || n + pr.w.length + 1 > 24 || (at.length >= 3 && n > 13 && !LIGA.has(x.w.toLowerCase())) || at.length >= 5) fecha();});
fs.writeFileSync('src/longogol/legendas.json', JSON.stringify({ini, blocos: bl}));
console.log(bl.length, 'blocos'); console.log(ini);

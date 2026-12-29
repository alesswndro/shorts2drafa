// Captura uma matéria real da internet (1100 px de largura, sem anúncios) e mede onde fica a frase citada.
// uso: node tools/captura_materia.mjs <url> <saida.jpg> "<frase exata>" ["<outra frase>"]
import {spawn} from 'child_process';import fs from 'fs';import os from 'os';import path from 'path';
const [,, url, saida, ...frases] = process.argv, W = 1100, PORTA = 9333;
const exe = 'node_modules/.remotion/chrome-headless-shell/win64/chrome-headless-shell-win64/chrome-headless-shell.exe';
const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'cap-'));
const p = spawn(exe, [`--remote-debugging-port=${PORTA}`, `--user-data-dir=${perfil}`, '--hide-scrollbars', '--mute-audio', 'about:blank'], {stdio: 'ignore'});
const dorme = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  let alvo; for (let i = 0; i < 40 && !alvo; i++) {await dorme(250); try {alvo = (await (await fetch(`http://127.0.0.1:${PORTA}/json`)).json()).find((x) => x.type === 'page');} catch {}}
  const ws = new WebSocket(alvo.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let n = 0; const esp = {}; ws.onmessage = (m) => {const d = JSON.parse(m.data); if (esp[d.id]) esp[d.id](d);};
  const cdp = (method, params = {}) => new Promise((r) => {const id = ++n; esp[id] = (d) => r(d.result ?? d); ws.send(JSON.stringify({id, method, params}));});
  await cdp('Emulation.setDeviceMetricsOverride', {width: W, height: 1400, deviceScaleFactor: 2, mobile: false});
  await cdp('Page.navigate', {url}); await dorme(9000);
  const js = `(async () => {
    for (let y = 0; y < Math.min(document.body.scrollHeight, 9000); y += 700) {scrollTo(0, y); await new Promise(r => setTimeout(r, 250));} scrollTo(0, 0);
    for (const e of document.querySelectorAll('body *')) {const c = getComputedStyle(e); if (c.position === 'fixed' || (c.position === 'sticky')) e.style.setProperty('display', 'none', 'important');}
    document.querySelectorAll('iframe, ins, [id*=google_ads], [class*=adsbygoogle], [id^=div-gpt]').forEach(e => e.style.setProperty('display', 'none', 'important'));
    // abre o texto que o site deixa recolhido (o "continuar lendo") a partir do parágrafo citado
    const some = (e) => e.style.setProperty('display', 'none', 'important');
    for (const e of document.querySelectorAll('body *')) if (e.textContent.trim().length < 40 && /continuar lendo/i.test(e.textContent)) some(e);
    const cit = [...document.querySelectorAll('p')].find(e => e.textContent.replace(/\\s/g, ' ').includes(${JSON.stringify(frases[0])}));
    if (cit) for (let e = cit; e && e !== document.body; e = e.parentElement) {
      if (getComputedStyle(e).display === 'none') e.style.setProperty('display', 'block', 'important');
      for (const [k, v] of [['max-height', 'none'], ['height', 'auto'], ['overflow', 'visible'], ['-webkit-mask-image', 'none'], ['visibility', 'visible'], ['opacity', '1']]) e.style.setProperty(k, v, 'important');
      if (e === cit) for (const q of e.parentElement.children) if (q.tagName === 'P') q.style.setProperty('display', 'block', 'important');
    }
    for (const e of document.querySelectorAll('body *')) if (/publicidade/i.test(getComputedStyle(e, '::before').content + getComputedStyle(e, '::after').content)) some(e);
    // vídeo flutuante no canto de baixo da tela
    for (let i = 0; i < 6; i++) {let e = document.elementFromPoint(innerWidth - 60, innerHeight - 160); if (!e) break; let q = e; while (q.parentElement && q.parentElement.getBoundingClientRect().width < 420 && q.parentElement !== document.body) q = q.parentElement; if (q.getBoundingClientRect().width < 420) some(q); else break;}
    document.querySelectorAll('video, [class*=float], [class*=Float], [class*=sticky], [id*=player]').forEach(e => {if (!cit || !e.contains(cit)) some(e);});
    await new Promise(r => setTimeout(r, 1500));
    for (const e of document.querySelectorAll('body *')) {if (getComputedStyle(e).position === 'fixed') e.style.setProperty('display', 'none', 'important');}
    // some só com blocos cujo único conteúdo é o aviso de publicidade
    for (const e of [...document.querySelectorAll('div, p, span, aside, section')]) if (/^[\\s–-]*(continua depois da )?publicidade[\\s–-]*$/i.test(e.textContent) && !e.querySelector('img, video')) e.style.setProperty('display', 'none', 'important');
    await new Promise(r => setTimeout(r, 600));
    const linhas = [];
    for (const f of ${JSON.stringify(frases)}) {
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let nos = [], tx = '';
      while (w.nextNode()) {const q = w.currentNode; if (/^(SCRIPT|STYLE|NOSCRIPT)$/.test(q.parentElement.tagName) || !q.parentElement.offsetParent) continue; nos.push([tx.length, q]); tx += q.data.replace(/\\s/g, ' ');}
      const i = tx.indexOf(f); if (i < 0) {linhas.push(null); continue;}
      const acha = (k) => {let r = nos[0]; for (const q of nos) if (q[0] <= k) r = q; return [r[1], k - r[0]];};
      const g = document.createRange(); g.setStart(...acha(i)); const [b, o] = acha(i + f.length - 1); g.setEnd(b, o + 1);
      linhas.push([...g.getClientRects()].filter(r => r.width > 2).map(r => [r.left, r.top + scrollY, r.width, r.height].map(Math.round)));
    }
    return {alt: document.documentElement.scrollHeight, linhas, titulo: document.title};
  })()`;
  const v = (await cdp('Runtime.evaluate', {expression: js, awaitPromise: true, returnByValue: true})).result?.value; console.log(JSON.stringify(v));
  // última limpeza: o que o site recriou fixo na tela, inclusive dentro de shadow DOM
  await cdp('Runtime.evaluate', {expression: `(() => {const st = document.createElement('style'); st.textContent = '.xcap{display:none!important}'; document.head.append(st);
    const anda = (r) => r.querySelectorAll('*').forEach(e => {if (e.shadowRoot) anda(e.shadowRoot); if (getComputedStyle(e).position === 'fixed') {e.className = 'xcap'; e.style.cssText = 'display:none!important'; e.replaceChildren();}}); anda(document);})()`});
  const s = await cdp('Page.captureScreenshot', {format: 'jpeg', quality: 88, captureBeyondViewport: true, clip: {x: 0, y: 0, width: W, height: Math.min(v.alt, 6300), scale: 1}});
  fs.writeFileSync(saida, Buffer.from(s.data, 'base64')); ws.close();
} finally {p.kill(); await dorme(500); fs.rmSync(perfil, {recursive: true, force: true, maxRetries: 5});}

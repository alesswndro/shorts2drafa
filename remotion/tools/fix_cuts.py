"""Refaz voz.wav mantendo as posições (marks) do align.json, mas movendo cada corte pro silêncio mais próximo.
Uso: python3 fix_cuts.py timeline.json align.json out.wav"""
import json, subprocess, sys, os
import numpy as np
SR = 48000
tl = json.load(open(sys.argv[1])); al = json.load(open(sys.argv[2])); out = sys.argv[3]
base = os.path.dirname(os.path.abspath(sys.argv[1]))
def load(p):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", os.path.join(base, p), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"])
    return np.frombuffer(raw, np.float32).astype(np.float64)
src = {k: load(v["mp3"]) for k, v in tl["sources"].items()}
H = int(0.01 * SR)
def env(x):
    n = len(x) // H
    return 20 * np.log10(np.sqrt((x[:n * H].reshape(n, H) ** 2).mean(1)) + 1e-9)
E_ = {k: env(v) for k, v in src.items()}
TH = -45
def snap_start(k, a):
    e = E_[k]; i0 = max(0, int((a - 0.45) * 100)); i1 = min(len(e), int((a + 0.08) * 100))
    if a <= 0.02: return 0.0
    q = [i for i in range(i0, i1) if e[i] < TH and (i + 1 >= len(e) or True)]
    # último quadro silencioso antes da fala começar
    best = None
    for i in range(i1 - 1, i0 - 1, -1):
        if e[i] < TH: best = i; break
    if best is None: best = i0 + int(np.argmin(e[i0:i1]))
    return max(0.0, (best + 0.5) / 100)
def snap_end(k, b):
    e = E_[k]; dur = len(src[k]) / SR
    if b >= dur - 0.02: return dur
    i0 = max(0, int((b - 0.08) * 100)); i1 = min(len(e), int((b + 0.45) * 100))
    best = None
    for i in range(i0, i1):
        if e[i] < TH: best = i; break
    if best is None: best = i0 + int(np.argmin(e[i0:i1]))
    return min(dur, (best + 0.5) / 100)
clips = tl["clips"]
# cortes compartilhados (clips contíguos da mesma fonte): um ponto só, o mais silencioso perto
cut = {}
for i, c in enumerate(clips):
    c["a2"], c["b2"] = snap_start(c["src"], c["a"]), snap_end(c["src"], c["b"])
for c in clips:
    for d in clips:
        if c is not d and c["src"] == d["src"] and abs(c["b"] - d["a"]) < 1e-6:
            e = E_[c["src"]]; i0 = int((c["b"] - 0.3) * 100); i1 = int((c["b"] + 0.3) * 100)
            m = (i0 + int(np.argmin(e[i0:i1])) + 0.5) / 100
            c["b2"] = d["a2"] = m
total = int(round(al["duration"] * SR)) + SR
buf = np.zeros(total); F = int(0.012 * SR)
for c in clips:
    t0 = al["marks"][c["id"]] - (c["a"] - c["a2"])
    seg = src[c["src"]][int(c["a2"] * SR):int(c["b2"] * SR)].copy()
    n = len(seg); r = np.minimum(1, np.minimum(np.arange(n) / F, (n - 1 - np.arange(n)) / F)); seg *= r
    i = int(round(t0 * SR)); buf[i:i + n] += seg
    if abs(c["a2"] - c["a"]) > 0.005 or abs(c["b2"] - c["b"]) > 0.005:
        print(f'{c["id"]:8s} a {c["a"]:.2f}->{c["a2"]:.2f}  b {c["b"]:.2f}->{c["b2"]:.2f}')
# checa sobreposição
spans = sorted((al["marks"][c["id"]] - (c["a"] - c["a2"]), al["marks"][c["id"]] - (c["a"] - c["a2"]) + c["b2"] - c["a2"], c["id"]) for c in clips)
for (s1, e1, k1), (s2, e2, k2) in zip(spans, spans[1:]):
    if s2 < e1 - 0.001: print("SOBREPOE", k1, k2, round(e1 - s2, 3))
buf = buf[:int(round(al["duration"] * SR))]
pcm = (np.clip(buf, -1, 1) * 32767).astype("<i2").tobytes()
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", out], input=pcm, check=True)

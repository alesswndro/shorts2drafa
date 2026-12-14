"""Junta narrador + falas do personagem (inseridas após palavras do narrador).
Uso: python3 mix_voices.py config.json  -> gera voz.wav e align.json (words com spk)"""
import json, subprocess, sys, numpy as np
SR = 48000
cfg = json.load(open(sys.argv[1]))
def load(p, filt=None):
    cmd = ["ffmpeg", "-v", "error", "-i", p] + (["-af", filt] if filt else []) + ["-ac", "1", "-ar", str(SR), "-f", "f32le", "-"]
    return np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.float32).astype(np.float64)
def grms(x):
    b = int(.05 * SR); n = len(x) // b; r = np.sqrt((x[: n * b].reshape(n, b) ** 2).mean(1)); return np.sqrt((r[r > r.max() * .1] ** 2).mean())
nar = load(cfg["narr"]); na = json.load(open(cfg["narr_align"]))["words"]
chr_ = load(cfg["char"], cfg.get("char_filter")); ca = json.load(open(cfg["char_align"]))["words"]
chr_ *= grms(nar) / grms(chr_) * 10 ** (cfg.get("char_db", 0) / 20)
gap = cfg.get("gap", 0.25)
out, words, t, pos, wpos = [], [], 0.0, 0.0, 0  # pos = cursor no narrador
def emit(seg_audio, seg_words, src_t0):
    global t
    for w in seg_words: words.append({**w, "start": round(w["start"] - src_t0 + t, 3), "end": round(w["end"] - src_t0 + t, 3)})
    out.append(seg_audio); t += len(seg_audio) / SR
ins = sorted(cfg["inserts"], key=lambda x: x["after"])
# envelope do narrador pra achar o silêncio REAL depois da palavra (alinhamento pode errar o fim)
HOP = int(0.01 * SR)
env_db = 20 * np.log10(np.sqrt(np.convolve(nar ** 2, np.ones(HOP * 3) / (HOP * 3), "same")[::HOP]) + 1e-9)
thr = np.percentile(env_db, 95) - 32
def silence_after(t0, span=0.8, rise=10):
    """vale de energia (pausa real) logo depois de t0: [início, fim] em s"""
    lo, hi = int(t0 * 100), min(len(env_db) - 1, int((t0 + span) * 100))
    m = lo + int(np.argmin(env_db[lo:hi])); lim = env_db[m] + rise
    a = m
    while a - 1 > lo - 20 and env_db[a - 1] < lim: a -= 1
    b = m
    while b + 1 < len(env_db) and env_db[b + 1] < lim: b += 1
    return a / 100, b / 100
for k, it in enumerate(ins):
    i = it["after"]
    sa, sb = silence_after(na[i]["end"] - 0.05)
    cut = min(sa + 0.05, sb)
    seg_w = [dict(w, spk="n", start=min(max(w["start"], pos), cut - 0.05), end=min(max(w["end"], pos + 0.05), cut)) for j, w in enumerate(na) if wpos <= j <= i]
    emit(nar[int(pos * SR): int(cut * SR)], seg_w, pos)
    wpos = i + 1
    pre = gap + it.get("pre", 0); out.append(np.zeros(int(pre * SR))); t += pre
    a, b = it["char"]
    seg = chr_[int(a * SR): int(b * SR)].copy(); fd = int(.03 * SR); seg[:fd] *= np.linspace(0, 1, fd); seg[-fd:] *= np.linspace(1, 0, fd)
    it["at"] = round(t, 3); it["dur"] = round(b - a, 3)
    emit(seg, [dict(w, spk="c") for w in ca if a <= w["start"] < b], a)
    post = gap + it.get("post", 0); out.append(np.zeros(int(post * SR))); t += post
    pos = max(cut, sb - 0.03)
    it["silence"] = [round(sa, 2), round(sb, 2)]
emit(nar[int(pos * SR):], [dict(w, spk="n", start=max(w["start"], pos)) for j, w in enumerate(na) if j >= wpos], pos)
y = np.concatenate(out); y /= max(1, np.abs(y).max() / 0.98)
import wave
with wave.open(cfg["out_wav"], "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype(np.int16).tobytes())
json.dump({"duration": round(len(y) / SR, 3), "words": words, "inserts": ins}, open(cfg["out_json"], "w"), ensure_ascii=False, indent=1)
print("dur", round(len(y) / SR, 2), [(x["after"], x["at"]) for x in ins])

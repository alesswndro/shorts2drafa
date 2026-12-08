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
out, words, t, pos = [], [], 0.0, 0.0  # pos = cursor no narrador
def emit(seg_audio, seg_words, src_t0):
    global t
    for w in seg_words: words.append({**w, "start": round(w["start"] - src_t0 + t, 3), "end": round(w["end"] - src_t0 + t, 3)})
    out.append(seg_audio); t += len(seg_audio) / SR
ins = sorted(cfg["inserts"], key=lambda x: x["after"])
for k, it in enumerate(ins):
    i = it["after"]; cut = (na[i]["end"] + na[i + 1]["start"]) / 2 if i + 1 < len(na) else len(nar) / SR
    cut = min(cut, na[i]["end"] + 0.15)
    emit(nar[int(pos * SR): int(cut * SR)], [dict(w, spk="n") for w in na if pos <= w["start"] < cut], pos)
    out.append(np.zeros(int(gap * SR))); t += gap
    a, b = it["char"]
    seg = chr_[int(a * SR): int(b * SR)].copy(); fd = int(.03 * SR); seg[:fd] *= np.linspace(0, 1, fd); seg[-fd:] *= np.linspace(1, 0, fd)
    it["at"] = round(t, 3); it["dur"] = round(b - a, 3)
    emit(seg, [dict(w, spk="c") for w in ca if a <= w["start"] < b], a)
    out.append(np.zeros(int(gap * SR))); t += gap
    pos = max(cut, na[i + 1]["start"] - 0.12) if i + 1 < len(na) else cut
emit(nar[int(pos * SR):], [dict(w, spk="n") for w in na if w["start"] >= pos], pos)
y = np.concatenate(out); y /= max(1, np.abs(y).max() / 0.98)
import wave
with wave.open(cfg["out_wav"], "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype(np.int16).tobytes())
json.dump({"duration": round(len(y) / SR, 3), "words": words, "inserts": ins}, open(cfg["out_json"], "w"), ensure_ascii=False, indent=1)
print("dur", round(len(y) / SR, 2), [(x["after"], x["at"]) for x in ins])

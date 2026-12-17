"""Monta uma faixa de voz a partir de trechos de vários arquivos.
Uso: python3 build_timeline.py timeline.json out_dir
timeline.json: {"sources": {nome: {"mp3":..., "align":..., "spk":...}},
                "clips": [{"src": nome, "a": seg_ini, "b": seg_fim, "pre": pausa_antes, "id": rótulo}, ...],
                "tail": segundos_no_fim}
Gera out_dir/voz.wav (48k mono) e out_dir/align.json com palavras {w,start,end,spk,clip} em tempo global
e "marks": {id: inicio_do_clip}. Os cortes devem cair em silêncios (fade de 12 ms nas pontas)."""
import json, os, subprocess, sys, wave, struct

tl = json.load(open(sys.argv[1]))
out = sys.argv[2]
base = os.path.dirname(os.path.abspath(sys.argv[1]))
SR = 48000

def load(mp3):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(base, mp3), "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True).stdout
    return list(struct.unpack("<%dh" % (len(raw) // 2), raw))

cache, aligns = {}, {}
for k, s in tl["sources"].items():
    cache[k] = load(s["mp3"])
    aligns[k] = json.load(open(os.path.join(base, s["align"])))["words"]

buf, words, marks, t = [], [], {}, 0.0
FADE = int(0.012 * SR)
for c in tl["clips"]:
    pre = c.get("pre", 0.0)
    if pre > 0:
        buf.extend([0] * int(round(pre * SR)))
        t = len(buf) / SR
    if c["src"] == "_":
        continue
    a, b = c["a"], c["b"]
    pcm = cache[c["src"]][int(a * SR):int(b * SR)]
    n = len(pcm)
    pcm = [int(v * min(1.0, i / FADE, (n - 1 - i) / FADE)) for i, v in enumerate(pcm)]
    t0 = len(buf) / SR
    marks[c.get("id", f"c{len(marks)}")] = round(t0, 3)
    for w in aligns[c["src"]]:
        mid = (w["start"] + w["end"]) / 2
        if a <= mid < b and not w["w"].startswith("["):
            words.append({"w": w["w"], "start": round(t0 + max(0, w["start"] - a), 3), "end": round(t0 + min(b, w["end"]) - a, 3),
                          "spk": tl["sources"][c["src"]]["spk"], "clip": c.get("id", "")})
    buf.extend(pcm)
buf.extend([0] * int(tl.get("tail", 0.5) * SR))

os.makedirs(out, exist_ok=True)
with wave.open(os.path.join(out, "voz.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(struct.pack("<%dh" % len(buf), *buf))
dur = len(buf) / SR
json.dump({"duration": round(dur, 3), "marks": marks, "words": words}, open(os.path.join(out, "align.json"), "w"), ensure_ascii=False, indent=0)
print(f"dur {dur:.2f}s  words {len(words)}  clips {len(marks)}")
for i, w in enumerate(words):
    print(f"{i}:{w['w']}@{w['start']:.2f}", end="  ")
print()

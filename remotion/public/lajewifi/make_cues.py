import json, sys
base = sys.argv[1]
a = json.load(open(f'{base}/align.json')); W = a['words']
fr = lambda s: round(s * 30) / 30
t = lambda i: fr(W[i]['start'])
cut = lambda i: fr(W[i]['start'] - 0.12)
D = round(round((a['duration'] + 0.85) * 30) / 30, 3)
DROP = fr(W[61]['end'] + 0.15)
RUN0 = cut(73)
sfx = [[0.0, 'whoosh'], [t(2), 'thump'], [cut(8), 'whoosh'], [cut(13), 'whoosh'], [cut(19), 'whoosh'], [cut(24), 'whoosh'],
       [t(36) - 0.05, 'ding'], [cut(37), 'whoosh'], [t(47), 'beep'], [cut(54), 'whoosh'],
       [DROP, 'glitch'], [DROP + 0.05, 'fail'], [cut(62) - 0.15, 'thump'], [t(63), 'boom'], [cut(70), 'whoosh'], [fr(W[72]['end'] + 0.05), 'pop'],
       [RUN0, 'whoosh'], [RUN0 + 0.9, 'thump'], [RUN0 + 1.2, 'thump'], [RUN0 + 1.5, 'thump'], [RUN0 + 1.9, 'thump'],
       [t(81) - 0.07, 'whoosh'], [t(85), 'ding']]
cues = {"duration": D, "music": [[0, DROP, "groove"], [DROP + 0.1, RUN0, "tension"], [RUN0, D, "rise"]], "sfx": sorted(sfx),
        "ticks": [[t(51), 1.3, 0.09]], "limit_db": -2.4}
json.dump(cues, open(f'{base}/cues.json', 'w'), indent=1)
print(D, DROP, RUN0)

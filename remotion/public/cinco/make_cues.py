import json, sys
base = sys.argv[1]
a = json.load(open(f'{base}/align.json')); W = a['words']
fr = lambda s: round(s * 30) / 30
t = lambda i: fr(W[i]['start'])
cut = lambda i: fr(W[i]['start'] - 0.12)
D = round(round((a['duration'] + 0.85) * 30) / 30, 3)
FZ_VIZ, FZ_JEF, FZ_MOTO, FZ_FIM = t(11), t(20) - 8 / 30, t(46), fr(W[72]['start'] + 0.45)
ice = lambda x: [[x, 'crack'], [x + 0.02, 'ding']]
sfx = [[0.0, 'whoosh'], [t(3), 'thump'], [cut(9), 'whoosh'], *ice(FZ_VIZ), [cut(15), 'whoosh'],
       *[[7.45 + k * 0.42, 'buzz'] for k in range(4)], [t(17), 'pop'], *ice(FZ_JEF),
       [cut(20), 'whoosh'], [t(22) + 0.45, 'thump'], [cut(23), 'whoosh'], [t(28), 'thump'],
       [cut(29), 'whoosh'], [t(32), 'pop'], *ice(t(34)), [t(35), 'pop'], [t(39), 'paper'],
       [cut(42), 'whoosh'], [t(42), 'rev'], [t(44), 'pop'], *ice(FZ_MOTO), [cut(47), 'whoosh'], [t(51) + 0.4, 'thump'],
       [cut(52), 'whoosh'], [t(57), 'pling'], [cut(63), 'whoosh'], [cut(69), 'whoosh'],
       [FZ_FIM, 'crack'], [FZ_FIM, 'boom'], [FZ_FIM + 7 / 30, 'thump'], [FZ_FIM + 0.3, 'sting']]
ticks = [[t(13) - 0.07 + 4 / 30, 0.9, 0.12], [t(22) - 0.13 + 4 / 30, 0.5, 0.1], [t(51) - 0.13 + 4 / 30, 0.5, 0.1]]
cues = {"duration": D, "music": [[0, FZ_FIM, "groove"]], "sfx": sorted(sfx), "ticks": ticks, "limit_db": -2.4}
json.dump(cues, open(f'{base}/cues.json', 'w'), indent=1)
print(D, FZ_FIM)

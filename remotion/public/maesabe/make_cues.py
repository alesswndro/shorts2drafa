import json, sys
base = sys.argv[1]
a = json.load(open(f'{base}/align.json')); W = a['words']
fr = lambda s: round(s * 30) / 30
t = lambda i: fr(W[i]['start'])
cut = lambda i: fr(W[i]['start'] - 0.12)
D = round(round((a['duration'] + 0.85) * 30) / 30, 3)
ping = lambda i: [t(i) - 0.3, 'radar']
sfx = [[0.0, 'whoosh'], [t(2), 'thump'], [cut(9), 'whoosh'], ping(14), [cut(17), 'thump'], [cut(21), 'whoosh'],
       [t(29) + 0.2, 'paper'], ping(30), [cut(36), 'whoosh'], ping(43), [t(45) + 0.15, 'pop'], [t(52), 'ding'],
       ping(56), [t(56) - 0.6, 'whoosh'], [t(61), 'boom'], [cut(62), 'whoosh']]
cues = {"duration": D, "music": [[0, t(55) + 0.3, "groove"], [t(56) - 0.4, cut(62), "tension"], [cut(62), D, "groove"]], "sfx": sorted(sfx), "limit_db": -2.4}
json.dump(cues, open(f'{base}/cues.json', 'w'), indent=1)
print(D)

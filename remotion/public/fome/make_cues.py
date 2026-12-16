import json, sys
base = sys.argv[1]
a = json.load(open(f'{base}/align.json')); W = a['words']
fr = lambda s: round(s * 30) / 30
t = lambda i: fr(W[i]['start'])
cut = lambda i: fr(W[i]['start'] - 0.1)
D = round(round((W[-1]['end'] + 0.12) * 30) / 30, 3)
POOF = fr(W[65]['end'] + 0.35)
sfx = [[0.0, 'whoosh'], [28 / 30, 'whoosh'], [32 / 30, 'pop'], [2.0, 'poof'], [2.07, 'ding'],
       [cut(16), 'whoosh'], [cut(16) + 0.13, 'pop'], [t(23) - 2 / 30, 'poof'], [t(23), 'ding'], [t(28) - 0.07, 'thump'],
       [cut(32), 'whoosh'], [cut(32) + 0.13, 'pop'], [t(38) - 2 / 30, 'poof'], [t(38), 'ding'], [t(41), 'thump'],
       [cut(44), 'whoosh'], [t(47) - 0.07, 'scratch'], [t(50), 'thump'], [cut(51), 'pling'], [cut(60), 'whoosh'],
       [POOF, 'poof'], [POOF + 0.05, 'boom'], [POOF + 0.6, 'whoosh'], [POOF + 0.9, 'fail'], [t(66) - 0.07, 'whoosh']]
music = [[0, fr(W[65]['end']), 'groove'], [POOF + 0.5, D, 'groove']]
json.dump({"duration": D, "music": music, "sfx": sorted(sfx), "limit_db": -2.4}, open(f'{base}/cues.json', 'w'), indent=1)
print(D, POOF)

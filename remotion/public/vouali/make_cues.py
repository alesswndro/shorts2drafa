import json, sys
base = sys.argv[1]
a = json.load(open(f'{base}/align.json')); W = a['words']
fr = lambda s: round(s * 30) / 30
t = lambda i: fr(W[i]['start'])
cut = lambda i: fr(W[i]['start'] - 0.1)
D = round(round((W[-1]['end'] + 0.12) * 30) / 30, 3)
POOF = round(W[41]['end'] * 30 - 1) / 30
CHEGA = POOF + 16 / 30
sfx = [[0.0, 'whoosh'], [28 / 30, 'whoosh'], [32 / 30, 'pop'], [2.0, 'poof'], [2.07, 'ding'], [2.55, 'thump'],
       [cut(9), 'whoosh'], [cut(9) + 4 / 30, 'poof'], [t(16), 'thump'], [cut(18), 'whoosh'], [t(26), 'thump'],
       [cut(27), 'whoosh'], [t(30), 'thump'], [cut(33), 'scratch'], [cut(37), 'whoosh'],
       [POOF, 'poof'], [POOF + 0.05, 'boom'], [POOF + 0.35, 'tick'], [CHEGA, 'poof'], [CHEGA + 0.1, 'ding'],
       [t(50), 'thump'], [t(50) + 0.6, 'fail'], [t(51) - 0.07, 'whoosh']]
music = [[0, fr(W[41]['end']), 'groove'], [CHEGA + 0.3, D, 'groove']]
json.dump({"duration": D, "music": music, "sfx": sorted(sfx), "limit_db": -2.4}, open(f'{base}/cues.json', 'w'), indent=1)
print(D)

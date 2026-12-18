import json, sys
base = sys.argv[1]
a = json.load(open(f'{base}/align.json')); W = a['words']
fr = lambda s: round(s * 30) / 30
t = lambda i: fr(W[i]['start'])
cut = lambda i: fr(W[i]['start'] - 0.1)
D = round(round((W[-1]['end'] + 0.12) * 30) / 30, 3)
MAE_END = fr(W[40]['end'] + 0.08)
GULP = MAE_END + 4 / 30
STEP = [GULP + 6 / 30, GULP + 14 / 30, GULP + 22 / 30]
FLY = GULP + 30 / 30
GJ = t(17) - 2 / 30
sfx = [[0.0, 'whoosh'], [28 / 30, 'whoosh'], [32 / 30, 'pop'], [2.0, 'thump'], [2.03, 'pop'], [2.1, 'ding'], [2.4, 'whoosh'],
       [cut(12), 'whoosh'], [cut(12) + 0.13, 'pop'], [GJ, 'thump'], [GJ + 0.03, 'pop'], [GJ + 0.1, 'ding'], [GJ + 0.4, 'whoosh'], [t(18) + 0.1, 'thump'],
       [t(22) - 0.07, 'pling'], [cut(24), 'whoosh'], [t(27), 'thump'], [cut(33), 'whoosh'], [t(35) - 0.07, 'glitch'], [t(36), 'fail'],
       [cut(37), 'scratch'], [GULP, 'thump'], [GULP + 0.07, 'ding']] + [[s, 'pop'] for s in STEP] + [[FLY, 'whoosh'], [t(41) - 0.07, 'whoosh']]
music = [[0, fr(W[36]['end']), 'groove'], [FLY, D, 'groove']]
json.dump({"duration": D, "music": music, "sfx": sorted(sfx), "limit_db": -2.4}, open(f'{base}/cues.json', 'w'), indent=1)
print(D)

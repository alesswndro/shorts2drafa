import json, sys
base = sys.argv[1]
a = json.load(open(f'{base}/align.json')); W = a['words']
fr = lambda s: round(s * 30) / 30
t = lambda i: fr(W[i]['start'])
cut = lambda i: fr(W[i]['start'] - 0.1)
D = round(round((W[-1]['end'] + 0.12) * 30) / 30, 3)
POOF = (round(W[57]['end'] * 30) + 1) / 30
sfx = [[0.0, 'whoosh'], [28 / 30, 'whoosh'], [32 / 30, 'pop'], [2.0, 'glitch'], [2.07, 'ding'], [t(10), 'poof'],
       [cut(14), 'whoosh'], [t(14), 'scratch'], [t(16), 'thump'], [cut(18), 'whoosh'], [t(24), 'thump'],
       [cut(25), 'glitch'], [cut(25) + 0.1, 'whoosh']] + [[cut(25) + 0.2 + k * 0.08, 'tick'] for k in range(13)] + [
       [cut(25) + 1.3, 'ding'], [cut(30), 'whoosh']] + [[cut(30) + k * 0.1, 'paper'] for k in range(0, 14, 3)] + [
       [t(32), 'thump'], [cut(34), 'whoosh'], [t(37), 'thump'], [cut(40), 'whoosh'], [cut(52), 'scratch'],
       [POOF, 'poof'], [POOF + 0.05, 'glitch'], [POOF + 0.15, 'boom'], [POOF + 0.9, 'fail'], [t(58) - 0.07, 'whoosh']]
music = [[0, fr(W[57]['end']), 'groove'], [POOF + 0.5, D, 'groove']]
json.dump({"duration": D, "music": music, "sfx": sorted(sfx, key=lambda x: x[0]), "limit_db": -2.4}, open(f'{base}/cues.json', 'w'), indent=1)
print(D)

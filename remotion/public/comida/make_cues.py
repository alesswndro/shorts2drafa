import json, sys
base = sys.argv[1]
a = json.load(open(f'{base}/align.json')); W = a['words']
fr = lambda s: round(s * 30) / 30
t = lambda i: fr(W[i]['start'])
cut = lambda i: fr(W[i]['start'] - 0.1)
D = round(round((W[-1]['end'] + 0.12) * 30) / 30, 3)
POOF = (round(W[51]['end'] * 30) + 1) / 30
sfx = [[0.0, 'whoosh'], [28 / 30, 'whoosh'], [32 / 30, 'pop'], [2.0, 'poof'], [2.07, 'ding'], [t(13), 'pop'], [t(13) + 0.35, 'pop'], [t(13) + 0.7, 'pop'],
       [cut(16), 'whoosh'], [t(23) - 0.2, 'poof'], [t(24), 'pop'], [t(24) + 0.35, 'pop'], [cut(28), 'whoosh'], [t(30), 'thump'],
       [cut(32), 'whoosh'], [t(35), 'thump'], [cut(38), 'whoosh'], [t(40), 'pop'], [cut(48), 'scratch'],
       [POOF, 'poof'], [POOF + 0.05, 'boom'], [POOF + 0.33, 'siren'], [POOF + 0.9, 'fail'], [t(52) - 0.07, 'whoosh']]
music = [[0, fr(W[51]['end']), 'groove'], [POOF + 0.5, D, 'groove']]
json.dump({"duration": D, "music": music, "sfx": sorted(sfx), "limit_db": -2.4, "music_file": "../musica/tema-canal.mp3"}, open(f'{base}/cues.json', 'w'), indent=1)
print(D)

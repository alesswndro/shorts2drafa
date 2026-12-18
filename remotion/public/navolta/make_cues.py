import json, sys
base = sys.argv[1]
a = json.load(open(f'{base}/align.json')); W = a['words']
fr = lambda s: round(s * 30) / 30
t = lambda i: fr(W[i]['start'])
cut = lambda i: fr(W[i]['start'] - 0.1)
D = round(round((W[-1]['end'] + 0.12) * 30) / 30, 3)
ME = round((W[46]['end'] + 0.1) * 30) / 30
sfx = [[0.0, 'whoosh'], [28 / 30, 'whoosh'], [32 / 30, 'pop'], [2.0, 'rev'], [2.07, 'whoosh'], [2.2, 'ding'],
       [cut(9), 'whoosh'], [t(16), 'tick'], [cut(17), 'whoosh'], [t(25), 'thump'], [t(27) - 0.3, 'whoosh'], [t(27), 'pling'],
       [cut(30), 'whoosh'], [t(33), 'thump'], [cut(38), 'whoosh'], [cut(42), 'scratch'],
       [ME, 'rev'], [ME + 0.1, 'whoosh'], [ME + 0.6, 'whoosh'], [ME + 1.1, 'whoosh'], [ME + 1.6, 'whoosh'], [ME + 2.2, 'fail'], [t(47) - 0.07, 'whoosh'],
      ] + [[ME + 0.2 + k * 0.12, 'tick'] for k in range(22)]
music = [[0, fr(W[46]['end']), 'groove'], [ME, D, 'groove']]
json.dump({"duration": D, "music": music, "sfx": sorted(sfx, key=lambda x: x[0]), "limit_db": -2.4, "music_file": "../musica/tema-canal.mp3"}, open(f'{base}/cues.json', 'w'), indent=1)
print(D)

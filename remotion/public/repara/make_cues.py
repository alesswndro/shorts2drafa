import json, sys
base = sys.argv[1]
a = json.load(open(f'{base}/align.json')); W = a['words']
fr = lambda s: round(s * 30) / 30
t = lambda i: fr(W[i]['start'])
cut = lambda i: fr(W[i]['start'] - 0.1)
D = round(round((W[-1]['end'] + 0.12) * 30) / 30, 3)
POOF = (round(W[101]['end'] * 30) + 1) / 30
sfx = [[0.0, 'whoosh'], [28 / 30, 'whoosh'], [32 / 30, 'pop'], [2.0, 'poof'], [2.1, 'whoosh'], [t(12), 'pling'], [t(12) + 0.25, 'ding'],
       [t(18) - 0.1, 'thump'], [cut(19), 'whoosh'], [t(20), 'pling'], [cut(26), 'whoosh'], [t(27), 'paper'], [t(29), 'thump'], [t(31), 'thump'], [t(36), 'thump'], [t(36) + 0.05, 'pop'],
       [cut(37), 'whoosh'], [t(43), 'whoosh'], [t(43) + 0.45, 'thump'], [t(47), 'whoosh'], [t(47) + 0.45, 'thump'], [cut(52), 'whoosh'],
       [t(54), 'whoosh'], [t(57) + 0.27, 'whoosh'], [t(60), 'whoosh'], [t(62), 'whoosh'], [cut(63), 'whoosh'], [t(64), 'beep'], [t(66), 'poof'],
       [cut(69), 'whoosh'], [t(72), 'thump'], [cut(75), 'whoosh'], [t(83), 'ding'], [cut(84), 'whoosh'], [t(86), 'beep'], [cut(95), 'scratch'],
       [POOF, 'poof'], [POOF + 0.05, 'boom'], [POOF + 0.2, 'crack'], [POOF + 0.9, 'fail'], [t(102) - 0.07, 'whoosh']]
music = [[0, fr(W[101]['end']), 'groove'], [POOF + 0.5, D, 'groove']]
json.dump({"duration": D, "music": [], "music_file": "../musica/repara-trilha.mp3", "music_mute": [[fr(W[101]['end']), POOF + 0.3]], "sfx_db": -18, "sfx": sorted(sfx, key=lambda x: x[0]), "limit_db": -1.5, "target_mean_db": -17}, open(f'{base}/cues.json', 'w'), indent=1)
print(D)

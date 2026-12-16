import json, sys
base = sys.argv[1]
a = json.load(open(f'{base}/align.json')); W = a['words']
fr = lambda s: round(s * 30) / 30
t = lambda i: fr(W[i]['start'])
cut = lambda i: fr(W[i]['start'] - 0.1)
D = round(round((a['duration'] + 0.8) * 30) / 30, 3)
sfx = [[0.0, 'whoosh'], [t(2), 'thump'], [t(11), 'sting'], [cut(13), 'whoosh'], [cut(18), 'pop'], [cut(23), 'whoosh'],
       [cut(26), 'whoosh'], [t(27), 'tick'], [t(29), 'thunder'], [t(30), 'crack'], [t(30) + 0.4, 'thump'], [cut(33), 'whoosh'],
       [t(38), 'boom'], [cut(49), 'whoosh'], [cut(49) + 0.2, 'rev'], [t(51), 'thump'], [cut(54), 'whoosh'], [cut(54) + 0.1, 'ding'],
       [t(64), 'thunder'], [t(66), 'sting'], [cut(70), 'whoosh']]
music = [[0, fr(W[28]['end']), 'groove'], [t(29), cut(33), 'tension'], [cut(33), cut(54), 'groove'], [cut(54), D, 'rise']]
json.dump({"duration": D, "music": music, "sfx": sorted(sfx), "limit_db": -2.4}, open(f'{base}/cues.json', 'w'), indent=1)
print(D)

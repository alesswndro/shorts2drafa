import json, sys
base = sys.argv[1]
a = json.load(open(f'{base}/align.json')); W = a['words']
fr = lambda s: round(s * 30) / 30
t = lambda i: fr(W[i]['start'])
cut = lambda i: fr(W[i]['start'] - 0.12)
D = round(round((a['duration'] + 0.85) * 30) / 30, 3)
COX = fr(W[71]['end'] + 0.3); SIR = fr(W[83]['end'] + 0.05); FOTO = fr(W[97]['end'] + 0.3)
sfx = [[0.0, 'whoosh'], [t(2), 'thump'], [t(12), 'sting'], [t(13) - 0.1, 'paper'], [cut(24), 'whoosh'], [t(30), 'scratch'], [cut(35), 'whoosh'],
       [cut(39), 'whoosh'], [t(43), 'buzz'], [cut(47), 'whoosh'], [t(58), 'thunder'], [cut(60), 'whoosh'], [t(64), 'ding'], [t(68), 'tension'] if False else [t(69), 'rev'],
       [COX, 'pop'], [COX + 0.2, 'thump'], [COX + 0.25, 'fail'], [cut(72), 'whoosh'], [t(75), 'beep'], [t(80), 'radar'],
       [SIR - 0.27, 'siren'], [SIR + 0.6, 'siren'], [t(87), 'cuffs'], [cut(89), 'whoosh'], [FOTO, 'shutter'],
       *[[FOTO + 0.3 + k * 0.233, 'pling'] for k in range(5)], [cut(98), 'whoosh']]
sfx = [x for x in sfx if x[1] != 'rev']
cues = {"duration": D, "music": [[0, fr(W[71]['end']), "groove"], [COX + 0.6, SIR - 0.3, "groove"], [cut(89), D, "groove"]], "sfx": sorted(sfx), "limit_db": -2.4}
json.dump(cues, open(f'{base}/cues.json', 'w'), indent=1)
print(D, COX, SIR, FOTO)

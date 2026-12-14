import json, sys
base = sys.argv[1]
a = json.load(open(f'{base}/align.json')); W = a['words']
fr = lambda s: round(s * 30) / 30
t = lambda i: fr(W[i]['start'])
cut = lambda i: fr(W[i]['start'] - 0.12)
D = round(round((a['duration'] + 0.85) * 30) / 30, 3)
R = [t(9) - 2/30, t(23) - 2/30, t(37) - 2/30, t(50) - 2/30]
REU = fr(W[79]['end'] + 1.0)
zap = lambda x: [[x, 'crack'], [x + 0.02, 'boom']]
sfx = [[0.0, 'whoosh'], [t(2), 'thump'], *[z for x in R for z in zap(x)], [cut(12), 'whoosh'], [cut(28), 'whoosh'], [t(40), 'paper'],
       [cut(44), 'whoosh'], [t(44), 'rev'], [t(53), 'scratch'], [cut(59), 'whoosh'], [t(62), 'ding'], [cut(65), 'whoosh'], [t(74) - 0.1, 'whoosh'],
       [fr(W[79]['end'] + 0.1), 'thunder'], *zap(REU), [REU + 0.6, 'fail'], [cut(80), 'whoosh']]
cues = {"duration": D, "music": [[0, fr(W[79]['end'] + 0.05), "groove"], [REU + 0.3, D, "groove"]], "sfx": sorted(sfx), "limit_db": -2.4}
json.dump(cues, open(f'{base}/cues.json', 'w'), indent=1)
print(D, R, REU)

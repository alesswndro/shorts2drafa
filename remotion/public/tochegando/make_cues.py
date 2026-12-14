import json, sys
base = sys.argv[1]
a = json.load(open(f'{base}/align.json')); W = a['words']
fr = lambda s: round(s * 30) / 30
t = lambda i: fr(W[i]['start'])
cut = lambda i: fr(W[i]['start'] - 0.12)
D = round(round((a['duration'] + 0.85) * 30) / 30, 3)
P_RUA, P_JEF, P_NEIDE, P_MOTO = t(6), t(18), t(33) - 2 / 30, t(51) - 2 / 30
P_EU = fr(W[81]['end'] + 0.12)
poof = lambda x: [[x, 'poof'], [x + 0.05, 'pop']]
sfx = [[0.0, 'whoosh'], [t(2), 'thump'], *poof(P_RUA), [cut(13), 'whoosh'], *poof(P_JEF), [P_JEF + 0.2, 'fail'],
       [cut(28), 'whoosh'], *poof(P_NEIDE), [t(35) - 0.07, 'thump'], [cut(43), 'whoosh'], [t(43), 'rev'], *poof(P_MOTO),
       [t(58) - 0.07, 'ding'], [cut(60), 'whoosh'], [t(65), 'pling'], [cut(66), 'whoosh'], [cut(75), 'whoosh'],
       [P_EU - 0.05, 'scratch'], *poof(P_EU + 0.05), [P_EU + 0.4, 'thump'], [P_EU + 0.75, 'thump'], [P_EU + 1.05, 'thump']]
cues = {"duration": D, "music": [[0, P_EU - 0.05, "groove"], [P_EU + 1.3, D, "tension"]], "sfx": sorted(sfx), "limit_db": -2.4}
json.dump(cues, open(f'{base}/cues.json', 'w'), indent=1)
print(D, P_EU)

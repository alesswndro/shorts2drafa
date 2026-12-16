import json, sys
base = sys.argv[1]
a = json.load(open(f'{base}/align.json')); W = a['words']
fr = lambda s: round(s * 30) / 30
t = lambda i: fr(W[i]['start'])
cut = lambda i: fr(W[i]['start'] - 0.1)
D = round(round((a['duration'] + 0.8) * 30) / 30, 3)
sfx = [[0.0, 'whoosh'], [28 / 30, 'whoosh'], [32 / 30, 'pop'], [2.0, 'poof'], [2.07, 'ding'], [t(2), 'thump'], [t(13), 'sting'], [cut(14), 'whoosh'], [cut(18), 'whoosh'], [t(24), 'boom'],
       [cut(27), 'whoosh'], [t(33), 'thump'], [cut(34), 'whoosh'], [t(35), 'thump'], [cut(36), 'whoosh'], [t(38), 'thump'],
       [cut(39), 'thunder'], [cut(39) + 0.5, 'boom'], [cut(42), 'whoosh'], [t(44), 'ding'], [t(45) + 0.2, 'thump'],
       [cut(46), 'radar'], [t(52), 'beep'], [t(57), 'pop'], [t(57) + 0.15, 'thump'], [t(59), 'pop'], [t(59) + 0.3, 'thump'],
       [t(65), 'pop'], [t(65) + 0.35, 'thump'], [cut(74), 'whoosh'], [t(79), 'sting'], [cut(84), 'pling'], [cut(90), 'scratch'],
       [t(91), 'pop'], [cut(93), 'boom'], [t(93) + 0.13, 'fail'], [cut(97), 'whoosh']]
music = [[0, fr(W[38]['end']), 'groove'], [cut(39), cut(57), 'tension'], [cut(57), cut(90), 'groove'], [cut(93) + 0.5, D, 'groove']]
json.dump({"duration": D, "music": music, "sfx": sorted(sfx), "limit_db": -2.4}, open(f'{base}/cues.json', 'w'), indent=1)
print(D)

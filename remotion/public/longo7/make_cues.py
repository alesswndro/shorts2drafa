import json
a = json.load(open('align.json')); W = a['words']; M = a['marks']
fr = lambda s: round(s * 30) / 30
ts = lambda i: fr(W[i]['start']); te = lambda i: fr(W[i]['end'])
mk = lambda k: fr(M[k])
D = fr(a['duration']) + 6.0
VD = [mk('d1a') - 1.3, mk('d2a') - 1.3, mk('d3a') - 1.3, mk('mae4') - 1.3, mk('d5a') - 1.3, mk('d6a') - 1.3, mk('fis2') - 1.5]
POOF1 = te(110) + 0.35; ICE = te(158) + 2/30; SOL = ts(166)
RAIO4 = te(271) + 1.5; POOF6 = te(430) + 0.45; INF6 = POOF6 + 1.55
RAION = te(509) + 0.55; ZERA = ts(519); POOFF = te(531) + 0.35; REW = te(44) + 4/30
INFS = [POOF1 + 5/30, ICE + 10/30, te(238) + 0.35, RAIO4 + 0.2, POOF6 + 0.2, INF6, POOFF + 0.2]
sfx = [[0.0, 'whoosh'], [14/30, 'crack'], [ts(9) - 0.05, 'thunder'], [ts(9), 'crack'], [ts(12) - 0.05, 'poof'], [ts(20), 'boom'],
       [te(29) - 0.1, 'thump'], [ts(33), 'siren'], [ts(38), 'sting'], [REW, 'scratch'], [REW + 0.2, 'glitch'], [mk('ab2'), 'whoosh']]
for v in VD: sfx += [[v, 'whoosh'], [v + 0.15, 'pling']]
for t in INFS: sfx += [[t, 'siren'], [t + 0.05, 'thump']]
sfx += [[ts(87), 'pop'], [ts(79), 'whoosh'], [ts(96) - 0.2, 'beep'], [ts(96) + 0.1, 'beep'], [ts(96) + 0.4, 'beep'],
        [POOF1, 'poof'], [ts(121), 'pop'], [ts(119), 'pencil'],
        [VD[1] + 1.0, 'pop'], [ts(154), 'whoosh'], [ICE, 'crack'], [SOL, 'sting'], [SOL + 0.3, 'pop'], [ts(172), 'ding'],
        [ts(209), 'radar'], [ts(226) - 0.07, 'poof'], [ts(228) - 0.07, 'poof'], [ts(234) - 0.07, 'poof'], [ts(239), 'boom'],
        [te(271) + 0.3, 'thunder'], [RAIO4, 'crack'], [ts(272), 'pop'], [ts(287), 'pop'],
        [VD[4] + 1.3, 'beep'], [VD[4] + 1.6, 'beep'], [ts(309) + 0.15, 'scratch'], [ts(318), 'crack'], [ts(322) + 0.13, 'pop'],
        [ts(341), 'pop'], [mk('jorge') + 0.13, 'pop'], [ts(385), 'sting'],
        [POOF6, 'poof'], [POOF6 + 0.05, 'boom'], [INF6 - 0.2, 'pop'], [mk('neide3'), 'sting'],
        [VD[6], 'boom'], [te(503) + 0.2, 'thunder'], [RAION, 'crack'], [RAION + 0.3, 'boom'], [RAION + 0.6, 'sting'],
        [ZERA, 'ding'], [ZERA + 0.2, 'pling'], [te(521) + 0.13, 'thump'], [mk('mae5') - 1.0, 'beep'], [mk('mae5') - 0.7, 'beep'],
        [POOFF, 'poof'], [POOFF + 0.05, 'boom'], [POOFF + 0.6, 'fail'], [fr(a['duration']), 'whoosh']]
music = [[0, ts(38), 'groove'], [ts(38), REW, 'tension'], [mk('ab2'), te(238), 'groove'], [te(238), mk('mae4'), 'tension'],
         [mk('mae4'), te(271), 'groove'], [te(271), RAIO4 + 2, 'tension'], [RAIO4 + 2, mk('d6b'), 'groove'],
         [mk('d6b'), te(503), 'tension'], [te(503), RAION + 0.6, 'tension'], [RAION + 0.6, POOFF - 0.4, 'rise'], [POOFF + 0.4, D, 'groove']]
json.dump({"duration": D, "music": music, "sfx": sorted(sfx, key=lambda x: x[0]), "limit_db": -2.4, "ticks": [[ts(278), 1.8, 0.12], [ts(370), 0.8, 0.05]]}, open('cues.json', 'w'), indent=1)
print(D)

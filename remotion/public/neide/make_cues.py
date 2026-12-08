import json, sys
base = sys.argv[1]
a = json.load(open(f'{base}/align.json')); W = a['words']
t = lambda i: round(W[i]['start'], 2)
D = round(a['duration'] + 2.2, 2)
sfx = [[t(3),'pop'],[t(6),'paper'],[t(13),'tick'],[t(18),'pling'],[0.0,'whoosh'],
 [t(22)-0.2,'pop'],[t(23)-0.2,'pop'],[t(38),'ding'],[t(40),'pop'],[t(43),'thump'],
 [t(52),'pop'],[t(55),'thump'],[t(62)-0.2,'pop'],[t(69),'pop'],
 [t(76),'pling'],[t(78),'fail'],[t(92),'thump'],
 [t(96),'sting'],[t(101),'pop'],[t(105),'boom'],
 [t(108),'pop'],[t(110),'buzz'],[t(116),'crack'],[t(117),'thump'],
 [t(126),'tick'],[t(129),'thump'],[t(130),'tick'],[t(133),'thump'],[t(138),'thump'],
 [t(149),'whoosh'],[t(154),'pop'],[t(155),'whoosh'],[t(160),'siren'],[t(161),'whoosh'],[t(166),'ding'],
 [t(168),'whoosh'],[t(170),'boom'],[t(177),'whoosh'],
 [t(183),'pling'],[t(193),'whoosh'],[t(197),'ding'],[t(200),'pop'],[t(209),'thump'],[t(213),'sting']]
sfx += [[t(201)+k*0.11,'pling'] for k in range(0,30,2)]
cues = {"duration": D, "music": [[0,t(122),"groove"],[t(122),t(168),"tension"],[t(168),D,"rise"]], "sfx": sorted(sfx), "limit_db": -2.4}
json.dump(cues, open(f'{base}/cues.json','w'), indent=1)

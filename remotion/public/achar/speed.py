import json, subprocess, sys
base, k = sys.argv[1], float(sys.argv[2])
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{base}/voz_raw.wav', '-af', f'atempo={k}', f'{base}/voz.wav'], check=True)
a = json.load(open(f'{base}/align_raw.json'))
a['duration'] = round(a['duration'] / k, 3)
for w in a['words']: w['start'] = round(w['start'] / k, 3); w['end'] = round(w['end'] / k, 3)
json.dump(a, open(f'{base}/align.json', 'w'))
print('dur', a['duration'])

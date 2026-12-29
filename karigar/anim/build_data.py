"""Bundle everything the browser needs into anim/data.js (file:// pages cannot fetch JSON).

python3 build_data.py [song]
"""
import json, os, sys, glob

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
song = sys.argv[1] if len(sys.argv) > 1 else 'ghoda'

cast = {os.path.basename(f)[:-5]: json.load(open(f)) for f in glob.glob(os.path.join(ROOT, 'assets/cast/*.json'))}
sets = {os.path.basename(f)[:-5]: json.load(open(f)) for f in glob.glob(os.path.join(ROOT, 'assets/sets/*.json'))}
sj = json.load(open(os.path.join(ROOT, 'build/music', song, 'song.json')))
mix = os.path.join(ROOT, 'build/music', song, 'mix.json')
data = dict(cast=cast, sets=sets, song=dict(key=sj['key'], title=sj['title'], dur=sj['dur'], unit=sj['unit'],
                                             bar=sj['bar'], sections=sj['sections'], lines=sj['lines']),
            mix=json.load(open(mix)) if os.path.exists(mix) else None)
open(os.path.join(HERE, 'data.js'), 'w').write('window.DATA = ' + json.dumps(data, ensure_ascii=False) + ';\n')
print('data.js', len(cast), 'cast', len(sets), 'sets', len(sj['lines']), 'lines')

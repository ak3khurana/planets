"""Write ACE-Step 1.5 request JSONs for a song from build/music/<song>/song.json.

Two routes, both keep the song's bar grid so the picture stays in sync:
  lego   - sing a new lead vocal over our own instrumental (base DiT)
  cover  - re-perform the whole guide mix (cover-nofsq, turbo DiT)
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
BUILD = os.path.join(HERE, '..', '..', 'build')
TAGS = {'intro': '[Intro]', 'verse1': '[Verse 1]', 'chorus1': '[Chorus]', 'inter': '[Interlude]',
        'verse2': '[Verse 2]', 'chorus2': '[Chorus]', 'dance': '[Instrumental Break]', 'verse3': '[Verse 3]',
        'chorus3': '[Chorus]', 'sunset': '[Interlude - soft]', 'verse4': '[Verse 4 - soft, tender]',
        'build': '[Build]', 'chorus4': '[Final Chorus - key change, grand]', 'tag': '[Outro]', 'end': ''}
CAPTION = ("Joyful Indian children's song in Hindi, sweet bright female lead vocal singing a melodious "
           "nursery-rhyme melody with clear diction and gentle vibrato, playful children's choir on the chorus, "
           "galloping 6/8 rhythm, dholak, harmonium, santoor, bansuri flute, shehnai, ghungroo bells, "
           "pizzicato strings, glockenspiel, warm, cheerful, uplifting, polished modern kids' music mix")


def lyrics(meta):
    out, cur = [], None
    for s in meta['sections']:
        lines = [l for l in meta['lines'] if l['section'] == s['name']]
        tag = TAGS.get(s['name'], '')
        if tag and (lines or s['name'] in ('intro', 'inter', 'dance', 'sunset', 'build')):
            out += ['', tag]
        for l in lines:
            out.append(l['hi'].replace('- ', '-'))
    return '\n'.join(out).strip()


def main(song):
    meta = json.load(open(os.path.join(BUILD, 'music', song, 'song.json')))
    lyr = lyrics(meta)
    base = dict(caption=CAPTION, lyrics=lyr, vocal_language='hi', bpm=144, keyscale='C major',
                timesignature='6', output_format='wav24', seed=7)
    reqs = {
        'lego': dict(base, task_type='lego', track='vocals', synth_model='acestep-v15-base-Q8_0',
                     inference_steps=50, guidance_scale=1.0, shift=1.0),
        'cover': dict(base, task_type='cover-nofsq', synth_model='acestep-v15-turbo-Q8_0',
                      inference_steps=8, guidance_scale=1.0, shift=3.0, audio_cover_strength=0.35),
    }
    d = os.path.join(BUILD, 'ace', song); os.makedirs(d, exist_ok=True)
    for k, r in reqs.items():
        json.dump(r, open(os.path.join(d, f'{k}.json'), 'w'), ensure_ascii=False, indent=1)
    open(os.path.join(d, 'lyrics.txt'), 'w').write(lyr + '\n')
    print(d); print(lyr[:400])


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'ghoda')

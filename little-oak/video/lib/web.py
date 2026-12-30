"""Package a rendered episode for the web watch page.

Reads out/<ep>.mp4 (1080p master) and build/<ep>/captions.vtt, and writes out/<ep>-web/:
  index.html      the watch page (web/index.html with the episode data filled in)
  v/pNN.mp4       720p parts, cut at chapter boundaries (each well under 32 MiB)
  captions.vtt    one caption file on the episode's own clock
  poster.jpg      opening frame for the player
  c/NN.jpg        one thumbnail per chapter

usage: python3 lib/web.py ep001
"""
import json, os, shutil, subprocess, sys

ROOT = os.path.normpath(os.path.join(os.path.dirname(__file__), '..'))

# where each 720p file starts (chapter starts merged so no file is tiny), and a good frame per chapter
PARTS = {'ep001': ['c00', 'a00', 'a20', 's00', 'r00', 'b00', 'o00', 'k00', 'e00']}
THUMB_AT = {'ep001': [8.6, 68.5, 100.5, 289.5, 352.0, 471.5, 597.0, 690.0, 716.0, 766.0, 786.0, 828.0]}


def run(*a):
    subprocess.run(a, check=True)


def main(ep):
    bd = os.path.join(ROOT, 'build', ep)
    tl = json.load(open(os.path.join(bd, 'timeline.json')))
    master = os.path.join(ROOT, 'out', ep + '.mp4')
    out = os.path.join(ROOT, 'out', ep + '-web')
    os.makedirs(os.path.join(out, 'v'), exist_ok=True); os.makedirs(os.path.join(out, 'c'), exist_ok=True)
    total = tl['total']
    starts = [tl['beats'][b]['start'] for b in PARTS[ep]] + [total]
    parts = []
    for i, (a, b) in enumerate(zip(starts, starts[1:])):
        f = f'v/p{i + 1:02d}.mp4'
        dst = os.path.join(out, f)
        crf = 22
        while not os.path.exists(dst) or '--force' in sys.argv or os.path.getsize(dst) > 30 * 1048576:
            run('ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{a:.3f}', '-i', master, '-t', f'{b - a:.3f}',
                '-vf', 'scale=1280:720:flags=lanczos', '-c:v', 'libx264', '-preset', 'slow', '-crf', str(crf), '-tune', 'animation',
                '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-ac', '2', '-movflags', '+faststart', dst)
            if os.path.getsize(dst) <= 30 * 1048576: break
            crf += 2                                       # each part must stay under the 32 MiB file limit
        mb = os.path.getsize(dst) / 1048576
        assert mb < 31, f'{f} is {mb:.1f} MiB'
        parts.append(dict(src=f, start=round(a, 3), end=round(b, 3)))
        print(f, f'{a:7.2f}-{b:7.2f}', f'{mb:.1f} MiB')
    chapters = []
    for i, (s, at) in enumerate(zip(tl['segs'], THUMB_AT[ep])):
        f = f'c/{i + 1:02d}.jpg'
        run('ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{at:.2f}', '-i', master, '-frames:v', '1', '-vf', 'scale=384:216:flags=lanczos', '-q:v', '4', os.path.join(out, f))
        chapters.append(dict(t=round(s['start'], 2), title=s['title'], thumb=f))
    run('ffmpeg', '-y', '-loglevel', 'error', '-ss', '68.5', '-i', master, '-frames:v', '1', '-vf', 'scale=1280:720:flags=lanczos', '-q:v', '3', os.path.join(out, 'poster.jpg'))
    shutil.copy(os.path.join(bd, 'captions.vtt'), os.path.join(out, 'captions.vtt'))
    beat = lambda b: round(tl['beats'][b]['start'], 2)
    # sung lyrics already drawn into the picture (title chant, memory-verse song): the page's captions skip them
    burned = [[beat('t00'), beat('a00')], [beat('m00'), beat('e00')]]
    data = dict(total=round(total, 2), parts=parts, chapters=chapters, burned=burned,
                moments={k: beat(v) for k, v in dict(question='a29', lab='s02', predict='s08', label='s12', window='r00',
                                                      david='r08', choice='b10', ask='b11', no='b14', prayer='b27', greek='o02',
                                                      mug='o04', kuyper='o05', sparrow='o08', challenge='k02', recap='q01',
                                                      song='m00', pebble='e00', grownups='e06').items()})
    html = open(os.path.join(ROOT, 'web', 'index.html')).read()
    assert '/*DATA*/' in html
    open(os.path.join(out, 'index.html'), 'w').write(html.replace('/*DATA*/', 'const EP = ' + json.dumps(data) + ';'))
    print('wrote', out)


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('--') else 'ep001')

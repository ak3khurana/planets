"""Neural singing-voice conversion of the synthesized vocal stems (Seed-VC).

/root/svc/bin/python svc.py SONG [stem ...]   (default stems: lead lead2)
-> build/music/SONG/vox_<stem>_svc.wav

The WORLD-synthesized singing already has the right notes, timing, vibrato
and words; Seed-VC (f0-conditioned, BigVGAN vocoder) re-voices it so it
sounds like a natural singer.  Each line is converted with the *speaking*
voice of the character who sings it as the timbre reference, so Chandu
sings with the same voice he speaks with.
"""
import os, sys, json, time, argparse
import numpy as np
import soundfile as sf
import torch, torchaudio, librosa

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
BUILD = os.path.join(ROOT, 'build')
DLG = os.path.join(BUILD, 'ep01', 'dialogue')
REFS = os.path.join(BUILD, 'svc_refs')
SR_OUT = 48000
torch.set_num_threads(4)

# speaking lines used as each singer's timbre reference (about 8 s each)
REF_LINES = {
    'CHANDU': ['s2.12', 's2.14', 's9.05'],
    'GOLU': ['s2.08', 's2.13'],
    'MITTHU': ['s2.09', 's2.11', 's3.04'],
    'DADA': ['s1.12', 's7.07'],
    'NAR': ['s1.02', 's4.01'],
    'MUNNI': ['s8.17', 's8.19'],
}
CHOIR_REF = {'lead': 'NAR', 'double': 'MUNNI', 'lead2': 'CHANDU'}


def make_ref(who, max_s=9.0):
    os.makedirs(REFS, exist_ok=True)
    path = os.path.join(REFS, who + '.wav')
    if os.path.exists(path):
        return path
    parts = []
    for bid in REF_LINES[who]:
        x, sr = sf.read(os.path.join(DLG, bid + '.wav'), dtype='float32')
        parts += [x, np.zeros(int(0.25 * sr), np.float32)]
    y = np.concatenate(parts)[:int(max_s * sr)]
    sf.write(path, y, sr)
    return path


class Converter:
    def __init__(self, steps=25):
        import seed_vc.inference as I
        self.I = I
        args = argparse.Namespace(f0_condition=True, checkpoint=None, config=None, fp16=False)
        I.fp16 = False
        I.device = torch.device('cpu')
        (self.model, self.semantic_fn, self.f0_fn, self.vocoder_fn, self.campplus,
         self.to_mel, mel_args) = I.load_models(args)
        self.sr = mel_args['sampling_rate']
        self.steps = steps
        self.refs = {}

    def ref(self, who):
        if who not in self.refs:
            a = librosa.load(make_ref(who), sr=self.sr)[0]
            a = torch.tensor(a).unsqueeze(0).float()
            w16 = torchaudio.functional.resample(a, self.sr, 16000)
            S = self.semantic_fn(w16)
            mel2 = self.to_mel(a)
            feat = torchaudio.compliance.kaldi.fbank(w16, num_mel_bins=80, dither=0, sample_frequency=16000)
            style = self.campplus((feat - feat.mean(0, keepdim=True)).unsqueeze(0))
            F0 = torch.from_numpy(self.f0_fn(w16[0], thred=0.03))[None]
            prompt, *_ = self.model.length_regulator(S, ylens=torch.LongTensor([mel2.size(2)]), n_quantizers=3, f0=F0)
            self.refs[who] = (mel2, style, prompt)
        return self.refs[who]

    @torch.no_grad()
    def __call__(self, x, who):
        """x: mono float32 at self.sr  ->  converted mono at self.sr (same length)."""
        mel2, style, prompt = self.ref(who)
        src = torch.tensor(x).unsqueeze(0).float()
        w16 = torchaudio.functional.resample(src, self.sr, 16000)
        S = self.semantic_fn(w16)
        mel = self.to_mel(src)
        F0 = torch.from_numpy(self.f0_fn(w16[0], thred=0.03))[None]
        cond, *_ = self.model.length_regulator(S, ylens=torch.LongTensor([mel.size(2)]), n_quantizers=3, f0=F0)
        cat = torch.cat([prompt, cond], dim=1)
        out = self.model.cfm.inference(cat, torch.LongTensor([cat.size(1)]), mel2, style, None, self.steps,
                                       inference_cfg_rate=0.7)
        out = out[:, :, mel2.size(-1):]
        y = self.vocoder_fn(out.float()).squeeze().cpu().numpy()
        if len(y) < len(x):
            y = np.pad(y, (0, len(x) - len(y)))
        return y[:len(x)]


def segments(lines, stem):
    """Group consecutive lines sung by one reference voice; cut points sit in the gaps."""
    segs = []
    for ln in lines:
        who = ln['voice'] if ln['voice'] in REF_LINES else CHOIR_REF.get(stem, 'NAR')
        if stem == 'lead2':
            who = 'CHANDU'
        n0 = ln['notes'][0]['t']
        n1 = ln['notes'][-1]['t'] + ln['notes'][-1]['d']
        if segs and segs[-1]['who'] == who and n0 - segs[-1]['n1'] < 1.0 and segs[-1]['n1'] - segs[-1]['n0'] < 9:
            segs[-1]['n1'] = n1
        else:
            segs.append(dict(who=who, n0=n0, n1=n1))
    # cut points halfway through the gaps
    for i, s in enumerate(segs):
        s['c0'] = s['n0'] - 0.35 if i == 0 else (segs[i - 1]['n1'] + s['n0']) / 2
        s['c1'] = s['n1'] + 0.6 if i == len(segs) - 1 else (s['n1'] + segs[i + 1]['n0']) / 2
        s['c0'] = max(s['c0'], s['n0'] - 0.6)
        s['c1'] = min(s['c1'], s['n1'] + 0.8)
    return segs


def main(song, stems):
    d = os.path.join(BUILD, 'music', song)
    meta = json.load(open(os.path.join(d, 'song.json')))
    conv = Converter()
    for stem in stems:
        path = os.path.join(d, f'vox_{stem}.wav')
        if not os.path.exists(path):
            continue
        x48, _ = sf.read(path, dtype='float32')
        x = librosa.resample(x48, orig_sr=SR_OUT, target_sr=conv.sr)
        sr = conv.sr
        if stem == 'lead2':
            lines = [l for l in meta['lines'] if l['voice'] in ('GRAND', 'DUET')]
        else:
            lines = meta['lines']
        out = np.zeros_like(x)
        t0 = time.time()
        segs = segments(lines, stem)
        for k, s in enumerate(segs):
            a, b = int(max(0, s['c0'] - 0.3) * sr), int(min(len(x) / sr, s['c1'] + 0.3) * sr)
            chunk = x[a:b]
            if np.abs(chunk).max() < 1e-4:
                continue
            y = conv(chunk, s['who'])
            # match level to the source (Seed-VC normalises differently)
            rs, ry = np.sqrt((chunk ** 2).mean() + 1e-12), np.sqrt((y ** 2).mean() + 1e-12)
            y *= rs / ry
            c0, c1 = int(s['c0'] * sr) - a, int(s['c1'] * sr) - a
            c0, c1 = max(0, c0), min(len(y), c1)
            seg = y[c0:c1].copy()
            f = int(0.015 * sr)
            seg[:f] *= np.linspace(0, 1, f)
            seg[-f:] *= np.linspace(1, 0, f)
            out[a + c0:a + c0 + len(seg)] += seg
            print(f'{song}/{stem} seg {k + 1}/{len(segs)} {s["who"]:7s} {s["c1"] - s["c0"]:5.1f}s  '
                  f'elapsed {time.time() - t0:6.0f}s', flush=True)
        y48 = librosa.resample(out, orig_sr=sr, target_sr=SR_OUT)
        n = len(x48)
        y48 = np.pad(y48, (0, max(0, n - len(y48))))[:n]
        sf.write(os.path.join(d, f'vox_{stem}_svc.wav'), y48.astype(np.float32), SR_OUT, subtype='FLOAT')
        print(stem, 'done in', round(time.time() - t0), 's', flush=True)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2:] or ['lead', 'lead2'])

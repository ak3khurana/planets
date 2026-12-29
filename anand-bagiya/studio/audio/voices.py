"""Voice casting: how each character speaks and sings.

Only two native Hindi neural voices exist (Swara, female; Madhur, male), so each character's
identity comes from WORLD-vocoder transformations: formant scaling (vocal-tract size), pitch
register, speaking rate, breathiness and pitch range.  Values are deliberately moderate
(formant 0.84–1.2): beyond that range the vocoder starts to sound unnatural."""

SW, MA = "hi-IN-SwaraNeural", "hi-IN-MadhurNeural"

# singing voices: sing.sing_line kwargs
SINGERS = {
    "chhotu":  dict(voice=SW, tts_pitch="+25Hz", formant=1.14, breath=0.05, vib_depth=0.25, scoop=0.55),
    "chhotu2": dict(voice=SW, tts_pitch="+25Hz", formant=1.12, breath=0.08, vib_depth=0.22, scoop=0.5),  # double-track
    "kid2":    dict(voice=SW, tts_pitch="+40Hz", formant=1.19, breath=0.10, vib_depth=0.18, scoop=0.5),
    "kid3":    dict(voice=MA, tts_pitch="+30Hz", formant=1.22, breath=0.10, vib_depth=0.18, scoop=0.5),
    "nani":    dict(voice=SW, tts_pitch="-8Hz",  formant=0.97, breath=0.14, vib_depth=0.34, scoop=0.7),
    "goliath": dict(voice=MA, tts_pitch="-12Hz", formant=0.84, breath=0.02, vib_depth=0.22, scoop=0.8),
    "bholu":   dict(voice=MA, tts_pitch="-5Hz",  formant=0.88, breath=0.04, vib_depth=0.2, scoop=0.6),
    "man1":    dict(voice=MA, tts_pitch="+0Hz",  formant=0.95, breath=0.05, vib_depth=0.2, scoop=0.6),
    "man2":    dict(voice=MA, tts_pitch="+8Hz",  formant=1.02, breath=0.05, vib_depth=0.2, scoop=0.6),
    "squeak1": dict(voice=MA, tts_pitch="+30Hz", formant=1.12, breath=0.45, vib_depth=0.1, scoop=0.3),
    "squeak2": dict(voice=SW, tts_pitch="+10Hz", formant=1.04, breath=0.45, vib_depth=0.1, scoop=0.3),
}

# ensembles: list of (singer, transpose semitones, gain, pan, time offset s)
ENSEMBLES = {
    "chhotu":   [("chhotu", 0, 1.0, 0.0, 0.0), ("chhotu2", 0, 0.32, 0.25, 0.012)],
    "kids":     [("chhotu", 0, 0.8, 0.0, 0.0), ("kid2", 0, 0.65, -0.45, 0.014), ("kid3", 0, 0.6, 0.45, -0.01)],
    "all":      [("chhotu", 0, 0.75, 0.0, 0.0), ("kid2", 0, 0.55, -0.5, 0.012), ("kid3", 0, 0.5, 0.5, -0.01),
                 ("nani", 0, 0.45, -0.25, 0.006), ("bholu", -12, 0.55, 0.3, -0.006)],
    "nani":     [("nani", 0, 1.0, 0.0, 0.0)],
    "goliath":  [("goliath", 0, 1.0, 0.0, 0.0)],
    "army":     [("goliath", 0, 0.7, 0.0, 0.0), ("man1", 0, 0.6, -0.5, 0.015), ("man2", 0, 0.6, 0.5, -0.012)],
    "soldiers": [("squeak1", 0, 0.7, -0.35, 0.0), ("squeak2", 0, 0.7, 0.35, 0.02)],
}

# speaking voices for dialogue (studio/audio/act.py)
SPEAKERS = {
    "nani":    dict(voice=SW, pitch="-6Hz",  rate="-12%", formant=0.97, semis=0.0,  range=1.05, breath=0.10),
    "chhotu":  dict(voice=SW, pitch="+30Hz", rate="+2%",  formant=1.15, semis=2.5,  range=1.25, breath=0.04),
    "bholu":   dict(voice=MA, pitch="-8Hz",  rate="+4%",  formant=0.87, semis=-2.0, range=1.3,  breath=0.0),
    "goliath": dict(voice=MA, pitch="-15Hz", rate="-6%",  formant=0.84, semis=-3.0, range=1.35, breath=0.0),
    "baingan": dict(voice=MA, pitch="+0Hz",  rate="-4%",  formant=0.93, semis=0.0,  range=1.45, breath=0.02),
    "tinku":   dict(voice=MA, pitch="+12Hz", rate="+0%",  formant=1.02, semis=1.0,  range=1.2,  breath=0.02),
    "pinku":   dict(voice=MA, pitch="+20Hz", rate="+2%",  formant=1.05, semis=2.0,  range=1.2,  breath=0.02),
    "chinku":  dict(voice=MA, pitch="+28Hz", rate="+5%",  formant=1.08, semis=3.0,  range=1.25, breath=0.02),
    "aloo":    dict(voice=MA, pitch="-10Hz", rate="-14%", formant=0.94, semis=-1.0, range=0.9,  breath=0.12),
    "lahsun":  dict(voice=MA, pitch="-18Hz", rate="-16%", formant=0.9,  semis=-2.0, range=0.85, breath=0.08),
    "soldier": dict(voice=MA, pitch="+24Hz", rate="+10%", formant=1.08, semis=2.0,  range=1.3,  breath=0.03),
    "chili":   dict(voice=MA, pitch="+10Hz", rate="+12%", formant=1.0,  semis=1.0,  range=1.4,  breath=0.0),
}

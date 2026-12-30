"""Voice casting: how each character speaks and sings.

Singing is retired (the synthetic singing was not good enough); SINGERS and ENSEMBLES remain only
for the old song tools.  Dialogue voices are natural neural voices with no vocoder processing."""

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

# speaking voices for dialogue (studio/audio/act.py).  Every character is a natural neural voice used as it
# comes: a gentle speaking rate and at most a small pitch offset, never vocoder processing and never a big
# pitch raise (a woman's voice pushed up to sound like a child came out comic).  Five voices read Hindi
# cleanly in proof-listening (difference from the script 1-2%): Swara and Madhur (Hindi), Manohar (a
# Marathi voice, Devanagari read as Hindi), William and Brian (multilingual).  Each scene's speakers get
# different voices, so children can tell who is talking.  Ava, Emma, Andrew and the Nepali voices were
# tested and rejected: they mispronounce Hindi.  Run studio/qa_speech.py after any recast.
AVA, BRIAN = "en-US-AvaMultilingualNeural", "en-US-BrianMultilingualNeural"
MANOHAR, WILLIAM = "mr-IN-ManoharNeural", "en-AU-WilliamMultilingualNeural"
HYUNSU = "ko-KR-HyunsuMultilingualNeural"   # reads Hindi clearly (4% in the Tinku audition, where William drifted into English)
SPEAKERS = {
    "nani":    dict(voice=SW,      pitch=-4,  rate=-8),    # Nani, also the storyteller (narration)
    "chhotu":  dict(voice=MA,      pitch=14,  rate=0),     # Chhotu and David: a young man's voice, the clearest Hindi voice
    "bholu":   dict(voice=MANOHAR, pitch=0,   rate=-3),    # Bholu
    "goliath": dict(voice=MANOHAR, pitch=-3,  rate=-6, gain=1.5),   # Bholu as Goliath: slower and louder, no effects
    "baingan": dict(voice=BRIAN,   pitch=4,   rate=-5),    # Saul
    "tinku":   dict(voice=HYUNSU,  pitch=6,   rate=0),     # Tinku and Eliab
    "pinku":   dict(voice=BRIAN,   pitch=12,  rate=2),     # Pinku and Abinadab
    "chinku":  dict(voice=SW,      pitch=24,  rate=4),     # Chinku and Shammah, the youngest okra
    "aloo":    dict(voice=MANOHAR, pitch=-2,  rate=-9),    # Jesse: warm and unhurried
    "lahsun":  dict(voice=WILLIAM, pitch=-4,  rate=-12),   # Samuel: deep, calm and slow
    "soldier": dict(voice=WILLIAM, pitch=14,  rate=4),
    "chili":   dict(voice=BRIAN,   pitch=10,  rate=6),
}

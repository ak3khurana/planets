# Sound effects: sources and credits

Each file is a 48 kHz, mono, 16-bit PCM WAV. Most come from Wikimedia Commons and are public domain, CC0 or CC BY (table below). Eight were made in the studio (next section). None is share-alike, so the episodes carry no CC BY-SA obligations.

**Common processing for every file:** decoded with ffmpeg, downmixed to mono, resampled to 48 kHz, DC offset removed, trimmed, given short fades at the start and end, peak-normalised to -3.0 dBFS and written as 16-bit WAV. The table below lists the extra steps for each file. Times refer to the source file.

**Download source:** "original" means the file was downloaded as uploaded. "Commons MP3/OGG transcode" means Commons was rate-limiting the original, so the file came from Commons' own transcoded copy of the same upload. The licence and author are the same either way.

**Licences.** PD = public domain. CC0 = public domain dedication. For CC BY, credit the author and licence wherever the sound is used, for example in the episode end credits.

## Made in the studio

These eight are synthesised by `studio/audio/sfxgen.py` (numpy and scipy, no recordings) and belong to the production. They replaced eight CC BY-SA recordings in v2. Each is matched to the loudness (RMS) of the file it replaced, so scene mix levels did not change. Regenerate with `python3 audio/sfxgen.py`.

| Output file | What it is |
|---|---|
| rain_loop.wav | 28 s seamless loop: a pink-noise bed with slow swells, thousands of tiny bright drop ticks and heavier drips on the sill; 2 s equal-power loop crossfade |
| thunder_crack.wav | 5.7 s: a ripping crack of many fast noise tears, then a low boom with a rolling, tearing mid-range and a 38 Hz thump |
| thunder_far.wav | 8 s distant roll: five overlapping swells of low rumble with faint cracks inside |
| whoosh.wav | 0.48 s: noise through a band that sweeps up to about 2.2 kHz and back |
| spark_pop.wav | 0.6 s: a pop, then a crackling 118 Hz electric buzz that dies away |
| footsteps_wood.wav | 3.4 s: five steps (heel and toe) on floorboards with board resonances and a small-room reverb |
| dog_bark.wav | 0.22 s: Truth's bright puppy "arf!" (pulsed voice through moving formants) |
| dog_bark2.wav | 0.34 s: a deeper, rougher "ruff!" with period doubling |

Truth's barks are placeholders: in the voice-actor production they are performed by Truth's actor.

## From Wikimedia Commons

| Output file | Commons file | Page URL | Author | Licence | What was done |
|---|---|---|---|---|---|
| dog_whine.wav | File:Puppy at a night.ogg | https://commons.wikimedia.org/wiki/File:Puppy_at_a_night.ogg | Knites | CC0 | Commons MP3 transcode. 25.68–26.92 s, two puppy whimpers; high-pass 350 Hz; steep low-pass 5 kHz to remove night crickets; light FFT denoise (ffmpeg afftdn) |
| dog_growl.wav | File:Dogs'-Expectation-about-Signalers'-Body-Size-by-Virtue-of-Their-Growls-pone.0015175.s006.ogg | https://commons.wikimedia.org/wiki/File:Dogs%27-Expectation-about-Signalers%27-Body-Size-by-Virtue-of-Their-Growls-pone.0015175.s006.ogg | Faragó T, Pongrácz P, Miklósi Á, Huber L, Virányi Z, Range F (2010). Audio S2 from "Dogs' Expectation about Signalers' Body Size by Virtue of Their Growls", PLoS ONE, doi:10.1371/journal.pone.0015175 | CC BY 2.5 | Small dog's growl; 0.12–2.72 s; high-pass 60 Hz, low-pass 5 kHz; 80 ms fade-in, 250 ms fade-out |
| electric_hum.wav | File:Aggressive electric buzzing.ogg | https://commons.wikimedia.org/wiki/File:Aggressive_electric_buzzing.ogg | stephan (via PDSounds.org) | Public domain | Battery-charger mains buzz (50 Hz harmonics); 1.0–4.5 s; high-pass 70 Hz to remove rumble; 80 ms fade-in, 250 ms fade-out; +23 dB gain |
| click_switch.wav | File:Computer mouse single click.ogg | https://commons.wikimedia.org/wiki/File:Computer_mouse_single_click.ogg | Darklanlan | CC0 | Microswitch button press and release (0.29–0.56 s); high-pass 80 Hz; trimmed |
| sizzle.wav | File:Zzrrrp sizzle.ogg | https://commons.wikimedia.org/wiki/File:Zzrrrp_sizzle.ogg | stephan (via PDSounds.org) | Public domain | Crackling fizz from a pressurised bottle after the cap is opened (0.93–2.75 s), used as a short sizzle; high-pass 300 Hz to remove handling thumps; 0.7 s fade-out |
| drumroll.wav | File:Kevin MacLeod assorted rimshots - 4-second roll.wav | https://commons.wikimedia.org/wiki/File:Kevin_MacLeod_assorted_rimshots_-_4-second_roll.wav | Kevin MacLeod (incompetech.com). Credit as: "Kevin MacLeod (incompetech.com), Licensed under Creative Commons: By Attribution 3.0" | CC BY 3.0 | Commons OGG transcode. Snare roll from 1.55 to 4.62 s, ending on the closing accent; high-pass 40 Hz; 30 ms fade-in, 0.3 s fade-out |
| page_turn.wav | File:Turning a page.ogg | https://commons.wikimedia.org/wiki/File:Turning_a_page.ogg | planish (via PDSounds.org) | Public domain | Hard-cover book page turn; 0.95–2.75 s, auto-trimmed; high-pass 80 Hz |
| page_flip.wav | File:Book paper pages assorted.ogg | https://commons.wikimedia.org/wiki/File:Book_paper_pages_assorted.ogg | stephan (via PDSounds.org) | Public domain | Quick paper flip (22.85–23.75 s), auto-trimmed; high-pass 150 Hz |
| book_close.wav | File:Old book.ogg | https://commons.wikimedia.org/wiki/File:Old_book.ogg | cori (via PDSounds.org) | Public domain | Commons MP3 transcode. Book shutting at 51.575–51.88 s; 4-pole high-pass 110 Hz to make the hardback thump a lighter, snappier shut; 120 ms fade-out |
| chime.wav | File:Striking a bell 15cm large.ogg | https://commons.wikimedia.org/wiki/File:Striking_a_bell_15cm_large.ogg | stephan (via PDSounds.org) | Public domain | Single clean strike of a small bell (46.355–49.4 s); high-pass 120 Hz; 1.2 s fade-out |
| wind_soft.wav | File:Wind in sparren in het Vijlenerbos - SoundCloud - luc de bruijn.ogg | https://commons.wikimedia.org/wiki/File:Wind_in_sparren_in_het_Vijlenerbos_-_SoundCloud_-_luc_de_bruijn.ogg | luc de bruijn | CC BY 3.0 | Commons MP3 transcode. Breeze in spruce trees, 183.0–204.0 s; high-pass 60 Hz; 2.5 s crossfade loop; 18.5 s |
| wind_low.wav | File:Wind in sparren in het Vijlenerbos - SoundCloud - luc de bruijn.ogg | https://commons.wikimedia.org/wiki/File:Wind_in_sparren_in_het_Vijlenerbos_-_SoundCloud_-_luc_de_bruijn.ogg | luc de bruijn | CC BY 3.0 | Commons MP3 transcode. Quiet passage 146.0–166.5 s; high-pass 35 Hz; 4-pole low-pass 1.4 kHz for a dark, low wind; 2.5 s crossfade loop; 18.0 s |
| creak.wav | File:Creaky wooden casket.ogg | https://commons.wikimedia.org/wiki/File:Creaky_wooden_casket.ogg | stephan (via PDSounds.org) | Public domain | Wooden casket lid creaking (whole file, 1.39 s); high-pass 60 Hz; trimmed |
| door_open.wav | File:Door handle creaking.ogg | https://commons.wikimedia.org/wiki/File:Door_handle_creaking.ogg | stephan (via PDSounds.org) | Public domain | Opening a wooden door with a creaking metal handle: latch and creak at 1.28–2.68 s; high-pass 50 Hz |
| door_close.wav | File:Closing an old door.ogg | https://commons.wikimedia.org/wiki/File:Closing_an_old_door.ogg | ezwa (via PDSounds.org) | Public domain | Door shutting at 3.84–4.45 s; high-pass 90 Hz; light FFT denoise; 0.2 s fade-out |
| heartbeat.wav | File:Heartbeat.ogg | https://commons.wikimedia.org/wiki/File:Heartbeat.ogg | HerbertBoland (originally freesound.org sound 32731) | CC BY 3.0 | One "lub-dub" (1.03–1.63 s); high-pass 25 Hz; gentle noise gate between the two thumps; 120 ms fade-out. The source clips slightly on the first thump |
| match_strike.wav | File:Cheap cigarette lighter.ogg | https://commons.wikimedia.org/wiki/File:Cheap_cigarette_lighter.ogg | stephan (via PDSounds.org) | Public domain | Commons MP3 transcode. Lighter flint-wheel flick (no match recording found); 0.11–0.5 s, auto-trimmed; high-pass 150 Hz |
| ocean_calm.wav | File:Water over rocks as tide recedes.ogg | https://commons.wikimedia.org/wiki/File:Water_over_rocks_as_tide_recedes.ogg | earthcalling (via PDSounds.org) | Public domain | Water lapping over rocks at low tide, 1.0–25.0 s; 6-pole high-pass 110 Hz to remove wind rumble; 2 s crossfade loop; 22.0 s |
| crowd_cheer_small.wav | File:Clapping hurray.ogg | https://commons.wikimedia.org/wiki/File:Clapping_hurray.ogg | starlite (via PDSounds.org) | Public domain | Small group clapping and cheering "hurray" (6.05–8.8 s); high-pass 80 Hz; 0.35 s fade-out. The source doesn't say who is cheering; a few claps clip slightly |

## Not delivered

- crowd_gasp.wav (optional): no usable crowd gasp or "ooh" with an acceptable licence was found on Commons.

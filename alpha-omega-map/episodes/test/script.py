from engine.dsl import *  # noqa

EPISODE = dict(code="TEST", title="Motion Test")

scene("living", cast={"eternity": dict(x=2420, z=0.3), "grace": dict(x=1450, z=0.1, mood="happy"),
                      "truth": dict(x=1750, z=0.4, face=-1), "blessing": dict(x=900, z=0.5, hold="book"),
                      "mom": dict(x=600, z=0.8), "dad": dict(x=1150, z=0.9)},
      music=None, amb="rain", lamp="off", power=1.0, storm=1.0)
say("eternity", "Ladies and gentlemen... the Sunrise Lamp!", mood="excited", act="arms_out", to="cam")
do("grace", "jump")
say("grace", "Turn it on! Turn it on!", mood="excited")
say("eternity", "Three... two... one!", mood="determined", act="point")
set(lamp="rainbow"); sfx("switch_click")
do("grace", "cheer"); do("truth", "bark")
say("blessing", "Whoa! It's making a rainbow!", mood="surprised")
set(lamp="fail"); sfx("spark_zap")
do("eternity", "startle")
say("eternity", "No, no, no! Not now!", mood="frustrated", act="facepalm")
shot("med:grace")
walk("grace", 2150)
say("grace", "But you promised. Tonight is the storm, and I don't like the dark.", mood="sad")
say("eternity", "I'll fix it. I always fix it. I don't need anybody's help.", mood="frustrated")
fx("lightning"); sfx("thunder_crack"); fx("shake", k=0.6)
do("grace", "startle"); do("truth", "startle")
wait(1.0)

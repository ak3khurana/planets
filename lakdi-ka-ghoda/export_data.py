"""Export the song timeline + animation events for the canvas: anim/data/song.js"""
import json, os
BUILD = os.environ.get("BUILD", os.path.join(os.path.dirname(os.path.abspath(__file__)), "build"))
here = os.path.dirname(os.path.abspath(__file__))
s = json.load(open(os.path.join(BUILD, "song.json")))
e = json.load(open(os.path.join(BUILD, "events.json")))
with open(os.path.join(here, "anim", "data", "song.js"), "w") as f:
    f.write("window.SONG=" + json.dumps(s, ensure_ascii=False) + ";\nwindow.EVENTS=" + json.dumps(e) + ";\n")
print("wrote anim/data/song.js")

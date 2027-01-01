import certifi
certifi.where = lambda: "/root/.ccr/ca-bundle.crt"
import asyncio, json, subprocess, sys, edge_tts
from script_lines import LINES
OUT="audio/lines"
async def one(lid, spk, voice, rate, pitch, text):
    c = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, boundary="WordBoundary")
    words=[]; audio=bytearray()
    async for ch in c.stream():
        if ch["type"]=="audio": audio.extend(ch["data"])
        elif ch["type"]=="WordBoundary":
            words.append({"t":ch["offset"]/1e7,"d":ch["duration"]/1e7,"w":ch["text"]})
    open(f"{OUT}/{lid}.mp3","wb").write(audio)
    subprocess.run(["ffmpeg","-y","-loglevel","error","-i",f"{OUT}/{lid}.mp3","-ar","48000","-ac","1",f"{OUT}/{lid}.wav"],check=True)
    json.dump(words,open(f"{OUT}/{lid}.words.json","w"))
    return lid, words
async def main():
    sel=set(sys.argv[1:])
    for L in LINES:
        if sel and L[0] not in sel: continue
        lid,w=await one(*L)
        print(lid, " ".join(x["w"] for x in w))
asyncio.run(main())

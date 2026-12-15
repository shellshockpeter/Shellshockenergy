"""words.json -> src/reel.json: jump-cut segments, caption chunks, graphic/sfx anchors (all from word timestamps)."""
import json
W = json.load(open("words.json"))
FPS = 30
# (first word idx, last word idx) kept ranges, in order
KEEP = [(0, 317)]  # full speech, no jump cuts
LEAD, TAIL = 0.05, 0.05
LEAD_OVERRIDE = {127: 0.0, 185: 0.0}
END_OF_SRC = 88.33

segs, cur = [], 0.0
for a, b in KEEP:
    s = max(0, W[a]["t"] - LEAD_OVERRIDE.get(a, LEAD))
    e = (W[b + 1]["t"] - TAIL) if b + 1 < len(W) else END_OF_SRC
    segs.append({"a": a, "b": b, "src": round(s, 3), "dur": round(e - s, 3), "out": round(cur, 3)})
    cur += e - s
SPEECH = cur
TAIL_HOLD = 1.4  # end-card hold after last word
TOTAL = SPEECH + TAIL_HOLD

def out_t(i):
    for sg in segs:
        if sg["a"] <= i <= sg["b"]:
            return sg["out"] + W[i]["t"] - sg["src"]
    return None

# display tokens: (start idx, end idx, text)
MERGE = {257: (259, "2,800"), 264: (265, "600"), 270: (271, "600"), 278: (279, "600"), 268: (269, "ALPHA GPC")}
SUB = {8: "PRE-WORKOUT", 27: "PRE-WORKOUT", 141: "PRE-WORKOUT", 260: "MG", 266: "MG", 272: "MG", 280: "MG", 239: "30", 240: "MIN", 116: "UNDERDOSED", 262: "NOOTROPICS", 148: "NOOTROPICS", 251: "ENERGY'S"}
HOT = {19, 28, 29, 35, 42, 43, 47, 48, 92, 116, 127, 128, 129, 130, 133, 148, 186, 187, 203, 206, 237, 239, 240, 257, 268, 275, 276, 285, 312}
toks = []
for sg in segs:
    i = sg["a"]
    while i <= sg["b"]:
        j, text = i, W[i]["w"].upper()
        if i in MERGE:
            j, text = MERGE[i][0], MERGE[i][1]
        elif i in SUB:
            text = SUB[i]
        toks.append({"t": round(out_t(i), 3), "text": text.replace("’", "'"), "hot": bool(HOT & set(range(i, j + 1))), "seg": segs.index(sg)})
        i = j + 1
# chunks of up to 3 tokens within a segment; chunk shows until next chunk starts (or +0.45s)
chunks = []
k = 0
while k < len(toks):
    grp = [toks[k]]
    while len(grp) < 3 and k + len(grp) < len(toks) and toks[k + len(grp)]["seg"] == grp[0]["seg"]:
        grp.append(toks[k + len(grp)])
    chunks.append({"t": grp[0]["t"], "words": [{"t": g["t"], "text": g["text"], "hot": g["hot"]} for g in grp]})
    k += len(grp)
for n, c in enumerate(chunks):
    nxt = chunks[n + 1]["t"] if n + 1 < len(chunks) else SPEECH
    c["end"] = round(min(nxt, c["words"][-1]["t"] + 0.9), 3)

A = {  # graphic anchors (output seconds) taken from word timestamps
    "three": out_t(2), "third": out_t(15), "shock": out_t(19),
    "num1": out_t(21), "tastes": out_t(28), "good": out_t(35), "blitz": out_t(42), "mango": out_t(47),
    "num2": out_t(91), "bigbrand": out_t(111), "hide": out_t(115), "underdose": out_t(116), "blend": out_t(127), "away": out_t(129),
    "num3": out_t(132), "nootropics": out_t(148),
    "lose": out_t(185), "hyper": out_t(203), "gains": out_t(206),
    "gives": out_t(223), "crash": out_t(236), "thirty": out_t(239),
    "got": out_t(255), "2800": out_t(257), "alpha": out_t(268), "lion": out_t(275), "cordy": out_t(285), "tyro": out_t(285) + 0.85,
    "best": out_t(311), "doesnt": out_t(30), "results": out_t(33), "pine": out_t(47), "pwd": out_t(8), "bad": out_t(29), "prop1": out_t(121),
    "notcrazy": out_t(52), "artificial": out_t(54), "levelup": out_t(69), "lovetaste": out_t(77), "unf": out_t(103),
    "killing": out_t(201), "spikes": out_t(213), "stand": out_t(247), "sick": out_t(300), "generic": out_t(304), "thisis": out_t(307),
    "end": SPEECH - 1.0,
}
A = {k: round(v, 3) for k, v in A.items()}
A["takeA"] = round(A["hide"] - 0.05, 3)          # label takeover in
A["takeAend"] = round(A["prop1"] + 0.85, 3)  # label takeover out
A["takeB"] = round(A["crash"] - 0.2, 3)          # crash-graph takeover in
A["takeBend"] = round(A["thirty"] + 0.85, 3)       # crash-graph takeover out
# restrained sound design: soft air swish into each graphic, low thud on the big beats, marker scribble when red ink is drawn, soft tap per row
# supplied Epidemic Sound files (trimmed to wavs): whoosh_s/whoosh_l peak ~0.35s/0.6s in, hit_e peaks at 0.1s, pop_e at 0, riser_e peaks at 2.5s
S = lambda t, v=0.5: [(t - 0.38, "whoosh_s", v)]
SL = lambda t, v=0.6: [(t - 0.62, "whoosh_l", v)]
D = lambda t, v=0.7: [(t - 0.08, "hit_e", v * 0.8)]
M = lambda t, v=0.5: [(t, "scribble", v)]
tap = lambda t, v=0.45: [(t, "pop_e", v * 1.1)]
R_ = lambda t, v=0.55: [(t - 2.5, "riser_e", v)]
sfx = (
    S(A["three"]) + S(A["third"]) + D(A["third"], 0.6)
    + S(A["num1"]) + D(A["num1"], 0.55) + S(A["tastes"]) + M(A["bad"]) + S(A["blitz"]) + tap(A["pine"])
    + S(A["notcrazy"]) + M(A["artificial"]) + S(A["levelup"])
    + S(A["num2"]) + D(A["num2"], 0.55) + SL(A["takeA"], 0.6) + D(A["takeA"], 0.7) + M(A["underdose"] - 0.03) + M(A["prop1"])
    + S(A["takeAend"], 0.4) + M(A["away"])
    + R_(A["num3"]) + D(A["num3"], 0.8) + D(A["nootropics"], 0.6) + M(A["nootropics"] + 0.4)
    + S(A["lose"]) + M(A["lose"] + 0.55) + S(A["killing"]) + M(A["gains"]) + S(A["spikes"], 0.4)
    + SL(A["takeB"], 0.6) + D(A["takeB"], 0.7) + M(A["crash"]) + M(A["thirty"]) + S(A["stand"])
    + R_(A["2800"]) + D(A["2800"], 0.8) + M(A["2800"] + 0.9)
    + tap(A["alpha"]) + tap(A["lion"]) + tap(A["cordy"]) + D(A["tyro"], 0.8)
    + S(A["sick"]) + M(A["generic"]) + S(A["thisis"], 0.5)
    + SL(A["end"], 0.6) + D(A["end"], 0.8)
)
sfx = [{"t": round(max(0, t), 3), "f": f, "v": v} for t, f, v in sfx]
json.dump({"fps": FPS, "speech": round(SPEECH, 3), "total": round(TOTAL, 3), "segs": segs, "chunks": chunks, "A": A, "sfx": sfx, "srcEnd": END_OF_SRC}, open("src/reel.json", "w"), indent=1)
print("speech", round(SPEECH, 2), "total", round(TOTAL, 2), "segments", len(segs), "chunks", len(chunks))
for s in segs: print(s)
print(A)

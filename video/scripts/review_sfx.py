"""Generate the flavor-review sound effects (digital ticks, ding, power-up) timed from src/reviewTimings.json."""
import json, sys, wave
import numpy as np

SR = 44100
T = json.load(open(sys.argv[1]))
out = np.zeros(int(T["total"] * SR) + SR)

def put(t, x, g=1.0):
    i = int(t * SR)
    out[i:i + len(x)] += x[: len(out) - i] * g

def mix(*xs):
    n = max(len(x) for x in xs)
    o = np.zeros(n)
    for x in xs:
        o[: len(x)] += x
    return o

def tone(f, d, shape="sine", decay=8.0, f2=None):
    t = np.arange(int(d * SR)) / SR
    fr = f if f2 is None else f + (f2 - f) * (t / d)
    ph = 2 * np.pi * np.cumsum(fr) / SR
    w = np.sign(np.sin(ph)) * 0.6 if shape == "square" else np.sin(ph)
    return w * np.exp(-decay * t) * np.minimum(1, t * 800)

def noise(d, decay=6.0):
    t = np.arange(int(d * SR)) / SR
    return np.random.default_rng(3).standard_normal(len(t)) * np.exp(-decay * t)

# intro: gulps, riser, impact
for g in (0.95, 1.25, 1.55):
    put(g, tone(160, 0.16, decay=14, f2=90), 0.5)
d = 1.55
t = np.arange(int(d * SR)) / SR
rise = np.sin(2 * np.pi * np.cumsum(120 + 1500 * (t / d) ** 2) / SR) * (t / d) ** 1.5
rise += 0.4 * np.sign(np.sin(2 * np.pi * np.cumsum(60 + 400 * (t / d) ** 2) / SR)) * (t / d)
put(1.9, rise, 0.35)
# power steps (digital blips while the counter climbs)
for k, ts in enumerate(np.linspace(2.0, 3.35, 14)):
    put(ts, tone(500 + 60 * k, 0.05, "square", 30), 0.18)
put(3.45, mix(tone(70, 0.9, decay=4, f2=40), noise(0.9, 5) * 0.4), 0.9)
put(3.45, tone(880, 0.6, decay=5) * 0.3, 0.6)
# flavor card ding
c = T["flavorCard"]["at"]
put(c, mix(tone(1318, 0.9, decay=5), 0.5 * tone(2637, 0.5, decay=8)), 0.55)
# rating ticks 1..9 then lock
r = T["rating"]["countAt"]
for i in range(9):
    put(r + i * 0.1, tone(900 + 70 * i, 0.07, "square", 40), 0.3)
put(r + 1.0, mix(tone(1046, 0.7, decay=4), tone(1568, 0.7, decay=4) * 0.7, tone(2093, 0.9, decay=3) * 0.5), 0.5)

out = np.clip(out / max(1, np.abs(out).max()) * 0.9, -1, 1)
with wave.open(sys.argv[2], "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((out * 32767).astype(np.int16).tobytes())

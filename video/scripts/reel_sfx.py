"""Synth the reel's sound effects into public/sfx/*.wav (placeholders you can swap for your own)."""
import wave, numpy as np
SR = 44100
rng = np.random.default_rng(7)
def T(d): return np.arange(int(d * SR)) / SR
def save(name, x):
    x = np.clip(x / max(1e-6, np.abs(x).max()) * 0.9, -1, 1)
    with wave.open(f"public/sfx/{name}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())
def lp(x, a):  # one-pole lowpass
    y = np.zeros_like(x); s = 0.0
    a = np.broadcast_to(a, x.shape)
    for i, v in enumerate(x): s += a[i] * (v - s); y[i] = s
    return y
t = T(0.5)
n = rng.standard_normal(len(t)); env = np.sin(np.pi * np.minimum(1, t / 0.5)) ** 2
save("whoosh", lp(n, 0.04 + 0.5 * (t / 0.5)) * env)
t = T(0.55)
save("hit", (np.sin(2 * np.pi * np.cumsum(120 - 80 * (t / 0.55)) / SR) * np.exp(-9 * t) + 0.6 * lp(rng.standard_normal(len(t)), 0.3) * np.exp(-30 * t)))
d = 2.0; t = T(d)
rise = np.sin(2 * np.pi * np.cumsum(70 + 900 * (t / d) ** 2.2) / SR) * (t / d) ** 1.6 + 0.5 * lp(rng.standard_normal(len(t)), 0.1 + 0.6 * (t / d)) * (t / d) ** 2
save("riser", rise)
t = T(0.9)
save("ding", (np.sin(2 * np.pi * 1318 * t) + 0.5 * np.sin(2 * np.pi * 2637 * t)) * np.exp(-5 * t) * np.minimum(1, t * 600))
t = T(0.06)
save("tick", np.sign(np.sin(2 * np.pi * 1100 * t)) * np.exp(-45 * t) * 0.6)
t = T(0.4)
g = np.sign(np.sin(2 * np.pi * 220 * t)) * (rng.random(len(t)) > 0.55) + 0.5 * rng.standard_normal(len(t)) * (np.sin(2 * np.pi * 18 * t) > 0)
save("glitch", g * np.exp(-3 * t))
t = T(0.5)
save("stamp", np.sin(2 * np.pi * np.cumsum(90 - 50 * (t / 0.5)) / SR) * np.exp(-10 * t) + 0.8 * lp(rng.standard_normal(len(t)), 0.5) * np.exp(-40 * t))

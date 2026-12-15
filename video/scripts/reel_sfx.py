"""Restrained sound design -> public/sfx/*.wav: swish (soft air), thud (low, short), scribble (marker on paper), tap (soft click)."""
import wave, numpy as np
SR = 44100
rng = np.random.default_rng(11)
def T(d): return np.arange(int(d * SR)) / SR
def save(name, x, peak=0.8):
    x = x / max(1e-6, np.abs(x).max()) * peak
    with wave.open(f"public/sfx/{name}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
def bp(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(X, len(x))
def fade(x, a=0.01, b=0.05):
    n = len(x); e = np.ones(n); na, nb = int(a * SR), int(b * SR)
    e[:na] = np.linspace(0, 1, na); e[-nb:] = np.linspace(1, 0, nb); return x * e
# swish: airy band-limited noise, slow in / softer out
t = T(0.42); n = rng.standard_normal(len(t))
env = np.sin(np.pi * np.clip(t / 0.42, 0, 1)) ** 1.8
sw = bp(n, 700, 5200) * env
save("swish", fade(sw), 0.55)
# thud: low sine, quick pitch drop, no click
t = T(0.5)
f = 48 + 40 * np.exp(-t * 18)
th = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) + 0.25 * bp(rng.standard_normal(len(t)), 80, 400) * np.exp(-t * 40)
save("thud", fade(th, 0.004, 0.08), 0.85)
# scribble: marker on paper, band-limited noise with stroke-rate amplitude wobble
t = T(0.22); n = bp(rng.standard_normal(len(t)), 1800, 7000)
mod = 0.55 + 0.45 * np.abs(np.sin(2 * np.pi * 22 * t))
sc = n * mod * np.sin(np.pi * np.clip(t / 0.22, 0, 1)) ** 0.7
save("scribble", fade(sc, 0.01, 0.05), 0.4)
# tap: soft wooden tick
t = T(0.09)
tp = np.sin(2 * np.pi * 760 * t) * np.exp(-t * 55) + 0.3 * bp(rng.standard_normal(len(t)), 1200, 4000) * np.exp(-t * 90)
save("tap", fade(tp, 0.002, 0.02), 0.5)

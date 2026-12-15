"""Detect frames where the matte grew a stray blob above the head (ymin jumps up) and clip them to the nearest clean frame."""
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
N = 2650
def load(i): return np.array(Image.open(f"public/mask/m_{i:04d}.png"))
ymin = np.zeros(N)
for i in range(N):
    a = load(i)[..., 3]
    ys = np.where((a > 128).any(axis=1))[0]
    ymin[i] = ys.min() if len(ys) else 960
med = np.array([np.median(ymin[max(0, i - 20): i + 21]) for i in range(N)])
bad = ymin < med - 30
print("flagged", int(bad.sum()))
good = np.where(~bad)[0]
fixed = 0
for i in np.where(bad)[0]:
    j = good[np.argmin(np.abs(good - i))]
    ref = ndi.binary_dilation(load(j)[..., 3] > 40, iterations=int(10 + 2 * abs(i - j)))
    im = load(i); a = im[..., 3]
    na = np.where(ref, a, 0).astype(np.uint8)
    # also drop anything still above the reference head top
    top = np.where((load(j)[..., 3] > 128).any(axis=1))[0].min() - 10 - 2 * abs(i - j)
    na[:max(0, top)] = 0
    im[..., 3] = na
    Image.fromarray(im, "RGBA").save(f"public/mask/m_{i:04d}.png", optimize=False); fixed += 1
print("fixed", fixed)

"""Second pass: soft (semi-transparent) stray blobs above the head. Flag frames whose upper-band alpha mass jumps vs neighbours and clip to nearest clean frame."""
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
N = 2650
def load(i): return np.array(Image.open(f"public/mask/m_{i:04d}.png"))
A = lambda i: load(i)[..., 3].astype(float) / 255
top = np.array([A(i)[100:420].sum() for i in range(N)])
med = np.array([np.median(top[max(0, i - 12): i + 13]) for i in range(N)])
bad = (top - med) > 2500
print("flagged", int(bad.sum()), [int(i) for i in np.where(bad)[0][:80]])
good = np.where(~bad)[0]
for i in np.where(bad)[0]:
    j = good[np.argmin(np.abs(good - i))]
    refa = load(j)[..., 3]
    ref = ndi.binary_dilation(refa > 8, iterations=int(14 + 3 * abs(i - j)))
    im = load(i); im[..., 3] = np.where(ref, im[..., 3], 0).astype(np.uint8)
    Image.fromarray(im, "RGBA").save(f"public/mask/m_{i:04d}.png", optimize=False)
print("done")

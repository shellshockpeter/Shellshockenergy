"""Keep only the main person blob in every matte (drops stray dark blobs like the mirror/headliner)."""
import glob, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
n = 0
for p in sorted(glob.glob("public/mask/m_*.png")):
    im = np.array(Image.open(p))
    a = im[..., 3]
    lab, k = ndi.label(a > 90, structure=np.ones((3, 3)))
    if k <= 1: continue
    sizes = ndi.sum(np.ones_like(a), lab, range(1, k + 1))
    # main body = largest blob, must also touch the bottom edge region
    best = 1 + int(np.argmax(sizes))
    keep = ndi.binary_dilation(lab == best, iterations=6)
    # keep soft edge pixels only near the main blob
    new = np.where(keep, a, 0).astype(np.uint8)
    if (new != a).any():
        im[..., 3] = new
        Image.fromarray(im, "RGBA").save(p, optimize=False)
        n += 1
print("cleaned", n)

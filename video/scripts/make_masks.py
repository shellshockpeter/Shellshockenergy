"""Segment the speaker on every source frame the reel uses -> public/mask/m_<srcframe>.png (white RGBA, alpha=matte, 540x960)."""
import json, subprocess, sys, os
import numpy as np
from PIL import Image
from rembg import new_session, remove
SRC = "public/ingredientexplainer.mp4"
R = json.load(open("src/reel.json"))
need = []
for s in R["segs"]:
    a = round(s["src"] * 30)
    need.append((a, a + round(s["dur"] * 30) + 3))
need.append((round(R["srcEnd"] * 30) - 4, round(R["srcEnd"] * 30)))
sess = new_session("u2net_human_seg")
done = 0
W, H = 1080, 1920
for a, b in need:
    cmd = ["ffmpeg", "-loglevel", "error", "-ss", f"{a/30:.4f}", "-i", SRC, "-frames:v", str(b - a), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    for i in range(b - a):
        buf = p.stdout.read(W * H * 3)
        if len(buf) < W * H * 3: break
        idx = a + i
        out = f"public/mask/m_{idx:04d}.png"
        if os.path.exists(out): continue
        im = Image.fromarray(np.frombuffer(buf, np.uint8).reshape(H, W, 3))
        m = remove(im, session=sess, only_mask=True).resize((540, 960), Image.LANCZOS)
        a_ = np.asarray(m, np.float32) / 255
        a_ = np.clip((a_ - 0.12) / 0.5, 0, 1)  # solidify jacket/shoulder, keep soft edge
        rgba = np.zeros((960, 540, 4), np.uint8); rgba[..., :3] = 255; rgba[..., 3] = (a_ * 255).astype(np.uint8)
        Image.fromarray(rgba, "RGBA").save(out, optimize=False)
        done += 1
        if done % 50 == 0: print(done, idx, flush=True)
    p.stdout.close(); p.wait()
print("DONE", done, flush=True)

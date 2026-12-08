# Kumaş dokuları (telifsiz, prosedürel): renk + normal haritası
import numpy as np, os, sys
from PIL import Image
rng = np.random.default_rng(3); N = 512
def gurultu(s, olcek):
    g = rng.standard_normal((N // olcek + 2, N // olcek + 2))
    im = Image.fromarray(((g - g.min()) / (g.max() - g.min()) * 255).astype(np.uint8)).resize((N, N), Image.BICUBIC)
    return np.asarray(im, np.float32) / 255
def normal(h, guc):
    gx = np.roll(h, -1, 1) - np.roll(h, 1, 1); gy = np.roll(h, -1, 0) - np.roll(h, 1, 0)
    n = np.stack([-gx * guc, -gy * guc, np.ones_like(h)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    return Image.fromarray(((n * 0.5 + 0.5) * 255).astype(np.uint8))
yy, xx = np.mgrid[0:N, 0:N]
# havlu (ihram): ilmekli hav dokusu
ilmek = (np.sin(xx * 2 * np.pi / 6 + gurultu(0, 8) * 3) * np.sin(yy * 2 * np.pi / 6 + gurultu(0, 8) * 3)) * 0.5 + 0.5
h = ilmek * 0.6 + gurultu(0, 2) * 0.4
normal(h, 3.0).save('doku/havlu_n.png')
c = (0.93 + 0.05 * (h - 0.5))[..., None] * np.array([1.0, 0.995, 0.975])
Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)).save('doku/havlu.png')
# dokuma kumaş (elbise/başörtüsü): çözgü-atkı
dok = (np.sin(xx * 2 * np.pi / 4) * 0.5 + 0.5) * (yy // 4 % 2) + (np.sin(yy * 2 * np.pi / 4) * 0.5 + 0.5) * (1 - yy // 4 % 2)
h2 = dok * 0.5 + gurultu(0, 32) * 0.5
normal(h2, 1.5).save('doku/dokuma_n.png')
g = 0.88 + 0.12 * gurultu(0, 64)
Image.fromarray((np.clip(g, 0, 1) * 255).astype(np.uint8)).convert('RGB').save('doku/dokuma.png')
print('ok')

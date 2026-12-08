# Hac filmi — sinematik fon müziği (özgün beste, telifsiz; tamamen bu betikle sentezlenir).
# Geniş orkestra havası: yaylılar, kornolar, erkek korosu, bendir + timpani, ney solosu. Re Hicaz / Re minör.
#   python egitim-animasyonlari/hac/ses/muzik-uret.py     (numpy + lameenc gerekir)
import os, numpy as np, lameenc
SR = 32000; SURE = 150.0; rng = np.random.default_rng(1453)
N = int(SR * (SURE + 14)); L = np.zeros(N); R = np.zeros(N)
def hz(m): return 440.0 * 2 ** ((m - 69) / 12)          # MIDI -> Hz
def ekle(sig, t0, pan=0.0, kaz=1.0):
    i = int(t0 * SR); n = min(len(sig), N - i)
    if n <= 0: return
    L[i:i+n] += sig[:n] * kaz * np.sqrt(0.5 * (1 - pan)); R[i:i+n] += sig[:n] * kaz * np.sqrt(0.5 * (1 + pan))
def zarf(n, a, r):
    t = np.arange(n) / SR; d = n / SR
    return np.clip(t / a, 0, 1) * np.clip((d - t) / r, 0, 1)
def testere(f, n, parlak=1.0, vib=0.0):
    t = np.arange(n) / SR; ph = 2 * np.pi * f * (t + vib * np.sin(2 * np.pi * 5 * t) / (2 * np.pi * 5))
    s = np.zeros(n); kmax = int(min(40, 3800 * parlak / f))
    for k in range(1, kmax + 1): s += np.sin(k * ph + rng.random()) / k * np.exp(-k * f / (1800 * parlak))
    return s
def yayli(m, t0, d, kaz=0.05, pan=0.0):
    n = int(d * SR); s = np.zeros(n)
    for v in range(5): s += testere(hz(m) * 2 ** (rng.normal(0, 7) / 1200), n, 0.8, 0.002)
    ekle(s * zarf(n, 1.6, 1.8) * kaz, t0, pan)
def korno(m, t0, d, kaz=0.06, pan=0.0):
    n = int(d * SR); t = np.arange(n) / SR
    s = testere(hz(m), n, 0.5 + 0.4 * 1, 0.0015) * (0.6 + 0.4 * np.clip(t / 2.0, 0, 1))
    ekle(s * zarf(n, 0.9, 1.4) * kaz, t0, pan)
def koro(m, t0, d, kaz=0.05, pan=0.0):
    n = int(d * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for v in range(6):
        f = hz(m) * 2 ** (rng.normal(0, 9) / 1200); ph = 2 * np.pi * f * t + rng.random() * 6
        for k in range(1, int(3500 / f)):
            fk = k * f; a = sum(g * np.exp(-((fk - F) / B) ** 2) for F, B, g in ((650, 140, 1.0), (1080, 160, 0.55), (2650, 260, 0.18)))
            s += a / np.sqrt(k) * np.sin(k * ph)
    ekle(s / 6 * zarf(n, 2.2, 2.5) * kaz, t0, pan)
def davul(t0, kaz=0.5, f0=62, pan=0.0, timpani=False):
    n = int((2.2 if timpani else 0.9) * SR); t = np.arange(n) / SR
    f = f0 * (1 + 0.6 * np.exp(-t * 30)); ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-t * (2.2 if timpani else 6)) + 0.25 * rng.standard_normal(n) * np.exp(-t * 40)
    ekle(s * kaz, t0, pan)
def ney(t0, d, m, kaz=0.16, onceki=None):
    n = int(d * SR); t = np.arange(n) / SR; f = np.full(n, hz(m))
    if onceki is not None:
        g = min(n, int(0.14 * SR)); f[:g] = hz(onceki) + (hz(m) - hz(onceki)) * (1 - np.cos(np.linspace(0, np.pi, g))) / 2
    vib = 1 + 0.007 * np.sin(2 * np.pi * 5.0 * t) * np.clip((t - 0.4) / 0.6, 0, 1)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR
    s = np.sin(ph) + 0.3 * np.sin(2 * ph) + 0.1 * np.sin(3 * ph) + np.convolve(rng.standard_normal(n), np.ones(7) / 7, 'same') * 0.12
    ekle(s * zarf(n, 0.25, 0.45) * kaz, t0, 0.15)

# --- armoni (her akor 6 sn): Re minör ile Hicaz rengi (La majör dominant)
AKOR = [[50, 57, 62, 65], [46, 53, 58, 62], [43, 50, 55, 58], [45, 52, 57, 61],
        [50, 57, 62, 65], [48, 55, 60, 63], [46, 53, 58, 62], [45, 52, 57, 61]]
D = 6.0; bas = 6.0
for b in range(int((SURE - 6) / D)):
    t0 = bas + b * D; a = AKOR[b % len(AKOR)]; doruk = 66 <= t0 < 120
    yayli(a[0] - 12, t0, D + 1.5, 0.05, -0.3); yayli(a[1], t0, D + 1.5, 0.035, 0.3); yayli(a[2], t0, D + 1.5, 0.03, -0.1)
    if t0 >= 30: yayli(a[3] + 12, t0, D + 1.5, 0.018, 0.4)
    if t0 < 140: koro(a[0], t0, D + 1.5, 0.045 if t0 < 30 else 0.06, -0.2); koro(a[2] - 12, t0, D + 1.5, 0.035, 0.2)
    if doruk: korno(a[0], t0, D, 0.07, -0.25); korno(a[1], t0 + 0.05, D, 0.05, 0.25)
    if 36 <= t0 < 138:            # bendir: ağır 8 zamanlı (3+3+2) vuruş; doruğa doğru timpani
        for k, v in enumerate([0, 0.75, 1.5, 2.25, 3.0, 3.75, 4.5, 5.25]):
            if k in (0, 3, 6): davul(t0 + v, 0.35 if k == 0 else 0.22, 70, -0.1)
            elif doruk: davul(t0 + v, 0.08, 180, 0.2)
        if doruk or b % 2 == 0: davul(t0, 0.45, 48, 0, timpani=True)
# --- ney solosu: özgün ezgi, Re Hicaz (Re Mi♭ Fa♯ Sol La Si♭ Do Re)
H = [62, 63, 66, 67, 69, 70, 72, 74, 75, 78, 79, 81]
CUMLELER = [
  [(69, 3), (70, 1), (69, 1), (67, 1.5), (66, 1.5), (67, 2), (66, 1), (63, 1), (62, 4)],
  [(62, 1.5), (66, 1.5), (67, 1), (69, 3), (72, 1.5), (70, 1), (69, 1), (70, 1.5), (69, 4)],
  [(74, 3), (75, 1), (74, 1), (72, 1.5), (70, 1.5), (69, 2), (70, 1), (67, 1), (69, 4)],
  [(69, 1.5), (70, 1), (72, 1), (74, 2), (78, 1), (79, 2.5), (78, 1), (75, 1), (74, 4)],
  [(81, 3), (79, 1.5), (78, 1.5), (75, 1), (74, 2), (72, 1), (70, 1.5), (69, 4)],
  [(67, 2), (66, 1.5), (63, 1.5), (62, 2), (63, 1), (66, 1), (67, 1.5), (66, 1), (62, 5)],
]
t = 12.0; once = None
for i, c in enumerate(CUMLELER * 2):
    if t > SURE - 10: break
    for m, d in c:
        ney(t, d * 0.95 + 0.25, m, 0.13 if i < 2 else 0.16, once); once = m; t += d * 0.95
    t += 4.0; once = None
# --- yankı (büyük salon) + döngü birleştirme + normalleştirme
def yank(x, sn, k):
    n = int(sn * SR); ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * k); ir[0] = 0; ir /= np.sqrt((ir ** 2).sum()) * 2.5
    M = 1 << int(np.ceil(np.log2(len(x) + n))); return np.fft.irfft(np.fft.rfft(x, M) * np.fft.rfft(ir, M), M)[:len(x)]
L2 = 0.75 * L + yank(L, 4.5, 1.4); R2 = 0.75 * R + yank(R, 4.5, 1.4)
S_ = int(SURE * SR); K = int(10 * SR); w = np.linspace(0, 1, K)
for x in (L2, R2): x[:K] = x[:K] * w + x[S_:S_ + K] * (1 - w)
st = np.stack([L2[:S_], R2[:S_]], 1); st = np.tanh(st / np.abs(st).max() * 1.3) * 0.85
pcm = (st * 32767).astype(np.int16)
e = lameenc.Encoder(); e.set_bit_rate(112); e.set_in_sample_rate(SR); e.set_channels(2); e.set_quality(2)
v = e.encode(pcm.tobytes()) + e.flush()
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'muzik.mp3'), 'wb').write(v)
print('muzik.mp3', len(v), 'bayt', SURE, 'sn')

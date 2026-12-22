"""Uređivanje fotografija s turnira iz RAW originala.

Igrači i sala uređuju se odvojeno (maske/ pokazuje gdje su igrači), pa zajedno dobijaju blagi filmski ton i zrno.

    pip install rawpy opencv-python-headless numpy
    python3 promo/odbojka-intervjui/uredi.py FOLDER_SA_NEF [DSC4707 DSC4689 DSC4546]

Originali (_DSC4707.NEF ...) su u Drive folderu s turnira, nisu u repozitoriju.
Maske su napravljene modelom BiRefNet lite (MIT) i vrijede samo za ove kadrove.
"""
import os
import sys

import cv2
import numpy as np
import rawpy

OVDJE = os.path.dirname(os.path.abspath(__file__))
LUM = np.array([0.2126, 0.7152, 0.0722], np.float32)

# kadar: središte (x, y) i zum; ev: svjetlina u blendama; boja_sala: koliko boje ostaje zidu i plafonu
SLIKE = {
    "DSC4707": dict(izlaz="foto-naslovna.jpg", vel=(2160, 2880), kadar=(0.5, 0.0, 1.0), ev_igrac=0.42, ev_sala=-0.30, boja_sala=0.52, fokus=(0.55, 0.33), pad=0.55, zamuti=4, kontrast=0.68),
    "DSC4689": dict(izlaz="foto-DSC4689.jpg", vel=(2160, 1680), kadar=(0.49, 0.748, 1.42), ev_igrac=0.50, ev_sala=-0.05, boja_sala=0.50, fokus=(0.5, 0.42), pad=0.50, zamuti=0, kontrast=0.60),
    "DSC4546": dict(izlaz="foto-DSC4546.jpg", vel=(2160, 1680), kadar=(0.43, 0.70, 1.12), ev_igrac=0.55, ev_sala=-0.25, boja_sala=0.50, fokus=(0.5, 0.45), pad=0.50, zamuti=0, kontrast=0.62),
}


def zamagli(a, s):
    return cv2.GaussianBlur(a, (0, 0), s)


def u_lab(x):
    return cv2.cvtColor(x.astype(np.float32).clip(0, 1), cv2.COLOR_RGB2LAB)


def iz_lab(x):
    return cv2.cvtColor(x.astype(np.float32), cv2.COLOR_LAB2RGB)


def meka_svjetla(l, prag):
    """Jaka svjetla se savijaju umjesto da izgore."""
    return np.where(l > prag, prag + (1 - prag) * (1 - np.exp(-(l - prag) / (1 - prag))), l)


def razvij(put, vel, kadar):
    with rawpy.imread(put) as r:
        a = r.postprocess(use_camera_wb=True, no_auto_bright=True, output_bps=16, gamma=(1, 1), fbdd_noise_reduction=rawpy.FBDDNoiseReductionMode.Light)
    (w, h), (cx, cy, zum) = vel, kadar
    ih, iw = a.shape[:2]
    k = min(iw / w, ih / h) / zum
    kw, kh = int(w * k), int(h * k)
    x = int(min(max(cx * iw - kw / 2, 0), iw - kw))
    y = int(min(max(cy * ih - kh / 2, 0), ih - kh))
    return cv2.resize(a[y:y + kh, x:x + kw].astype(np.float32) / 65535, (w, h), interpolation=cv2.INTER_AREA).clip(0, 1)


def uredi(f, m, ev_igrac, ev_sala, boja_sala, fokus, pad, zamuti, kontrast):
    h, w = f.shape[:2]

    # Bijela tačka sa zida i greda, pa ista polazna svjetlina za sve fotografije.
    y = f @ LUM
    c = f[(y > np.percentile(y, 75)) & (y < np.percentile(y, 96))].mean(0)
    f = f * (c @ LUM / c)
    f = f / np.median(f @ LUM) * 0.17
    m = zamagli(m, 2.2)[..., None]

    # Sala: tamnija prema ivicama, manje žute, bez zelenog odsjaja s poda.
    s = f
    if zamuti:
        n = zamagli(1 - m[..., 0], zamuti)[..., None]
        u = np.clip(n * 3, 0, 1)
        s = zamagli(f * (1 - m), zamuti) / np.maximum(n, 1e-3) * u + f * (1 - u)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.hypot(xx / w - fokus[0], (yy / h - fokus[1]) * h / w)
    svjetlo = (1 - pad) + pad * np.exp(-(d / 0.55) ** 2)
    L = u_lab(meka_svjetla(s * 2 ** ev_sala * svjetlo[..., None], 0.5) ** (1 / 2.2))
    L[..., 0] = cv2.bilateralFilter(L[..., 0], 5, 4, 2)
    L[..., 1:] = zamagli(L[..., 1:], 6)
    L[..., 1] = np.where(L[..., 1] < 0, L[..., 1] * 0.15, L[..., 1] * boja_sala)
    L[..., 2] *= boja_sala
    s = iz_lab(L)

    # Igrači: svjetliji, čistiji, malo jasniji.
    L = u_lab(meka_svjetla(f * 2 ** ev_igrac, 0.45) ** (1 / 2.2))
    l = cv2.bilateralFilter(L[..., 0], 5, 4, 2)
    L[..., 0] = (l + 0.18 * (l - zamagli(l, 45)) + 0.5 * (l - zamagli(l, 1.6))).clip(0, 100)
    L[..., 1:] = zamagli(L[..., 1:], 4) * 0.92
    a = (s * (1 - m) + iz_lab(L) * m).clip(0, 1)

    # Zajednički ton: kontrast, hladnije sjene, topla svjetla, sjaj oko prozora, podignuta crna, zrno.
    a = a * (1 - kontrast) + a * a * (3 - 2 * a) * kontrast
    y = a @ LUM
    L = u_lab(a)
    L[..., 1] += (1 - y) ** 2 * 1.0
    L[..., 2] += y ** 2 * 1.6 - (1 - y) ** 2 * 2.1
    a = iz_lab(L)
    a = a + zamagli(np.clip((y - 0.78) / 0.22, 0, 1), 22)[..., None] * np.array([0.045, 0.018, 0.0], np.float32)
    a = 0.030 + a * 0.945
    z = zamagli(np.random.default_rng(4).normal(0, 1, (h, w)).astype(np.float32), 0.9)
    a = a + (z / z.std() * 0.015 * (0.45 + 2.2 * np.clip(y * (1 - y), 0, 0.25)))[..., None]
    return a.clip(0, 1)


if __name__ == "__main__":
    folder, *koje = sys.argv[1:]
    for ime in koje or SLIKE:
        o = dict(SLIKE[ime])
        izlaz, vel, kadar = o.pop("izlaz"), o.pop("vel"), o.pop("kadar")
        maska = cv2.imread(f"{OVDJE}/maske/{ime}.png", cv2.IMREAD_GRAYSCALE).astype(np.float32) / 255
        a = uredi(razvij(f"{folder}/_{ime}.NEF", vel, kadar), maska, **o)
        cv2.imwrite(f"{OVDJE}/{izlaz}", (a[..., ::-1] * 255).round().astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 93])
        print(izlaz)

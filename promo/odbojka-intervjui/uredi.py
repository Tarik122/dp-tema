"""Uređivanje fotografija s turnira iz RAW originala.

Radi u punoj rezoluciji fotoaparata: prvo čisti šum, pa odvojeno uređuje igrače i salu (maske/ pokazuje gdje su
igrači), pa svemu daje blagi filmski ton i sitno zrno. Puna veličina ide u clanak/, umanjena (3240 px) na slajdove.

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
    "DSC4707": dict(izlaz="foto-naslovna.jpg", clanak="3-skok-prema-lopti.jpg", omjer=(3, 4), kadar=(0.5, 0.0, 1.0), ev_igrac=0.42, ev_sala=-0.30, boja_sala=0.52, fokus=(0.55, 0.33), pad=0.55, zamuti=4, kontrast=0.68),
    "DSC4689": dict(izlaz="foto-DSC4689.jpg", clanak="2-blok-na-mrezi.jpg", omjer=(9, 7), kadar=(0.49, 0.748, 1.42), ev_igrac=0.50, ev_sala=-0.05, boja_sala=0.50, fokus=(0.5, 0.42), pad=0.50, zamuti=0, kontrast=0.60),
    "DSC4546": dict(izlaz="foto-DSC4546.jpg", clanak="1-istaknuta-slika.jpg", omjer=(9, 7), kadar=(0.43, 0.70, 1.12), ev_igrac=0.55, ev_sala=-0.25, boja_sala=0.50, fokus=(0.5, 0.45), pad=0.50, zamuti=0, kontrast=0.62),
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


def razvij(put, omjer, kadar):
    """Kadar iz RAW-a u izvornoj rezoluciji, linearno."""
    with rawpy.imread(put) as r:
        a = r.postprocess(use_camera_wb=True, no_auto_bright=True, output_bps=16, gamma=(1, 1), demosaic_algorithm=rawpy.DemosaicAlgorithm.DCB, dcb_enhance=True)
    (w, h), (cx, cy, zum) = omjer, kadar
    ih, iw = a.shape[:2]
    k = min(iw / w, ih / h) / zum
    kw, kh = int(w * k), int(h * k)
    x = int(min(max(cx * iw - kw / 2, 0), iw - kw))
    y = int(min(max(cy * ih - kh / 2, 0), ih - kh))
    return a[y:y + kh, x:x + kw].astype(np.float32) / 65535


def ocisti(f, jacina):
    """Šum: svjetlina po sličnim dijelovima slike (NLM), boja jače zamagljena. Ulaz i izlaz su linearni."""
    f = f / np.median(f @ LUM) * 0.2
    L = u_lab((f / (1 + f * 0.4)).clip(0, 1) ** (1 / 2.2))
    l = (L[..., 0] / 100 * 65535).clip(0, 65535).astype(np.uint16)
    d = cv2.fastNlMeansDenoising(l, h=np.array([jacina * 655.35], np.float32), templateWindowSize=5, searchWindowSize=17, normType=cv2.NORM_L1)
    L[..., 0] = d.astype(np.float32) / 655.35 * 0.88 + L[..., 0] * 0.12
    for c in (1, 2):
        L[..., c] = cv2.bilateralFilter(zamagli(L[..., c], 3), 9, 8, 6)
    g = iz_lab(L).clip(0, 1) ** 2.2
    return g / (1 - 0.4 * g)


def uredi(f, m, ev_igrac, ev_sala, boja_sala, fokus, pad, zamuti, kontrast):
    h, w = f.shape[:2]
    r = w / 2160  # zamućenja su mjerena na 2160 px

    # Bijela tačka sa zida i greda, pa ista polazna svjetlina za sve fotografije.
    y = f @ LUM
    c = f[(y > np.percentile(y, 75)) & (y < np.percentile(y, 96))].mean(0)
    f = f * (c @ LUM / c)
    f = f / np.median(f @ LUM) * 0.17
    m = zamagli(m, 2.2 * r)[..., None]

    # Sala: tamnija prema ivicama, manje žute, bez zelenog odsjaja s poda.
    s = f
    if zamuti:
        n = zamagli(1 - m[..., 0], zamuti * r)[..., None]
        u = np.clip(n * 3, 0, 1)
        s = zamagli(f * (1 - m), zamuti * r) / np.maximum(n, 1e-3) * u + f * (1 - u)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.hypot(xx / w - fokus[0], (yy / h - fokus[1]) * h / w)
    svjetlo = (1 - pad) + pad * np.exp(-(d / 0.55) ** 2)
    L = u_lab(meka_svjetla(s * 2 ** ev_sala * svjetlo[..., None], 0.5) ** (1 / 2.2))
    L[..., 1] = np.where(L[..., 1] < 0, L[..., 1] * 0.15, L[..., 1] * boja_sala)
    L[..., 2] *= boja_sala
    s = iz_lab(L)

    # Igrači: svjetliji, čistiji, malo jasniji.
    L = u_lab(meka_svjetla(f * 2 ** ev_igrac, 0.45) ** (1 / 2.2))
    l = L[..., 0].copy()
    L[..., 0] = (l + 0.18 * (l - zamagli(l, 45 * r)) + 0.6 * (l - zamagli(l, 1.5 * r))).clip(0, 100)
    L[..., 1:] *= 0.92
    a = (s * (1 - m) + iz_lab(L) * m).clip(0, 1)

    # Zajednički ton: kontrast, hladnije sjene, topla svjetla, sjaj oko prozora, podignuta crna, zrno.
    a = a * (1 - kontrast) + a * a * (3 - 2 * a) * kontrast
    y = a @ LUM
    L = u_lab(a)
    L[..., 1] += (1 - y) ** 2 * 1.0
    L[..., 2] += y ** 2 * 1.6 - (1 - y) ** 2 * 2.1
    a = iz_lab(L)
    a = a + zamagli(np.clip((y - 0.78) / 0.22, 0, 1), 22 * r)[..., None] * np.array([0.045, 0.018, 0.0], np.float32)
    a = 0.030 + a * 0.945
    z = zamagli(np.random.default_rng(4).normal(0, 1, (h, w)).astype(np.float32), 0.8 * r)
    a = a + (z / z.std() * 0.009 * (0.45 + 2.2 * np.clip(y * (1 - y), 0, 0.25)))[..., None]
    return a.clip(0, 1)


if __name__ == "__main__":
    folder, *koje = sys.argv[1:]
    for ime in koje or SLIKE:
        o = dict(SLIKE[ime])
        izlaz, clanak, omjer, kadar = (o.pop(k) for k in ("izlaz", "clanak", "omjer", "kadar"))
        f = ocisti(razvij(f"{folder}/_{ime}.NEF", omjer, kadar), 4.5)
        h, w = f.shape[:2]
        maska = cv2.imread(f"{OVDJE}/maske/{ime}.png", cv2.IMREAD_GRAYSCALE).astype(np.float32) / 255
        a = uredi(f, cv2.resize(maska, (w, h), interpolation=cv2.INTER_CUBIC).clip(0, 1), **o)
        a = (a[..., ::-1] * 255).round().astype(np.uint8)
        q = [cv2.IMWRITE_JPEG_QUALITY, 95, cv2.IMWRITE_JPEG_SAMPLING_FACTOR, cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444]
        cv2.imwrite(f"{OVDJE}/clanak/{clanak}", a, q)
        cv2.imwrite(f"{OVDJE}/{izlaz}", cv2.resize(a, (3240, round(3240 * h / w)), interpolation=cv2.INTER_AREA if w > 3240 else cv2.INTER_CUBIC), q)
        print(clanak, (w, h))

"""Blagi filmski izgled za fotografije s turnira: posvijetli, toplija svjetla, mekše sjene, sitno zrno.

python3 promo/odbojka-intervjui/film.py ULAZ IZLAZ SIRINA VISINA [cx cy zum] [svjetlina]
SIRINA i VISINA su u pikselima gotovog slajda (2x). cx, cy: središte kadra (0-1). zum: 1 = najširi kadar.
"""
import sys
import numpy as np
from PIL import Image, ImageOps

LUM = np.array([0.2126, 0.7152, 0.0722])


def blur(a, r):
    """Gaussovo zamućenje s decimalama (Pillow ga za takve slike nema)."""
    n = int(3 * r) + 1
    j = np.exp(-0.5 * (np.arange(-n, n + 1) / r) ** 2)
    j /= j.sum()
    for osa in (0, 1):
        rub = np.pad(a, [(n, n) if i == osa else (0, 0) for i in range(3)], mode="edge")
        d = a.shape[osa]
        a = sum(t * rub.take(range(i, i + d), axis=osa) for i, t in enumerate(j))
    return a


def film(ulaz, izlaz, w, h, cx=0.5, cy=0.5, zum=1.0, cilj=0.50):
    im = ImageOps.exif_transpose(Image.open(ulaz)).convert("RGB")
    iw, ih = im.size
    k = min(iw / w, ih / h) / zum
    kw, kh = w * k, h * k
    x = min(max(cx * iw - kw / 2, 0), iw - kw)
    y = min(max(cy * ih - kh / 2, 0), ih - kh)
    im = im.resize((w, h), Image.LANCZOS, box=(x, y, x + kw, y + kh))
    a = np.asarray(im).astype(np.float64) / 255

    # Ekspozicija: srednji ton na isto mjesto, svjetla se meko savijaju umjesto da izgore.
    lin = a ** 2.2

    # Bijela: zidovi i svjetla u sali vuku na zeleno ili plavo, pa se djelimično vraćaju na neutralno.
    y_ = lin @ LUM
    svijetlo = lin[(y_ > np.percentile(y_, 75)) & (y_ < np.percentile(y_, 97))].mean(0)
    lin = lin * (svijetlo @ LUM / np.maximum(svijetlo, 1e-4)) ** 0.6

    med = np.median(lin @ LUM)
    ev = np.clip((cilj ** 2.2) / max(med, 1e-4), 0.8, 5.0)
    lin = lin * ev
    prag = 0.55
    lin = np.where(lin > prag, prag + (1 - prag) * (1 - np.exp(-(lin - prag) / (1 - prag))), lin)
    a = np.clip(lin, 0, 1) ** (1 / 2.2)

    # Blagi kontrast (S-krivulja), pa podignuta crna i spuštena bijela.
    s = a * a * (3 - 2 * a)
    a = a * 0.65 + s * 0.35
    a = 0.040 + a * 0.925

    # Malo manje boje; tople svijetle zone, hladnije sjene.
    y_ = (a @ LUM)[..., None]
    a = y_ + (a - y_) * 0.88
    a += (1 - y_) ** 2 * np.array([-0.010, 0.004, 0.012]) + y_ ** 2 * np.array([0.026, 0.008, -0.028])

    # Crvenkasti sjaj oko jakih svjetala, kao na pravom filmu.
    jako = np.clip((y_ - 0.80) / 0.2, 0, 1)
    a += blur(jako, w / 110) * np.array([0.045, 0.014, 0.0])

    # Zrno: jače u srednjim tonovima.
    r = np.random.default_rng(4)
    z = blur(r.normal(0, 1, (h, w, 1)), 0.9)
    z /= z.std()
    y_ = (a @ LUM)[..., None]
    a += z * 0.017 * (0.45 + 2.2 * np.clip(y_ * (1 - y_), 0, 0.25))

    Image.fromarray((np.clip(a, 0, 1) * 255).round().astype(np.uint8)).save(izlaz, quality=90, subsampling=0)


if __name__ == "__main__":
    u, i, w, h, *o = sys.argv[1:]
    film(u, i, int(w), int(h), *map(float, o))

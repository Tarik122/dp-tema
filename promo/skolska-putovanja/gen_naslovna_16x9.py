# Pravi naslovna-16x9.html: ilustracija iznutra (redovi sjedišta s leđa) u tri sloja dubine.
def seat(cx, w, top, body, cover, cover_h, r, extra=''):
    x = cx - w / 2
    return (f'<path d="M{x} 1200 V{top+r} a{r} {r} 0 0 1 {r} -{r} h{w-2*r} a{r} {r} 0 0 1 {r} {r} V1200z" fill="{body}"/>'
            f'<path d="M{x} {top+cover_h} V{top+r} a{r} {r} 0 0 1 {r} -{r} h{w-2*r} a{r} {r} 0 0 1 {r} {r} V{top+cover_h}z" fill="{cover}"/>' + extra)
def head(cx, cy, r, c):
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{r}" ry="{r*1.06:.1f}" fill="{c}"/>'

# --- daleki sloj: šipka s ručkama + dva reda sjedišta (zamućeno) ---
far = ['<rect x="-20" y="96" width="1960" height="14" rx="7" fill="#d9d3ea" opacity=".75"/>']
for i, x in enumerate(range(90, 1920, 215)):
    sway = (-6, 4, -2, 7, -5, 3, -7, 5, -3)[i % 9]
    far.append(f'<g transform="rotate({sway} {x} 110)"><line x1="{x}" y1="110" x2="{x}" y2="150" stroke="#d9d3ea" stroke-width="8" opacity=".75"/>'
               f'<rect x="{x-27}" y="146" width="54" height="96" rx="27" fill="none" stroke="#e9e6f2" stroke-width="10" opacity=".8"/></g>')
tonesA = ['#6f6690', '#7a7194', '#675e88']
for k in range(-5, 6):
    far.append(head(960 + 180 * k + (k % 3) * 4 - 4, 316, 40, tonesA[k % 3]))
for k in range(-5, 6):
    far.append(seat(960 + 180 * k, 150, 330, '#45386a', '#a69fbd', 56, 30))
tonesB = ['#7a7194', '#867da0', '#70678c', '#8a82a6']
for k in range(-4, 5):
    far.append(head(960 + 230 * k + (k % 2) * 6 - 3, 400, 52, tonesB[k % 4]))
for k in range(-4, 5):
    far.append(seat(960 + 230 * k, 200, 420, '#4a3d6e', '#b9b3cc', 72, 38))

# --- srednji sloj (oštar): red sa praznim sjedištem u sredini ---
mid = []
centers = [220, 590, 960, 1330, 1700]
tones = ['#a8a1bb', '#c9c4d8', None, '#b7b1c9', '#a8a1bb']
dx = [-8, 10, 0, -6, 12]; dy = [6, -8, 0, 10, -4]; rr = [80, 84, 0, 78, 82]
TOP = 610
for c, t, a, b, r in zip(centers, tones, dx, dy, rr):
    if t: mid.append(head(c + a, TOP - 20 + b, r, t))
for c, t in zip(centers, tones):
    x = c - 165
    detail = (f'<rect x="{x}" y="{TOP+98}" width="330" height="6" fill="#4d4073"/>'                       # šav ispod navlake
              f'<rect x="{x+44}" y="{TOP+290}" width="242" height="150" rx="28" fill="#50437a"/>'          # džep na naslonu
              f'<rect x="{x+44}" y="{TOP+290}" width="242" height="10" rx="5" fill="#6a5c92"/>')
    mid.append(seat(c, 330, TOP, '#5a4c82', '#ffffff' if t is None else '#e9e6f2', 98, 66, detail))

# --- bliski sloj (jako zamućen): samo uz ivice kadra ---
near = []
for c, col in ((40, '#a8a1bb'), (1890, '#c9c4d8')):
    near.append(head(c, 800, 130, col))
for c in (40, 1890):
    near.append(seat(c, 600, 840, '#5a4c82', '#e9e6f2', 130, 90))

def svg(cls, items):
    return f'\t<svg class="{cls}" viewBox="0 0 1920 1080" aria-hidden="true">\n\t\t' + '\n\t\t'.join(items) + '\n\t</svg>'

html = f'''<!doctype html>
<html lang="bs">
<head>
<meta charset="utf-8">
<title>DP: Moraju li školska putovanja biti tako skupa? (naslovna 16:9)</title>
<!--
	Naslovna slika 16:9 (bez teksta) za članak Eme Kamber o cijenama školskih putovanja, za sajt.
	Kao i web naslovna članka o e-mailovima, ovo nije Instagram naslovna u širem kadru: ilustracija je cijeli kadar.
	Pogled iznutra: redovi sjedišta s leđa, tri sloja dubine (zamućen daleki red s ručkama, oštar srednji red,
	jako zamućena sjedišta uz ivice). Jedino oštro prazno sjedište je tačno u sredini, pa radi i u izrezima
	3:2 i kvadrat koje pravi tema. Nema poda ni podnožja.
	Ovaj fajl pravi gen_naslovna_16x9.py; render-16x9.mjs pravi skolska-putovanja-16x9.png (3840×2160).
-->
<style>
* {{ box-sizing: border-box; margin: 0; }}
body {{ background: #777; }}
.slide {{ position: relative; overflow: hidden; width: 1920px; height: 1080px; background: #402f65; }}
.slide svg {{ position: absolute; inset: 0; width: 1920px; height: 1080px; }}
.daleko {{ filter: blur(4px); }}
.sredina {{ filter: drop-shadow(0 -10px 34px rgba(16, 8, 36, .55)); }}
.blizu {{ filter: blur(11px); }}
</style>
</head>
<body>
<section class="slide">
{svg('daleko', far)}
{svg('sredina', mid)}
{svg('blizu', near)}
</section>
</body>
</html>
'''
open('naslovna-16x9.html', 'w', encoding='utf-8').write(html)

# Pravi promo/skolska-putovanja/dizajn.html (4 slajda). Autobus je jedna panorama preko slajdova 1 i 2.
import sys
out = sys.argv[1]
WIN_Y, WIN_H, WIN_W = 80, 180, 210
WINDOWS = [222, 448, 674, 900, 1126, 1352]
EMPTY = 448
TONES = {222: '#a8a1bb', 674: '#c9c4d8', 900: '#a8a1bb', 1126: '#c9c4d8', 1352: '#a8a1bb'}

def seat(x, y):
    return (f'<rect x="{x+118}" y="{y+46}" width="66" height="170" rx="18" fill="#5a4c82"/>'
            f'<path d="M{x+118} {y+90} v-26 a18 18 0 0 1 18 -18 h30 a18 18 0 0 1 18 18 v26z" fill="#e9e6f2"/>')
def person(x, y, c):
    return (f'<rect x="{x+44}" y="{y+120}" width="106" height="130" rx="48" fill="{c}"/>'
            f'<circle cx="{x+92}" cy="{y+86}" r="31" fill="{c}"/>')

def bus(vx, sid):
    clips = '\n'.join(f'\t\t\t\t<rect x="{x}" y="{WIN_Y}" width="{WIN_W}" height="{WIN_H}" rx="18"/>' for x in WINDOWS)
    glass = '\n'.join(f'\t\t\t<rect x="{x}" y="{WIN_Y}" width="{WIN_W}" height="{WIN_H}" rx="18"/>' for x in WINDOWS)
    inside = []
    for x in WINDOWS:
        inside.append('\t\t\t' + seat(x, WIN_Y) + (person(x, WIN_Y, TONES[x]) if x != EMPTY else ''))
    inside = '\n'.join(inside)
    return f'''	<svg class="autobus" viewBox="{vx} 0 1080 470" aria-hidden="true">
		<defs>
			<clipPath id="prozori{sid}">
{clips}
			</clipPath>
			<clipPath id="karoserija{sid}"><rect x="40" y="40" width="1560" height="370" rx="60"/></clipPath>
		</defs>
		<g clip-path="url(#karoserija{sid})">
			<rect x="40" y="40" width="1560" height="370" fill="#ffffff"/>
			<rect x="40" y="330" width="1560" height="80" fill="#e2deed"/>
			<rect x="40" y="290" width="1560" height="14" fill="#e2deed"/>
		</g>
		<rect x="66" y="80" width="134" height="200" rx="22" fill="#4a3d6e"/>
		<g fill="#4a3d6e">
{glass}
		</g>
		<g clip-path="url(#prozori{sid})">
{inside}
		</g>
		<circle cx="300" cy="406" r="78" fill="#402f65"/>
		<circle cx="1300" cy="406" r="78" fill="#402f65"/>
		<circle cx="300" cy="406" r="64" fill="#141414"/>
		<circle cx="1300" cy="406" r="64" fill="#141414"/>
		<circle cx="300" cy="406" r="24" fill="#a8a1bb"/>
		<circle cx="1300" cy="406" r="24" fill="#a8a1bb"/>
	</svg>'''

def karta():
    return """	<!-- Karta za putovanje: grad, sajam i cijena iz članka; polje za ime učenika je prazno (onaj ko fali) -->
	<div class="karta">
		<div class="k-rupa" style="top: -24px"></div>
		<div class="k-rupa" style="bottom: -24px"></div>
		<div class="k-linija"></div>
		<div class="k-glavni">
			<div class="k-put">Putovanje u Zagreb</div>
			<div class="k-sajam">Međunarodni sajam knjiga Interliber</div>
		</div>
		<div class="k-ime"><span>Ime učenika</span><i></i></div>
		<div class="k-cijena"><span>cijena</span><b>475 KM</b></div>
	</div>"""

FOOT = '''	<div class="podnozje"></div>
	<p class="pise">Piše: <b>Ema Kamber</b></p>
	<img class="logo" src="../../dp-objave/assets/logo-bijeli.png" alt="">'''

html = f'''<!doctype html>
<html lang="bs">
<head>
<meta charset="utf-8">
<title>DP: Moraju li školska putovanja biti ovako skupa? (Mišljenje)</title>
<!--
	Karusel od 4 slajda za tekst Eme Kamber o cijenama školskih putovanja (Mišljenje), 1080×1440.
	Isti sistem kao karusel „Treba li nam bolja organizacija e-mailova?“: pod na 1250 px, tamno podnožje s potpisom i logom.
	1) naslovna: autobus izbliza, u srednjem prozoru prazno sjedište
	2) autobus se nastavlja s naslovne (jedna panorama preko dva slajda); podebljana rečenica i tekst iz članka
	3) cijene: stupci 475 KM i 350 KM na podu, tekst iz članka
	4) poziv na cijeli tekst; karta za putovanje oslonjena na pod; polje za ime je prazno (onaj ko fali)
	Ovaj fajl pravi skripta gen_putovanja.py. render.mjs pravi skolska-putovanja-1.png … -4.png (2x).
-->
<style>
@font-face {{ font-family: "Lato"; font-weight: 400; src: url("../../dp-objave/assets/fonts/lato-400.woff2") format("woff2"); }}
@font-face {{ font-family: "Lato"; font-weight: 700; src: url("../../dp-objave/assets/fonts/lato-700.woff2") format("woff2"); }}

* {{ box-sizing: border-box; margin: 0; }}
body {{ background: #777; font-family: "Lato", sans-serif; color: #fff; padding: 40px; display: flex; flex-direction: column; gap: 40px; }}
.slide {{ position: relative; overflow: hidden; width: 1080px; height: 1440px; background: #402f65; }}

.gore {{ position: absolute; left: 96px; right: 96px; top: 104px; }}
.oznaka {{ display: inline-block; padding: 0 0.45em; height: 1.45em; line-height: 1.45em; font-size: 38px; font-weight: 700; color: #fff; background: #141414; }}
.naslov {{ margin-top: 28px; font-size: 90px; font-weight: 700; line-height: 1.03; letter-spacing: -0.022em; }}
.dek {{ margin-top: 26px; font-size: 38px; line-height: 1.3; color: rgba(255, 255, 255, .8); text-wrap: pretty; }}

.autobus {{ position: absolute; left: 0; top: 780px; width: 1080px; height: 470px; }}
.podnozje {{ position: absolute; left: 0; right: 0; top: 1250px; bottom: 0; background: #35275a; }}
.podnozje::before {{ content: ""; position: absolute; left: 0; right: 0; top: -1px; height: 2px; background: rgba(255, 255, 255, .34); }}
.karta {{ position: absolute; left: 96px; bottom: 190px; width: 888px; height: 400px; background: #fff; border-radius: 30px; color: #141414;
	transform: rotate(-3deg); transform-origin: 0 100%; box-shadow: 0 30px 70px rgba(16, 8, 36, .45), 0 4px 12px rgba(16, 8, 36, .28); }}
.k-rupa {{ position: absolute; left: 616px; width: 48px; height: 48px; border-radius: 50%; background: #402f65; }}
.k-linija {{ position: absolute; left: 638px; top: 28px; bottom: 28px; border-left: 4px dashed rgba(20, 20, 20, .22); }}
.k-glavni {{ position: absolute; left: 56px; top: 56px; width: 530px; }}
.k-put {{ font-size: 52px; font-weight: 700; letter-spacing: -0.02em; line-height: 1.05; }}
.k-sajam {{ margin-top: 16px; font-size: 32px; line-height: 1.25; color: rgba(20, 20, 20, .62); text-wrap: balance; }}
.k-ime {{ position: absolute; left: 56px; bottom: 56px; width: 500px; }}
.k-ime span {{ display: block; font-size: 26px; color: rgba(20, 20, 20, .5); }}
.k-ime i {{ display: block; margin-top: 34px; border-bottom: 3px solid rgba(20, 20, 20, .28); }}
.k-cijena {{ position: absolute; left: 664px; right: 0; top: 0; bottom: 0; display: flex; flex-direction: column; justify-content: center; align-items: center; }}
.k-cijena span {{ font-size: 26px; color: rgba(20, 20, 20, .5); }}
.k-cijena b {{ margin-top: 8px; font-size: 54px; font-weight: 700; letter-spacing: -0.02em; line-height: 1; white-space: nowrap; }}
.pise {{ position: absolute; left: 96px; bottom: 90px; font-size: 30px; color: rgba(255, 255, 255, .82); }}
.pise b {{ color: #fff; font-weight: 700; }}
.logo {{ position: absolute; right: 64px; bottom: 72px; width: 100px; }}

/* slajdovi 2–4 */
.blok {{ position: absolute; left: 96px; right: 96px; top: 150px; }}
.veliki {{ font-size: 70px; font-weight: 700; line-height: 1.06; letter-spacing: -0.022em; text-wrap: balance; }}
.sitno {{ margin-top: 30px; font-size: 40px; line-height: 1.3; color: rgba(255, 255, 255, .72); text-wrap: pretty; }}
.sitno b {{ color: #fff; font-weight: 700; }}
.tekst {{ margin-top: 44px; font-size: 44px; line-height: 1.34; color: rgba(255, 255, 255, .84); text-wrap: pretty; }}

/* 3: stupci na podu */
.stub {{ position: absolute; bottom: 190px; width: 300px; border-radius: 26px 26px 0 0; padding: 34px 32px 0; color: #141414; }}
.stub .iznos {{ font-size: 66px; font-weight: 700; letter-spacing: -0.02em; line-height: 1; }}
.stub .opis {{ margin-top: 14px; font-size: 28px; line-height: 1.3; color: rgba(20, 20, 20, .66); }}
</style>
</head>
<body>

<!-- 1: naslovna -->
<section class="slide">
	<div class="gore">
		<span class="oznaka">Mišljenje</span>
		<h1 class="naslov">Moraju li školska<br>putovanja biti<br>ovako skupa?</h1>
		<p class="dek">O putovanju u&nbsp;Zagreb, cijeni maturalne ekskurzije i&nbsp;učenicima koji zbog novca ostaju kod kuće.</p>
	</div>
{bus(0, 'A')}
{FOOT}
</section>

<!-- 2: autobus se nastavlja; podebljana rečenica + tekst -->
<section class="slide">
	<div class="blok">
		<p class="veliki">Nijedno dijete ne bi smjelo snositi posljedice finansijskih okolnosti svoje porodice.</p>
		<p class="tekst">Školska putovanja, izleti i ekskurzije su prilika da se učenici spoje, a ne rastave.</p>
	</div>
{bus(1080, 'B')}
{FOOT}
</section>

<!-- 3: cijene -->
<section class="slide">
	<div class="blok">
		<p class="veliki" style="font-size: 64px">Iste aktivnosti bilo je moguće realizovati po cijeni od 350&nbsp;KM po učeniku.</p>
		<p class="sitno" style="font-size: 36px">Cijena putovanja u Zagreb, povodom Međunarodnog sajma knjiga Interliber, iznosila je 475&nbsp;KM po učeniku.</p>
	</div>
	<div class="stub" style="left: 96px; height: 600px; background: #ffffff">
		<div class="iznos">475 KM</div>
		<div class="opis">cijena po učeniku</div>
	</div>
	<div class="stub" style="left: 432px; height: 442px; background: #a8a1bb">
		<div class="iznos">350 KM</div>
		<div class="opis">prema istraživanju autora</div>
	</div>
{FOOT}
</section>

<!-- 4: poziv na cijeli tekst -->
<section class="slide">
	<div class="blok">
		<p class="veliki">Cijeli tekst je objavljen na stranici Druge perspektive</p>
		<p class="sitno"><b>drugaperspektiva.org,</b> u rubrici Mišljenje</p>
	</div>
{karta()}
{FOOT}
</section>

<script>
/* Jednoslovne riječi (i, u, o, a, s, k, v, z) vezane za sljedeću riječ. */
(function () {{
	var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
	var n;
	while ((n = walker.nextNode())) {{
		if (n.parentNode.closest('script, style')) continue;
		n.nodeValue = n.nodeValue.replace(/(?<=^|[\\s\\u00a0])([aiouskvzAIOUSKVZ]) +/g, '$1\\u00a0');
	}}
}})();
</script>
</body>
</html>
'''
open(out, 'w', encoding='utf-8').write(html)

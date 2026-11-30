# Pravi naslovna-16x9.html: autobus s Instagram naslovne, dotjeran za sajt (ravna ilustracija, bez zamućenja).
S = 1.7                        # uvećanje (jedinice crteža -> px)
TX, TY = 20, 37                # pomak tako da je prazan prozor tačno u sredini kadra, a točkovi na podu (y = 860)
FLOOR = 860
WIN_X = [222 + 226 * k for k in range(5)]   # prozori; k = 1 je prazan
TONE_L, TONE_M = '#c9c4d8', '#a8a1bb'

def seat():
    return ('<rect x="118" y="46" width="66" height="170" rx="18" fill="#5a4c82"/>'
            '<path d="M118 90 v-26 a18 18 0 0 1 18 -18 h30 a18 18 0 0 1 18 18 v26z" fill="#e9e6f2"/>')

def body(tone, dx=0, dy=0):
    return f'<rect x="{44+dx}" y="{120+dy}" width="106" height="130" rx="48" fill="{tone}"/>'

def person(kind, tone, dx=0, dy=0):
    if kind == 'slusalice':      # slušalice
        return (body(tone, dx, dy) + f'<circle cx="{92+dx}" cy="{86+dy}" r="31" fill="{tone}"/>'
                f'<path d="M{62+dx} {86+dy} a30 30 0 0 1 60 0" fill="none" stroke="#141414" stroke-width="7" stroke-linecap="round"/>'
                f'<rect x="{57+dx}" y="{80+dy}" width="11" height="24" rx="5" fill="#141414"/>'
                f'<rect x="{116+dx}" y="{80+dy}" width="11" height="24" rx="5" fill="#141414"/>')
    if kind == 'kapa':           # kapa s vizirom
        return (body(tone, dx, dy) + f'<circle cx="{92+dx}" cy="{86+dy}" r="31" fill="{tone}"/>'
                f'<path d="M{61+dx} {82+dy} a31 31 0 0 1 62 0z" fill="#141414"/>'
                f'<rect x="{100+dx}" y="{78+dy}" width="34" height="9" rx="4.5" fill="#141414"/>')
    return body(tone, dx, dy) + f'<circle cx="{92+dx}" cy="{86+dy}" r="31" fill="{tone}"/>'

PEOPLE = [('slusalice', TONE_L, -8, 4), None, ('kapa', TONE_M, 4, 6), ('obican', TONE_L, 8, -6), ('obican', TONE_M, -4, 2)]

wins = []
for x, p in zip(WIN_X, PEOPLE):
    wins.append(f'<g transform="translate({x} 80)"><rect width="210" height="180" rx="18" fill="#4a3d6e"/>'
                f'<g clip-path="url(#okno)">{seat()}{person(*p) if p else ""}</g></g>')
wins = '\n\t\t\t'.join(wins)

html = f'''<!doctype html>
<html lang="bs">
<head>
<meta charset="utf-8">
<title>DP: Moraju li školska putovanja biti tako skupa? (naslovna 16:9)</title>
<!--
	Naslovna slika 16:9 (bez teksta) za članak Eme Kamber o cijenama školskih putovanja, za sajt.
	Autobus s Instagram naslovne, dotjeran: velik u kadru, prednji dio lijevo, prazan prozor tačno u sredini
	(radi u izrezima 3:2 i kvadrat koje pravi tema), ravna ilustracija bez zamućenja. Detalji: dvokrilna vrata do dna karoserije,
	ogledalo, tabla s linijom, mali narandžasti žmigavac; putnici različiti (slušalice, kapa); cesta s isprekidanom linijom.
	Ovaj fajl pravi gen_naslovna_16x9.py; render-16x9.mjs pravi skolska-putovanja-16x9.png (3840×2160).
-->
<style>
* {{ box-sizing: border-box; margin: 0; }}
body {{ background: #777; }}
.slide {{ position: relative; overflow: hidden; width: 1920px; height: 1080px; background: #402f65; }}
svg {{ position: absolute; inset: 0; width: 1920px; height: 1080px; }}
</style>
</head>
<body>
<section class="slide">
	<svg viewBox="0 0 1920 1080" aria-hidden="true">
		<defs>
			<clipPath id="okno"><rect width="210" height="180" rx="18"/></clipPath>
			<clipPath id="karoserija"><rect x="40" y="40" width="1500" height="370" rx="60"/></clipPath>
		</defs>
		<!-- cesta -->
		<rect x="0" y="{FLOOR}" width="1920" height="{1080 - FLOOR}" fill="#35275a"/>
		<rect x="0" y="{FLOOR - 1}" width="1920" height="2" fill="rgba(255,255,255,.34)"/>
		<g fill="rgba(255,255,255,.2)">
			{''.join(f'<rect x="{x}" y="972" width="150" height="7" rx="3.5"/>' for x in range(-60, 1920, 260))}
		</g>
		<!-- sjena autobusa na cesti -->
		<rect x="70" y="{FLOOR}" width="1900" height="22" rx="11" fill="#241a40" opacity=".55"/>
		<!-- autobus -->
		<g transform="translate({TX} {TY}) scale({S})">
			<g clip-path="url(#karoserija)">
				<rect x="40" y="40" width="1500" height="370" fill="#ffffff"/>
				<rect x="40" y="330" width="1500" height="80" fill="#e2deed"/>
				<rect x="40" y="290" width="1500" height="14" fill="#e2deed"/>
			</g>
			<!-- tabla s linijom -->
			<rect x="80" y="52" width="112" height="20" rx="6" fill="#4a3d6e"/>
			<rect x="92" y="59" width="30" height="6" rx="3" fill="#a8a1bb"/><rect x="130" y="59" width="46" height="6" rx="3" fill="#6f6690"/>
			<!-- dvokrilna vrata: od table do dna karoserije, staklo gore, puna ploča dolje, bez kvaka -->
			<rect x="76" y="80" width="128" height="318" rx="10" fill="none" stroke="#cfc9e0" stroke-width="3.5"/>
			<rect x="138.25" y="80" width="3.5" height="318" fill="#cfc9e0"/>
			<rect x="85" y="92" width="48" height="164" rx="12" fill="#4a3d6e"/>
			<rect x="147" y="92" width="48" height="164" rx="12" fill="#4a3d6e"/>
			<rect x="85" y="272" width="48" height="114" rx="10" fill="none" stroke="#d6d1e4" stroke-width="2.5"/>
			<rect x="147" y="272" width="48" height="114" rx="10" fill="none" stroke="#d6d1e4" stroke-width="2.5"/>
			<!-- ogledalo i žmigavac -->
			<rect x="22" y="132" width="20" height="8" rx="4" fill="#141414"/><rect x="12" y="112" width="16" height="64" rx="7" fill="#141414"/>
			<rect x="42" y="268" width="12" height="26" rx="6" fill="#ee8031"/>
			<!-- prozori s putnicima; k = 1 je prazan -->
			{wins}
			<!-- točkovi -->
			<g>
				<circle cx="300" cy="406" r="78" fill="#402f65"/><circle cx="300" cy="406" r="64" fill="#141414"/><circle cx="300" cy="406" r="24" fill="#a8a1bb"/>
				<circle cx="880" cy="406" r="78" fill="#402f65"/><circle cx="880" cy="406" r="64" fill="#141414"/><circle cx="880" cy="406" r="24" fill="#a8a1bb"/>
			</g>
		</g>
	</svg>
</section>
</body>
</html>
'''
open('naslovna-16x9.html', 'w', encoding='utf-8').write(html)

/* Naslovna slika članka za sajt (16:9), bez teksta: naslov ispisuje sam WordPress.
   Sve važno je u srednjih 1080 px, jer tema sliku reže na 3:2 i na kvadrat. */
(function () {
	var S = 1080;
	var B = '#ffffff', SV = '#ebebee', SJ = '#d5d1e0', SJ2 = '#b8b1cc', LJ = '#402f65', TAMNO = '#2c1f49';
	var N = '#ee8031', N2 = '#c9641c', N3 = '#f5a468', P = '#5271fe', P2 = '#3d59dc', T = '#141414';
	var o = [];
	function add(s) { o.push(s); }
	function r(x, y, w, h, f, rx, a) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '" rx="' + (rx || 0) + '" ' + (a || '') + '/>'; }
	function p(d, f, a) { return '<path d="' + d + '" fill="' + f + '" ' + (a || '') + '/>'; }
	function c(cx, cy, q, f, a) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + q + '" fill="' + f + '" ' + (a || '') + '/>'; }
	function el(cx, cy, rx, ry, f, a) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '" ' + (a || '') + '/>'; }
	function t(x, y, s, v, f, w, sidro) { return '<text x="' + x + '" y="' + y + '" font-family="Lato" font-weight="' + (w || 700) + '" font-size="' + v + '" letter-spacing="' + (-0.022 * v).toFixed(2) + '" text-anchor="' + (sidro || 'middle') + '" fill="' + f + '">' + s + '</text>'; }
	function g(x, y, s, k, rot) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ') scale(' + (k || 1) + ')">' + s + '</g>'; }
	function sjena(x, y, rx, f) { return el(x, y, rx, 16, f || 'rgba(20,20,20,.22)'); }

	/* ---- Traka ----
	   Tačke su [x, y, smjer u stepenima, širina, jačina]; između njih ide Hermiteova kriva. */
	var W = 184;
	function uzorci(t0) {
		var out = [], i, u;
		for (i = 0; i < t0.length - 1; i++) {
			var a = t0[i], b = t0[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
			var ka = d * (a[4] || 1), kb = d * (b[5] || b[4] || 1), ra = a[2] * Math.PI / 180, rb = b[2] * Math.PI / 180;
			for (u = (i ? 1 : 0); u <= 48; u++) {
				var q = u / 48, q2 = q * q, q3 = q2 * q;
				var h1 = 2 * q3 - 3 * q2 + 1, h2 = q3 - 2 * q2 + q, h3 = -2 * q3 + 3 * q2, h4 = q3 - q2;
				out.push([h1 * a[0] + h2 * ka * Math.cos(ra) + h3 * b[0] + h4 * kb * Math.cos(rb), h1 * a[1] + h2 * ka * Math.sin(ra) + h3 * b[1] + h4 * kb * Math.sin(rb), a[3] + (b[3] - a[3]) * (3 * q2 - 2 * q3)]);
			}
		}
		return out;
	}
	function normale(u) {
		return u.map(function (z, i) { var a = u[Math.max(0, i - 1)], b = u[Math.min(u.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; });
	}
	function linija(u, n, k) { return u.map(function (z, i) { var h = k(z[2]); return (z[0] + n[i][0] * h).toFixed(1) + ' ' + (z[1] + n[i][1] * h).toFixed(1); }); }
	function traka(u, opc) {
		opc = opc || {};
		var n = normale(u), a = linija(u, n, function (w) { return -w / 2; }), b = linija(u, n, function (w) { return w / 2; }).reverse();
		var kraj = '';
		if (opc.poderano) {                               // nazubljen kraj zadnjeg listića
			var z = u[u.length - 1], m = n[n.length - 1], zub = [0, 34, 8, 44, 16, 52, 10, 38, 4, 30, 0], i;
			for (i = 1; i < zub.length - 1; i++) { var h = -z[2] / 2 + z[2] * i / (zub.length - 1); kraj += ' L' + (z[0] + m[0] * h + m[1] * zub[i]).toFixed(1) + ' ' + (z[1] + m[1] * h - m[0] * zub[i]).toFixed(1); }
		}
		var d = 'M' + a.join(' L') + kraj + ' L' + b.join(' L') + 'Z';
		if (opc.samoOblik) return d;
		var s = opc.bezSjene ? '' : '<g transform="translate(0 16)">' + p(d, 'rgba(20,20,20,.22)') + '</g>';
		s += p(d, B);
		[-1, 1].forEach(function (z) { s += p('M' + linija(u, n, function (w) { return z * (w / 2 - w * .11); }).join(' L'), 'none', 'stroke="#e3e0ec" stroke-width="4"'); });
		/* perforacija između listića */
		var put = opc.faza || 0, korak = opc.korak || 300, i2;
		for (i2 = 1; i2 < u.length; i2++) {
			put += Math.hypot(u[i2][0] - u[i2 - 1][0], u[i2][1] - u[i2 - 1][1]);
			if (put >= korak) {
				put -= korak; var e = u[i2], f = n[i2], hh = e[2] / 2;
				s += p('M' + (e[0] - f[0] * hh) + ' ' + (e[1] - f[1] * hh) + ' L' + (e[0] + f[0] * hh) + ' ' + (e[1] + f[1] * hh), 'none', 'stroke="' + SJ2 + '" stroke-width="5" stroke-dasharray="13 11"');
			}
		}
		return s;
	}
	function T2(t0, opc) { add(traka(uzorci(t0), opc)); }

	/* ---- Boca sapuna: ista silueta puna (slajd 7) i iscrtkana (4 i 7) ---- */
	var OBLIK = 'M-104 0 C-128 0 -140 -14 -140 -38 V-262 C-140 -312 -112 -336 -66 -340 V-372 H-22 V-420 H-104 V-388 H-134 V-424 C-134 -442 -124 -452 -106 -452 H34 C46 -452 52 -446 52 -436 C52 -426 46 -420 34 -420 H22 V-372 H66 V-340 C112 -336 140 -312 140 -262 V-38 C140 -14 128 0 104 0 Z';
	function sapun(natpis) {
		return p('M-22 -372 V-420 H-104 V-388 H-134 V-424 C-134 -442 -124 -452 -106 -452 H34 C46 -452 52 -446 52 -436 C52 -426 46 -420 34 -420 H22 V-372Z', SJ2)
			+ r(-66, -376, 132, 40, SJ2, 8) + r(26, -376, 40, 40, '#9c93b6', 8)
			+ p('M-104 0 C-128 0 -140 -14 -140 -38 V-262 C-140 -318 -106 -340 -60 -340 H60 C106 -340 140 -318 140 -262 V-38 C140 -14 128 0 104 0 Z', N)
			+ p('M60 -340 C106 -340 140 -318 140 -262 V-38 C140 -14 128 0 104 0 H62 C82 -4 92 -18 92 -40 V-262 C92 -306 82 -332 60 -340Z', N2)
			+ r(-140, -236, 280, 150, B) + r(92, -236, 48, 150, SJ)
			+ p('M-112 -264 C-112 -290 -98 -306 -76 -310', 'none', 'stroke="' + N3 + '" stroke-width="12" stroke-linecap="round"')
			+ (natpis ? t(-22, -146, 'sapun', 78, LJ, 900) : '');
	}
	function crtkano(boja, deb) { return p(OBLIK, 'none', 'stroke="' + boja + '" stroke-width="' + (deb || 9) + '" stroke-dasharray="26 19" stroke-linecap="round" stroke-linejoin="round"'); }

	/* rolna: valjak s vodoravnom osom, vidi se desni kraj; (0,0) je sredina desnog kraja */
	function rolna(duz, q, obris) {
		var e = q * .34;
		if (obris) return p('M0 ' + -q + ' H' + -duz + ' A' + e + ' ' + q + ' 0 0 0 ' + -duz + ' ' + q + ' H0', 'none', obris) + el(0, 0, e, q, 'none', obris) + el(0, 0, e * .36, q * .36, 'none', obris);
		return p('M0 ' + -q + ' H' + -duz + ' A' + e + ' ' + q + ' 0 0 0 ' + -duz + ' ' + q + ' H0Z', B)
			+ p('M0 ' + q + ' H' + -duz + ' A' + e + ' ' + q + ' 0 0 1 ' + (-duz - e * .92) + ' ' + q * .4 + ' H0Z', SV)
			+ el(0, 0, e, q, SJ) + el(0, 0, e * .8, q * .8, 'none', 'stroke="' + SJ2 + '" stroke-width="3"') + el(0, 0, e * .6, q * .6, 'none', 'stroke="' + SJ2 + '" stroke-width="3"')
			+ el(0, 0, e * .42, q * .42, N) + el(0, 0, e * .31, q * .31, TAMNO);
	}

	/* uspravna rolna: papir s nje izlazi vodoravno; (0,0) je sredina dna */
	function rolnaStoji(q, v, obris) {
		var e = q * .3, tijelo = 'M' + -q + ' ' + -v + ' V0 A' + q + ' ' + e + ' 0 0 0 ' + q + ' 0 V' + -v;
		if (obris) return p(tijelo, 'none', obris) + el(0, -v, q, e, 'none', obris) + el(0, -v, q * .34, e * .34, obris.match(/stroke="([^"]+)"/)[1]);
		return p(tijelo + 'Z', B) + p('M' + q * .45 + ' ' + -v + ' V' + e * .89 + ' A' + q + ' ' + e + ' 0 0 0 ' + q + ' 0 V' + -v + 'Z', SJ)
			+ el(0, -v, q, e, SV) + el(0, -v, q, e, 'none', 'stroke="' + SJ + '" stroke-width="4"') + el(0, -v, q * .72, e * .72, 'none', 'stroke="' + SJ2 + '" stroke-width="3"')
			+ el(0, -v, q * .42, e * .42, N) + el(0, -v, q * .31, e * .31, TAMNO);
	}

	/* zid s pločicama */
	add(r(0, 0, 1920, 1080, P));
	for (var q = 0; q <= 1920; q += 160) add(r(q - 2, 0, 4, 1080, '#4a68f2'));
	for (q = 100; q <= 1080; q += 160) add(r(0, q - 2, 1920, 4, '#4a68f2'));
	T2([[-20, 740, 8, 176, 1], [600, 1006, 14, 176, 1], [1320, 1006, -14, 176, 1], [1940, 740, -8, 176, 1]], { faza: 120, korak: 270 });

	/* umivaonik iz karusela */
	var X = 0, scena = o; o = [];
	add(p('M' + (X + 400) + ' 1440 L' + (X + 430) + ' 1190 H' + (X + 650) + ' L' + (X + 680) + ' 1440Z', SV) + p('M' + (X + 590) + ' 1190 H' + (X + 650) + ' L' + (X + 680) + ' 1440 H' + (X + 600) + 'Z', SJ));
	add(p('M' + (X + 60) + ' 1010 H' + (X + 1020) + ' C' + (X + 1016) + ' 1150 ' + (X + 880) + ' 1256 ' + (X + 720) + ' 1256 H' + (X + 360) + ' C' + (X + 200) + ' 1256 ' + (X + 64) + ' 1150 ' + (X + 60) + ' 1010Z', SV));
	add(p('M' + (X + 860) + ' 1010 H' + (X + 1020) + ' C' + (X + 1016) + ' 1150 ' + (X + 880) + ' 1256 ' + (X + 720) + ' 1256 H' + (X + 560) + ' C' + (X + 740) + ' 1230 ' + (X + 852) + ' 1140 ' + (X + 860) + ' 1010Z', SJ));
	add(p('M' + (X + 230) + ' 990 V' + 780 + ' C' + (X + 230) + ' 690 ' + (X + 290) + ' 640 ' + (X + 372) + ' 640 H' + (X + 400) + ' C' + (X + 482) + ' 640 ' + (X + 530) + ' 690 ' + (X + 530) + ' 762 V820 H' + (X + 452) + ' V766 C' + (X + 452) + ' 734 ' + (X + 434) + ' 718 ' + (X + 402) + ' 718 H' + (X + 368) + ' C' + (X + 330) + ' 718 ' + (X + 312) + ' 740 ' + (X + 312) + ' 784 V990Z', SJ));
	add(r(X + 286, 780, 26, 210, SJ2) + r(X + 440, 806, 102, 32, SJ2, 10) + r(X + 206, 950, 130, 46, SJ2, 10));
	add(r(X + 100, 866, 110, 34, SJ2, 17) + r(X + 196, 852, 50, 62, SJ, 12));
	add(p('M' + (X + 491) + ' 868 C' + (X + 504) + ' 896 ' + (X + 514) + ' 908 ' + (X + 514) + ' 924 A23 23 0 0 1 ' + (X + 468) + ' 924 C' + (X + 468) + ' 908 ' + (X + 478) + ' 896 ' + (X + 491) + ' 868Z', B));
	add(r(X + 36, 984, 1008, 44, B, 22));
	var umivaonik = o.join(''); o = scena;
	add('<g transform="translate(447 -96) scale(.95)">' + umivaonik + '</g>');

	/* sapun koji postaje upitnik */
	(function () {
		var znak;
	var NS = 'http://www.w3.org/2000/svg', pa = document.createElementNS(NS, 'path');
	pa.setAttribute('d', 'M404 268 C404 160 478 92 574 92 C676 92 750 160 750 258 C750 372 590 372 590 520');
	var D = pa.getTotalLength(), i;
	function tacka(l) { var a = pa.getPointAtLength(Math.max(0, l - 1)), b = pa.getPointAtLength(Math.min(D, l + 1)), p = pa.getPointAtLength(l), d = Math.hypot(b.x - a.x, b.y - a.y); return [p.x, p.y, -(b.y - a.y) / d, (b.x - a.x) / d]; }
	var GORE = 'M-108 -52 H108 A46 46 0 0 1 154 -6 V2 A46 46 0 0 1 108 48 H-108 A46 46 0 0 1 -154 2 V-6 A46 46 0 0 1 -108 -52Z';
	var STRANA = 'M-154 0 V30 A46 46 0 0 0 -108 76 H108 A46 46 0 0 0 154 30 V0';
			var seme = 7, r = function () { seme = (seme * 16807) % 2147483647; return seme / 2147483647; }, k = [];
			for (i = 0; i < 120; i++) { var t = tacka(D * (i + r()) / 120), u = (r() - .5) * 78; k.push([t[0] + t[2] * u, t[1] + t[3] * u, 17 + r() * 25]); }
			[[480, 590, 15], [700, 560, 20], [735, 500, 11], [455, 540, 9], [520, 560, 22], [655, 588, 24], [590, 570, 40], [560, 585, 30], [625, 580, 32]].forEach(function (q) { k.push(q); });
			znak = k.map(function (q) { return '<circle cx="' + q[0] + '" cy="' + (q[1] + 9) + '" r="' + q[2] + '" fill="#b8b1cc"/>'; }).join('') + k.map(function (q) { return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + q[2] + '" fill="#fff"/>'; }).join('')
				+ k.filter(function (q, j) { return j % 4 === 0 && q[2] > 24; }).map(function (q) { return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + q[2] * .62 + '" fill="none" stroke="#d5d1e0" stroke-width="4"/>'; }).join('')
				+ '<g transform="translate(590 668) rotate(-7)"><path d="' + STRANA + 'Z" fill="#c9641c"/><path d="' + GORE + '" fill="#ee8031"/><path d="M-100 -30 H40" stroke="#f5a468" stroke-width="12" stroke-linecap="round"/><text x="0" y="28" text-anchor="middle" font-family="Lato" font-weight="900" font-size="62" letter-spacing="-1.4" fill="#c9641c">sapun</text></g>';
		add('<g transform="translate(604 74) scale(.95)">' + znak + '</g>');
	})();
	window.CRTEZ = o.join('');
})();

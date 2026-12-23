/* Jedan crtež 10800 × 1440 za slajdove 2–11. Kroz sve slajdove ide ista traka toalet-papira,
   a svaki slajd je svoja „prostorija“: druga boja DP palete i jedan veliki predmet.
   Pokreće se u pregledniku; dizajn.html ga umeće u svaki slajd s pomaknutim viewBoxom. */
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

	/* ---- Boca sapuna: ista silueta puna (slajdovi 3 i 8) i iscrtkana (5 i 8) ---- */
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

	/* ---- Pozadine ---- */
	var BOJE = [LJ, T, SV, P, LJ, LJ, SV, P, T, LJ];
	BOJE.forEach(function (b, i) { add(r(i * S, 0, S + 1, 1440, b)); });
	var X;

	/* ==== 2: rolna se odmotava, na traci stoji šampon ==== */
	T2([[120, 850, 90, 340, 1], [600, 1186, 0, 206, 1.1], [1080, 1150, -4, W, 1], [1630, 1158, 0, W, 1], [2160, 1150, 0, W, 1]], { faza: 100 });
	add(g(290, 850, rolna(400, 218)));
	add(sjena(782, 1206, 170));
	add(g(782, 1204, p('M-112 0 C-140 0 -156 -16 -156 -46 V-350 C-156 -408 -128 -434 -84 -440 H84 C128 -434 156 -408 156 -350 V-46 C156 -16 140 0 112 0 Z', P)
		+ p('M84 -440 C128 -434 156 -408 156 -350 V-46 C156 -16 140 0 112 0 H70 C92 -6 104 -22 104 -48 V-350 C104 -400 98 -428 84 -440Z', P2)
		+ r(-54, -474, 108, 38, SJ2) + r(-80, -572, 160, 104, B, 20) + p('M44 -572 H60 C72 -572 80 -564 80 -552 V-488 C80 -476 72 -468 60 -468 H44Z', SJ) + r(-80, -524, 160, 6, SJ2)
		+ r(-156, -330, 312, 206, B) + r(104, -330, 52, 206, SJ)
		+ p('M-124 -352 C-124 -384 -108 -402 -84 -406', 'none', 'stroke="#8ea2ff" stroke-width="13" stroke-linecap="round"')
		+ t(-26, -222, 'šampon', 68, P, 900) + t(-26, -170, 'protiv peruti', 38, P, 700)));

	/* ==== 3: sapun kao eksponat pod reflektorom ==== */
	X = S;
	add(p('M' + (X + 470) + ' 0 H' + (X + 610) + ' L' + (X + 930) + ' 1160 H' + (X + 150) + 'Z', 'rgba(255,255,255,.09)'));
	add(sjena(X + 540, 1164, 170));
	add(g(X + 540, 1160, sapun(true), 1.12));
	(function () {
		function stub(x) { return r(x - 58, 1182, 116, 24, SJ2, 10) + r(x - 13, 880, 26, 306, SJ2) + r(x + 3, 880, 10, 306, '#9c93b6') + c(x, 868, 30, SV) + c(x, 868, 30, 'none', 'stroke="' + SJ2 + '" stroke-width="5"'); }
		function uze(a, b, pad) { return p('M' + a + ' 896 Q' + (a + b) / 2 + ' ' + (896 + pad) + ' ' + b + ' 896', 'none', 'stroke="' + N2 + '" stroke-width="32" stroke-linecap="round"') + p('M' + a + ' 890 Q' + (a + b) / 2 + ' ' + (890 + pad) + ' ' + b + ' 890', 'none', 'stroke="' + N + '" stroke-width="22" stroke-linecap="round"'); }
		add(uze(X + 190, X + 890, 330) + stub(X + 190) + stub(X + 890));
	})();

	/* ==== 4: cijeli slajd su vrata, papir je omotan oko kvake ==== */
	X = 2 * S;
	add(r(X + 1040, 0, 40, 1440, SJ) + r(X + 1040, 0, 6, 1440, SJ2));
	T2([[X, 1150, 0, W, 1], [X + 432, 1005, -74, 150, 1.3]], { faza: 180 });
	T2([[X + 600, 985, 78, 150, 1], [X + 880, 1172, 4, W, 1.3], [X + 1081, 1146, -2, W, 1], [X + 1620, 1160, 0, W, 1], [X + 2160, 1176, 0, W, 1], [X + 2700, 1176, 0, W, 1], [X + 3240, 1168, -3, W, 1], [X + 3400, 1130, -18, W, 1]], { faza: 60 });
	(function () {
		var i, x, x0 = 352, k = r(800, 842, 150, 262, SJ2, 34) + r(912, 842, 38, 262, '#9c93b6', 19) + c(868, 1050, 17, T) + r(861, 1050, 14, 34, T, 3)
			+ p('M880 874 H330 C270 874 250 912 250 962 V980 C250 1002 298 1002 304 980 C308 968 320 964 340 964 H880Z', N)
			+ p('M880 936 H330 C296 936 284 950 276 996 C290 998 301 992 304 980 C308 968 320 964 340 964 H880Z', N2)
			+ c(876, 919, 58, N) + c(876, 919, 58, 'none', 'stroke="' + N2 + '" stroke-width="10"') + c(876, 919, 20, N3);
		for (i = 0; i < 5; i++) {
			x = x0 + i * 62;
			k += p('M' + x + ' 992 C' + (x - 14) + ' 950 ' + (x + 8) + ' 896 ' + (x + 28) + ' 850 Q' + (x + 62) + ' 836 ' + (x + 100) + ' 850 C' + (x + 80) + ' 900 ' + (x + 60) + ' 950 ' + (x + 74) + ' 992 Q' + (x + 36) + ' 1006 ' + x + ' 992Z', B)
				+ p('M' + x + ' 992 C' + (x - 14) + ' 950 ' + (x + 8) + ' 896 ' + (x + 28) + ' 850 L' + (x + 46) + ' 846 C' + (x + 24) + ' 896 ' + (x + 4) + ' 950 ' + (x + 18) + ' 997Z', SJ);
		}
		add('<g transform="translate(' + X + ' 26)">' + k + '</g>');
	})();

	/* ==== 5: veliki umivaonik i mjesto gdje bi sapun stajao ==== */
	X = 3 * S;
	add(p('M' + (X + 400) + ' 1440 L' + (X + 430) + ' 1190 H' + (X + 650) + ' L' + (X + 680) + ' 1440Z', SV) + p('M' + (X + 590) + ' 1190 H' + (X + 650) + ' L' + (X + 680) + ' 1440 H' + (X + 600) + 'Z', SJ));
	add(p('M' + (X + 60) + ' 1010 H' + (X + 1020) + ' C' + (X + 1016) + ' 1150 ' + (X + 880) + ' 1256 ' + (X + 720) + ' 1256 H' + (X + 360) + ' C' + (X + 200) + ' 1256 ' + (X + 64) + ' 1150 ' + (X + 60) + ' 1010Z', SV));
	add(p('M' + (X + 860) + ' 1010 H' + (X + 1020) + ' C' + (X + 1016) + ' 1150 ' + (X + 880) + ' 1256 ' + (X + 720) + ' 1256 H' + (X + 560) + ' C' + (X + 740) + ' 1230 ' + (X + 852) + ' 1140 ' + (X + 860) + ' 1010Z', SJ));
	add(p('M' + (X + 230) + ' 990 V' + 780 + ' C' + (X + 230) + ' 690 ' + (X + 290) + ' 640 ' + (X + 372) + ' 640 H' + (X + 400) + ' C' + (X + 482) + ' 640 ' + (X + 530) + ' 690 ' + (X + 530) + ' 762 V820 H' + (X + 452) + ' V766 C' + (X + 452) + ' 734 ' + (X + 434) + ' 718 ' + (X + 402) + ' 718 H' + (X + 368) + ' C' + (X + 330) + ' 718 ' + (X + 312) + ' 740 ' + (X + 312) + ' 784 V990Z', SJ));
	add(r(X + 286, 780, 26, 210, SJ2) + r(X + 440, 806, 102, 32, SJ2, 10) + r(X + 206, 950, 130, 46, SJ2, 10));
	add(r(X + 100, 866, 110, 34, SJ2, 17) + r(X + 196, 852, 50, 62, SJ, 12));
	add(p('M' + (X + 491) + ' 868 C' + (X + 504) + ' 896 ' + (X + 514) + ' 908 ' + (X + 514) + ' 924 A23 23 0 0 1 ' + (X + 468) + ' 924 C' + (X + 468) + ' 908 ' + (X + 478) + ' 896 ' + (X + 491) + ' 868Z', B));
	add(r(X + 36, 984, 1008, 44, B, 22));
	add(g(X + 790, 976, crtkano(B, 10), .82));

	/* ==== 6: slajd je dozator, pričvršćen s četiri vijka ==== */
	X = 4 * S;
	add(r(X + 440, 1040, 200, 92, SJ2, 24) + p('M' + (X + 498) + ' 1130 H' + (X + 582) + ' L' + (X + 566) + ' 1168 H' + (X + 514) + 'Z', '#9c93b6'));
	add('<g transform="translate(0 18)">' + r(X + 44, 44, 992, 1050, 'rgba(20,20,20,.28)', 84) + '</g>' + r(X + 44, 44, 992, 1050, SV, 84));
	add(r(X + 204, 774, 672, 250, SJ, 60));
	add('<clipPath id="proz"><rect x="' + (X + 222) + '" y="792" width="636" height="214" rx="46"/></clipPath><g clip-path="url(#proz)">' + r(X + 222, 792, 636, 214, B)
		+ p('M' + (X + 222) + ' 878 C' + (X + 330) + ' 846 ' + (X + 430) + ' 908 ' + (X + 540) + ' 878 S' + (X + 750) + ' 850 ' + (X + 858) + ' 878 V1010 H' + (X + 222) + 'Z', N)
		+ c(X + 330, 950, 17, N3) + c(X + 384, 916, 10, N3) + c(X + 660, 958, 22, N3) + c(X + 728, 912, 12, N3) + c(X + 520, 940, 9, N3) + '</g>');
	add(p('M' + (X + 540) + ' 1182 C' + (X + 552) + ' 1202 ' + (X + 561) + ' 1211 ' + (X + 561) + ' 1224 A21 21 0 0 1 ' + (X + 519) + ' 1224 C' + (X + 519) + ' 1211 ' + (X + 528) + ' 1202 ' + (X + 540) + ' 1182Z', N));
	(function () {
		[[126, 126, 25], [954, 126, -38], [126, 1012, 62], [954, 1012, 8]].forEach(function (v) {
			add(g(X + v[0], v[1], c(0, 5, 42, 'rgba(20,20,20,.18)') + c(0, 0, 42, SJ2) + c(0, 0, 32, '#c9c3d9') + p('M-22 0 H22 M0 -22 V22', 'none', 'stroke="' + TAMNO + '" stroke-width="11" stroke-linecap="round"'), 1, v[2]));
		});
	})();

	/* ==== 7: harmonika kojoj je mijeh od toalet-papira ==== */
	X = 5 * S;
	T2([[X + 860, 1040, -4, W, 1], [X + 1080, 950, -14, W, 1], [X + 1290, 924, 0, W, 1]], { faza: 150 });
	add('<g transform="translate(' + (X + 540) + ' 950) scale(.885) translate(' + (-X - 540) + ' -985)">');
	(function () {
		var cx = X + 540, cy = 2140, kut = 15.5, n = 13, r1 = 940, r2 = 1372, i, s = '';
		function pt(rad, a) { a = a * Math.PI / 180; return (cx + rad * Math.sin(a)).toFixed(1) + ' ' + (cy - rad * Math.cos(a)).toFixed(1); }
		for (i = 0; i < 2 * n; i++) {
			var a = -kut + i * kut / n, b = a + kut / n + .03, da = i % 2 ? 24 : 0, db = i % 2 ? 0 : 24;
			s += p('M' + pt(r2 - 24 + da, a) + ' L' + pt(r2 - 24 + db, b) + ' L' + pt(r1 + 24 - db, b) + ' L' + pt(r1 + 24 - da, a) + 'Z', i % 2 ? SJ : B);
		}
		add('<g transform="translate(0 18)" opacity=".28">' + s.replace(/fill="[^"]+"/g, 'fill="#141414"') + '</g>' + s);
		function kapa(z) {                                    // lokalno: rub mijeha je x = 0, tijelo ide prema van
			var h = 236, k = '', j;
			k += '<g transform="translate(0 18)">' + r(z < 0 ? -206 : 0, -h, 206, 2 * h, 'rgba(20,20,20,.28)', 34) + '</g>';
			k += r(z < 0 ? -206 : 0, -h, 206, 2 * h, N, 34) + r(z < 0 ? -30 : 0, -h, 30, 2 * h, N2);
			if (z < 0) {
				k += r(-190, -h + 24, 92, 2 * h - 48, B, 12);
				for (j = 1; j < 10; j++) k += r(-190, -h + 24 + j * (2 * h - 48) / 10 - 2, 92, 4, SJ2);
				[1, 2, 4, 5, 6, 8, 9].forEach(function (q) { k += r(-146, -h + 24 + q * (2 * h - 48) / 10 - 13, 48, 26, T, 5); });
				for (j = 0; j < 7; j++) k += r(-80, -120 + j * 36, 34, 14, N2, 7);
			} else {
				for (j = 0; j < 24; j++) k += c(72 + (j % 3) * 46, -186 + Math.floor(j / 3) * 53, 15, B);
			}
			return k;
		}
		var rs = (r1 + r2) / 2, a0 = kut * Math.PI / 180;
		add(g((cx - rs * Math.sin(a0)).toFixed(1), (cy - rs * Math.cos(a0)).toFixed(1), kapa(-1), 1, -kut));
		add(g((cx + rs * Math.sin(a0)).toFixed(1), (cy - rs * Math.cos(a0)).toFixed(1), kapa(1), 1, kut));
	})();
	add('</g>');

	/* ==== 11: prazan tuljac (na njega dolazi zadnji listić iz trake ispod) ==== */
	X = 9 * S;
	(function () {
		var x1 = 520, x2 = 930, y1 = 600, y2 = 1160, q = (x2 - x1) / 2, m = (x1 + x2) / 2, e = 64;
		var oblik = 'M' + (X + x1) + ' ' + y1 + ' V' + y2 + ' A' + q + ' ' + e + ' 0 0 0 ' + (X + x2) + ' ' + y2 + ' V' + y1 + 'Z';
		add(el(X + m, y2 + 8, q + 56, 66, 'rgba(20,20,20,.25)') + p(oblik, N));
		add('<clipPath id="tul"><path d="' + oblik + '"/></clipPath><g clip-path="url(#tul)">' + r(X + x2 - 112, y1, 112, 640, N2)
			+ p('M' + (X + x1) + ' 830 C' + (X + x1 + 140) + ' 872 ' + (X + x2 - 110) + ' 790 ' + (X + x2) + ' 650 M' + (X + x1) + ' 1130 C' + (X + x1 + 140) + ' 1172 ' + (X + x2 - 110) + ' 1090 ' + (X + x2) + ' 950', 'none', 'stroke="' + N2 + '" stroke-width="7"') + '</g>');
		add(el(X + m, y1, q, e, N3) + el(X + m, y1 + 4, q - 32, e * .74, TAMNO));
	})();

	/* ==== 9: naredni period je beskonačan; traka odatle ide do tuljca na slajdu 11 ==== */
	X = 7 * S;
	(function () {
		var cx = X + 540, cy = 408, R = 188, d = 240, w = 168, fi = Math.acos(R / d), i, put = [];
		function luk(sx, a, b) { for (i = 0; i <= 90; i++) { var q = a + (b - a) * i / 90; put.push([sx + R * Math.cos(q), cy + R * Math.sin(q), w]); } }
		luk(cx - d, Math.PI / 2, fi);                                  // lijevo dolje, pa pravo kroz sredinu
		luk(cx + d, -Math.PI + fi, Math.PI / 2);                       // desna petlja
		var pola = put.length;
		luk(cx + d, Math.PI / 2, Math.PI - fi);
		luk(cx - d, -fi, -3 * Math.PI / 2);                            // lijeva petlja
		var prvi = put.slice(0, pola), drugi = put.slice(pola - 4).concat(put.slice(1, 5));
		var ulaz = uzorci([[X - 140, 850, 0, W, 1], [cx - d, cy + R, 0, w, 1.05]]);
		var izlaz = uzorci([[cx + d, cy + R, 0, w, 1.05], [X + 1110, 800, 10, W, 1], [X + 1560, 900, 10, W, 1], [X + 2090, 1000, 5, 204, 1], [X + 2850, 916, -3, 470, 1]]);
		function ob(u, opc) { return traka(u, Object.assign({ samoOblik: true }, opc)); }
		var krug = ob(prvi) + ' ' + ob(drugi), pod = 'transform="translate(0 16)"';
		add('<clipPath id="od9">' + r(X, 0, 4000, 1440, T) + '</clipPath><g clip-path="url(#od9)">');   // na slajdu 8 traka je iza stuba
		add('<g opacity=".22" ' + pod + '>' + p(ob(ulaz), T) + p(ob(izlaz, { poderano: true }), T) + p(ob(prvi), T) + p(ob(drugi), T) + '</g>');
		add(traka(ulaz, { bezSjene: true, faza: 40 }) + traka(izlaz, { bezSjene: true, faza: 90, poderano: true }));
		add('<clipPath id="repovi">' + p(ob(ulaz), T) + p(ob(izlaz), T) + '</clipPath><g clip-path="url(#repovi)"><g opacity=".22" ' + pod + '>' + p(ob(prvi), T) + p(ob(drugi), T) + '</g></g>');
		add(traka(prvi, { bezSjene: true, faza: 200 }));
		add('<clipPath id="kriz">' + p(ob(prvi), T) + '</clipPath><clipPath id="sredina"><circle cx="' + cx + '" cy="' + cy + '" r="170"/></clipPath><g clip-path="url(#kriz)"><g clip-path="url(#sredina)">' + p(ob(drugi), 'rgba(20,20,20,.22)', pod) + '</g></g>');
		add(traka(drugi, { bezSjene: true, faza: 120 }) + '</g>');
	})();

	/* ==== 8: visina stuba je iznos; Prva ima i sapun i papir, kod Druge su samo obrisi ==== */
	X = 6 * S;
	(function () {
		var pod = 1216, h2 = 520, h1 = Math.round(h2 * 25.9 / 67.3);
		function rub(d) { return 'stroke="' + LJ + '" stroke-width="' + d + '" stroke-dasharray="' + d * 2.5 + ' ' + d * 1.9 + '" stroke-linecap="round" stroke-linejoin="round"'; }
		add(r(X, pod - h1, 540, h1, LJ) + r(X + 540, pod - h2, 540, h2, N) + r(X + 540, pod - h2, 18, h2, N2));
		add(g(X + 210, pod - h1 - 1, rolnaStoji(104, 184)));
		add(g(X + 428, pod - h1 + 12, sapun(false), .62));
		add(g(X + 716, pod - h2 - 30, rolnaStoji(74, 128, rub(8))));
		add(g(X + 910, pod - h2 - 6, p(OBLIK, 'none', rub(19)), .42));
		add(t(X + 96, pod - 122, 'Prva', 44, B, 400, 'start') + t(X + 96, pod - 48, '25.900 KM', 72, B, 700, 'start'));
		add(t(X + 604, pod - 122, 'Druga', 44, B, 400, 'start') + t(X + 604, pod - 48, '67.300 KM', 72, B, 700, 'start'));
	})();

	/* ==== 10: prazna evidencija za šest toaleta ==== */
	X = 8 * S;
	(function () {
		var i, s = '<g transform="translate(0 18)">' + r(-340, 0, 680, 1100, 'rgba(0,0,0,.35)', 40) + '</g>' + r(-340, 0, 680, 1100, SJ2, 40) + r(-298, 50, 596, 1100, B, 12)
			+ r(-130, -34, 260, 104, N, 24) + r(-130, 34, 260, 36, N2, 18) + c(0, -34, 46, N) + c(0, -34, 20, T)
			+ t(72, 176, 'sapun', 52, T, 700) + t(216, 176, 'papir', 52, T, 700);
		for (i = 0; i < 6; i++) {
			var y = 278 + i * 106;
			s += t(-256, y, 'toalet ' + (i + 1), 52, T, 400, 'start') + r(-256, y + 35, 524, 3, SJ);
			[72, 216].forEach(function (bx) { s += r(bx - 30, y - 47, 60, 60, 'none', 10, 'stroke="' + LJ + '" stroke-width="6"'); });
		}
		add(g(X + 460, 560, s, 1, -6));
	})();

	window.CRTEZ = o.join('');
})();

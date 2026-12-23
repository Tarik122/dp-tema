/* Crtež panorame: traka toalet-papira i po jedan predmet ispod nje. Sve su ravne plohe u DP bojama. */
(function () {
	var S = 1080;                                              // širina slajda
	var B = '#ffffff', SV = '#ebebee', SJ = '#d5d1e0', SJ2 = '#b8b1cc', TAMNO = '#2c1f49';
	var N = '#ee8031', N2 = '#c9641c', P = '#5271fe', P2 = '#3d59dc', T = '#141414';
	var V1 = 130, V2 = 630;                                    // gornja i donja ivica trake
	var o = [], x, i, j;
	function add(s) { o.push(s); }
	function r(x, y, w, h, f, rx) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '" rx="' + (rx || 0) + '"/>'; }
	function p(d, f) { return '<path d="' + d + '" fill="' + f + '"/>'; }
	function el(cx, cy, rx, ry, f) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '"/>'; }
	function g(x, y, s, k) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + (k || 1) + ')">' + s + '</g>'; }

	/* ---- Evidencija (slajd 3): šest toaleta, četiri obilaska ---- */
	for (i = 0; i < 6; i++) {
		add(r(S + 96, 850 + i * 66, 888, 2, 'rgba(255,255,255,.24)'));
		for (j = 0; j < 4; j++) add('<text x="' + (S + 96 + j * 234) + '" y="' + (850 + i * 66 + 47) + '" font-family="Lato" font-weight="700" font-size="40" fill="#fff" opacity=".78">nema</text>');
	}
	add(r(S + 96, 850 + 6 * 66, 888, 2, 'rgba(255,255,255,.24)'));

	/* ---- Polica sa šamponom i sapunom (slajdovi 4 i 5): viri na slajd 3 i slajd 6 ---- */
	var PL = 1160, pl0 = 2 * S - 44, pl1 = 4 * S + 44;
	add(r(pl0, PL, pl1 - pl0, 40, B, 6) + r(pl0, PL + 28, pl1 - pl0, 12, SJ));
	/* poruka */
	add(g(2 * S + 440, 0, r(0, 700, 520, 180, SV, 36) + p('M40 850 L18 918 L112 872Z', SV)
		+ '<text font-family="Lato" font-weight="700" font-size="54" letter-spacing="-.6" fill="' + T + '"><tspan x="40" y="776">VIDI ŠTA SAM</tspan><tspan x="40" y="840">NAŠLA U WC-U</tspan></text>'));

	/* ---- Šampon ---- */
	add(g(2 * S + 96, 96,
		r(78, 592, 112, 74, P, 10) + r(150, 592, 40, 74, P2, 10) + r(60, 656, 148, 22, P2, 6)
		+ p('M44 678 H224 C256 678 268 704 268 744 V1030 C268 1052 256 1064 234 1064 H34 C12 1064 0 1052 0 1030 V744 C0 704 12 678 44 678Z', B)
		+ p('M216 678 H224 C256 678 268 704 268 744 V1030 C268 1052 256 1064 234 1064 H200 C222 1056 230 1044 230 1022 V744 C230 710 226 690 216 678Z', SJ)
		+ p('M0 800 C70 760 150 850 268 790 V960 C170 1010 90 920 0 970Z', P)
		+ p('M230 804 C244 801 256 796 268 790 V960 C256 966 243 970 230 972Z', P2)
		+ '<text x="115" y="904" font-family="Lato" font-weight="900" font-size="50" letter-spacing="-1" text-anchor="middle" fill="#fff" transform="rotate(4 115 904)">šampon</text>'));

	/* ---- Pravi sapun (slajd 5) ---- */
	add(g(3 * S + 744, 0,
		'<path d="M120 862 V782 M150 782 H44 V812" fill="none" stroke="' + SJ2 + '" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>' + r(82, 836, 76, 40, SJ2, 8)
		+ r(0, 870, 240, 290, B, 34) + p('M190 870 H206 A34 34 0 0 1 240 904 V1126 A34 34 0 0 1 206 1160 H190Z', SJ)
		+ r(0, 960, 240, 110, N) + r(190, 960, 50, 110, N2)
		+ '<text x="97" y="1031" font-family="Lato" font-weight="900" font-size="50" letter-spacing="-1" text-anchor="middle" fill="#fff">sapun</text>'));

	/* ---- Paketić maramica (slajd 6) ---- */
	add(g(4 * S + 700, 142,
		p('M70 1050 C62 1000 84 976 74 930 C110 946 128 914 160 926 C196 906 214 944 252 932 C240 980 262 1006 250 1050Z', B)
		+ p('M160 926 C196 906 214 944 252 932 C240 980 262 1006 250 1050 H190 C206 1006 172 970 160 926Z', SJ)
		+ r(0, 1024, 320, 176, SV, 26) + p('M268 1024 H294 A26 26 0 0 1 320 1050 V1174 A26 26 0 0 1 294 1200 H268Z', SJ)
		+ el(160, 1050, 108, 15, SJ2) + p('M66 1050 C100 1062 220 1062 254 1050 L250 1030 H70Z', B)
		+ '<text x="134" y="1146" font-family="Lato" font-weight="900" font-size="46" letter-spacing="-1" text-anchor="middle" fill="' + T + '">maramice</text>', .9));

	/* ---- Sapun kojeg nema (slajd 7): ista bočica, samo obris ---- */
	add(g(5 * S + 748, 206, '<g fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="22 17" stroke-linecap="round" stroke-linejoin="round">'
		+ '<path d="M78 656 V602 C78 596 82 592 88 592 H180 C186 592 190 596 190 602 V656"/><path d="M60 667 H208"/>'
		+ '<path d="M44 678 H224 C256 678 268 704 268 744 V1030 C268 1052 256 1064 234 1064 H34 C12 1064 0 1052 0 1030 V744 C0 704 12 678 44 678Z"/></g>', .9));

	/* ---- Kalendar (slajd 8) ---- */
	add(g(6 * S + 672, 0, r(0, 770, 312, 350, B, 12) + '<path d="M0 860 V782 A12 12 0 0 1 12 770 H300 A12 12 0 0 1 312 782 V860Z" fill="' + N + '"/>'
		+ r(66, 736, 20, 68, SJ2, 10) + r(226, 736, 20, 68, SJ2, 10)
		+ '<text font-family="Lato" font-weight="900" font-size="66" letter-spacing="-1.6" text-anchor="middle" fill="' + T + '"><tspan x="156" y="974">naredni</tspan><tspan x="156" y="1042">period</tspan></text>'));

	/* ---- Prva i Druga: dužina trake je iznos ---- */
	function red(y, naziv, iznos, boja) {
		return '<text x="0" y="' + y + '" font-family="Lato" font-size="42" fill="#fff">' + naziv + '</text>'
			+ '<text x="888" y="' + y + '" text-anchor="end" font-family="Lato" font-weight="700" font-size="42" fill="#fff">' + iznos.toFixed(1) + '00 KM</text>'
			+ r(0, y + 20, (888 * iznos / 67.3).toFixed(1), 56, boja);
	}
	add(g(7 * S + 96, 0, red(752, 'Prva gimnazija', 25.9, B) + red(902, 'Druga gimnazija', 67.3, N)));

	/* ---- Traka toalet-papira ---- */
	function val(x) { return 9 * Math.sin(x / 1080 * Math.PI * 1.5); }
	function traka(x0, x1, pomak, boja, kraj) {
		var a = 'M', b = '', x, zub = [0, 26, 8, 34, 14, 40, 6, 30, 12, 44, 18, 36, 4, 28, 10, 38, 16, 24], n = zub.length;
		for (x = x0; x <= x1; x += 20) a += x + ' ' + (V1 + pomak + val(x)).toFixed(1) + ' L';
		if (kraj) for (var i = 1; i < n; i++) a += (x1 + zub[i]) + ' ' + (V1 + pomak + val(x1) + i * (V2 - V1) / n).toFixed(1) + ' L';
		for (x = x1; x >= x0; x -= 20) b += x + ' ' + (V2 + pomak + val(x)).toFixed(1) + ' L';
		return p((a + b).slice(0, -2) + 'Z', boja);
	}
	var HL = 8 * S + 70, HD = 8 * S + 1010, KRAJ = 9 * S + 880;   // harmonika; otkinuti kraj
	[[16, TAMNO], [0, B]].forEach(function (s) { add(traka(220, HL + 60, s[0], s[1])); add(traka(HD - 60, KRAJ, s[0], s[1], true)); });
	for (x = S - 48; x < KRAJ; x += S) {
		if (x > HL && x < HD) continue;
		add('<path d="M' + x + ' ' + (V1 + val(x)) + 'V' + (V2 + val(x)) + '" stroke="#c4c0d0" stroke-width="4" stroke-dasharray="12 10"/>');
	}

	/* ---- Puna rolna na početku ---- */
	add(g(64, 0,
		p('M0 130 V626 A140 38 0 0 0 280 626 V130Z', B) + p('M216 130 H280 V626 A140 38 0 0 1 216 658Z', SJ)
		+ el(140, 130, 140, 40, SV) + '<ellipse cx="140" cy="130" rx="96" ry="27" fill="none" stroke="' + SJ + '" stroke-width="3"/>'
		+ el(140, 130, 50, 15, N) + el(140, 133, 39, 10, TAMNO)));

	/* ---- Harmonika: papir se slaže u mijeh ---- */
	var G1 = 84, G2 = 676, VH = G2 - G1, mL = HL + 190, mD = HD - 170, k = 14, sir = (mD - mL) / k, h1 = V1 - 14, h2 = V2 + 14, zz = 28;
	for (i = 0; i < k; i++) {
		var a1 = mL + i * sir, b1 = a1 + sir, gore = i % 2 ? [h1 + zz, h1] : [h1, h1 + zz], dolje = i % 2 ? [h2 - zz, h2] : [h2, h2 - zz];
		add(p('M' + a1 + ' ' + gore[0] + 'L' + b1 + ' ' + gore[1] + 'V' + dolje[1] + 'L' + a1 + ' ' + dolje[0] + 'Z', i % 2 ? SJ : B));
	}
	var tip = (VH - 48) / 10;
	add(r(HL, G1, 196, VH, N, 22) + r(HL + 160, G1, 36, VH, N2) + r(HL + 18, G1 + 24, 96, VH - 48, B, 6));
	for (i = 1; i < 10; i++) add(r(HL + 18, G1 + 24 + i * tip - 2, 96, 4, SJ2));
	[1, 2, 4, 5, 6, 8, 9].forEach(function (t) { add(r(HL + 58, G1 + 24 + t * tip - 16, 56, 32, T, 4)); });
	add(r(HD - 176, G1, 176, VH, N, 22) + r(HD - 176, G1, 34, VH, N2));
	for (i = 0; i < 9; i++) for (j = 0; j < 3; j++) add(el(HD - 112 + j * 36, G1 + 60 + i * (VH - 120) / 8, 11, 11, B));

	/* ---- Kraj: prazna kartonska rolna ---- */
	add(g(9 * S + 756, 0,
		p('M0 760 V1186 A104 30 0 0 0 208 1186 V760Z', N) + p('M156 760 H208 V1186 A104 30 0 0 1 156 1212Z', N2)
		+ el(104, 760, 104, 30, '#f5a468') + el(104, 763, 86, 22, TAMNO)));

	document.getElementById('crtez').innerHTML = o.join('');
})();

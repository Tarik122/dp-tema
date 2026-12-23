/* Crtež panorame: gore traka toalet-papira, dolje pult s umivaonicima na kojem stoje svi predmeti. Ravne plohe u DP bojama. */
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

	/* ---- Pult s umivaonicima: slajdovi 2–6, pa opet 10 i 11 ---- */
	var PL = 1170, K = 1.15;
	function pult(x0, x1) { add(r(x0, PL, x1 - x0, 40, B, 6) + r(x0, PL + 28, x1 - x0, 12, SJ)); }
	function umivaonik(cx) {
		return g(cx, PL,
			p('M-83 0 V-120 C-83 -140 -70 -152 -50 -152 H-24 C-8 -152 0 -142 0 -126 V-106 H-22 V-124 C-22 -128 -24 -130 -28 -130 H-46 C-54 -130 -57 -126 -57 -118 V0Z', SJ2)
			+ p('M-150 -86 H150 C150 -34 110 2 60 2 H-60 C-110 2 -150 -34 -150 -86Z', SV)
			+ p('M80 -86 H150 C150 -34 110 2 60 2 H10 C60 -14 84 -44 80 -86Z', SJ)
			+ r(-162, -96, 324, 20, B, 10), K);
	}
	pult(560, 5 * S + 44); pult(8 * S - 44, 10 * S + 20);
	[812, S + 770, 2 * S + 300, 3 * S + 770, 4 * S + 290, 4 * S + 770, 8 * S + 300].forEach(function (x) { add(umivaonik(x)); });

	/* ---- Sapun za profesore (slajd 4) ---- */
	add(g(2 * S + 744, 10,
		'<path d="M120 862 V782 M150 782 H44 V812" fill="none" stroke="' + SJ2 + '" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>' + r(82, 836, 76, 40, SJ2, 8)
		+ r(0, 870, 240, 290, B, 34) + p('M190 870 H206 A34 34 0 0 1 240 904 V1126 A34 34 0 0 1 206 1160 H190Z', SJ)
		+ r(0, 960, 240, 110, N) + r(190, 960, 50, 110, N2)
		+ '<text x="97" y="1031" font-family="Lato" font-weight="900" font-size="50" letter-spacing="-1" text-anchor="middle" fill="#fff">sapun</text>'));

	/* ---- Domaći sapuni (slajd 10) ---- */
	function komad(x, y) { return r(x, y, 210, 82, N, 30) + p('M' + (x + 150) + ' ' + y + ' H' + (x + 180) + ' A30 30 0 0 1 ' + (x + 210) + ' ' + (y + 30) + ' V' + (y + 52) + ' A30 30 0 0 1 ' + (x + 180) + ' ' + (y + 82) + ' H' + (x + 150) + ' A30 30 0 0 0 ' + (x + 180) + ' ' + (y + 52) + ' V' + (y + 30) + ' A30 30 0 0 0 ' + (x + 150) + ' ' + y + 'Z', N2); }
	add(komad(8 * S + 556, PL - 82) + komad(8 * S + 774, PL - 82) + komad(8 * S + 664, PL - 164));

	/* ---- Šampon ---- */
	add(g(S + 96, 106,
		r(78, 592, 112, 74, P, 10) + r(150, 592, 40, 74, P2, 10) + r(60, 656, 148, 22, P2, 6)
		+ p('M44 678 H224 C256 678 268 704 268 744 V1030 C268 1052 256 1064 234 1064 H34 C12 1064 0 1052 0 1030 V744 C0 704 12 678 44 678Z', B)
		+ p('M216 678 H224 C256 678 268 704 268 744 V1030 C268 1052 256 1064 234 1064 H200 C222 1056 230 1044 230 1022 V744 C230 710 226 690 216 678Z', SJ)
		+ p('M0 800 C70 760 150 850 268 790 V960 C170 1010 90 920 0 970Z', P)
		+ p('M230 804 C244 801 256 796 268 790 V960 C256 966 243 970 230 972Z', P2)
		+ '<text x="115" y="904" font-family="Lato" font-weight="900" font-size="50" letter-spacing="-1" text-anchor="middle" fill="#fff" transform="rotate(4 115 904)">šampon</text>'));

	/* ---- Prva i Druga: dužina trake je iznos ---- */
	function red(y, naziv, iznos, boja) {
		return '<text x="0" y="' + y + '" font-family="Lato" font-size="42" fill="#fff">' + naziv + '</text>'
			+ '<text x="888" y="' + y + '" text-anchor="end" font-family="Lato" font-weight="700" font-size="42" fill="#fff">' + iznos.toFixed(1) + '00 KM</text>'
			+ r(0, y + 20, (888 * iznos / 67.3).toFixed(1), 56, boja);
	}
	add(g(6 * S + 96, 0, red(784, 'Prva gimnazija', 25.9, B) + red(924, 'Druga gimnazija', 67.3, N)));

	/* ---- Traka toalet-papira ---- */
	function val(x) { return 9 * Math.sin(x / 1080 * Math.PI * 1.5); }
	function traka(x0, x1, pomak, boja, kraj) {
		var a = 'M', b = '', x, zub = [0, 26, 8, 34, 14, 40, 6, 30, 12, 44, 18, 36, 4, 28, 10, 38, 16, 24], n = zub.length;
		for (x = x0; x <= x1; x += 20) a += x + ' ' + (V1 + pomak + val(x)).toFixed(1) + ' L';
		if (kraj) for (var i = 1; i < n; i++) a += (x1 + zub[i]) + ' ' + (V1 + pomak + val(x1) + i * (V2 - V1) / n).toFixed(1) + ' L';
		for (x = x1; x >= x0; x -= 20) b += x + ' ' + (V2 + pomak + val(x)).toFixed(1) + ' L';
		return p((a + b).slice(0, -2) + 'Z', boja);
	}
	var HL = 5 * S + 70, HD = 5 * S + 1010, KRAJ = 9 * S + 880;   // harmonika; otkinuti kraj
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

	/* ---- Kraj: prazna kartonska rolna na pultu ---- */
	add(g(9 * S + 760, 0,
		p('M0 800 V1164 A104 26 0 0 0 208 1164 V800Z', N) + p('M156 800 H208 V1164 A104 26 0 0 1 156 1187Z', N2)
		+ el(104, 800, 104, 28, '#f5a468') + el(104, 803, 86, 20, TAMNO)));

	document.getElementById('crtez').innerHTML = o.join('');
})();

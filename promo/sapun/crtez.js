/* Crtež panorame: zid toaleta i traka toalet-papira. Sve su ravne plohe u DP bojama. */
(function () {
	var S = 1080;
	var B = '#ffffff', SV = '#ebebee', SJ = '#d5d1e0', SJ2 = '#b8b1cc';           // bijela i sjenke porculana
	var ZID = '#402f65', FUGA = '#392959', TAMNO = '#2c1f49', PLOCA = '#54427f';   // ljubičaste nijanse
	var N = '#ee8031', N2 = '#c9641c', P = '#5271fe', P2 = '#3d59dc', T = '#141414';
	var POD = 1240, V1 = 150, V2 = 540;                                            // pod; gornja i donja ivica trake
	var o = [];
	function add(s) { o.push(s); }
	function r(x, y, w, h, f, rx, x2) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '" rx="' + (rx || 0) + '" ' + (x2 || '') + '/>'; }
	function p(d, f, x2) { return '<path d="' + d + '" fill="' + f + '" ' + (x2 || '') + '/>'; }
	function g(x, y, s) { return '<g transform="translate(' + x + ' ' + y + ')">' + s + '</g>'; }

	/* ---- Zid s pločicama i pod ---- */
	add(r(0, 0, 9720, 1440, ZID));
	var d = '';
	for (var x = 0; x <= 9720; x += 180) d += 'M' + x + ' 0V' + POD;
	for (var y = 160; y < POD; y += 180) d += 'M0 ' + y + 'H9720';
	add('<path d="' + d + '" stroke="' + FUGA + '" stroke-width="5" fill="none"/>');
	add(r(0, POD, 9720, 200, TAMNO));
	add(r(0, POD - 26, 9720, 26, PLOCA));

	/* ---- WC šolja; na kotliću stoji rolna ---- */
	function wc() {
		return r(0, 566, 364, 40, B, 10) + r(16, 606, 332, 220, SV) + r(16, 606, 332, 16, SJ)
			+ r(152, 640, 60, 22, SJ2, 11)
			+ p('M40 880 H324 C324 1010 262 1080 246 1120 L258 1214 H106 L118 1120 C102 1080 40 1010 40 880Z', SV)
			+ p('M236 880 H324 C324 1010 262 1080 246 1120 L258 1214 H206 L200 1110 C222 1060 240 1000 236 880Z', SJ)
			+ r(106, 826, 152, 24, SJ2)
			+ r(18, 846, 328, 40, B, 20) + r(92, 1206, 180, 34, B, 8);
	}
	add(g(96, 0, wc()));

	/* ---- Umivaonici: ploča ide od kraja slajda 2 do početka slajda 5 ---- */
	var PL = 1064, pl0 = S - 44, pl1 = 4 * S - S + 44;
	add(r(pl0 + 26, PL + 34, pl1 - pl0 - 52, POD - PL - 60, PLOCA));
	add(r(pl0 + 26, PL + 34, pl1 - pl0 - 52, 14, TAMNO, 0, 'opacity=".45"'));
	add(r(pl0, PL, pl1 - pl0, 36, B, 6));
	add(r(pl0, PL + 26, pl1 - pl0, 10, SJ));
	function umivaonik(cx) {
		return g(cx, 0,
			/* slavina */
			p('M-13 ' + PL + ' V944 C-13 924 0 912 20 912 H46 C62 912 70 922 70 938 V958 H48 V940 C48 936 46 934 42 934 H24 C16 934 13 938 13 946 V' + PL + 'Z', SJ2, 'transform="translate(-70 0)"')
			+ p('M-150 978 H150 C150 1030 110 1066 60 1066 H-60 C-110 1066 -150 1030 -150 978Z', SV)
			+ p('M80 978 H150 C150 1030 110 1066 60 1066 H10 C60 1050 84 1020 80 978Z', SJ)
			+ r(-162, 968, 324, 20, B, 10));
	}
	/* Ogledalo: okvir je prava nula iz Lato Black, staklo je iza nje */
	function nula(cx, cy) {
		return g(cx, cy,
			'<clipPath id="o' + cx + '"><ellipse rx="86" ry="136"/></clipPath>'
			+ '<g clip-path="url(#o' + cx + ')">' + r(-90, -140, 180, 280, '#7768a3')
			+ '<path d="M-90 40 L60 -130 H96 L-90 82Z M-60 118 L90 -52 V-34 L-44 118Z" fill="#9c8fc2"/></g>'
			+ '<text x="0" y="157" text-anchor="middle" font-family="Lato" font-weight="900" font-size="432" fill="#fff">0</text>');
	}
	add(nula(S + 214, 738)); add(nula(S + 702, 738));
	add(umivaonik(S + 214)); add(umivaonik(S + 702));
	add(umivaonik(2 * S + 800));

	/* ---- Bočica šampona ---- */
	add(g(2 * S + 96, 0,
		r(78, 592, 112, 74, P, 10) + r(150, 592, 40, 74, P2, 10) + r(60, 656, 148, 22, P2, 6)
		+ p('M44 678 H224 C256 678 268 704 268 744 V1030 C268 1052 256 1064 234 1064 H34 C12 1064 0 1052 0 1030 V744 C0 704 12 678 44 678Z', B)
		+ p('M216 678 H224 C256 678 268 704 268 744 V1030 C268 1052 256 1064 234 1064 H200 C222 1056 230 1044 230 1022 V744 C230 710 226 690 216 678Z', SJ)
		+ p('M0 800 C70 760 150 850 268 790 V960 C170 1010 90 920 0 970Z', P)
		+ p('M230 804 C244 801 256 796 268 790 V960 C256 966 243 970 230 972Z', P2)
		+ '<text x="115" y="904" font-family="Lato" font-weight="900" font-size="50" letter-spacing="-1" text-anchor="middle" fill="#fff" transform="rotate(4 115 904)">šampon</text>'));

	/* ---- Troja vrata ---- */
	function vrata(x, oznaka, vrijednost, nivo, istaknuto) {
		var w = 280, y = 612, h = POD - y, s = '';
		s += r(-12, y - 12, w + 24, h + 12, TAMNO) + r(0, y, w, h, istaknuto ? N : SV);
		s += r(w - 42, y + 276, 16, 74, istaknuto ? B : SJ2, 8);
		/* dozator: koliko je pun */
		var bx = 28, by = y + 40, c = istaknuto ? B : T;
		s += '<clipPath id="v' + x + '"><rect x="' + bx + '" y="' + (by + 44) + '" width="92" height="120" rx="14"/></clipPath>';
		s += '<g clip-path="url(#v' + x + ')">' + r(bx, by + 44 + 120 * (1 - nivo), 92, 120, ZID) + '</g>';
		s += '<rect x="' + bx + '" y="' + (by + 44) + '" width="92" height="120" rx="14" fill="none" stroke="' + c + '" stroke-width="8"/>';
		s += '<path d="M' + (bx + 46) + ' ' + (by + 42) + ' V' + (by + 8) + ' M' + (bx + 60) + ' ' + (by + 8) + ' H' + (bx + 14) + ' V' + (by + 20) + '" fill="none" stroke="' + c + '" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>';
		oznaka.forEach(function (l, i) { s += '<text x="26" y="' + (y + 484 + i * 37) + '" font-family="Lato" font-weight="' + (istaknuto ? 700 : 400) + '" font-size="31" fill="' + (istaknuto ? B : '#3c3c3c') + '">' + l + '</text>'; });
		s += '<text x="24" y="' + (y + 440) + '" font-family="Lato" font-weight="900" font-size="54" letter-spacing="-1.4" fill="' + (istaknuto ? B : T) + '">' + vrijednost + '</text>';
		return g(x, 0, s);
	}
	add(vrata(3 * S + 96, ['učenički', 'toaleti'], 'nikad', 0, true));
	add(vrata(3 * S + 400, ['toalet za', 'profesore'], 'ponekad', .4));
	add(vrata(3 * S + 704, ['toalet za osobe', 's invaliditetom'], 'uglavnom', .85));

	/* ---- Osoba koja čeka (znak s vrata toaleta) ---- */
	function linija(d, boja, w) { return '<path d="' + d + '" fill="none" stroke="' + boja + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
	var RL = 'M-72 806 L-104 916 L-22 984', RD = 'M72 806 L104 916 L22 984';
	add(g(4 * S + 836, 0,
		'<circle cx="0" cy="684" r="58" fill="#fff"/>'
		+ linija('M22 1008 L-34 1104 L-40 1212', SJ2, 54)
		+ p('M-92 806 C-92 776 -72 762 -48 762 H48 C72 762 92 776 92 806 L62 940 V1012 C60 1030 52 1036 40 1036 H-40 C-52 1036 -60 1030 -62 1012 V940Z', B)
		+ linija('M-30 1008 L34 1104 L39 1186', ZID, 70) + linija('M-30 1008 L34 1104 L40 1212', B, 54)
		+ p('M-62 960 H62 V1012 C60 1030 52 1036 40 1036 H-40 C-52 1036 -60 1030 -62 1012Z', B)
		+ linija(RL, ZID, 58) + linija(RD, ZID, 58) + linija(RL, B, 42) + linija(RD, B, 42)
		+ p('M-92 806 C-92 776 -72 762 -48 762 H48 C72 762 92 776 92 806 L88 834 H-88Z', B)));

	/* ---- Mjesto gdje dozator nije ---- */
	add(g(5 * S + 690, 0,
		'<g fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="20 16" stroke-linecap="round">'
		+ '<rect x="0" y="640" width="260" height="330" rx="34"/><path d="M96 970 V1000 C96 1012 104 1018 114 1018 H146 C156 1018 164 1012 164 1000 V970"/></g>'
		+ [[36, 676], [224, 676], [36, 934], [224, 934]].map(function (t) {
			return '<circle cx="' + t[0] + '" cy="' + t[1] + '" r="13" fill="' + SJ2 + '"/><path d="M' + (t[0] - 6) + ' ' + (t[1] - 6) + 'l12 12" stroke="' + TAMNO + '" stroke-width="4"/>';
		}).join('')));

	/* ---- Peškiri: dužina od šipke je iznos (8 px = 1.000 KM) ---- */
	function peskir(x, naziv, iznos, boja, sjena, tekst) {
		var w = 262, y = 640, h = iznos * 8, s = '';
		s += r(0, y, w, h, boja) + r(w - 20, y, 20, h, sjena) + r(0, y + h - 44, w, 10, sjena) + r(0, y + h - 26, w, 10, sjena);
		s += '<text x="22" y="' + (y + 74) + '" font-family="Lato" font-size="38" fill="' + tekst + '">' + naziv + '</text>';
		s += '<text x="21" y="' + (y + 124) + '" font-family="Lato" font-weight="900" font-size="42" letter-spacing="-1.2" fill="' + tekst + '">' + iznos.toFixed(1) + '00 KM</text>';
		return g(x, 0, s);
	}
	add(peskir(6 * S + 100, 'Prva', 25.9, B, SJ, T)); add(peskir(6 * S + 384, 'Druga', 67.3, N, N2, B));
	add(r(6 * S + 78, 628, 590, 22, SJ2, 11) + r(6 * S + 72, 612, 24, 54, SV, 8) + r(6 * S + 650, 612, 24, 54, SV, 8));
	/* polica Prve gimnazije: sapun i papir */
	add(g(6 * S + 100, 0,
		r(0, 1130, 262, 18, B, 4) + r(0, 1144, 262, 8, SJ)
		+ r(20, 1010, 88, 120, B, 14) + r(84, 1010, 24, 120, SJ, 12) + r(20, 1052, 88, 44, PLOCA)
		+ '<path d="M64 1008 V976 M80 976 H34 V990" fill="none" stroke="' + SJ2 + '" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>'
		+ p('M134 1022 V1130 H238 V1022Z', B) + r(208, 1022, 30, 108, SJ)
		+ '<ellipse cx="186" cy="1022" rx="52" ry="16" fill="' + SV + '"/><ellipse cx="186" cy="1022" rx="18" ry="6" fill="' + N + '"/>'));

	/* ---- Traka toalet-papira ---- */
	function val(x) { return 9 * Math.sin(x / 1080 * Math.PI * 1.5); }
	function traka(x0, x1, pomak, boja, kraj) {
		var a = 'M', b = '', x;
		for (x = x0; x <= x1; x += 20) a += x + ' ' + (V1 + pomak + val(x)).toFixed(1) + ' L';
		if (kraj) for (var i = 1; i < 14; i++) a += (x1 + [0, 26, 8, 34, 14, 40, 6, 30, 12, 44, 18, 36, 4, 24][i]) + ' ' + (V1 + pomak + val(x1) + i * 390 / 14).toFixed(1) + ' L';
		for (x = x1; x >= x0; x -= 20) b += x + ' ' + (V2 + pomak + val(x)).toFixed(1) + ' L';
		return p((a + b).slice(0, -2) + 'Z', boja);
	}
	var HL = 7 * S + 70, HD = 7 * S + 1010;      // lijeva i desna ivica harmonike
	var KRAJ = 8 * S + 556;
	add(traka(280, HL + 60, 16, TAMNO)); add(traka(HD - 60, KRAJ, 16, TAMNO, true));
	add(traka(280, HL + 60, 0, B)); add(traka(HD - 60, KRAJ, 0, B, true));
	/* perforacija uz desnu ivicu svakog slajda, da ne siječe tekst */
	for (x = S - 48; x < KRAJ; x += S) {
		if (x > HL && x < HD) continue;
		add('<path d="M' + x + ' ' + (V1 + val(x)) + 'V' + (V2 + val(x)) + '" stroke="#c4c0d0" stroke-width="4" stroke-dasharray="12 10"/>');
	}

	/* utisnute tačkice uz ivice papira */
	for (x = 420; x < KRAJ - 10; x += 24) {
		if (x > HL - 10 && x < HD + 10) continue;
		[16, 32, 358, 374].forEach(function (dy, i) {
			var xx = x + (i % 2 ? 12 : 0);
			add('<circle cx="' + xx + '" cy="' + (V1 + val(xx) + dy).toFixed(1) + '" r="3.2" fill="#dedbe7"/>');
		});
	}

	/* ---- Puna rolna na početku ---- */
	add(g(153, 0,
		p('M0 150 V545 A125 34 0 0 0 250 545 V150Z', B)
		+ p('M186 150 H250 V545 A125 34 0 0 1 186 574Z', SJ)
		+ '<ellipse cx="125" cy="150" rx="125" ry="36" fill="' + SV + '"/>'
		+ '<ellipse cx="125" cy="150" rx="86" ry="24" fill="none" stroke="' + SJ + '" stroke-width="3"/>'
		+ '<ellipse cx="125" cy="150" rx="44" ry="13" fill="' + N + '"/><ellipse cx="125" cy="153" rx="34" ry="9" fill="' + TAMNO + '"/>'));

	/* ---- Harmonika: papir se slaže u mijeh ---- */
	var mL = HL + 190, mD = HD - 170, k = 14, sir = (mD - mL) / k, h1 = V1 - 14, h2 = V2 + 14, z = 26;
	for (var i = 0; i < k; i++) {
		var a1 = mL + i * sir, b1 = a1 + sir, gore = i % 2 ? [h1 + z, h1] : [h1, h1 + z], dolje = i % 2 ? [h2 - z, h2] : [h2, h2 - z];
		add(p('M' + a1 + ' ' + gore[0] + 'L' + b1 + ' ' + gore[1] + 'V' + dolje[1] + 'L' + a1 + ' ' + dolje[0] + 'Z', i % 2 ? SJ : B));
	}
	/* lijeva strana: klavijatura */
	add(r(HL, 96, 196, 500, N, 22) + r(HL + 160, 96, 36, 500, N2, 0) + r(HL + 18, 120, 96, 452, B, 6));
	for (i = 1; i < 10; i++) add(r(HL + 18, 120 + i * 45.2 - 2, 96, 4, SJ2));
	[1, 2, 4, 5, 6, 8, 9].forEach(function (t) { add(r(HL + 58, 120 + t * 45.2 - 14, 56, 28, T, 4)); });
	/* desna strana: basovi */
	add(r(HD - 176, 96, 176, 500, N, 22) + r(HD - 176, 96, 34, 500, N2, 0));
	for (i = 0; i < 8; i++) for (var j = 0; j < 3; j++) add('<circle cx="' + (HD - 112 + j * 36) + '" cy="' + (152 + i * 55.5) + '" r="11" fill="#fff"/>');

	/* ---- Kraj: ista WC šolja, prazna kartonska rolna ---- */
	add(g(8 * S + 640, 0, wc()));
	add(g(8 * S + 640 + 122, 0,
		p('M0 226 V556 A60 18 0 0 0 120 556 V226Z', N) + p('M88 226 H120 V556 A60 18 0 0 1 88 571Z', N2)
		+ '<ellipse cx="60" cy="226" rx="60" ry="18" fill="#f5a468"/><ellipse cx="60" cy="228" rx="49" ry="13" fill="' + TAMNO + '"/>'));

	document.getElementById('crtez').innerHTML = o.join('');
})();

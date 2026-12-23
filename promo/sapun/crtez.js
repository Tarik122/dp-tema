/* Traka toalet-papira od pune rolne (slajd 2) do praznog tuljca (slajd 11) i na njoj po jedan predmet.
   Ravne plohe u DP bojama. Predmeti se crtaju od svoje donje sredine (0,0) prema gore. */
(function () {
	var S = 1080;
	var B = '#ffffff', SV = '#ebebee', SJ = '#d5d1e0', SJ2 = '#b8b1cc', TAMNO = '#2c1f49';
	var N = '#ee8031', N2 = '#c9641c', N3 = '#f5a468', P = '#5271fe', P2 = '#3d59dc', T = '#141414';
	var o = [], i, j, x;
	function add(s) { o.push(s); }
	function r(x, y, w, h, f, rx) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '" rx="' + (rx || 0) + '"/>'; }
	function p(d, f, a) { return '<path d="' + d + '" fill="' + f + '" ' + (a || '') + '/>'; }
	function c(cx, cy, q, f, a) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + q + '" fill="' + f + '" ' + (a || '') + '/>'; }
	function el(cx, cy, rx, ry, f) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '"/>'; }
	function t(x, y, s, v, f, w, sidro) { return '<text x="' + x + '" y="' + y + '" font-family="Lato" font-weight="' + (w || 700) + '" font-size="' + v + '" letter-spacing="' + (-0.02 * v).toFixed(1) + '" text-anchor="' + (sidro || 'middle') + '" fill="' + f + '">' + s + '</text>'; }

	/* ---- Traka ---- */
	var KRAJ = 9 * S + 500;
	function yc(x) { return 1150 + 16 * Math.sin(x * 2 * Math.PI / 1700); }
	function dno(x) { return yc(x) - 2; }                     // gdje predmet stoji
	function traka(dy, f) {
		var a = 'M', b = '', zub = [0, 24, 6, 30, 10, 34, 4, 26, 0], n = zub.length - 1;
		for (x = 260; x <= KRAJ; x += 20) a += x + ' ' + (yc(x) - 62 + dy).toFixed(1) + ' L';
		for (i = 0; i <= n; i++) a += (KRAJ + zub[i]) + ' ' + (yc(KRAJ) - 62 + dy + i * 124 / n).toFixed(1) + ' L';
		for (x = KRAJ; x >= 260; x -= 20) b += x + ' ' + (yc(x) + 62 + dy).toFixed(1) + ' L';
		return p((a + b).slice(0, -2) + 'Z', f);
	}
	add(traka(14, TAMNO) + traka(0, B));
	for (i = 1; i <= 9; i++) { x = i * S - 56; add('<path d="M' + x + ' ' + (yc(x) - 62) + 'V' + (yc(x) + 62) + '" stroke="' + SJ2 + '" stroke-width="5" stroke-dasharray="12 10"/>'); }

	/* predmet na traci: sjena pa crtež */
	function na(x, sir, s, dy, k) { add('<g transform="translate(' + x + ' ' + (dno(x) + (dy || 0)).toFixed(1) + ') scale(' + (k || 1) + ')">' + (sir ? el(0, 0, sir, 13, SJ) : '') + s + '</g>'); }

	/* boca tečnog sapuna s pumpicom (slajdovi 3 i 8) */
	function sapun(natpis) {
		return r(-12, -322, 24, 60, SJ2) + r(-72, -342, 96, 24, SJ2, 9) + r(-72, -342, 22, 50, SJ2, 9) + r(-38, -274, 76, 30, SJ2, 7)
			+ r(-95, -250, 190, 250, B, 34) + p('M61 -250 H61 A34 34 0 0 1 95 -216 V-34 A34 34 0 0 1 61 0 Z', SJ)
			+ r(-95, -176, 190, 96, N) + r(61, -176, 34, 96, N2) + (natpis ? t(-14, -112, 'sapun', 50, B, 900) : '');
	}
	/* rolna gledana sprijeda */
	function rolna(q) {
		var d = q * .45;
		return p('M' + -d + ' ' + -2 * q + ' H0 V0 H' + -d + ' A' + q + ' ' + q + ' 0 0 1 ' + -d + ' ' + -2 * q + 'Z', SJ)
			+ c(0, -q, q, B) + c(0, -q, q * .78, 'none', 'stroke="' + SJ + '" stroke-width="3"') + c(0, -q, q * .58, 'none', 'stroke="' + SJ + '" stroke-width="3"')
			+ c(0, -q, q * .36, N) + c(0, -q, q * .26, TAMNO);
	}

	/* 2: puna rolna i šampon */
	na(312, 170, rolna(172), 10);
	na(806, 140, p('M-80 0 C-98 0 -108 -12 -108 -32 V-240 C-108 -276 -94 -298 -62 -302 H62 C94 -298 108 -276 108 -240 V-32 C108 -12 98 0 80 0 Z', B)
		+ p('M62 -302 C94 -298 108 -276 108 -240 V-32 C108 -12 98 0 80 0 H52 C68 -6 74 -18 74 -34 V-240 C74 -270 72 -292 62 -302Z', SJ)
		+ r(-36, -336, 72, 34, P2) + r(-52, -398, 104, 66, P, 12) + r(18, -398, 34, 66, P2, 10)
		+ r(-108, -214, 216, 128, P) + r(74, -214, 34, 128, P2)
		+ t(-15, -150, 'šampon', 48, B, 900) + t(-15, -112, 'protiv peruti', 27, B, 700), 6, 1.14);

	/* 3: sapun iza crvenog užeta */
	function stub(dx) { return r(dx - 46, -16, 92, 16, SJ2, 7) + r(dx - 11, -224, 22, 210, SJ2) + c(dx, -232, 22, SV); }
	na(S + 736, 120, sapun(true), 0, 1.16);
	na(S + 736, 0, stub(-210) + stub(196) + p('M-210 -220 Q-7 -168 196 -220', 'none', 'stroke="' + N + '" stroke-width="22" stroke-linecap="round"'), 16, 1.16);

	/* 4: vrata i kvaka */
	na(2 * S + 808, 168, r(-150, -420, 300, 420, SJ2, 10) + r(-132, -402, 264, 402, SV) + r(96, -402, 36, 402, SJ)
		+ r(-96, -366, 150, 130, 'none', 6).replace('fill="none"', 'fill="none" stroke="' + SJ + '" stroke-width="8"')
		+ r(-96, -160, 150, 118, 'none', 6).replace('fill="none"', 'fill="none" stroke="' + SJ + '" stroke-width="8"')
		+ r(70, -252, 48, 124, SJ2, 18) + r(-22, -230, 120, 38, N, 19) + c(94, -228, 26, N2) + c(94, -228, 10, N3) + c(94, -154, 9, TAMNO), 4, .85);

	/* 5: umivaonik na kojem sapuna nema */
	na(3 * S + 660, 100, p('M-46 0 L-30 -140 H30 L46 0 Z', SV) + p('M8 -140 H30 L46 0 H20 Z', SJ) + r(-62, -16, 124, 16, B, 7)
		+ p('M-96 -214 V-300 C-96 -322 -82 -336 -60 -336 H-28 C-12 -336 -2 -326 -2 -310 V-290 H-24 V-308 C-24 -312 -27 -314 -31 -314 H-58 C-66 -314 -70 -310 -70 -302 V-214Z', SJ2)
		+ p('M-190 -214 H190 C190 -168 148 -136 92 -136 H-92 C-148 -136 -190 -168 -190 -214Z', SV)
		+ p('M112 -214 H190 C190 -168 148 -136 92 -136 H30 C86 -150 116 -180 112 -214Z', SJ)
		+ r(-204, -226, 408, 22, B, 11)
		+ '<g fill="none" stroke="' + B + '" stroke-width="7" stroke-dasharray="20 15" stroke-linecap="round" stroke-linejoin="round">'
		+ '<path d="M106 -362 H92 V-384 H158 M118 -362 V-348"/><path d="M100 -348 H136 V-328 H150 C168 -328 176 -316 176 -300 V-228 H60 V-300 C60 -316 68 -328 86 -328 H100 Z"/></g>', 4, 1.3);

	/* 6: dozator na zidu, s vijcima */
	function vijak(x, y) { return c(x, y, 19, SJ2) + p('M' + (x - 10) + ' ' + y + 'H' + (x + 10) + 'M' + x + ' ' + (y - 10) + 'V' + (y + 10), 'none', 'stroke="' + TAMNO + '" stroke-width="5" stroke-linecap="round"'); }
	add('<g transform="translate(' + (4 * S + 744) + ' 1042) scale(.9)">' + r(-170, -430, 340, 430, B, 48) + p('M122 -430 H122 A48 48 0 0 1 170 -382 V-48 A48 48 0 0 1 122 0 Z', SJ)
		+ r(-64, -350, 128, 190, SV, 26) + r(-64, -286, 128, 126, N, 26) + r(-64, -286, 128, 30, N)
		+ r(-96, -112, 192, 66, SJ2, 20) + p('M-20 0 H20 V26 C20 36 12 40 0 40 C-12 40 -20 36 -20 26Z', SJ2)
		+ vijak(-128, -386) + vijak(116, -386) + vijak(-128, -40) + vijak(116, -40) + '</g>');

	/* 7: tuš za krizne situacije i harmonika pod njim */
	var sir = 190 / 9, mijeh = '';
	for (i = 0; i < 9; i++) {
		var a1 = -95 + i * sir, b1 = a1 + sir + .5, g1 = i % 2 ? [-196, -210] : [-210, -196], d1 = i % 2 ? [-14, 0] : [0, -14];
		mijeh += p('M' + a1 + ' ' + g1[0] + 'L' + b1 + ' ' + g1[1] + 'V' + d1[1] + 'L' + a1 + ' ' + d1[0] + 'Z', i % 2 ? SJ : B);
	}
	var tipke = r(-190, -214, 96, 214, N, 18) + r(-178, -200, 52, 186, B, 6);
	for (i = 1; i < 8; i++) tipke += r(-178, -200 + i * 23.25 - 1.5, 52, 3, SJ2);
	[1, 2, 4, 5, 6].forEach(function (q) { tipke += r(-156, -200 + q * 23.25 - 8, 30, 16, T, 3); });
	var dugmad = r(94, -214, 96, 214, N, 18) + r(94, -214, 18, 214, N2);
	for (i = 0; i < 6; i++) for (j = 0; j < 3; j++) dugmad += c(130 + j * 20, -180 + i * 29, 6.5, B);
	var kapi = '';
	[[-50, -322], [0, -300], [50, -322], [-26, -266], [28, -262]].forEach(function (k) { kapi += p('M' + k[0] + ' ' + (k[1] - 22) + ' C' + (k[0] + 5) + ' ' + (k[1] - 10) + ' ' + (k[0] + 10) + ' ' + (k[1] - 4) + ' ' + (k[0] + 10) + ' ' + (k[1] + 3) + ' A10 10 0 0 1 ' + (k[0] - 10) + ' ' + (k[1] + 3) + ' C' + (k[0] - 10) + ' ' + (k[1] - 4) + ' ' + (k[0] - 5) + ' ' + (k[1] - 10) + ' ' + k[0] + ' ' + (k[1] - 22) + 'Z', SV); });
	na(5 * S + 660, 0, kapi + r(254, -440, 26, 440, SJ2) + r(232, -16, 70, 16, SJ2, 7) + r(-12, -440, 292, 26, SJ2, 13)
		+ p('M-26 -424 H26 L78 -356 H-78 Z', N) + r(-86, -362, 172, 18, N2, 8)
		+ p('M172 -416 V-312', 'none', 'stroke="' + SJ2 + '" stroke-width="9"') + p('M140 -312 H204 L172 -256 Z', 'none', 'stroke="' + N + '" stroke-width="13" stroke-linejoin="round"'), 6);
	na(5 * S + 640, 196, mijeh + tipke + dugmad, 14);

	/* 8: koliko ko ima; na Prvoj su i rolna i sapun. Visina stuba je iznos. */
	var X8 = 6 * S, pod = dno(X8 + 700) + 8, h1 = 166, h2 = Math.round(166 * 67.3 / 25.9);
	add(el(X8 + 552, pod, 156, 13, SJ) + el(X8 + 846, pod, 156, 13, SJ));
	add(r(X8 + 408, pod - h1, 288, h1, SJ, 10) + r(X8 + 708, pod - h2, 276, h2, N, 10) + r(X8 + 958, pod - h2 + 6, 26, h2 - 6, N2));
	add(t(X8 + 552, pod - 100, 'Prva', 36, T, 400) + t(X8 + 552, pod - 44, '25.900 KM', 46, T, 700) + t(X8 + 834, pod - 100, 'Druga', 36, B, 400) + t(X8 + 834, pod - 44, '67.300 KM', 46, B, 700));
	add('<g transform="translate(' + (X8 + 500) + ' ' + (pod - h1) + ')">' + rolna(62) + '</g>');
	add('<g transform="translate(' + (X8 + 626) + ' ' + (pod - h1) + ') scale(.52)">' + sapun(false) + '</g>');

	/* 9: pješčani sat u kojem pijesak ne curi */
	na(7 * S + 760, 160, r(-106, -382, 16, 354, SJ2) + r(90, -382, 16, 354, SJ2)
		+ p('M-78 -382 H78 C78 -300 20 -252 12 -206 C20 -160 78 -110 78 -30 H-78 C-78 -110 -20 -160 -12 -206 C-20 -252 -78 -300 -78 -382Z', 'rgba(255,255,255,.14)', 'stroke="' + SV + '" stroke-width="7"')
		+ p('M-72 -344 H72 C68 -290 20 -248 8 -218 H-8 C-20 -248 -68 -290 -72 -344Z', N)
		+ r(-130, -416, 260, 36, B, 12) + r(92, -416, 38, 36, SJ, 10) + r(-130, -34, 260, 34, B, 12) + r(92, -34, 38, 34, SJ, 10), 4, 1.22);

	/* 10: prazna evidencija za sljedeće polugodište */
	var ev = r(-190, -440, 380, 440, SJ2, 24) + r(-168, -412, 336, 390, B, 10) + r(-64, -462, 128, 56, TAMNO, 14) + r(-30, -478, 60, 30, TAMNO, 12)
		+ t(32, -354, 'sapun', 30, T, 700) + t(124, -354, 'papir', 30, T, 700);
	for (i = 0; i < 6; i++) {
		var y = -300 + i * 49;
		ev += t(-144, y, 'toalet ' + (i + 1), 30, T, 400, 'start') + r(-144, y + 14, 288, 2, SV);
		[32, 124].forEach(function (bx) { ev += '<rect x="' + (bx - 15) + '" y="' + (y - 25) + '" width="30" height="30" rx="6" fill="none" stroke="' + SJ2 + '" stroke-width="4"/>'; });
	}
	na(8 * S + 660, 196, ev, 8, 1.14);
	na(8 * S + 930, 0, '<g transform="rotate(11)">' + r(-17, -330, 34, 290, N) + r(5, -330, 12, 290, N2) + r(-17, -366, 34, 36, SV, 9) + p('M-17 -40 H17 L0 8 Z', N3) + p('M-6 -8 H6 L0 8Z', T) + '</g>', -6, 1.14);

	/* 11: ostao je samo tuljac */
	na(9 * S + 790, 124, p('M-104 -300 V-28 A104 28 0 0 0 104 -28 V-300Z', N) + p('M52 -300 H104 V-28 A104 28 0 0 1 52 -4Z', N2)
		+ el(0, -300, 104, 30, N3) + el(0, -297, 84, 22, TAMNO), 6, 1.35);

	window.CRTEZ = o.join('');
})();

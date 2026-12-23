/* Slajdovi 2–11 su jedan komad toalet-papira. Šale se dešavaju samom papiru: „nema“ se ponavlja preko
   dva listića, 73 posto listića je otkinuto, sapun je rupa, „naredni period“ ne staje, papir se slaže
   u harmoniku, a na kraju ostane kartonska rolna. */
(function () {
	var S = 1080, V1 = 90, V2 = 1350;                           // širina slajda; gornja i donja ivica papira
	var ZID = '#402f65', TAMNO = '#2c1f49', B = '#ffffff', SV = '#ebebee', NAB = '#efedf4', SJ = '#d5d1e0', SJ2 = '#b8b1cc';
	var N = '#ee8031', N2 = '#c9641c', P = '#5271fe', T = '#141414';
	var o = [], i, j, x;
	function add(s) { o.push(s); }
	function r(x, y, w, h, f, rx) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '" rx="' + (rx || 0) + '"/>'; }
	function p(d, f, a) { return '<path d="' + d + '" fill="' + f + '" ' + (a || '') + '/>'; }
	function el(cx, cy, rx, ry, f) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '"/>'; }
	function t(x, y, s, vel, f, a) { return '<text x="' + x + '" y="' + y + '" font-family="Lato" font-weight="900" font-size="' + vel + '" letter-spacing="' + (-0.03 * vel).toFixed(1) + '" fill="' + f + '" ' + (a || '') + '>' + s + '</text>'; }
	function g(x, y, s) { return '<g transform="translate(' + x + ' ' + y + ')">' + s + '</g>'; }
	function val(x) { return 8 * Math.sin(x / S * Math.PI * 1.5); }
	/* rupa u papiru: vidi se zid, a papir na njega baca sjenu */
	function rupa(id, d, dx, dy) { return '<clipPath id="' + id + '"><path d="' + d + '"/></clipPath><g clip-path="url(#' + id + ')">' + p(d, TAMNO) + '<g transform="translate(' + dx + ' ' + dy + ')">' + p(d, ZID) + '</g></g>'; }

	add(r(0, 0, 10 * S, 1440, ZID));

	/* ---- Papir, s otkinutim krajem na slajdu 11 ---- */
	var KRAJ = 9 * S + 756, zub = [0, 26, 8, 34, 14, 40, 6, 30, 12, 44, 18, 36, 4, 28, 10, 38, 16, 24, 2, 32, 12, 42, 8, 30, 16, 38, 6, 26, 0];
	function papir(dy, f) {
		var a = 'M', b = '', n = zub.length - 1;
		for (x = 100; x <= KRAJ; x += 20) a += x + ' ' + (V1 + dy + val(x)).toFixed(1) + ' L';
		for (i = 0; i <= n; i++) a += (KRAJ + zub[i]) + ' ' + (V1 + dy + val(KRAJ) + i * (V2 - V1) / n).toFixed(1) + ' L';
		for (x = KRAJ; x >= 100; x -= 20) b += x + ' ' + (V2 + dy + val(x)).toFixed(1) + ' L';
		return p((a + b).slice(0, -2) + 'Z', f);
	}
	add(papir(16, TAMNO) + papir(0, B));
	/* perforacija tačno na spoju dva slajda */
	for (i = 1; i < 10; i++) add('<path d="M' + i * S + ' ' + (V1 + val(i * S)) + 'V' + (V2 + val(i * S)) + '" stroke="' + SJ2 + '" stroke-width="10" stroke-dasharray="22 18"/>');

	/* ---- 2: rolna ---- */
	add(g(-110, 0, p('M0 90 V1346 A190 50 0 0 0 380 1346 V90Z', B) + p('M296 90 H380 V1346 A190 50 0 0 1 296 1388Z', SJ)
		+ el(190, 90, 190, 50, SV) + '<ellipse cx="190" cy="90" rx="134" ry="35" fill="none" stroke="' + SJ + '" stroke-width="3"/>' + el(190, 90, 72, 19, N) + el(190, 94, 58, 13, TAMNO)));

	/* ---- 3 i 4: „nema“ preko dva listića ---- */
	for (i = 0; i < 5; i++) for (j = 0; j < 7; j++) {
		x = S + 92 + j * 288;
		var yy = 690 + i * 116;
		if (i === 2 && j === 6) continue;
		if (i === 2 && j === 5) { add(r(x - 14, yy - 88, 400, 116, P) + t(x + 12, yy, 'šampon', 104, B)); continue; }
		add(t(x, yy, 'nema', 104, ZID));
	}

	/* ---- 5: jedna rečenica, tri velike riječi ---- */
	add(t(3 * S + 88, 380, 'nikad,', 170, ZID) + t(3 * S + 88, 642, 'ponekad,', 180, ZID) + t(3 * S + 86, 920, 'uglavnom.', 194, ZID));

	/* ---- 6: otkinuto 73 posto listića ---- */
	var X6 = 4 * S, d = 'M' + (X6 + 22) + ' 1400', lijevo = [22, 34, 18, 38, 24, 32, 16, 36, 26, 40, 24], gornja = [0, 22, -8, 26, 2, 30, -4, 20, 6, 28, -6, 24, 0, 18, -10, 26, 4, 22, -2, 14];
	for (i = 0; i < lijevo.length; i++) d += 'L' + (X6 + lijevo[i]) + ' ' + (1360 - i * 98);
	for (i = 0; i < gornja.length; i++) d += 'L' + (X6 + 40 + i * 52.6) + ' ' + (368 + gornja[i]);
	for (i = lijevo.length - 1; i >= 0; i--) d += 'L' + (X6 + S - lijevo[(i * 7) % 11]) + ' ' + (1360 - i * 98);
	d += 'L' + (X6 + S - 22) + ' 1400Z';
	add(rupa('otkinuto', d, 0, 16));
	add(t(X6 + 82, 684, '73 posto', 226, B));

	/* ---- 7: sapun je rupa u papiru ---- */
	add(rupa('sapun', 'M714 640 H746 V566 H650 V606 A18 18 0 0 1 614 606 V552 A22 22 0 0 1 636 530 H862 A18 18 0 0 1 862 566 H790 V640 H822 A14 14 0 0 1 836 654 V696 H888 A72 72 0 0 1 960 768 V1116 A72 72 0 0 1 888 1188 H648 A72 72 0 0 1 576 1116 V768 A72 72 0 0 1 648 696 H700 V654 A14 14 0 0 1 714 640Z'
		.replace(/([MHLA])([^MHVLAZ]*)/g, function (m, k, v) {
			var b = v.trim().split(/\s+/).map(Number);
			if (k === 'H') b[0] += 5 * S + 24; else if (k === 'A') b[5] += 5 * S + 24; else b[0] += 5 * S + 24;
			return k + b.join(' ') + ' ';
		}), 12, 16));

	/* ---- 8: „naredni period“ koji ne staje ---- */
	add(t(6 * S + 84, 700, 'Naredni', 250, N));
	add('<svg x="' + (6 * S) + '" y="0" width="' + S + '" height="1440">' + t(84, 926, 'perioooooooooooo', 250, N) + '</svg>');

	/* ---- 9: cijeli listić je harmonika ---- */
	var H = 8 * S - S, mL = H + 176, mD = H + 890, k = 10, sir = (mD - mL) / k, h1 = V1 - 26, h2 = V2 + 26, zz = 34;
	add(r(H, 0, S, 1440, ZID));
	for (i = 0; i < k; i++) {
		var a1 = mL + i * sir, b1 = a1 + sir + .5, gore = i % 2 ? [h1 + zz, h1] : [h1, h1 + zz], dolje = i % 2 ? [h2 - zz, h2] : [h2, h2 - zz];
		add(p('M' + a1 + ' ' + gore[0] + 'L' + b1 + ' ' + gore[1] + 'V' + dolje[1] + 'L' + a1 + ' ' + dolje[0] + 'Z', i % 2 ? NAB : B));
	}
	var K = 14, tip = 1320 / K;
	add(r(H, 0, 176, 1440, N) + r(H + 146, 0, 30, 1440, N2) + r(H, 60, 112, 1320, B));
	for (i = 1; i < K; i++) add(r(H, 60 + i * tip - 2, 112, 4, SJ2));
	[1, 2, 4, 5, 6, 8, 9, 11, 12, 13].forEach(function (q) { add(r(H + 46, 60 + q * tip - 21, 66, 42, T)); });
	add(r(H + 890, 0, 190, 1440, N) + r(H + 890, 0, 22, 1440, N2));
	for (i = 0; i < 13; i++) for (j = 0; j < 2; j++) add(el(H + 969 + j * 54, 110 + i * 80, 15, 15, B));

	/* ---- 10: koliko ko ima ---- */
	var X10 = 8 * S;
	add(r(X10, 600, 984, 0, B) + r(X10, 590, (984 * 25.9 / 67.3).toFixed(1), 150, ZID) + r(X10, 780, 984, 150, N));
	add('<g font-family="Lato" fill="#fff"><text x="' + (X10 + 96) + '" y="650" font-size="34">Prva gimnazija</text><text x="' + (X10 + 95) + '" y="710" font-size="54" font-weight="700" letter-spacing="-1">25.900 KM</text>'
		+ '<text x="' + (X10 + 96) + '" y="840" font-size="34">Druga gimnazija</text><text x="' + (X10 + 95) + '" y="900" font-size="54" font-weight="700" letter-spacing="-1">67.300 KM</text></g>');

	/* ---- 11: ostala je samo kartonska rolna ---- */
	add(g(9 * S + 836, 0, p('M0 150 V1150 A112 30 0 0 0 224 1150 V150Z', N) + p('M170 150 H224 V1150 A112 30 0 0 1 170 1176Z', N2) + el(112, 150, 112, 30, '#f5a468') + el(112, 153, 94, 22, TAMNO)));

	document.getElementById('crtez').innerHTML = o.join('');
})();

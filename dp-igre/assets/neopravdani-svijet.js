/* Neopravdani: svijet od piksela. Crta Sarajevo od Ilidže do Druge gimnazije,
   tramvaj, kontrolu i učenika. O pravilima igre ne zna ništa (to je neopravdani.js). */
window.DPIG_SVIJET = (function () {
	'use strict';

	var TRAM_END = 14;
	var S = 150; // razmak između stanica
	// Gdje je koja stanica: 0–14 tramvaj, 15 Sutjeska, 16 kapija, 17 ulaz, 18 hodnik, 19 stepenice, 20 učionica.
	var PX = [], PY = [];
	for (var i = 0; i <= TRAM_END; i++) { PX.push(60 + i * S); PY.push(0); }
	var X14 = PX[TRAM_END];
	PX.push(X14 + 150, X14 + 226, X14 + 292, X14 + 356, X14 + 412, X14 + 470);
	PY.push(0, 0, 0, 0, 36, 72);
	var SCHOOL = X14 + 270; // lijevi zid škole
	var WORLD_W = X14 + 620;

	function lerp(a, b, t) { return a + (b - a) * t; }
	function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
	function at(list, p) {
		p = clamp(p, 0, list.length - 1);
		var k = Math.min(list.length - 2, Math.floor(p));
		return lerp(list[k], list[k + 1], p - k);
	}

	function canvas(w, h) {
		var c = document.createElement('canvas');
		c.width = Math.max(1, w); c.height = Math.max(1, h);
		return c;
	}

	function rng(seed) {
		return function () { seed = (seed * 16807) % 2147483647; return (seed & 0xfffffff) / 0x10000000; };
	}

	function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
	function mix(a, b, t) {
		a = hex(a); b = hex(b);
		return '#' + [0, 1, 2].map(function (k) { return ('0' + Math.round(lerp(a[k], b[k], t)).toString(16)).slice(-2); }).join('');
	}

	/* ---------- slova na tabli: bez zamućenja ---------- */

	var textCache = {};
	function text(str, color) {
		var id = str + color;
		if (textCache[id]) return textCache[id];
		var c = canvas(str.length * 11 + 10, 18), x = c.getContext('2d');
		x.font = '18.6667px "Jersey 10"'; // na ovoj veličini slova padaju tačno na piksele
		x.textBaseline = 'alphabetic';
		x.fillStyle = '#fff';
		var w = Math.ceil(x.measureText(str).width);
		x.fillText(str, 0, 14);
		var d = x.getImageData(0, 0, c.width, 18), rgb = hex(color);
		for (var i = 0; i < d.data.length; i += 4) {
			var on = d.data[i + 3] > 110;
			d.data[i] = rgb[0]; d.data[i + 1] = rgb[1]; d.data[i + 2] = rgb[2]; d.data[i + 3] = on ? 255 : 0;
		}
		x.putImageData(d, 0, 0);
		return (textCache[id] = { c: c, w: w });
	}

	/* ---------- likovi ---------- */

	var PAL = {
		O: '#ee7f2d', o: '#c95f17', W: '#ffffff', h: '#3b2418', s: '#f2c29b', t: '#d99f78', k: '#141414',
		y: '#ffd35c', B: '#4f6bff', b: '#3449c4', P: '#222a5e', n: '#2b3050', N: '#1a2148', c: '#8a93b8',
		R: '#d8342c', G: '#2f9e5b', g: '#9aa3ad', e: '#5c6470', m: '#e9e4d6', L: '#ffe9a8'
	};
	var HEAD = ['...WW.....', '..OOOOO...', '.OOOOOOO..', '.ooooooo..', '.hhsssss..', '.hsskssk..', '..ssssss..', '..yyyyyy..'];
	var BODY = ['PPBBBBBB..', 'PPBBBBBBb.', 'PPBBBBBbs.', 'PPBBBBBB..', '.PbbbbbB..'];
	var LEGS = [
		['..nnnnnn..', '..nnn.nnn.', '..nn...nn.', '..kk...kkk'],
		['..nnnnnn..', '...nnnnn..', '...nnnn...', '...kkkk...'],
		['..nnnnnn..', '.nnn..nnn.', 'nnn....nn.', 'kk......kk'],
		['..nnnnnn..', '..nnnnnn..', '..nn..nn..', '..kkk.kkk.']
	];
	var INSPECTOR = [
		'..NNNNNN..', '.NNNNNNNN.', '.kkkkkkkkk', '..tsssss..', '..skssks..', '..ssssss..', '..skkkks..',
		'.NNNNNNNN.', 'NNNNyNNNNN', 'NNNNNNNNNs', 'NNNNyNNNN.', '.NNNNNNNN.', '..nnnnnn..', '..nnn.nnn.', '..nn...nn.', '..kk...kkk'
	];
	var TEACHER = [
		'..hhhhh...', '.hhhhhhh..', '.hsssssh..', '.hskssks..', '..sssss...', '..RRRRR...', '.RRRRRRR..', '.RRRRRRRs.',
		'.sRRRRR...', '..RRRRR...', '..eeeee...', '..eeeee...', '..s..s....', '..kk.kk...'
	];

	function sprite(rows, flip) {
		var c = canvas(rows[0].length, rows.length), x = c.getContext('2d');
		rows.forEach(function (r, j) {
			for (var i = 0; i < r.length; i++) {
				if (r[i] === '.') continue;
				x.fillStyle = PAL[r[i]];
				x.fillRect(flip ? r.length - 1 - i : i, j, 1, 1);
			}
		});
		return c;
	}
	var SPR = null;
	function sprites() {
		if (SPR) return SPR;
		SPR = {
			walk: LEGS.map(function (l) { return sprite(HEAD.concat(BODY, l)); }),
			head: sprite(HEAD.slice(0, 8).concat(['.PBBBBBB..', '.PBBBBBB..'])),
			inspector: sprite(INSPECTOR),
			inspectorTop: sprite(INSPECTOR.slice(0, 12)),
			teacher: sprite(TEACHER)
		};
		return SPR;
	}

	/* ---------- doba dana ---------- */

	// Nebo od 7:35 do 8:00, odozgo prema dolje.
	var SKY = [
		['#0b1033', '#141a4a', '#232663', '#3f2f74', '#6b3d78'],
		['#141c52', '#28307a', '#5a4391', '#a3528a', '#e57a5f'],
		['#2c4796', '#5369bb', '#a07cb8', '#ee9a86', '#ffc873'],
		['#4a86d8', '#79a9e6', '#b5caef', '#ffe0bd', '#ffe9a8']
	];
	var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

	function skyColors(t) {
		var f = clamp(t, 0, 1) * (SKY.length - 1), k = Math.min(SKY.length - 2, Math.floor(f));
		return SKY[k].map(function (c, i) { return hex(mix(c, SKY[k + 1][i], f - k)); });
	}

	/* ---------- gradnja ---------- */

	function Painter(w, h) {
		// y se mjeri od tla prema gore.
		var day = canvas(w, h), light = canvas(w, h), d = day.getContext('2d'), l = light.getContext('2d');
		return {
			w: w, h: h, day: day, light: light,
			r: function (x, y, ww, hh, c) { d.fillStyle = c; d.fillRect(Math.round(x), Math.round(h - y - hh), Math.round(ww), Math.round(hh)); },
			glow: function (x, y, ww, hh, c) { l.fillStyle = c; l.fillRect(Math.round(x), Math.round(h - y - hh), Math.round(ww), Math.round(hh)); },
			img: function (im, x, y) { d.drawImage(im, Math.round(x), Math.round(h - y - im.height)); },
			glowImg: function (im, x, y) { l.drawImage(im, Math.round(x), Math.round(h - y - im.height)); }
		};
	}

	var NEAR_H = 190;

	function block(p, r, x, w, h, c, o) {
		o = o || {};
		var dark = mix(c, '#101430', 0.28), lite = mix(c, '#ffffff', 0.22);
		p.r(x, 0, w, h, c);
		p.r(x, 0, 2, h, dark);
		p.r(x + w - 1, 0, 1, h, lite);
		p.r(x - 1, h, w + 2, 2, dark);
		if (o.snow) { p.r(x - 1, h + 2, w + 2, 2, '#f4f7ff'); p.r(x + 2, h + 1, Math.max(3, w * 0.3), 1, '#f4f7ff'); }
		var sx = o.sx || 7, sy = o.sy || 9, ww = o.ww || 4, wh = o.wh || 5;
		var n = Math.floor((w - 5) / sx), pad = Math.floor((w - (n * sx - (sx - ww))) / 2);
		for (var yy = h - wh - 4; yy > 9; yy -= sy) {
			for (var k = 0; k < n; k++) {
				var xx = x + pad + k * sx;
				p.r(xx, yy, ww, wh, o.glass || '#5f78a8');
				p.r(xx, yy + wh - 1, ww, 1, mix(o.glass || '#5f78a8', '#ffffff', 0.35));
				if (o.balcony) p.r(xx - 1, yy - 2, ww + 2, 2, lite);
				if (r() < (o.lit || 0.34)) p.glow(xx, yy, ww, wh, r() < 0.8 ? '#ffd873' : '#ffb35c');
			}
		}
		if (o.shop) {
			p.r(x + 2, 0, w - 4, 8, '#2a3158');
			p.r(x + 1, 8, w - 2, 2, o.shop);
			for (var q = x + 4; q < x + w - 6; q += 9) { p.r(q, 1, 6, 6, '#9db4e0'); p.glow(q, 1, 6, 6, '#ffe39a'); }
		}
	}

	function house(p, r, x, w, h, snow, c) {
		c = c || ['#e8d9bd', '#d9e0ea', '#eac7a4', '#f0e6d2'][Math.floor(r() * 4)];
		p.r(x, 0, w, h, c);
		var roof = r() < 0.6 ? '#b4472f' : '#8d3b2d';
		for (var k = 0; k <= Math.ceil(w / 4); k++) {
			var y = h + k, ww = w + 4 - k * 4;
			if (ww <= 0) break;
			p.r(x - 2 + k * 2, y, ww, 1, snow ? (k === 0 ? roof : '#f4f7ff') : roof);
		}
		for (var wx = x + 3; wx < x + w - 4; wx += 7) {
			p.r(wx, h - 8, 4, 5, '#5f78a8');
			if (r() < 0.5) p.glow(wx, h - 8, 4, 5, '#ffd873');
		}
		p.r(x + w / 2 - 2, 0, 4, 6, '#5a3a2a');
	}

	function tree(p, r, x, h, snow) {
		p.r(x, 0, 2, h * 0.5, '#4a3328');
		if (snow) {
			p.r(x - 5, h * 0.45, 5, 1, '#4a3328'); p.r(x + 2, h * 0.55, 6, 1, '#4a3328');
			p.r(x - 3, h * 0.65, 3, 1, '#4a3328'); p.r(x + 2, h * 0.75, 3, 1, '#4a3328'); p.r(x, h * 0.5, 1, h * 0.45, '#4a3328');
			p.r(x - 5, h * 0.45 + 1, 4, 1, '#f4f7ff'); p.r(x + 3, h * 0.55 + 1, 5, 1, '#f4f7ff'); p.r(x - 3, h * 0.65 + 1, 2, 1, '#f4f7ff');
		} else {
			p.r(x - 6, h * 0.45, 14, h * 0.35, '#3f8f4f'); p.r(x - 4, h * 0.75, 10, h * 0.22, '#58ab5c'); p.r(x - 6, h * 0.45, 14, 2, '#2f6f40');
		}
	}

	function spruce(p, x, h, snow) {
		p.r(x, 0, 2, 4, '#4a3328');
		for (var k = 0; k < h - 4; k++) {
			var w = Math.max(1, Math.round((1 - k / (h - 4)) * 7) + (k % 5 === 0 ? 2 : k % 5 === 1 ? 1 : 0));
			p.r(x + 1 - w, 4 + k, w * 2, 1, snow && k % 5 >= 3 ? '#e8eefb' : '#235a44');
		}
	}

	function lamp(p, x) {
		p.r(x, 0, 1, 34, '#39406a'); p.r(x, 33, 6, 1, '#39406a'); p.r(x + 4, 31, 4, 2, '#cfd6ef');
		p.glow(x + 4, 31, 4, 2, '#fff3c4');
		// Snop svjetla: svaki drugi piksel.
		for (var y = 0; y < 31; y += 2) for (var k = 0; k < 4 + (31 - y) * 0.45; k += 2) {
			if ((k / 2 + y / 2) % 2) continue;
			p.glow(x + 6 + k - (31 - y) * 0.22, y, 1, 1, 'rgba(255,226,150,.5)');
		}
	}

	function shelter(p, x, name) {
		p.r(x - 25, 0, 1, 24, '#39406a'); p.r(x + 23, 0, 1, 24, '#39406a');
		p.r(x - 28, 24, 55, 2, '#39406a');
		p.r(x - 24, 4, 47, 18, 'rgba(190,212,255,.28)');
		p.r(x - 18, 5, 24, 2, '#8a5a34'); p.r(x - 16, 0, 2, 5, '#39406a'); p.r(x + 2, 0, 2, 5, '#39406a');
		if (!name) return; // Naslovna slika nema table.
		// Tabla visi iznad tramvaja, da se vidi i dok tramvaj stoji na stanici.
		var t = text(name, '#ffffff'), w = t.w + 9;
		p.r(x + 23, 24, 1, 34, '#39406a');
		p.r(x - w / 2 - 1, 55, w + 2, 18, '#141a3c'); p.r(x - w / 2, 56, w, 16, '#4f6bff');
		p.img(t.c, x - t.w / 2, 55);
		p.glow(x - w / 2, 56, w, 16, '#4f6bff'); p.glowImg(t.c, x - t.w / 2, 55);
	}

	var TOWER = ['#c9c3b4', '#b9c0cc', '#d6c4a8', '#a9b4c6', '#cdb9ad'];

	function city(stops, snow) {
		var p = Painter(WORLD_W, NEAR_H), r = rng(4711);
		var o = function (extra) { var b = { snow: snow }; Object.keys(extra || {}).forEach(function (k) { b[k] = extra[k]; }); return b; };
		var x, n, k;
		// Ispuna između stanica, po dijelovima grada.
		function fill(a, b, kind) {
			x = a;
			while (x < b - 14) {
				var w, hh;
				if (kind === 'ilidza') {
					if (r() < 0.5) { w = 16 + r() * 8; house(p, r, x, Math.round(w), 14 + Math.round(r() * 6), snow); } else { w = 12; tree(p, r, x + 6, 24 + r() * 12, snow); }
				} else if (kind === 'poslovno') {
					w = 30 + Math.round(r() * 18); hh = 34 + Math.round(r() * 34);
					block(p, r, x, w, hh, TOWER[Math.floor(r() * 5)], o({ shop: r() < 0.5 ? '#ee7f2d' : '#4f6bff', sx: 8, ww: 6, sy: 8, wh: 4, glass: '#6f8fc8' }));
				} else if (kind === 'soliteri') {
					w = 26 + Math.round(r() * 14); hh = 70 + Math.round(r() * 62);
					block(p, r, x, w, hh, TOWER[Math.floor(r() * 5)], o({ balcony: r() < 0.6, lit: 0.42 }));
				} else {
					w = 28 + Math.round(r() * 14); hh = 42 + Math.round(r() * 26);
					block(p, r, x, w, hh, ['#e6cfa3', '#d9a98a', '#cfd5c2', '#e9d8c0'][Math.floor(r() * 4)], o({ shop: ['#d8342c', '#4f6bff', '#ee7f2d', '#2f9e5b'][Math.floor(r() * 4)] }));
				}
				x += w + 3 + Math.round(r() * 10);
				if (r() < 0.35) { tree(p, r, x + 4, 20 + r() * 10, snow); x += 12; }
			}
		}
		fill(-10, PX[1] - 60, 'ilidza');
		fill(PX[1] - 50, PX[4] + 30, 'poslovno');
		fill(PX[4] + 34, PX[6] - 46, 'soliteri');
		fill(PX[6] + 52, PX[10] - 40, 'soliteri');
		fill(PX[10] + 40, PX[12] - 60, 'centar');
		fill(PX[14] + 64, PX[15] + 44, 'centar');

		// Sivi dom televizije kod Alipašinog mosta.
		x = PX[6] - 44;
		p.r(x, 0, 92, 46, '#8f929c'); p.r(x + 10, 46, 70, 20, '#7c7f8a'); p.r(x + 30, 66, 30, 14, '#8f929c');
		for (k = 0; k < 5; k++) { p.r(x + 4 + k * 18, 10, 12, 30, '#6b6e79'); p.r(x + 6 + k * 18, 16, 8, 4, '#4d5d85'); if (k % 2) p.glow(x + 6 + k * 18, 16, 8, 4, '#ffd873'); }
		p.r(x + 44, 80, 1, 34, '#39406a'); p.r(x + 40, 98, 9, 1, '#39406a'); p.glow(x + 44, 113, 2, 2, '#ff4a3c');
		if (snow) { p.r(x, 46, 10, 2, '#f4f7ff'); p.r(x + 10, 66, 20, 2, '#f4f7ff'); p.r(x + 60, 66, 20, 2, '#f4f7ff'); p.r(x + 30, 80, 30, 2, '#f4f7ff'); }
		// Visoka zgrada na Socijalnom.
		block(p, r, PX[10] - 30, 34, 138, '#b7a894', o({ sx: 6, ww: 4, sy: 7, wh: 4, lit: 0.45 }));
		block(p, r, PX[10] + 8, 26, 60, '#d4c8b2', o({}));
		// Dva blizanca od stakla.
		[PX[12] - 46, PX[12] - 8].forEach(function (tx) {
			block(p, r, tx, 28, 126, '#6d8fc4', o({ sx: 5, ww: 4, sy: 5, wh: 3, glass: '#9fc2f0', lit: 0.3 }));
			p.r(tx + 13, 128, 2, 16, '#39406a'); p.glow(tx + 13, 143, 2, 2, '#ff4a3c');
		});
		block(p, r, PX[12] + 30, 40, 40, '#d9c8a6', o({ shop: '#2f9e5b' }));
		// Žuti hotel kod Tehničke škole.
		x = PX[13] - 44;
		block(p, r, x, 66, 62, '#f0bf3a', o({ sx: 8, ww: 5, sy: 9, wh: 5, glass: '#8a5a24', lit: 0.5 }));
		p.r(x - 6, 0, 80, 14, '#b9752a'); p.r(x, 2, 66, 8, '#5a3a1e'); p.glow(x, 2, 66, 8, '#ffcf6b');
		// Uvrnuti toranj i crkva kod Marijin Dvora.
		x = PX[14] - 64;
		for (k = 0; k < 160; k++) {
			var tw = Math.round(Math.sin(k / 34) * 5);
			p.r(x + tw, k, 24, 1, k % 6 === 0 ? '#a9d2f2' : '#4c86c2');
			p.r(x + tw + 15, k, 2, 1, '#7fb4e2');
			if (k % 6 > 1 && k % 12 < 6 && r() < 0.5) p.glow(x + tw + 3, k, 8, 1, '#ffe39a');
		}
		p.r(x + 10, 160, 2, 18, '#39406a'); p.glow(x + 10, 177, 2, 2, '#ff4a3c');
		x = PX[14] + 22;
		p.r(x, 0, 30, 34, '#d8cdb8'); p.r(x + 8, 34, 14, 26, '#d8cdb8');
		for (k = 0; k < 24; k++) p.r(x + 8 + Math.floor(k * 0.3), 60 + k, Math.max(1, 14 - Math.floor(k * 0.6)), 1, '#4c6a72');
		p.r(x + 14, 84, 2, 7, '#e8c65a'); p.r(x + 12, 88, 6, 1, '#e8c65a');
		p.r(x + 13, 40, 4, 10, '#4d5d85'); p.glow(x + 13, 40, 4, 10, '#ffb35c'); p.r(x + 11, 0, 8, 13, '#5a3a2a');
		if (snow) { p.r(x, 34, 8, 2, '#f4f7ff'); p.r(x + 22, 34, 8, 2, '#f4f7ff'); }

		school(p, r, snow);

		for (n = 0; n <= TRAM_END + 1; n++) {
			if (n < TRAM_END) lamp(p, PX[n] + 74);
			shelter(p, PX[n] + (n === TRAM_END + 1 ? 0 : -2), stops[n] || '');
		}
		return p;
	}

	/* Druga gimnazija u presjeku: hodnik, stepenice i učionica na zadnjem spratu. */
	function school(p, r, snow) {
		var x = SCHOOL, w = 270, fl = 24, top = fl * 4 + 4, k, f;
		// Ograda i kapija.
		for (k = PX[15] + 50; k < x - 4; k += 4) if (Math.abs(k - PX[16]) > 11) p.r(k, 0, 1, 14, '#2a3158');
		p.r(PX[15] + 50, 11, PX[16] - 12 - PX[15] - 50, 1, '#2a3158'); p.r(PX[16] + 12, 11, x - PX[16] - 14, 1, '#2a3158');
		p.r(PX[16] - 13, 0, 4, 20, '#b9a78c'); p.r(PX[16] + 10, 0, 4, 20, '#b9a78c');
		spruce(p, x - 18, 46, snow);
		p.r(x, 0, w, top, '#e9e1cf');
		p.r(x, 0, 14, top, '#d6ccb5');
		// Tri sprata prozora s ljubičastim trakama.
		for (f = 1; f < 4; f++) for (k = 0; k < 9; k++) {
			var wx = x + 18 + k * 28, wy = f * fl + 8;
			p.r(wx, wy, 23, 13, '#8fb0de'); p.r(wx + 11, wy, 1, 13, '#e9e1cf'); p.r(wx, wy + 9, 23, 1, '#e9e1cf');
			p.r(wx, wy - 6, 23, 5, '#8a5f8f');
			if (r() < 0.55) p.glow(wx, wy, 23, 13, 'rgba(255,221,130,.85)');
		}
		p.r(x - 2, top, w + 4, 3, '#4a4f74');
		if (snow) p.r(x - 2, top + 3, w + 4, 2, '#f4f7ff');
		var t = text('Druga gimnazija', '#ffffff');
		p.r(x + 22, top + 3, t.w + 10, 18, '#141a3c'); p.img(t.c, x + 27, top + 3); p.glow(x + 22, top + 3, t.w + 10, 18, '#141a3c'); p.glowImg(t.c, x + 27, top + 3);
		// Presjek: prizemlje.
		function room(rx, ry, rw, rh, wall, floor) {
			p.r(rx - 2, ry - 2, rw + 4, rh + 4, '#4a4f74');
			p.r(rx, ry, rw, rh, wall); p.r(rx, ry, rw, 2, floor);
			p.glow(rx, ry, rw, rh, wall); p.glow(rx, ry, rw, 2, floor);
		}
		function both(a, b, c, d, col) { p.r(a, b, c, d, col); p.glow(a, b, c, d, col); }
		var hx = x + 14;
		room(hx, 0, 108, 25, '#f3dfb4', '#b98b57');
		for (k = 0; k < 6; k++) { both(hx + 30 + k * 9, 2, 8, 17, k % 2 ? '#4f6bff' : '#3449c4'); both(hx + 35 + k * 9, 9, 1, 2, '#ffd35c'); }
		both(hx + 4, 0, 2, 22, '#4a4f74'); both(hx + 18, 0, 2, 22, '#4a4f74');
		// Stepenište kroz tri sprata.
		var sx = x + 124;
		room(sx, 0, 40, top - 6, '#e8d2a4', '#b98b57');
		for (f = 0; f < 3; f++) for (k = 0; k < 8; k++) {
			var up = f % 2 === 0;
			both(sx + (up ? 3 + k * 4 : 33 - k * 4), 2 + f * fl + k * 3, 5, 2, '#8a6a48');
			both(sx + (up ? 3 + k * 4 : 33 - k * 4) + 2, 4 + f * fl + k * 3, 1, 6, '#a98a62');
		}
		// Učionica.
		var cx = x + 168, cy = 72;
		room(cx, cy, 96, 25, '#fbeec6', '#b98b57');
		both(cx + 60, cy + 9, 30, 13, '#8a5a34'); both(cx + 61, cy + 10, 28, 11, '#1f5a44'); both(cx + 64, cy + 16, 12, 1, '#dff0e6'); both(cx + 64, cy + 13, 17, 1, '#dff0e6');
		for (k = 0; k < 3; k++) { both(cx + 10 + k * 17, cy + 2, 1, 6, '#5a3a2a'); both(cx + 19 + k * 17, cy + 2, 1, 6, '#5a3a2a'); both(cx + 8 + k * 17, cy + 8, 14, 2, '#c08a52'); }
		p.img(sprites().teacher, cx + 80, cy + 2); p.glowImg(sprites().teacher, cx + 80, cy + 2);
		// Zvono.
		both(cx + 4, cy + 18, 7, 5, '#d8342c'); both(cx + 6, cy + 23, 3, 1, '#d8342c');
	}

	function mountains(w, h, seed, base, amp, color, snow) {
		var c = canvas(w, h), x = c.getContext('2d'), r = rng(seed), y = base, v = 0, k;
		var lite = mix(color, '#ffffff', 0.75);
		var f1 = 40 + r() * 20, f2 = 13 + r() * 8;
		for (k = 0; k < w; k++) {
			if (k % 3 === 0) v = (r() - 0.5) * 3;
			y = base + Math.sin(k / f1) * amp + Math.sin(k / f2 + 2) * amp * 0.3 + v;
			var hh = Math.round(y);
			x.fillStyle = color; x.fillRect(k, h - hh, 1, hh);
			if (snow) {
				x.fillStyle = lite;
				var cap = Math.max(0, Math.round((hh - base + amp * 0.5) * 0.55 + (k * 7 % 5)));
				if (cap > 0) x.fillRect(k, h - hh, 1, cap);
			}
		}
		return c;
	}

	/* Padine pune kuća i munara. */
	function slopes(w, snow) {
		var p = Painter(w, 110), r = rng(90210), k, n;
		var hill = snow ? '#8f9cc4' : '#4d7a55', hill2 = snow ? '#aab6da' : '#5f8f60';
		var H = [];
		for (k = 0; k < w; k++) { H[k] = Math.round(46 + Math.sin(k / 70) * 18 + Math.sin(k / 23) * 5); p.r(k, 0, 1, H[k], hill); p.r(k, H[k] - 3, 1, 3, hill2); }
		for (var row = 3; row >= 0; row--) for (k = 4 + row * 5; k < w - 12; k += 11 + Math.floor(r() * 9)) {
			var y = Math.round(H[k] * (0.16 + row * 0.22) + r() * 4), ww = 7 + Math.floor(r() * 4), hh = 5 + Math.floor(r() * 3);
			p.r(k, y, ww, hh, ['#e8dcc6', '#d8cfc4', '#e6c9a8', '#cfd6de'][Math.floor(r() * 4)]);
			p.r(k - 1, y + hh, ww + 2, 2, snow ? '#f4f7ff' : '#a8452f'); p.r(k + 1, y + hh + 2, ww - 2, 1, snow ? '#f4f7ff' : '#a8452f');
			p.r(k + 2, y + 2, 2, 2, '#5f78a8');
			if (r() < 0.5) p.glow(k + 2, y + 2, 2, 2, '#ffd873');
			if (ww > 8 && r() < 0.4) p.glow(k + ww - 3, y + 2, 2, 2, '#ffb35c');
		}
		for (n = 60; n < w - 30; n += 150 + Math.floor(r() * 70)) {
			var b = Math.round(H[n] * 0.5);
			p.r(n, b, 12, 7, '#e9e4d8'); p.r(n + 1, b + 7, 10, 2, '#5f8a8f'); p.r(n + 3, b + 9, 6, 2, '#5f8a8f');
			p.r(n + 14, b, 2, 26, '#efeadf'); p.r(n + 13, b + 19, 4, 1, '#cfc8b8'); p.r(n + 14, b + 26, 2, 4, '#5f8a8f'); p.glow(n + 13, b + 20, 4, 1, '#9dffb8');
		}
		return p;
	}

	/* ---------- svijet ---------- */

	function World(cv, opts) {
		var view = cv.getContext('2d');
		var W = 0, H = 0, scale = 3;
		var scene, sc, lights, lc, skyCanvas, skyKey = '';
		var snow = !!opts.snow, still = !!opts.still;
		var near, hills, far, far2;
		var stars = [], flakes = [], puffs = [], sparks = [];
		var A = {
			pos: 0, mode: 'tram', tramX: PX[0], tram: true, tramSpeed: 0, hop: 0, hopX: 0, inspector: -1, bubble: '', bubbleAt: 'i',
			time: 0, shift: null, ring: false, flash: 0, sitting: false, camX: null, wheel: 0, step: 0, moving: false, shake: 0, door: 0, gold: false
		};
		var bottom = 0; // koliko piksela ekrana odozdo pokriva tabla
		var bottomNow = 0;
		var last = 0, raf = 0, clock = 0, dead = false;

		var r0 = rng(77);
		for (var i = 0; i < 70; i++) stars.push([r0(), r0() * 0.62, r0()]);
		for (i = 0; i < 105; i++) flakes.push([r0(), r0(), 0.5 + r0(), r0() * 6]);

		function build() {
			near = city(opts.stops, snow);
			hills = slopes(1500, snow);
			far = mountains(900, 120, 31, 74, 22, snow ? '#7d8fc6' : '#5a73a8', snow);
			far2 = mountains(900, 120, 12, 58, 14, snow ? '#6678b4' : '#466a86', false);
		}

		function resize(w, h) {
			// Cijeli broj piksela po tački, da slika ostane oštra.
			scale = opts.scale ? opts.scale : h < 720 ? 2 : Math.max(2, Math.min(Math.round(h / 225), Math.max(2, Math.floor(w / 118))));
			W = Math.ceil(w / scale); H = Math.ceil(h / scale);
			cv.width = W; cv.height = H;
			cv.style.width = W * scale + 'px'; cv.style.height = H * scale + 'px';
			view.imageSmoothingEnabled = false;
			scene = canvas(W, H); sc = scene.getContext('2d');
			lights = canvas(W, H); lc = lights.getContext('2d');
			skyCanvas = canvas(W, H); skyKey = '';
			draw();
		}

		function paintSky() {
			var t = Math.round(A.time * 48) / 48, key = t + '/' + W + '/' + H;
			if (key === skyKey) return;
			skyKey = key;
			var x = skyCanvas.getContext('2d'), im = x.createImageData(W, H), d = im.data, cols = skyColors(t), n = cols.length - 1;
			var horizon = Math.max(60, H - 34);
			for (var y = 0; y < H; y++) {
				var f = Math.min(1, y / horizon) * n * 2; // dva koraka po boji
				for (var q = 0; q < W; q++) {
					var s = Math.min(n * 2, Math.floor(f + BAYER[(y & 3) * 4 + (q & 3)] / 16));
					var a = cols[s >> 1], b = cols[Math.min(n, (s >> 1) + (s & 1))], o = (y * W + q) * 4;
					d[o] = (a[0] + b[0]) >> 1; d[o + 1] = (a[1] + b[1]) >> 1; d[o + 2] = (a[2] + b[2]) >> 1; d[o + 3] = 255;
				}
			}
			x.putImageData(im, 0, 0);
		}

		function playerX() { return at(PX, A.pos); }
		function playerY() { return at(PY, A.pos); }

		function tramSprite(x, gy) {
			var L = 88, X = Math.round(x - L / 2), bob = A.tramSpeed > 0.02 && !still ? (Math.floor(clock * 14) % 2) : 0, y = gy - 37 + bob, k;
			function q(a, b, w, h, c) { sc.fillStyle = c; sc.fillRect(X + a, y + b, w, h); }
			function g(a, b, w, h, c) { q(a, b, w, h, c); lc.fillStyle = c; lc.fillRect(X + a, y + b, w, h); }
			lc.clearRect(X, y - 1, L, 38); // svjetla iza tramvaja ne prolaze kroz njega
			// Pantograf.
			q(40, -9, 1, 5, '#2a3158'); q(46, -5, 1, 5, '#2a3158'); q(41, -9, 5, 1, '#2a3158'); q(36, -10, 14, 1, '#141a3c'); q(38, -2, 12, 2, '#39406a');
			// Karoserija.
			q(3, 0, L - 6, 2, '#39406a'); q(1, 2, L - 2, 30, A.gold ? '#fff0b0' : '#f6efdc'); q(0, 5, L, 24, A.gold ? '#fff0b0' : '#f6efdc');
			q(0, 20, L, 8, A.gold ? '#ffd035' : '#ee7f2d'); q(0, 27, L, 2, A.gold ? '#c98f10' : '#c95f17');
			if (A.gold) { lc.globalAlpha = 0.8; g(0, 18, L, 2, '#fff0b0'); g(0, 20, L, 8, '#ffd035'); g(0, 27, L, 2, '#c98f10'); lc.globalAlpha = 1; }
			if (A.gold) for (k = 0; k < 6; k++) { var tw = (Math.floor(clock * 3) + k * 5) % 9; if (tw < 2 && !still) g(8 + k * 14, 21 + (k % 3) * 2, 1 + tw, 1, '#ffffff'); } q(0, 29, L, 3, '#39406a');
			if (snow) q(6, -1, 26, 1, '#f4f7ff');
			// Prozori i ljudi iza stakla.
			g(4, 5, L - 8, 13, '#2a2f52');
			g(5, 6, L - 10, 12, '#ffe7ae');
			// Vrata su iza ljudi: kad neko prođe pored njih, ostaje vidljiv.
			if (A.gold && !A.door) g(16, 18, 14, 11, '#ffe58a'); else q(16, 18, 14, 11, A.door ? '#141a3c' : '#e6dcc4');
			if (A.door) g(17, 6, 12, 22, '#ffd98a'); else q(22, 18, 1, 11, '#39406a');
			var S1 = sprites();
			// Putnici sjede, a kontrola stoji i prolazi ispred njih.
			[[21, '#7a5a8f', '#3b2418'], [35, '#2f9e5b', '#1a1a1a'], [50, '#8a93b8', '#b98b57']].forEach(function (m) {
				g(m[0], 10, 6, 4, '#e0ad86'); g(m[0], 9, 6, 2, m[2]); g(m[0] - 1, 14, 8, 4, m[1]);
			});
			if (A.mode === 'tram') clip(S1.head, X + 64, y + 6, 12);
			[30, 45, 61, 76].forEach(function (a) { g(a, 5, 1, 13, '#39406a'); });
			if (!A.door) g(16, 5, 1, 13, '#39406a');
			if (A.inspector >= 0) {
				var ix = inspectorAt();
				// Korak prati pomak, pa nema treperenja dok stoji.
				clip(S1.inspectorTop, X + Math.round(ix), y + 6 + (A.inspectorStep && Math.round(ix) % 2 ? 1 : 0), A.inspectorStep && Math.round(ix) % 2 ? 11 : 12);
			}
			q(61, 18, 1, 11, '#39406a');
			g(L - 2, 22, 2, 3, '#fff6cf'); g(0, 22, 1, 3, '#ff4a3c');
			// Displej linije.
			g(L - 15, 1, 11, 4, '#141414'); g(L - 10, 1, 1, 4, '#ff9a3c'); g(L - 12, 1, 3, 1, '#ff9a3c'); g(L - 11, 3, 2, 1, '#ff9a3c'); g(L - 12, 4, 3, 1, '#ff9a3c');
			// Točkovi.
			[12, 22, 62, 72].forEach(function (a) {
				q(a, 31, 6, 5, '#141a3c'); q(a + 1, 32, 4, 3, '#8a93b8');
				var ph = Math.floor(A.wheel) % 4; q(a + [1, 3, 4, 2][ph], 32 + [0, 0, 2, 2][ph], 1, 1, '#141a3c');
			});
			// Snop fara.
			lc.fillStyle = 'rgba(255,240,180,.4)';
			for (k = 2; k < 34; k += 2) for (var j = 0; j < 2 + k * 0.35; j += 2) if (((k + j) / 2) % 2 < 1) lc.fillRect(X + L + k, y + 23 - Math.round(k * 0.08) + j, 1, 1);
		}
		// Kontrola zastane kod svakog putnika, pa krene dalje. Na kraju dolazi pravo po tebe.
		var WALK = [[0, 4], [0.14, 11], [0.3, 11], [0.4, 25], [0.55, 25], [0.65, 40], [0.8, 40], [1, 53]];
		function inspectorAt() {
			var f = clamp(A.inspector, 0, 1);
			for (var k = 1; k < WALK.length; k++) {
				if (f <= WALK[k][0]) {
					var p0 = WALK[k - 1], p1 = WALK[k];
					A.inspectorStep = p1[1] !== p0[1] && f < 1;
					return lerp(p0[1], p1[1], (f - p0[0]) / (p1[0] - p0[0]));
				}
			}
			return 53;
		}
		function clip(img, x, y, h) {
			[sc, lc].forEach(function (c) { c.drawImage(img, 0, 0, img.width, h, x, y, img.width, h); });
		}

		function studentSprite(gy) {
			var S1 = sprites(), x = Math.round(playerX() + A.hopX), y = gy - Math.round(playerY());
			var up = Math.round(Math.sin(clamp(A.hop, 0, 1) * Math.PI) * 16);
			if (A.mode === 'scooter') {
				lc.clearRect(x - 12, y - 24, 26, 24);
				var b = Math.floor(clock * 20) % 2 && A.moving && !still ? 1 : 0;
				[sc, lc].forEach(function (c) {
					c.fillStyle = '#39d98a';
					c.fillRect(x - 10, y - 4 - b, 20, 2); c.fillRect(x + 9, y - 22 - b, 2, 19); c.fillRect(x + 6, y - 23 - b, 6, 2);
					c.fillStyle = '#141414'; c.fillRect(x - 12, y - 4, 4, 4); c.fillRect(x + 9, y - 4, 4, 4);
					c.fillStyle = '#fff6cf'; c.fillRect(x + 11, y - 20 - b, 2, 2);
				});
				sc.drawImage(S1.walk[3], x - 6, y - 21 - b);
				if (A.moving && !still) {
					sc.fillStyle = '#ffffff';
					for (var k = 0; k < 5; k++) sc.fillRect(x - 22 - ((clock * 90 + k * 17) % 34), y - 4 - k * 4, 9, 1);
				}
				return;
			}
			lc.save(); lc.globalCompositeOperation = 'destination-out';
			lc.drawImage(S1.walk[3], x - 5, y - 19 - up); lc.restore();
			var frame = A.moving ? [0, 1, 2, 1][Math.floor(A.step) % 4] : 3;
			var img = S1.walk[frame], rows = A.sitting ? 13 : 17;
			sc.drawImage(img, 0, 0, 10, rows, x - 5, y - rows - up - (A.sitting ? 3 : 0) + (frame === 1 ? 1 : 0) - 2, 10, rows);
			if (A.pos > 16.6) lc.drawImage(img, 0, 0, 10, rows, x - 5, y - rows - up - (A.sitting ? 3 : 0) + (frame === 1 ? 1 : 0) - 2, 10, rows);
		}

		function bubble(str, x, y) {
			var t = text(str, '#141414'), w = t.w + 8;
			x = Math.round(clamp(x - w / 2, 2, W - w - 2)); y = Math.round(y);
			sc.fillStyle = '#141414'; sc.fillRect(x - 1, y, w + 2, 18); sc.fillRect(x, y - 1, w, 20);
			sc.fillStyle = '#ffffff'; sc.fillRect(x, y, w, 18);
			sc.drawImage(t.c, x + 4, y);
		}

		function draw() {
			if (!W || !near) return;
			paintSky();
			var t = A.time, night = clamp(1 - t * 1.15, 0, 1), jig = A.shake && !still ? Math.round(Math.sin(clock * 70) * A.shake) : 0;
			var lift = Math.round(bottomNow / scale);
			var visible = H - lift;
			var gy = H - lift - Math.min(22, Math.max(9, Math.round(visible * 0.1)));
			// Kamera prati igrača; kad je mali prostor, i uz stepenice.
			var want = A.camX === null ? playerX() + (A.shift ? W * A.shift : W > 220 ? W * 0.08 : 4) : A.camX;
			var cx = Math.round(clamp(want, W / 2 - 40, WORLD_W - W / 2 + 10) - W / 2) + jig;
			var climb = A.camX === null ? Math.round(clamp(playerY() - Math.max(0, visible * 0.18), 0, 72)) : 0;
			gy += climb;

			view.drawImage(skyCanvas, 0, 0);
			// Zvijezde, mjesec, sunce.
			if (night > 0.25) {
				stars.forEach(function (s) {
					var tw = still ? 1 : Math.sin(clock * 1.5 + s[2] * 30);
					if (s[2] > night * 1.2 || tw < -0.6) return;
					view.fillStyle = s[2] > 0.5 ? '#ffffff' : '#aab4ee'; view.fillRect(Math.floor(s[0] * W), Math.floor(s[1] * gy), 1, 1);
				});
			}
			var sy = Math.round(lerp(gy - 40, gy - 118, clamp((t - 0.35) / 0.65, 0, 1)));
			if (t > 0.35) {
				disc(view, Math.round(W * 0.74), sy, 13, '#ffd35c'); disc(view, Math.round(W * 0.74), sy, 10, '#fff0b0');
			}
			sc.clearRect(0, 0, W, H); lc.clearRect(0, 0, W, H);
			sc.drawImage(far, -Math.round(cx * 0.07) - 30, gy - 120 - 34);
			tint(0.34 + night * 0.36, t);
			sc.drawImage(far2, -Math.round(cx * 0.12) - 90, gy - 120 - 22);
			sc.drawImage(hills.day, -Math.round(cx * 0.3) - 20, gy - 108);
			lc.drawImage(hills.light, -Math.round(cx * 0.3) - 20, gy - 108);
			tint(0.16 + night * 0.4, t);
			// Magla u dolini.
			sc.fillStyle = mix('#3a3f7c', '#f6d9c4', t);
			for (var y = 0; y < 26; y++) for (var q = (y * 7 + Math.floor(clock * 3)) % 4; q < W; q += 4) if (BAYER[(y & 3) * 4 + (q >> 2 & 3)] < y * 0.6) sc.fillRect(q, gy - 34 + y, 3, 1);
			sc.drawImage(near.day, -cx, gy - NEAR_H);
			lc.save(); lc.globalCompositeOperation = 'destination-out'; lc.drawImage(near.day, -cx, gy - NEAR_H); lc.restore();
			lc.drawImage(near.light, -cx, gy - NEAR_H);
			// Tlo: trotoar, šine, ulica.
			ground(cx, gy);
			if (A.tram) tramSprite(A.tramX - cx, gy + 4);
			sc.save(); lc.save(); sc.translate(-cx, 0); lc.translate(-cx, 0);
			if (A.mode !== 'tram' && A.mode !== 'none') studentSprite(gy + (A.pos < 15 ? 6 : 2));
			particles();
			sc.restore(); lc.restore();
			tint(night * 0.55, t);

			if (snow) snowfall(cx, false);
			view.drawImage(scene, 0, 0);
			view.globalAlpha = clamp(0.25 + night * 0.95, 0, 1);
			view.drawImage(lights, 0, 0);
			view.globalAlpha = 1;
			if (A.bubble) {
				sc.clearRect(0, 0, W, H);
				var bx = A.bubbleAt === 'i' ? A.tramX - cx - 40 + inspectorAt() : playerX() - cx;
				bubble(A.bubble, bx, gy - (A.bubbleAt === 'i' ? 64 : 46) - playerY());
				view.drawImage(scene, 0, 0);
			}
			if (A.ring) ringLines(gy, cx);
			if (snow) snowfall(cx, true);
			if (A.flash > 0) { view.globalAlpha = A.flash; view.fillStyle = A.flashColor || '#ffffff'; view.fillRect(0, 0, W, H); view.globalAlpha = 1; }
		}

		/* Većina pahulja pada iza grada. One ispred su prigušene, da ne kvare bijela slova na tablama. */
		function snowfall(cx, front) {
			view.fillStyle = front ? '#a9b8ea' : '#ffffff';
			flakes.forEach(function (f, k) {
				if ((k % 3 === 0) !== front) return;
				var fx = (f[0] * W * 1.4 + Math.sin(clock * 0.7 + f[3]) * 6 - cx * 0.6 * f[2]) % W, fy = (f[1] * H + (still ? 0 : clock * 14 * f[2])) % H;
				view.fillRect(Math.floor(fx < 0 ? fx + W : fx), Math.floor(fy), !front && f[2] > 1.2 ? 2 : 1, !front && f[2] > 1.2 ? 2 : 1);
			});
		}

		function disc(c, x, y, r, col) {
			c.fillStyle = col;
			for (var k = -r; k <= r; k++) { var w = Math.round(Math.sqrt(r * r - k * k)); c.fillRect(x - w, y + k, w * 2, 1); }
		}

		function tint(a, t) {
			if (a <= 0.01) return;
			sc.save(); sc.globalCompositeOperation = 'source-atop'; sc.globalAlpha = clamp(a, 0, 1);
			sc.fillStyle = mix('#10164a', '#b98fc0', clamp(t, 0, 1)); sc.fillRect(0, 0, W, H); sc.restore();
		}

		function ground(cx, gy) {
			var end = SCHOOL - cx, q;
			sc.fillStyle = snow ? '#dfe6f7' : '#b9b4a8'; sc.fillRect(0, gy, W, 3);
			sc.fillStyle = snow ? '#a9b4d6' : '#8b877e'; sc.fillRect(0, gy + 3, W, 1);
			sc.fillStyle = '#5a5f7c'; sc.fillRect(0, gy + 4, W, H - gy);
			sc.fillStyle = '#6b7090';
			for (q = -(cx % 10) - 10; q < W; q += 10) sc.fillRect(q, gy + 6, 5, 2);
			sc.fillStyle = '#c3cbe2'; sc.fillRect(0, gy + 5, W, 1); sc.fillRect(0, gy + 9, W, 1);
			if (snow) { sc.fillStyle = '#eef2fc'; for (q = -(cx % 46) - 46; q < W; q += 46) { sc.fillRect(q, gy + 12, 26, 2); sc.fillRect(q + 4, gy + 11, 14, 1); } }
			sc.fillStyle = '#4b4f6a'; sc.fillRect(0, gy + 14, W, H - gy);
			sc.fillStyle = '#e8e2cf'; for (q = -(cx % 34) - 34; q < W; q += 34) sc.fillRect(q, gy + 18, 16, 1);
			// Kej i Miljacka, kad se vidi ispod ulice.
			if (H > gy + 34) {
				sc.fillStyle = snow ? '#dfe6f7' : '#a39c8d'; sc.fillRect(0, gy + 32, W, 4);
				sc.fillStyle = '#39406a'; sc.fillRect(0, gy + 24, W, 1);
				for (q = -(cx % 12) - 12; q < W; q += 12) sc.fillRect(q, gy + 24, 1, 8);
				sc.fillStyle = '#7a7f98'; sc.fillRect(0, gy + 36, W, 12);
				sc.fillStyle = '#676c88'; for (var wy = 0; wy < 3; wy++) for (q = -(cx % 16) - 16 + (wy % 2) * 8; q < W; q += 16) sc.fillRect(q, gy + 37 + wy * 4, 1, 3);
				sc.fillStyle = '#34599a'; sc.fillRect(0, gy + 48, W, H);
				for (wy = 0; gy + 51 + wy * 5 < H; wy++) {
					sc.fillStyle = wy % 2 ? '#4a76b8' : '#6f9ad2';
					var gap = 26 + (wy * 7) % 13, run = still ? 0 : clock * (3 + wy % 3);
					for (q = -((cx + run + wy * 11) % gap) - gap; q < W; q += gap) sc.fillRect(Math.round(q), gy + 51 + wy * 5, 6 + (wy * 5) % 7, 1);
				}
			}
			if (end < W) { sc.fillStyle = snow ? '#e9eefb' : '#c9c2b2'; sc.fillRect(Math.max(0, end - 110), gy, W, 10); sc.fillStyle = snow ? '#b8c2de' : '#a39c8d'; sc.fillRect(Math.max(0, end - 110), gy + 10, W, 2); }
			// Kontaktna mreža do kraja pruge.
			var we = PX[TRAM_END] + 120 - cx;
			sc.fillStyle = '#39406a'; sc.fillRect(0, gy - 43, Math.min(W, we), 1);
			for (q = 0; q <= TRAM_END; q++) { var px = PX[q] + 88 - cx; if (px > -4 && px < W + 4) { sc.fillRect(px, gy - 50, 2, 50); sc.fillRect(px - 12, gy - 47, 12, 1); } }
		}

		function particles() {
			puffs = puffs.filter(function (p) { return p.life > 0; });
			puffs.forEach(function (p) {
				sc.globalAlpha = clamp(p.life * 2, 0, 1); sc.fillStyle = p.c;
				sc.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s);
				if (p.glow) { lc.globalAlpha = sc.globalAlpha; lc.fillStyle = p.c; lc.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s); }
			});
			sc.globalAlpha = 1; lc.globalAlpha = 1;
		}

		function ringLines(gy, cx) {
			var bx = SCHOOL + 168 + 8 - cx, by = gy - 72 - 22;
			view.fillStyle = '#ffd35c';
			var n = Math.floor(clock * 12) % 3;
			for (var k = 0; k < 10; k++) {
				var a = k / 10 * Math.PI * 2, d = 9 + n * 4;
				view.fillRect(Math.round(bx + Math.cos(a) * d), Math.round(by + Math.sin(a) * d), 2, 2);
			}
		}

		function loop(now) {
			if (dead) return;
			raf = requestAnimationFrame(loop);
			if (document.hidden || now - last < 30) return;
			var dt = Math.min(0.1, (now - last) / 1000);
			last = now; clock += dt;
			bottomNow = Math.abs(bottom - bottomNow) < 1 || still ? bottom : lerp(bottomNow, bottom, Math.min(1, dt * 8));
			A.wheel += A.tramSpeed * dt * 60; A.step += dt * 12;
			puffs.forEach(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 0) * dt; p.life -= dt; });
			if (!still && A.mode === 'walk' && !A.moving && Math.random() < dt * 0.9 && A.pos < 16.6) {
				puffs.push({ x: playerX() + 5, y: groundY() - 12, vx: 7, vy: -5, life: 0.6, s: 2, c: '#ffffff' });
			}
			if (!still && A.tram && A.tramSpeed > 0.4 && Math.random() < dt * 5) spark();
			draw();
		}
		function groundY() {
			var lift = Math.round(bottomNow / scale), visible = H - lift;
			return H - lift - Math.min(22, Math.max(9, Math.round(visible * 0.1))) + (A.camX === null ? Math.round(clamp(playerY() - Math.max(0, visible * 0.18), 0, 72)) : 0);
		}
		function spark() {
			for (var k = 0; k < 4; k++) puffs.push({ x: A.tramX - 2, y: groundY() - 43, vx: -20 - Math.random() * 30, vy: -20 + Math.random() * 30, g: 120, life: 0.35, s: 1, c: '#fff3a0', glow: true });
		}

		return {
			A: A,
			start: function () { build(); last = performance.now(); raf = requestAnimationFrame(loop); },
			stop: function () { dead = true; cancelAnimationFrame(raf); },
			resize: resize,
			/* Koliko piksela ekrana odozdo je pokriveno (svijet se podigne iznad toga). */
			cover: function (px, now) { bottom = Math.max(0, px); if (now) bottomNow = bottom; },
			draw: draw,
			x: function (pos) { return at(PX, pos); },
			confetti: function () {
				var c = ['#ffd35c', '#ee7f2d', '#4f6bff', '#39d98a', '#ffffff'];
				for (var k = 0; k < (still ? 0 : 46); k++) puffs.push({ x: playerX(), y: groundY() - 18 - playerY(), vx: (Math.random() - 0.5) * 130, vy: -40 - Math.random() * 90, g: 170, life: 0.8 + Math.random() * 0.7, s: 2, c: c[k % 5], glow: true });
			},
			/* Zlatna kiša za svih 20 bodova. */
			goldRain: function () {
				for (var k = 0; k < (still ? 0 : 90); k++) puffs.push({ x: playerX() - W / 2 + Math.random() * W, y: groundY() - playerY() - 90 - Math.random() * 120, vx: (Math.random() - 0.5) * 16, vy: 18 + Math.random() * 30, g: 26, life: 2 + Math.random() * 1.6, s: 2, c: ['#ffd35c', '#fff0b0', '#ffb72e'][k % 3], glow: true });
			},
			dust: function () {
				for (var k = 0; k < (still ? 0 : 8); k++) puffs.push({ x: playerX() - 4 + Math.random() * 8, y: groundY() - 2 - playerY(), vx: (Math.random() - 0.5) * 40, vy: -18 - Math.random() * 16, g: 60, life: 0.4, s: 2, c: '#ffffff' });
			},
			schoolX: SCHOOL + 190,
			TRAM_END: TRAM_END
		};
	}

	return World;
})();

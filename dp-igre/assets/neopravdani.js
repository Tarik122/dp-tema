/* Neopravdani: pet pitanja, 25 sekundi, put od Ilidže do učionice. */
(function () {
	'use strict';

	var D = window.DPIG;
	var root = document.getElementById('dpig-root');
	if (!root || !D) return;
	var h = D.h;
	var CFG = D.CFG;

	var STOPS = CFG.stops || [];
	var GOAL = parseInt(CFG.goal, 10) || 20;
	var LATE = parseInt(CFG.late, 10) || 15;
	var SECONDS = parseInt(CFG.seconds, 10) || 25;
	var QUESTIONS = parseInt(CFG.question, 10) || 5;
	var TRAM_END = 14; // Marijin Dvor: dalje se ide pješke.
	var GUEST_KEY = 'dpig_np_v1';
	var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	var TIERS = {
		1: { name: 'Čest odgovor', short: 'čest', cls: 't1' },
		2: { name: 'Manje čest', short: 'manje čest', cls: 't2' },
		3: { name: 'Rijedak!', short: 'rijedak', cls: 't3' },
		4: { name: 'Jako rijedak!', short: 'jako rijedak', cls: 't4' }
	};
	// Sve rečenice su bez roda, iste za svakoga.
	var ENDINGS = {
		'na-casu': { title: 'Na času!', text: 'U učionici prije zvona. Danas bez izostanka.', share: 'Na času' },
		'kasnjenje': { title: 'Kašnjenje', text: 'Do škole jesi, ali poslije zvona.', share: 'Kašnjenje' },
		'neopravdani': { title: 'Neopravdani', text: 'Škola je danas ostala daleko. Upisan je neopravdani.', share: 'Neopravdani' }
	};

	var S = {
		date: null, number: 0, nextIn: 0, player: null, game: null,
		phase: 'loading', deadline: 0, tries: [], busy: false, last: null, shown: 0
	};
	var el = {};
	var shell;
	var timerId = null;

	/* ---------- spremanje za goste ---------- */

	function guest() {
		var g = D.store(GUEST_KEY) || {};
		g.stats = g.stats || {};
		return g;
	}

	function saveToken(token) {
		if (S.player || !token) return;
		var g = guest();
		g.date = S.date;
		g.token = token;
		D.store(GUEST_KEY, g);
	}

	function guestToken() {
		var g = guest();
		return g.date === S.date ? g.token || '' : '';
	}

	function guestFinished(position) {
		var g = guest();
		var st = g.stats;
		if (st.recorded === S.date) return;
		st.recorded = S.date;
		st.played = (st.played || 0) + 1;
		st.endings = st.endings || { 'na-casu': 0, kasnjenje: 0, neopravdani: 0 };
		st.endings[ending(position)]++;
		st.best = Math.max(st.best || 0, position);
		if (position >= LATE) {
			var y = new Date(S.date + 'T12:00:00Z');
			y.setUTCDate(y.getUTCDate() - 1);
			st.currentStreak = st.lastWon === y.toISOString().slice(0, 10) ? (st.currentStreak || 0) + 1 : 1;
			st.maxStreak = Math.max(st.maxStreak || 0, st.currentStreak);
			st.lastWon = S.date;
		} else {
			st.currentStreak = 0;
		}
		D.store(GUEST_KEY, g);
	}

	function stats() {
		if (S.player) return S.player.stats;
		var st = guest().stats;
		var y = new Date((S.date || '2000-01-01') + 'T12:00:00Z');
		y.setUTCDate(y.getUTCDate() - 1);
		var alive = st.lastWon === S.date || st.lastWon === y.toISOString().slice(0, 10);
		return {
			played: st.played || 0,
			currentStreak: alive ? st.currentStreak || 0 : 0,
			maxStreak: st.maxStreak || 0,
			best: st.best || 0,
			endings: st.endings || { 'na-casu': 0, kasnjenje: 0, neopravdani: 0 }
		};
	}

	function ending(position) {
		return position >= GOAL ? 'na-casu' : position >= LATE ? 'kasnjenje' : 'neopravdani';
	}

	function stationWord(n) {
		if (n % 10 === 1 && n % 100 !== 11) return 'stanica';
		if (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)) return 'stanice';
		return 'stanica';
	}

	/* ---------- mapa ---------- */

	var SVGNS = 'http://www.w3.org/2000/svg';
	var VB_W = 1110, VB_H = 330;
	// Tačke stanica (viewBox 1110 × 330): niži dio linije, dijagonala, viši dio, pješke, škola.
	var P = [
		[40, 236], [100, 236], [160, 236], [220, 236], [280, 236], [340, 236],
		[400, 176], [460, 126], [520, 126], [580, 126], [640, 126], [700, 126], [760, 126], [820, 126],
		[870, 126], // 14 Marijin Dvor
		[920, 76],  // 15 Sutjeska
		[968, 76],  // 16 kapija
		[1004, 76], // 17 ulaz
		[1040, 76], // 18 hodnik
		[1040, 40], // 19 stepenice
		[1076, 40]  // 20 učionica
	];
	// Dužina puta do svake stanice.
	var LEN = [0];
	for (var i = 1; i < P.length; i++) LEN[i] = LEN[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);

	function svg(tag, attrs, children) {
		var n = document.createElementNS(SVGNS, tag);
		Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
		(children || []).forEach(function (c) { if (c) n.appendChild(c); });
		return n;
	}

	function pathFor(a, b) {
		var d = '';
		for (var i = a; i <= b; i++) d += (i === a ? 'M' : 'L') + P[i][0] + ' ' + P[i][1];
		return d;
	}

	/* Točka na putu na udaljenosti len. */
	function pointAt(len) {
		len = Math.max(0, Math.min(LEN[LEN.length - 1], len));
		for (var i = 1; i < P.length; i++) {
			if (len <= LEN[i]) {
				var t = (len - LEN[i - 1]) / ((LEN[i] - LEN[i - 1]) || 1);
				return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t];
			}
		}
		return P[P.length - 1];
	}

	var ICON = {
		tram: '<rect x="-9" y="-8" width="18" height="16" rx="4"/><path d="M-6 -3h12M-4 8l-3 4M4 8l3 4M-5 -12h10M0 -12v4"/><circle cx="-4" cy="3.5" r="1.2" class="np-fill"/><circle cx="4" cy="3.5" r="1.2" class="np-fill"/>',
		scooter: '<circle cx="-8" cy="7" r="3.5"/><circle cx="8" cy="7" r="3.5"/><path d="M-8 7h11l3-15h4M-2 7l2-3"/>',
		walk: '<circle cx="1" cy="-10" r="2.6" class="np-fill"/><path d="M0 -6l-2 8 4 4 1 6M-2 2l-5 9M-1 -4l-5 4M0 -5l6 3"/>',
		bell: '<path d="M-7 4c2-2 2-5 2-8a5 5 0 0 1 10 0c0 3 0 6 2 8z"/><path d="M-2 7a2 2 0 0 0 4 0"/>'
	};

	function icon(name, x, y, scale) {
		var g = svg('g', { class: 'np-icon', transform: 'translate(' + x + ' ' + y + ') scale(' + (scale || 1) + ')' });
		g.innerHTML = ICON[name];
		return g;
	}

	function buildMap() {
		var map = svg('svg', { viewBox: '0 0 ' + VB_W + ' ' + VB_H, class: 'np-svg', role: 'img', 'aria-label': 'Mapa puta od Ilidže do Druge gimnazije' });

		// Škola: zgrada s krovom.
		var school = svg('g', { class: 'np-school' }, [
			svg('path', { d: 'M950 108V22l63-16 63 16v86z', class: 'np-building' }),
			svg('path', { d: 'M950 22l63-16 63 16', class: 'np-roof' })
		]);
		var schoolLabel = svg('text', { x: 1013, y: 100, class: 'np-label np-label-school', 'text-anchor': 'middle' });
		schoolLabel.textContent = 'Druga gimnazija';
		school.appendChild(schoolLabel);
		map.appendChild(school);

		var segs = [[0, TRAM_END, 'tram'], [TRAM_END, LATE, 'walk'], [LATE, GOAL, 'inside']];
		el.progress = [];
		segs.forEach(function (s) {
			map.appendChild(svg('path', { d: pathFor(s[0], s[1]), class: 'np-line np-' + s[2] }));
		});
		segs.forEach(function (s) {
			var p = svg('path', { d: pathFor(s[0], s[1]), class: 'np-line np-done np-' + s[2] });
			p.style.strokeDasharray = '0 99999';
			el.progress.push({ path: p, from: LEN[s[0]], len: LEN[s[1]] - LEN[s[0]] });
			map.appendChild(p);
		});

		// Stanice i nazivi.
		el.stops = [];
		el.labels = [];
		P.forEach(function (pt, i) {
			var key = i === 0 || i === TRAM_END || i === LATE || i === GOAL;
			var cls = 'np-stop' + (i > TRAM_END ? ' is-foot' : '') + (i > LATE ? ' is-inside' : '') + (key ? ' is-key' : '');
			var dot = i === LATE
				? svg('rect', { x: pt[0] - 10, y: pt[1] - 10, width: 20, height: 20, rx: 4, class: cls + ' is-bus' })
				: svg('circle', { cx: pt[0], cy: pt[1], r: key ? 9 : (i > LATE ? 5 : 7), class: cls });
			el.stops.push(dot);
			map.appendChild(dot);
			var label = svg('text', { class: 'np-label' + (key ? ' is-key' : '') });
			label.textContent = STOPS[i] || '';
			var below = i <= 6 || i === TRAM_END;
			if (i > LATE) {
				label.setAttribute('class', 'np-label np-label-inside');
			} else if (i === LATE) {
				label.setAttribute('x', pt[0] - 4);
				label.setAttribute('y', pt[1] - 20);
				label.setAttribute('text-anchor', 'end');
			} else {
				var dx = 6, dy = below ? 22 : -20;
				label.setAttribute('x', pt[0] + dx);
				label.setAttribute('y', pt[1] + dy);
				label.setAttribute('transform', 'rotate(' + (below ? 38 : -38) + ' ' + (pt[0] + dx) + ' ' + (pt[1] + dy) + ')');
			}
			el.labels.push(label);
			map.appendChild(label);
		});
		map.appendChild(icon('bell', P[GOAL][0], P[GOAL][1] - 20, 0.9));

		// Igrač: krug i značka s prijevozom.
		el.badgeIcon = svg('g', { class: 'np-badge-icon' });
		el.badge = svg('g', { class: 'np-badge' }, [
			svg('path', { d: 'M-17 -50h34a6 6 0 0 1 6 6v22a6 6 0 0 1-6 6H6l-6 7-6-7h-11a6 6 0 0 1-6-6v-22a6 6 0 0 1 6-6z', class: 'np-badge-bg' }),
			el.badgeIcon
		]);
		el.dot = svg('circle', { r: 11, class: 'np-me' });
		el.me = svg('g', { class: 'np-me-g' }, [el.dot, el.badge]);
		map.appendChild(el.me);
		el.svg = map;
		return map;
	}

	function setBadge(kind) {
		if (el.badgeKind === kind) return;
		el.badgeKind = kind;
		el.badgeIcon.innerHTML = '';
		var g = icon(kind, 0, -33, 0.95);
		el.badgeIcon.appendChild(g);
		el.me.setAttribute('data-kind', kind);
	}

	/* Kamera: dio mape koji se vidi (viewBox). */
	var cam = { x: 0, y: 0, w: VB_W, h: VB_H };
	var camTarget = null;

	function boxAspect() {
		var r = el.mapBox.getBoundingClientRect();
		return r.width && r.height ? r.width / r.height : VB_W / VB_H;
	}

	function camFor(len, overview) {
		var a = boxAspect();
		var w, hgt, cx, cy;
		if (overview) {
			w = VB_W + 20;
			hgt = w / a;
			if (hgt < VB_H + 10) { hgt = VB_H + 10; w = hgt * a; }
			return { x: VB_W / 2 - w / 2, y: VB_H / 2 - hgt / 2, w: w, h: hgt };
		}
		var px = el.mapBox.getBoundingClientRect().width || 600;
		w = Math.min(VB_W + 20, Math.max(380, px * 0.95));
		hgt = w / a;
		var pt = pointAt(len);
		cx = pt[0] + w * 0.12;
		cy = pt[1] + 6;
		var minX = -10, maxX = VB_W + 10;
		cx = Math.max(minX + w / 2, Math.min(maxX - w / 2, cx));
		if (hgt >= VB_H) cy = VB_H / 2;
		else cy = Math.max(hgt / 2 - 16, Math.min(VB_H - hgt / 2, cy));
		return { x: cx - w / 2, y: cy - hgt / 2, w: w, h: hgt };
	}

	function applyCam() {
		el.svg.setAttribute('viewBox', cam.x.toFixed(1) + ' ' + cam.y.toFixed(1) + ' ' + cam.w.toFixed(1) + ' ' + cam.h.toFixed(1));
		// Slova uvijek iste veličine na ekranu.
		var px = el.mapBox.getBoundingClientRect().width || 600;
		var unit = cam.w / px;
		el.svg.style.setProperty('--np-u', unit.toFixed(3));
		el.svg.classList.toggle('is-far', unit > 1.45);
	}

	/* Pomjeri igrača s jedne udaljenosti na drugu (i kameru za njim). */
	var anim = null;
	var curLen = 0;
	var overview = true;

	function drawAt(len) {
		curLen = len;
		var pt = pointAt(len);
		el.me.setAttribute('transform', 'translate(' + pt[0].toFixed(1) + ' ' + pt[1].toFixed(1) + ')');
		el.progress.forEach(function (p) {
			var done = Math.max(0, Math.min(p.len, len - p.from));
			p.path.style.strokeDasharray = done.toFixed(1) + ' 99999';
		});
		for (var i = 0; i < el.stops.length; i++) {
			el.stops[i].classList.toggle('is-passed', LEN[i] <= len + 0.5);
		}
	}

	function moveTo(position, opts) {
		opts = opts || {};
		var to = LEN[Math.max(0, Math.min(GOAL, position))];
		var from = curLen;
		var target = camFor(to, opts.overview);
		overview = !!opts.overview;
		if (anim) cancelAnimationFrame(anim.id);
		anim = null;
		el.me.classList.remove('is-moving', 'is-scooter');
		var stopsMoved = Math.abs(position - (opts.fromPos === undefined ? position : opts.fromPos));
		var per = opts.kind === 'scooter' ? 150 : opts.kind === 'walk' ? 420 : 300;
		var dur = reduceMotion || opts.instant ? 0 : Math.min(2600, 350 + stopsMoved * per);
		var c0 = { x: cam.x, y: cam.y, w: cam.w, h: cam.h };
		if (dur === 0) {
			cam = target;
			applyCam();
			drawAt(to);
			updateBadge(position);
			if (opts.done) opts.done();
			return;
		}
		el.me.classList.add('is-moving');
		if (opts.kind === 'scooter') el.me.classList.add('is-scooter');
		var t0 = performance.now();
		anim = { id: 0 };
		function frame(now) {
			var t = Math.min(1, (now - t0) / dur);
			var e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
			var len = from + (to - from) * e;
			drawAt(len);
			var follow = camFor(len, opts.overview);
			var k = opts.overview ? e : Math.min(1, e * 1.4);
			cam = {
				x: c0.x + ((opts.overview ? target : follow).x - c0.x) * k,
				y: c0.y + ((opts.overview ? target : follow).y - c0.y) * k,
				w: c0.w + (target.w - c0.w) * e,
				h: c0.h + (target.h - c0.h) * e
			};
			applyCam();
			var at = 0;
			while (at < GOAL && LEN[at + 1] <= len) at++;
			updateBadge(at, opts.kind);
			if (t < 1) { anim.id = requestAnimationFrame(frame); return; }
			anim = null;
			el.me.classList.remove('is-moving', 'is-scooter');
			updateBadge(position);
			if (opts.done) opts.done();
		}
		anim.id = requestAnimationFrame(frame);
	}

	function updateBadge(position, kind) {
		if (kind === 'scooter') { setBadge('scooter'); return; }
		var g = S.game;
		if (g && g.kicked && !el.me.classList.contains('is-moving')) { setBadge('walk'); return; }
		setBadge(position >= TRAM_END ? 'walk' : 'tram');
	}

	function setKicked(on) {
		el.me.classList.toggle('is-kicked', !!on);
	}

	function refit() {
		cam = camFor(curLen, overview);
		applyCam();
	}

	/* ---------- izgled stranice ---------- */

	function build() {
		shell = new D.Shell(root, {
			game: 'neopravdani',
			onHelp: showHelp,
			onStats: showStats,
			onLogin: function () { load(); },
			getPlayer: function () { return S.player; },
			boardHints: {
				today: 'Ko je danas stigao najdalje (pa najbrže).',
				streak: 'Dani zaredom bez neopravdanog (do Sutjeske ili dalje).',
				month: 'Dani ovog mjeseca bez neopravdanog.'
			}
		});
		el.mapBox = h('div', { class: 'np-map' }, []);
		el.mapBox.appendChild(buildMap());
		el.where = h('div', { class: 'np-where', 'aria-live': 'polite' });
		el.stage = h('div', { class: 'np-stage' });
		root.insertBefore(h('div', { class: 'np-body' }, [
			h('div', { class: 'np-card' }, [el.mapBox, el.where]),
			el.stage
		]), shell.toasts);
		window.addEventListener('resize', function () { if (!anim) refit(); });
		setBadge('tram');
		drawAt(0);
	}

	function stageSet(children) {
		el.stage.innerHTML = '';
		children.forEach(function (c) { if (c) el.stage.appendChild(c); });
	}

	function whereLine(position) {
		el.where.innerHTML = '';
		var name = STOPS[position] || '';
		var mode = position >= GOAL ? 'U učionici' : position > LATE ? 'U školi' : position >= TRAM_END ? 'Pješke' : 'Tramvaj 3';
		if (S.game && S.game.kicked && position < TRAM_END) mode = 'Pješke do sljedeće stanice';
		el.where.appendChild(h('span', { class: 'np-where-now' }, [h('span', { class: 'np-where-label', text: mode }), h('strong', { text: name })]));
		el.where.appendChild(h('span', { class: 'np-where-goal' }, [
			h('span', { class: 'np-where-label', text: 'Do učionice' }),
			h('strong', { text: Math.max(0, GOAL - position) + ' ' + stationWord(Math.max(0, GOAL - position)) })
		]));
	}

	function legend() {
		var rows = [
			['t1', 'Čest odgovor', '1 stanica'],
			['t2', 'Manje čest', '2 stanice'],
			['t3', 'Rijedak', '3 stanice'],
			['t4', 'Jako rijedak', 'romobil, 4 stanice'],
			['t0', 'Bez odgovora', 'kontrola te izbaci']
		];
		return h('ul', { class: 'np-legend' }, rows.map(function (r) {
			return h('li', { class: 'np-legend-row' }, [
				h('span', { class: 'np-chip np-' + r[0], text: r[1] }),
				h('span', { class: 'np-legend-val', text: r[2] })
			]);
		}));
	}

	function showIntro() {
		S.phase = 'intro';
		whereLine(0);
		moveTo(0, { overview: true, instant: true });
		var btn = h('button', { class: 'np-btn np-btn-go', type: 'button', onclick: openQuestion }, [h('span', { text: 'Kreni' })]);
		stageSet([
			h('div', { class: 'np-intro' }, [
				h('h2', { class: 'np-intro-title', text: 'Stigni u školu prije zvona.' }),
				h('p', { class: 'np-intro-text', text: 'Pet pitanja, 25 sekundi za svako. Što rjeđi tačan odgovor, to dalje stigneš. Pet rijetkih odgovora te dovede do Sutjeske, a pet jako rijetkih pravo u učionicu.' }),
				legend(),
				btn,
				h('p', { class: 'np-fine', text: 'Imaš jednu vožnju dnevno. Sat kreće kad pritisneš dugme.' })
			])
		]);
	}

	function showNone() {
		S.phase = 'none';
		whereLine(0);
		moveTo(0, { overview: true, instant: true });
		stageSet([h('div', { class: 'np-intro' }, [
			h('h2', { class: 'np-intro-title', text: 'Danas nema vožnje.' }),
			h('p', { class: 'np-intro-text', text: 'Redakcija sprema nova pitanja. Svrati sutra, a do tada probaj Riječ dana.' })
		])]);
	}

	/* ---------- pitanje ---------- */

	function openQuestion() {
		if (S.busy) return;
		S.busy = true;
		D.api('neopravdani/open', { date: S.date, token: guestToken() }).then(function (data) {
			S.busy = false;
			S.game = data.game;
			saveToken(S.game.token);
			showQuestion();
		}).catch(fail);
	}

	function showQuestion() {
		var g = S.game;
		S.phase = 'question';
		S.tries = [];
		S.deadline = Date.now() + (g.remaining === undefined ? SECONDS : g.remaining) * 1000;
		whereLine(g.position);
		moveTo(g.position, { instant: overview === false, fromPos: g.position });
		setKicked(g.kicked);

		el.timerFill = h('span', { class: 'np-timer-fill' });
		el.timerNum = h('span', { class: 'np-timer-num' });
		el.input = h('input', {
			class: 'np-input', type: 'text', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off',
			spellcheck: 'false', enterkeyhint: 'send', maxlength: '80', 'aria-label': 'Tvoj odgovor', placeholder: 'Upiši odgovor'
		});
		el.send = h('button', { class: 'np-btn np-btn-send', type: 'submit', text: 'Unesi' });
		el.msg = h('p', { class: 'np-msg', 'aria-live': 'assertive' });
		el.triesBox = h('p', { class: 'np-tries' });
		var form = h('form', { class: 'np-form', onsubmit: function (e) { e.preventDefault(); submit(); } }, [el.input, el.send]);
		var dots = h('ol', { class: 'np-dots', 'aria-label': 'Pitanje ' + (g.index + 1) + ' od ' + QUESTIONS }, []);
		for (var i = 0; i < QUESTIONS; i++) {
			var a = g.answers[i];
			dots.appendChild(h('li', { class: 'np-dot' + (i === g.index ? ' is-now' : '') + (a ? ' is-done np-' + (a.name ? 't' + a.tier : 't0') : '') }));
		}
		stageSet([
			h('div', { class: 'np-q' }, [
				h('div', { class: 'np-q-top' }, [
					h('span', { class: 'np-q-count', text: 'Pitanje ' + (g.index + 1) + ' od ' + QUESTIONS }),
					dots
				]),
				h('div', { class: 'np-timer', role: 'timer', 'aria-label': 'Preostalo vrijeme' }, [h('span', { class: 'np-timer-track' }, [el.timerFill]), el.timerNum]),
				h('h2', { class: 'np-q-text', text: g.question.text }),
				g.question.note ? h('p', { class: 'np-q-note', text: g.question.note }) : null,
				g.kicked ? h('p', { class: 'np-q-kicked', text: 'Pješačiš do sljedeće stanice: ovaj odgovor vrijedi stanicu manje.' }) : null,
				form,
				el.msg,
				el.triesBox
			])
		]);
		el.input.focus({ preventScroll: true });
		shell.fitOnPhone(form);
		tick();
		clearInterval(timerId);
		timerId = setInterval(tick, 100);
	}

	function tick() {
		var left = Math.max(0, S.deadline - Date.now());
		var frac = left / (SECONDS * 1000);
		el.timerFill.style.transform = 'scaleX(' + frac.toFixed(4) + ')';
		var secs = Math.ceil(left / 1000);
		if (el.timerNum.textContent !== String(secs)) el.timerNum.textContent = String(secs);
		el.timerFill.parentNode.parentNode.classList.toggle('is-low', secs <= 5);
		if (left <= 0) {
			clearInterval(timerId);
			timeUp();
		}
	}

	function timeUp(retry) {
		if (S.phase !== 'question') return;
		el.input.disabled = true;
		el.send.disabled = true;
		D.api('neopravdani/timeout', { date: S.date, token: guestToken() }).then(function (data) {
			afterClose(data);
		}).catch(function (e) {
			if (e.code === 'dpig_early' && (retry || 0) < 5) { setTimeout(function () { timeUp((retry || 0) + 1); }, 800); return; }
			fail(e);
		});
	}

	function submit() {
		if (S.busy || S.phase !== 'question') return;
		var text = el.input.value.trim();
		if (!text) { el.input.focus(); return; }
		S.busy = true;
		el.send.disabled = true;
		D.api('neopravdani/answer', { date: S.date, text: text, token: guestToken() }).then(function (data) {
			S.busy = false;
			el.send.disabled = false;
			if (data.result === 'no') {
				reject(text, data.message);
				return;
			}
			clearInterval(timerId);
			afterClose(data);
		}).catch(function (e) { S.busy = false; el.send.disabled = false; fail(e); });
	}

	function reject(text, message) {
		el.msg.textContent = message;
		el.msg.classList.remove('is-on');
		void el.msg.offsetWidth;
		el.msg.classList.add('is-on');
		var form = el.input.parentNode;
		form.classList.remove('is-shake');
		void form.offsetWidth;
		form.classList.add('is-shake');
		if (S.tries.indexOf(text) < 0) S.tries.push(text);
		el.triesBox.textContent = S.tries.length ? 'Pokušano: ' + S.tries.join(', ') : '';
		el.input.select();
		el.input.focus();
	}

	/* Pitanje je zatvoreno (tačan odgovor ili isteklo vrijeme). */
	function afterClose(data) {
		var before = S.game ? S.game.position : 0;
		S.game = data.game;
		if (data.player) S.player = data.player;
		saveToken(S.game.token);
		var a = S.game.answers[S.game.answers.length - 1];
		S.phase = 'feedback';
		var kind = !a.name ? 'none' : a.tier === 4 ? 'scooter' : before >= TRAM_END ? 'walk' : 'tram';
		showVerdict(a, before);
		if (!a.name) {
			setKicked(true);
			updateBadge(before);
			el.me.classList.remove('is-hop');
			void el.me.getBBox();
			el.me.classList.add('is-hop');
			whereLine(before);
		} else {
			setKicked(false);
			moveTo(S.game.position, { kind: kind, fromPos: before, done: function () { whereLine(S.game.position); } });
		}
		if (S.game.finished && !S.player) guestFinished(S.game.position);
		if (S.game.finished) shell.setStreak(stats().currentStreak);
	}

	function showVerdict(a, before) {
		var last = S.game.finished;
		var next = h('button', {
			class: 'np-btn np-btn-go', type: 'button',
			onclick: function () { if (last) showResults(true); else openQuestion(); }
		}, [h('span', { text: last ? 'Kraj vožnje' : 'Sljedeće pitanje' })]);
		var card;
		if (!a.name) {
			card = h('div', { class: 'np-verdict np-t0' }, [
				h('p', { class: 'np-verdict-kicker', text: 'Isteklo je vrijeme' }),
				h('h2', { class: 'np-verdict-title', text: 'Kontrola!' }),
				h('p', { class: 'np-verdict-text', text: before >= TRAM_END
					? 'Bez odgovora ostaješ gdje jesi. Sljedeći odgovor vrijedi korak manje.'
					: 'Kontrola te izbacila iz tramvaja kod stanice ' + (STOPS[before] || '') + '. Sljedeći odgovor vrijedi stanicu manje, jer prvo pješačiš do stanice.' })
			]);
		} else {
			var t = TIERS[a.tier];
			var steps = a.steps;
			var line = (a.tier === 4 ? 'Romobil! ' : '') + '+' + steps + ' ' + stationWord(steps) + ' do: ' + (STOPS[S.game.position] || '');
			if (steps === 0) line = 'Prvo pješačiš do stanice, pa danas ostaješ na mjestu.';
			card = h('div', { class: 'np-verdict np-' + t.cls }, [
				h('p', { class: 'np-verdict-kicker', text: a.name }),
				h('h2', { class: 'np-verdict-title', text: t.name }),
				h('p', { class: 'np-verdict-text', text: line + (a.penalty && steps > 0 ? ' (stanica manje zbog kontrole)' : '') })
			]);
		}
		stageSet([card, next]);
		next.focus({ preventScroll: true });
	}

	/* ---------- kraj ---------- */

	function shareText() {
		var g = S.game;
		var e = ENDINGS[g.ending];
		var marks = g.answers.map(function (a) {
			if (!a.name) return '👮';
			return (a.tier === 4 ? '🛴' : '🚋') + '+' + a.steps;
		}).join(' ');
		return 'Neopravdani #' + S.number + ': ' + e.share + ' (' + g.position + '/' + GOAL + ')\n' + marks + '\n' + (CFG.pageUrl || location.href);
	}

	function showResults(animate) {
		var g = S.game;
		S.phase = 'results';
		clearInterval(timerId);
		setKicked(false);
		var e = ENDINGS[g.ending] || ENDINGS.neopravdani;
		whereLine(g.position);
		if (animate) moveTo(g.position, { overview: true, fromPos: g.position });
		else { drawAt(LEN[g.position]); moveTo(g.position, { overview: true, instant: true }); }

		var list = h('ol', { class: 'np-ride' }, g.answers.map(function (a, i) {
			var tier = a.name ? TIERS[a.tier] : null;
			return h('li', { class: 'np-ride-row' }, [
				h('span', { class: 'np-ride-n', text: String(i + 1) }),
				h('span', { class: 'np-ride-main' }, [
					h('span', { class: 'np-ride-q', text: a.question }),
					h('strong', { class: 'np-ride-a', text: a.name || 'Bez odgovora' })
				]),
				h('span', { class: 'np-chip np-' + (tier ? tier.cls : 't0'), text: tier ? (a.tier === 4 ? 'romobil ' : '') + '+' + a.steps : 'kontrola' })
			]);
		}));
		var countdown = h('span', { class: 'np-count' });
		stageSet([
			h('div', { class: 'np-end np-end-' + g.ending }, [
				h('h2', { class: 'np-end-title', text: e.title }),
				h('p', { class: 'np-end-text', text: e.text }),
				h('p', { class: 'np-end-stop' }, ['Zadnja stanica: ', h('strong', { text: STOPS[g.position] || '' }), ' (' + g.position + '/' + GOAL + ')'])
			]),
			list,
			h('div', { class: 'np-end-buttons' }, [
				h('button', { class: 'np-btn np-btn-go', type: 'button', onclick: function () { D.share(shell, shareText()); } }, [h('span', { text: 'Podijeli' })]),
				h('button', { class: 'np-btn', type: 'button', onclick: showReview, text: 'Svi odgovori' })
			]),
			h('p', { class: 'np-fine' }, ['Nova pitanja za ', countdown])
		]);
		D.countdown(countdown, S.nextIn - Math.round((Date.now() - S.loadedAt) / 1000));
	}

	function showReview() {
		var g = S.game;
		var names = ['Čest', 'Manje čest', 'Rijedak', 'Jako rijedak'];
		var body = h('div', { class: 'np-review' });
		(g.review || []).forEach(function (q, qi) {
			var mine = g.answers[qi] && g.answers[qi].name;
			var sec = h('details', { class: 'np-rq' }, [h('summary', {}, [
				h('span', { class: 'np-rq-n', text: String(qi + 1) }),
				h('span', { class: 'np-rq-text', text: q.text })
			])]);
			if (qi === 0) sec.setAttribute('open', '');
			q.tiers.slice().reverse().forEach(function (list, ri) {
				var tier = 4 - ri;
				if (!list.length) return;
				var sorted = list.slice().sort(function (a, b) { return b[1] - a[1] || a[0].localeCompare(b[0], 'bs'); });
				sec.appendChild(h('h3', { class: 'np-rq-tier' }, [h('span', { class: 'np-chip np-t' + tier, text: names[tier - 1] }), h('span', { class: 'dpig-label', text: '+' + tier + ' ' + stationWord(tier) })]));
				sec.appendChild(h('p', { class: 'np-rq-list' }, sorted.map(function (x) {
					return h('span', { class: 'np-ans' + (x[0] === mine ? ' is-mine' : '') }, [x[0], x[1] ? h('span', { class: 'np-ans-n', title: 'Toliko igrača je dalo ovaj odgovor', text: String(x[1]) }) : null]);
				})));
			});
			body.appendChild(sec);
		});
		body.appendChild(h('p', { class: 'dpig-label', text: 'Broj pored odgovora kaže koliko je igrača danas dalo taj odgovor.' }));
		shell.open('Svi odgovori', body);
		shell.modal.querySelector('.dpig-dialog').classList.add('np-dialog-wide');
	}

	/* ---------- prozori ---------- */

	function showHelp() {
		shell.open('Kako se igra', h('div', { class: 'np-help' }, [
			h('p', { text: 'Svako jutro putuješ tramvajem 3 od Ilidže do Marijin Dvora, pa pješke do Sutjeske i u Drugu gimnaziju. Dokle stigneš, zavisi od tvojih odgovora.' }),
			h('p', { text: 'Dobiješ pet pitanja i 25 sekundi za svako. Upiši bilo koji tačan odgovor. Ako ga nema na listi, probaj drugi dok ne istekne vrijeme.' }),
			legend(),
			h('h3', { text: 'Kraj vožnje' }),
			h('ul', { class: 'np-help-list' }, [
				h('li', {}, [h('strong', { text: 'Na času: ' }), 'stigneš u učionicu (pet jako rijetkih odgovora).']),
				h('li', {}, [h('strong', { text: 'Kašnjenje: ' }), 'od Sutjeske do stepenica (pet rijetkih odgovora te dovede do Sutjeske).']),
				h('li', {}, [h('strong', { text: 'Neopravdani: ' }), 'ne stigneš ni do Sutjeske.'])
			]),
			h('p', { class: 'dpig-label', text: 'Kvačice nisu bitne (cevapi = ćevapi). Ako je odgovor skoro tačan, igra kaže „Provjeri pravopis“. Nova pitanja stižu svaki dan u ponoć.' })
		]));
	}

	function showStats() {
		var st = stats();
		var e = st.endings || {};
		var total = Math.max(1, (e['na-casu'] || 0) + (e.kasnjenje || 0) + (e.neopravdani || 0));
		var bars = h('div', { class: 'np-bars' }, [['na-casu', 'Na času'], ['kasnjenje', 'Kašnjenje'], ['neopravdani', 'Neopravdani']].map(function (r) {
			var n = e[r[0]] || 0;
			return h('div', { class: 'np-bar-row' }, [
				h('span', { class: 'np-bar-name', text: r[1] }),
				h('span', { class: 'np-bar-track' }, [h('span', { class: 'np-bar np-bar-' + r[0], style: 'width:' + Math.max(n ? 8 : 0, Math.round(n / total * 100)) + '%' })]),
				h('span', { class: 'np-bar-n', text: String(n) })
			]);
		}));
		var body = h('div', {}, [
			D.nums([[st.played, 'vožnji'], [st.currentStreak, 'niz bez izostanka'], [st.maxStreak, 'najduži niz'], [st.best + '/' + GOAL, 'najdalje']]),
			h('h3', { text: 'Kako su završile' }),
			bars
		]);
		var box = shell.accountBox(S.player);
		if (box) body.appendChild(box);
		shell.open('Statistika', body);
	}

	/* ---------- učitavanje ---------- */

	function fail(e) {
		S.busy = false;
		if (e && e.code === 'dpig_new_day') {
			shell.toast(e.message, 4000);
			setTimeout(load, 1200);
			return;
		}
		shell.toast((e && e.message) || 'Greška. Pokušaj ponovo.', 3000);
	}

	function load() {
		var g = guest();
		var q = 'neopravdani/state' + (g.token ? '?token=' + encodeURIComponent(g.token) : '');
		D.api(q).then(function (data) {
			S.date = data.date;
			S.number = data.number;
			S.nextIn = data.nextIn;
			S.loadedAt = Date.now();
			S.player = data.player;
			S.game = data.game;
			shell.setTitle('Neopravdani' + (data.game ? ' #' + S.number : ''));
			shell.renderAccount(S.player);
			if (!S.game) { showNone(); return; }
			saveToken(S.game.token);
			if (S.game.finished && !S.player) guestFinished(S.game.position);
			shell.setStreak(stats().currentStreak);
			drawAt(LEN[S.game.position]);
			if (S.game.finished) showResults(false);
			else if (S.game.open) { overview = true; moveTo(S.game.position, { instant: true }); showQuestion(); }
			else if (S.game.index === 0) showIntro();
			else {
				// Između dva pitanja (npr. osvježena stranica).
				S.phase = 'feedback';
				moveTo(S.game.position, { instant: true });
				setKicked(S.game.kicked);
				whereLine(S.game.position);
				var b = h('button', { class: 'np-btn np-btn-go', type: 'button', onclick: openQuestion }, [h('span', { text: 'Nastavi: pitanje ' + (S.game.index + 1) })]);
				stageSet([h('div', { class: 'np-intro' }, [h('h2', { class: 'np-intro-title', text: 'Vožnja te čeka.' }), h('p', { class: 'np-intro-text', text: 'Sat kreće kad otvoriš sljedeće pitanje.' })]), b]);
			}
		}).catch(function (e) {
			stageSet([h('p', { class: 'np-msg is-on', text: (e && e.message) || 'Igra se nije učitala. Osvježi stranicu.' })]);
		});
	}

	build();
	refit();
	load();
})();

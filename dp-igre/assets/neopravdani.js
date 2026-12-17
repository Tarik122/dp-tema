/* Neopravdani: pet pitanja, 30 sekundi, put od Ilidže do učionice.
   Svijet crta neopravdani-svijet.js; ovdje su tok igre, tekst i napetost. */
(function () {
	'use strict';

	var D = window.DPIG;
	var root = document.getElementById('dpig-root');
	if (!root || !D || !window.DPIG_SVIJET) return;
	var h = D.h;
	var CFG = D.CFG;

	var STOPS = CFG.stops || [];
	var STOPS_AT = CFG.stopsAt || [];
	function AT(i) { return STOPS_AT[i] || STOPS[i] || ''; }
	var GOAL = parseInt(CFG.goal, 10) || 20;
	var ONTIME = parseInt(CFG.ontime, 10) || 15; // Sutjeska: odatle se stigne na čas
	var LATE = parseInt(CFG.late, 10) || 10; // do tada je neopravdani, odatle kašnjenje
	var SECONDS = parseInt(CFG.seconds, 10) || 30;
	var QUESTIONS = parseInt(CFG.question, 10) || 5;
	var TRAM_END = 14; // Marijin Dvor: dalje se ide pješke.
	var GUEST_KEY = 'dpig_np_v1';
	var SOUND_KEY = 'dpig_np_zvuk';
	var still = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

	var TIERS = ['', 'Čest', 'Manje čest', 'Rijedak', 'Jako rijedak'];
	// Sve rečenice su bez roda, iste za svakoga.

	var S = {
		date: null, number: 0, nextIn: 0, player: null, game: null,
		phase: 'loading', deadline: 0, tries: [], busy: false, speed: 1
	};
	var el = {};
	var shell, world, A;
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

	function dayBefore(date) {
		var y = new Date(date + 'T12:00:00Z');
		y.setUTCDate(y.getUTCDate() - 1);
		return y.toISOString().slice(0, 10);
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
		if (position >= GOAL) { st.golden = (st.golden || 0) + 1; st.lastGolden = S.date; }
		if (position >= ONTIME) {
			st.currentStreak = st.lastWon === dayBefore(S.date) ? (st.currentStreak || 0) + 1 : 1;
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
		var alive = S.date && (st.lastWon === S.date || st.lastWon === dayBefore(S.date));
		return {
			played: st.played || 0,
			currentStreak: alive ? st.currentStreak || 0 : 0,
			maxStreak: st.maxStreak || 0,
			best: st.best || 0,
			endings: st.endings || { 'na-casu': 0, kasnjenje: 0, neopravdani: 0 },
			golden: st.golden || 0,
			lastGolden: st.lastGolden || ''
		};
	}

	/* Dan poslije zlatne karte vozi zlatni tramvaj. */
	function paintTram() { A.gold = !!S.date && stats().lastGolden === dayBefore(S.date); }

	function ending(position) {
		return position >= ONTIME ? 'na-casu' : position >= LATE ? 'kasnjenje' : 'neopravdani';
	}

	function stationWord(n) {
		if (n % 10 === 1 && n % 100 !== 11) return 'stanica';
		if (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)) return 'stanice';
		return 'stanica';
	}

	function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }

	/* ---------- zvuk: mali sintisajzer, bez datoteka ---------- */

	var audio = null;
	var soundOn = D.store(SOUND_KEY) !== 0;
	function tone(freq, dur, opts) {
		if (!soundOn) return;
		opts = opts || {};
		try {
			audio = audio || new (window.AudioContext || window.webkitAudioContext)();
			if (audio.state === 'suspended') audio.resume();
			var t = audio.currentTime + (opts.at || 0), o = audio.createOscillator(), g = audio.createGain();
			o.type = opts.type || 'square';
			o.frequency.setValueAtTime(freq, t);
			if (opts.to) o.frequency.exponentialRampToValueAtTime(opts.to, t + dur);
			g.gain.setValueAtTime(opts.vol || 0.04, t);
			g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
			o.connect(g); g.connect(audio.destination);
			o.start(t); o.stop(t + dur + 0.02);
		} catch (e) { soundOn = false; }
	}
	var SFX = {
		tap: function () { tone(420, 0.05); },
		doors: function () { tone(880, 0.12, { type: 'triangle', vol: 0.06 }); tone(660, 0.16, { type: 'triangle', vol: 0.06, at: 0.13 }); },
		ready: function () { tone(220, 0.14); tone(330, 0.2, { at: 0.16 }); },
		no: function () { tone(160, 0.12); tone(120, 0.16, { at: 0.09 }); },
		ok: function () { tone(523, 0.08); tone(784, 0.14, { at: 0.08 }); },
		beat: function (n) { tone([0, 392, 494, 587, 784][n], 0.16, { vol: 0.05 }); tone([0, 196, 247, 294, 392][n], 0.2, { type: 'triangle', vol: 0.07 }); },
		tension: function (n) { tone(90 + n * 22, 0.42, { to: 150 + n * 45, type: 'sawtooth', vol: 0.02 }); },
		zoom: function () { tone(220, 0.7, { to: 1400, type: 'sawtooth', vol: 0.03 }); },
		win: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.16, { at: i * 0.09 }); }); },
		tick: function (low) { tone(low ? 980 : 700, 0.03, { vol: 0.035 }); },
		kick: function () { tone(300, 0.5, { to: 60, type: 'sawtooth', vol: 0.05 }); },
		bell: function () { for (var i = 0; i < 22; i++) tone(i % 2 ? 1250 : 1560, 0.06, { at: i * 0.055, vol: 0.045 }); },
		stamp: function () { tone(110, 0.2, { to: 45, vol: 0.12 }); }
	};
	function buzz(p) { try { if (navigator.vibrate && !still) navigator.vibrate(p); } catch (e) { /* nema vibracije */ } }

	/* ---------- vrijeme: koraci koji se mogu ubrzati dodirom ---------- */

	var run = 0; // broj tekuće scene; nova scena prekida staru
	function wait(ms) {
		var mine = run;
		return new Promise(function (ok) {
			var left = still ? Math.min(ms, 250) : ms, lastT = performance.now();
			(function step() {
				if (mine !== run) return;
				var now = performance.now();
				left -= (now - lastT) * S.speed; lastT = now;
				if (left <= 0) ok(); else setTimeout(step, Math.min(30, Math.max(4, left)));
			})();
		});
	}
	/* Čekanje koje dodir odmah prekida, i kad su animacije isključene. */
	function hold(ms) {
		var mine = run;
		return new Promise(function (ok) {
			var end = performance.now() + ms;
			(function step() {
				if (mine !== run) return;
				if (S.speed > 1 || performance.now() >= end) ok(); else setTimeout(step, 40);
			})();
		});
	}
	function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
	function tween(ms, fn) {
		var mine = run;
		if (still) ms = 1;
		return new Promise(function (ok) {
			var t = 0, lastT = performance.now();
			function frame(now) {
				if (mine !== run) return;
				t = Math.min(1, t + Math.max(0, now - lastT) * S.speed / ms); lastT = now;
				fn(t);
				if (t < 1) requestAnimationFrame(frame); else ok();
			}
			requestAnimationFrame(frame);
		});
	}

	/* ---------- okvir preko cijelog ekrana ---------- */

	function build() {
		shell = new D.Shell(root, {
			game: 'neopravdani',
			onHelp: showHelp,
			onStats: showStats,
			onLogin: function () { load(); },
			getPlayer: function () { return S.player; },
			boardHints: {
				today: 'Ko je danas stigao najdalje (pa najbrže).',
				streak: 'Dani zaredom na času (do Sutjeske ili dalje).',
				month: 'Koliko dana ovog mjeseca na času.'
			}
		});
		// Preko cijele stranice, izvan teme sajta.
		document.body.appendChild(root);
		document.documentElement.classList.add('np-open');
		root.classList.add('np-full');

		el.canvas = h('canvas', { class: 'np-world', 'aria-hidden': 'true' });
		el.sound = iconButton('', 'zvuk', function () {
			soundOn = !soundOn;
			D.store(SOUND_KEY, soundOn ? 1 : 0);
			paintSound();
			SFX.tap();
		});
		el.line = h('span', { class: 'np-led-line', text: '3' });
		el.where = h('span', { class: 'np-led-text' });
		el.clock = h('span', { class: 'np-led-clock', text: '7:35' });
		el.route = h('div', { class: 'np-route', 'aria-hidden': 'true' });
		el.ticks = [];
		for (var i = 0; i <= GOAL; i++) {
			var t = h('i', { class: i === LATE ? 'is-late' : i === ONTIME ? 'is-ontime' : i === GOAL ? 'is-goal' : '' });
			el.ticks.push(t);
			el.route.appendChild(t);
		}
		el.hud = h('div', { class: 'np-hud' }, [
			h('div', { class: 'np-bar' }, [
				h('a', { class: 'np-ico', href: CFG.home || '/', 'aria-label': 'Izlaz iz igre', title: 'Izlaz' }, [pixelIcon('izlaz')]),
				h('div', { class: 'np-led' }, [el.line, el.where, el.clock]),
				el.sound,
				iconButton('Pravila', 'pomoc', showHelp)
			]),
			el.route
		]);
		el.stage = h('div', { class: 'np-stage' });
		el.low = h('div', { class: 'np-low', 'aria-hidden': 'true' });
		root.insertBefore(el.canvas, root.firstChild);
		root.insertBefore(el.low, shell.toasts);
		root.insertBefore(el.hud, shell.toasts);
		root.insertBefore(el.stage, shell.toasts);
		paintSound();

		var month = new Date().getMonth();
		world = window.DPIG_SVIJET(el.canvas, { stops: STOPS.slice(0, TRAM_END + 2), snow: month === 11 || month < 2, still: still });
		A = world.A;
		fit();
		window.addEventListener('resize', fit);
		if (window.visualViewport) {
			window.visualViewport.addEventListener('resize', fit);
			window.visualViewport.addEventListener('scroll', fit);
		}
		// Dodir bilo gdje ubrza animaciju.
		root.addEventListener('pointerdown', function (e) {
			if (S.phase === 'moving' && !(e.target.closest && e.target.closest('button,a'))) S.speed = 5;
		});
		document.addEventListener('keydown', function (e) {
			if (S.phase === 'moving' && (e.key === 'Enter' || e.key === ' ')) S.speed = 5;
		});
	}

	var size = '';
	function fit() {
		var v = window.visualViewport;
		var w = Math.round(v ? v.width : window.innerWidth), hh = Math.round(v ? v.height : window.innerHeight);
		root.style.height = hh + 'px';
		root.style.transform = v && v.offsetTop ? 'translateY(' + Math.round(v.offsetTop) + 'px)' : '';
		root.classList.toggle('is-short', hh < 560);
		if (size !== w + 'x' + hh) { size = w + 'x' + hh; world.resize(w, hh); }
		cover();
	}

	/* Svijet se podigne iznad table koja stoji na dnu ekrana. */
	function cover(now) {
		var b = el.stage.querySelector('[data-dno]');
		// Na širokom ekranu rezultat stoji desno, a svijet se vidi lijevo od njega.
		var side = S.phase === 'results' && root.clientWidth >= 900;
		A.shift = side ? 0.22 : null;
		if (side) b = null;
		world.cover(b ? Math.max(0, root.clientHeight - b.offsetTop - el.stage.offsetTop) : 0, now);
	}

	var ICONS = {
		izlaz: ['.....##..', '....##...', '...##....', '..##.....', '..##.....', '...##....', '....##...', '.....##..'],
		pomoc: ['..####...', '.##..##..', '.....##..', '....##...', '...##....', '.........', '...##....', '...##....'],
		zvuk: ['....#..#.', '...##.#.#', '.####..##', '.####..##', '.####..##', '.####..##', '...##.#.#', '....#..#.'],
		tiho: ['....#....', '...##....', '.####.#.#', '.####..#.', '.####..#.', '.####.#.#', '...##....', '....#....'],
		pehar: ['.#######.', '##.###.##', '##.###.##', '.#.###.#.', '...###...', '....#....', '....#....', '..#####..'],
		broj: ['.......##', '.......##', '....##.##', '....##.##', '.##.##.##', '.##.##.##', '.##.##.##', '.##.##.##']
	};
	function pixelIcon(name) {
		var d = '';
		ICONS[name].forEach(function (r, y) { for (var x = 0; x < r.length; x++) if (r[x] === '#') d += 'M' + x + ' ' + y + 'h1v1h-1z'; });
		var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
		s.setAttribute('viewBox', '0 0 9 8'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('shape-rendering', 'crispEdges');
		var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
		p.setAttribute('d', d); p.setAttribute('fill', 'currentColor');
		s.appendChild(p);
		return s;
	}
	function iconButton(label, name, onclick) {
		return h('button', { class: 'np-ico', type: 'button', 'aria-label': label, title: label, onclick: onclick }, [pixelIcon(name)]);
	}
	function paintSound() {
		var label = soundOn ? 'Isključi zvuk' : 'Uključi zvuk';
		el.sound.innerHTML = '';
		el.sound.appendChild(pixelIcon(soundOn ? 'zvuk' : 'tiho'));
		el.sound.setAttribute('aria-label', label);
		el.sound.title = label;
	}

	function stageSet(kind, children) {
		el.stage.className = 'np-stage np-stage-' + kind;
		el.stage.innerHTML = '';
		el.stage.scrollTop = 0;
		children.forEach(function (c) { if (c) el.stage.appendChild(c); });
		watchDock();
	}

	/* Visina table se mijenja (font se učita, dođe prijava), a svijet je prati. */
	var dockWatch = window.ResizeObserver ? new ResizeObserver(function () { cover(); }) : null;
	function watchDock() {
		cover();
		if (!dockWatch) return;
		dockWatch.disconnect();
		var b = el.stage.querySelector('[data-dno]');
		if (b) dockWatch.observe(b);
	}

	function button(text, onclick, extra) {
		return h('button', { class: 'np-btn' + (extra ? ' ' + extra : ''), type: 'button', onclick: onclick, text: text });
	}

	/* Displej iznad svega: linija, gdje si i koliko je sati. */
	function led(position, label) {
		var onFoot = position > TRAM_END || A.mode !== 'tram';
		el.line.textContent = onFoot ? '' : '3';
		el.line.classList.toggle('is-off', onFoot);
		el.where.textContent = label || STOPS[position] || '';
		el.ticks.forEach(function (t, i) {
			t.classList.toggle('is-passed', i <= position);
			t.classList.toggle('is-me', i === position);
		});
	}

	function setClock(minutes) {
		var m = Math.max(0, Math.min(25, minutes));
		var total = 35 + Math.floor(m + 0.0001);
		el.clock.textContent = total >= 60 ? '8:00' : '7:' + total;
		A.time = m / 25;
	}

	/* Rijetkost kao četiri kockice. */
	function meter(tier) {
		var m = h('span', { class: 'np-meter np-m' + tier, 'aria-hidden': 'true' });
		for (var i = 1; i <= 4; i++) m.appendChild(h('i', { class: i <= tier ? 'is-on' : '' }));
		return m;
	}

	/* ---------- gdje je ko ---------- */

	function place(position, kicked) {
		A.pos = position;
		A.inspector = -1;
		A.moving = false;
		A.sitting = position >= GOAL;
		A.hop = 0; A.hopX = 0; A.bubble = ''; A.camX = null; A.door = 0;
		if (position <= TRAM_END && !kicked) {
			A.mode = 'tram'; A.tram = true; A.tramX = world.x(position);
		} else {
			A.mode = 'walk'; A.tram = false;
		}
	}

	/* Prazan tramvaj dođe po tebe. */
	function tramArrives() {
		var to = world.x(A.pos), from = to - 210;
		A.tram = true; A.tramX = from;
		return tween(850, function (t) {
			var e = 1 - Math.pow(1 - t, 2.4);
			A.tramX = from + (to - from) * e; A.tramSpeed = (1 - t) * 1.4;
		}).then(function () {
			A.tramSpeed = 0; A.door = 1; SFX.doors();
			return tween(260, function (t) { A.hop = t * 0.5; });
		}).then(function () { A.mode = 'tram'; A.hop = 0; return wait(160); }).then(function () { A.door = 0; });
	}

	function tramLeaves() {
		var from = A.tramX;
		return tween(1300, function (t) { A.tramX = from + t * t * 330; A.tramSpeed = 0.4 + t; }).then(function () { A.tram = false; A.tramSpeed = 0; });
	}

	/* ---------- početak ---------- */

	function showIntro() {
		S.phase = 'intro';
		run++;
		S.speed = 1;
		place(0);
		setClock(0);
		led(0);
		// Kamera krene od škole i vrati se do Ilidže: toliko ima do klupe.
		if (!still) {
			var a = world.schoolX, b = world.x(0) + 4;
			A.camX = a;
			wait(500).then(function () { return tween(3000, function (t) { A.camX = a + (b - a) * ease(t); }); }).then(function () { A.camX = null; });
		}
		var st = stats().currentStreak;
		stageSet('intro', [
			h('div', { class: 'np-title' }, [h('h2', { class: 'np-logo', text: 'Neopravdani' })]),
			h('div', { class: 'np-dock', 'data-dno': '1' }, [
				h('p', { class: 'np-lead', text: 'Prvi čas je u 8:00, a ti si tek na Ilidži.' }),
				h('p', { class: 'np-sub', text: 'Pet pitanja, ' + SECONDS + ' sekundi za svako. Što rjeđi odgovor, to dalje odeš.' }),
				button('Uđi u tramvaj', function () { SFX.doors(); ready(); }, 'np-btn-big'),
				h('div', { class: 'np-dock-row' }, [
					h('span', { class: 'np-dim', text: 'Vožnja #' + S.number + (st ? ', niz ' + st : '') }),
					smallButtons()
				]),
				shell.account
			])
		]);
	}

	function smallButtons() {
		return h('span', { class: 'np-small' }, [
			iconButton('Ljestvica', 'pehar', function () { shell.leaderboard('today'); }),
			iconButton('Statistika', 'broj', showStats)
		]);
	}

	function showNone() {
		S.phase = 'none';
		place(0);
		A.tram = false; A.mode = 'walk';
		led(0);
		stageSet('intro', [
			h('div', { class: 'np-title' }, [h('h2', { class: 'np-logo', text: 'Neopravdani' })]),
			h('div', { class: 'np-dock', 'data-dno': '1' }, [
				h('p', { class: 'np-lead', text: 'Danas tramvaj ne vozi.' }),
				h('p', { class: 'np-sub', text: 'Pitanja se nisu učitala. Svrati kasnije, a do tada ima Riječ dana.' })
			])
		]);
	}

	/* ---------- najava: šta je na kocki ---------- */

	function stakes(position, left) {
		var toTime = ONTIME - position, toLate = LATE - position, toGoal = GOAL - position;
		var best = left * 4;
		if (toTime <= 0) {
			if (toGoal <= 0) return 'Zlatna karta je tvoja.';
			if (toGoal > best) return 'Već stižeš na čas. Dokle još možeš?';
			return left === 1 ? 'Već stižeš na čas. Treba ti +' + toGoal + ' za zlatnu kartu.' : 'Već stižeš na čas. Do zlatne karte još ' + toGoal + '.';
		}
		if (toTime > best) {
			if (toLate <= 0) return 'Na čas više ne stižeš, ali barem nije neopravdani.';
			if (toLate > best) return 'Ovo će biti neopravdani. Dokle ipak možeš stići?';
			return 'Na čas više ne stižeš. Treba ti još ' + toLate + ' da bude samo kašnjenje.';
		}
		if (left === 1) return toTime === 4 ? 'Samo jako rijedak odgovor te vodi na čas.' : toTime === 1 ? 'Bilo koji tačan odgovor te vodi na čas.' : 'Treba ti bar +' + toTime + ' da stigneš na čas.';
		if (left === QUESTIONS) return 'Stigni do Sutjeske i na času si. To je ' + toTime + ' stanica, a imaš ' + left + ' odgovora.';
		return 'Do Sutjeske još ' + toTime + ' ' + stationWord(toTime) + ', a imaš ' + left + ' odgovora.';
	}

	function ready() {
		if (S.busy) return;
		var g = S.game, n = g.index + 1, last = n === QUESTIONS;
		run++;
		S.speed = 1;
		S.phase = 'moving';
		A.camX = null;
		A.bubble = '';
		setClock(g.index * 5);
		var text = g.kicked ? 'Još pješačiš do stanice, pa ovaj odgovor vrijedi stanicu manje.' : stakes(g.position, QUESTIONS - g.index);
		stageSet('ready', [h('div', { class: 'np-ready' + (last ? ' is-last' : ''), 'aria-live': 'polite' }, [
			h('p', { class: 'np-ready-n', text: last ? 'Zadnje pitanje' : 'Pitanje ' + n }),
			h('p', { class: 'np-ready-s', text: text }),
			h('p', { class: 'np-ready-tap', text: 'Dodirni za dalje' })
		])]);
		SFX.ready();
		buzz(20);
		var board = Promise.resolve();
		if (g.position <= TRAM_END && !g.kicked && A.mode !== 'tram') board = tramArrives();
		// Dovoljno dugo da se pročita: duži tekst stoji duže. Ko je pročitao, dodirne.
		var read = 1600 + text.length * 50;
		Promise.all([board, hold(read)]).then(openQuestion);
	}

	function openQuestion() {
		if (S.busy) return;
		S.busy = true;
		D.api('neopravdani/open', { date: S.date, token: guestToken() }).then(function (data) {
			S.busy = false;
			S.game = data.game;
			saveToken(S.game.token);
			showQuestion();
		}).catch(function (e) { fail(e); retryCard(ready); });
	}

	function retryCard(again) {
		if (S.phase === 'question') return;
		stageSet('intro', [h('div', { class: 'np-dock', 'data-dno': '1' }, [h('p', { class: 'np-lead', text: 'Veza je pukla, ali tvoje mjesto je sačuvano.' }), button('Pokušaj ponovo', again, 'np-btn-big')])]);
	}

	/* ---------- pitanje ---------- */

	function showQuestion() {
		var g = S.game;
		run++;
		S.speed = 1;
		S.phase = 'question';
		S.tries = [];
		S.deadline = Date.now() + (g.remaining === undefined ? SECONDS : g.remaining) * 1000;
		S.second = null;
		led(g.position);
		A.inspector = A.mode === 'tram' ? 0 : -1;

		el.timer = h('div', { class: 'np-timer', role: 'timer', 'aria-label': 'Preostalo vrijeme' });
		el.bits = [];
		el.timerNum = h('span', { class: 'np-timer-num' });
		for (var i = 0; i < SECONDS; i++) { var b = h('i', {}); el.bits.push(b); el.timer.appendChild(b); }
		el.timer.appendChild(el.timerNum);
		el.input = h('input', {
			class: 'np-input', type: 'text', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off',
			spellcheck: 'false', enterkeyhint: 'send', maxlength: '80', 'aria-label': 'Tvoj odgovor', placeholder: 'Upiši odgovor'
		});
		el.send = h('button', { class: 'np-btn np-btn-send', type: 'submit', text: 'Unesi' });
		el.msg = h('p', { class: 'np-msg', 'aria-live': 'assertive' });
		el.triesBox = h('p', { class: 'np-tries' });
		var form = h('form', { class: 'np-form', onsubmit: function (e) { e.preventDefault(); submit(); } }, [el.input, el.send]);
		stageSet('question', [
			h('div', { class: 'np-q' }, [
				el.timer,
				h('p', { class: 'np-q-count', text: 'Pitanje ' + (g.index + 1) + ' od ' + QUESTIONS + (g.kicked ? ', stanicu manje' : '') }),
				h('h2', { class: 'np-q-text', text: g.question.text }),
				g.question.note ? h('p', { class: 'np-q-note', text: g.question.note }) : null,
				form,
				el.msg,
				el.triesBox
			])
		]);
		el.input.focus({ preventScroll: true });
		tick();
		clearInterval(timerId);
		timerId = setInterval(tick, 100);
	}

	function tick() {
		if (S.phase !== 'question') { clearInterval(timerId); return; }
		var left = Math.max(0, S.deadline - Date.now());
		var frac = left / (SECONDS * 1000);
		var secs = Math.ceil(left / 1000);
		setClock(S.game.index * 5 + Math.min(4.9, (1 - frac) * 5));
		// Kontrola prolazi kroz tramvaj dok vrijeme teče i stigne do tebe na nuli.
		if (A.inspector >= 0) glide();
		if (S.second !== secs) {
			S.second = secs;
			el.timerNum.textContent = String(secs);
			el.bits.forEach(function (b, i) { b.className = i < secs ? '' : 'is-off'; });
			var low = secs <= 5;
			el.timer.classList.toggle('is-low', low);
			root.classList.toggle('np-is-low', low && secs > 0);
			if (secs <= 10 && secs > 0 && left > 0) SFX.tick(low);
			if (low && secs > 0) buzz(15);
			A.bubble = low && A.inspector >= 0 ? 'Karte!' : '';
			A.bubbleAt = 'i';
		}
		if (left <= 0) {
			clearInterval(timerId);
			timeUp();
		}
	}

	/* Kontrola se pomjera na svakoj sličici, ne samo na otkucaj sata. */
	var gliding = false;
	function glide() {
		if (gliding) return;
		gliding = true;
		(function step() {
			if (S.phase !== 'question' || A.inspector < 0) { gliding = false; return; }
			A.inspector = Math.max(0, Math.min(1, 1 - (S.deadline - Date.now()) / (SECONDS * 1000)));
			requestAnimationFrame(step);
		})();
	}

	function calm() {
		clearInterval(timerId);
		root.classList.remove('np-is-low');
		A.bubble = '';
	}

	function timeUp(retry) {
		if (S.phase !== 'question') return;
		el.input.disabled = true;
		el.send.disabled = true;
		D.api('neopravdani/timeout', { date: S.date, token: guestToken() }).then(afterClose).catch(function (e) {
			if (e.code === 'dpig_early' && (retry || 0) < 5) { setTimeout(function () { timeUp((retry || 0) + 1); }, 800); return; }
			fail(e);
			S.phase = 'lost'; calm(); retryCard(load);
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
			if (S.phase !== 'question') return;
			if (data.result === 'no') { reject(text, data.message); return; }
			afterClose(data);
		}).catch(function (e) { S.busy = false; el.send.disabled = false; fail(e); });
	}

	function reject(text, message) {
		SFX.no();
		buzz([20, 40, 20]);
		el.msg.textContent = message;
		var form = el.input.parentNode;
		[el.msg, form].forEach(function (n) { n.classList.remove('is-on'); void n.offsetWidth; n.classList.add('is-on'); });
		if (S.tries.indexOf(text) < 0) S.tries.push(text);
		el.triesBox.textContent = S.tries.length ? 'Probano: ' + S.tries.join(', ') : '';
		el.input.select();
		el.input.focus({ preventScroll: true });
		cover();
	}

	/* ---------- dokle te odgovor nosi ---------- */

	function afterClose(data) {
		var before = S.game ? S.game.position : 0;
		S.game = data.game;
		if (data.player) S.player = data.player;
		saveToken(S.game.token);
		calm();
		if (S.game.finished && !S.player) guestFinished(S.game.position);
		var a = S.game.answers[S.game.answers.length - 1];
		if (el.input) el.input.blur();
		run++;
		S.speed = 1;
		S.phase = 'moving';
		setClock(S.game.index * 5 - 0.1);
		if (a.name) reveal(a, before); else kicked(before);
	}

	/* Jedna stanica po jedna. Na svakoj se zastane jednako dugo, pa se do zadnjeg
	   trena ne zna ide li se dalje. */
	function reveal(a, before) {
		var penalty = a.penalty ? 1 : 0;
		var wasOut = A.mode !== 'tram' && before <= TRAM_END;
		var steps = [];
		el.beats = h('ol', { class: 'np-beats', 'aria-hidden': 'true' });
		for (var i = 1; i <= 4; i++) {
			var li = h('li', { class: 'np-beat np-b' + i }, [h('b', { text: '+' + i })]);
			steps.push(li);
			el.beats.appendChild(li);
		}
		el.word = h('p', { class: 'np-rev-tier', text: 'Tačno!' });
		stageSet('reveal', [h('div', { class: 'np-rev' }, [
			h('h2', { class: 'np-rev-answer', text: cap(a.name) }), el.beats, el.word
		])]);
		A.inspector = -1;
		SFX.ok();
		buzz(25);

		var chain = wait(650);
		for (var n = 1; n <= a.tier; n++) chain = chain.then(beat(n));
		chain.then(function () { return wait(430); }).then(function () { landed(a, before); });

		function beat(k) {
			return function () {
				var target = Math.min(GOAL, before + Math.max(0, k - penalty));
				SFX.tension(k);
				var go = Promise.resolve();
				if (k === 1 && penalty) {
					// Prvo pješke do stanice, pa na tramvaj.
					el.word.textContent = 'Prvo do stanice…';
					A.moving = true;
					go = wait(1000).then(function () { A.moving = false; return wasOut && a.tier > 1 && a.tier < 4 ? tramArrives() : null; });
				} else {
					if (k === 4 && target > A.pos) go = scooter();
					go = go.then(function () { return travel(target, k === 4); });
				}
				return go.then(function () {
					steps[k - 1].classList.add('is-on');
					el.word.textContent = TIERS[k] + (k < 4 ? '?' : '!');
					el.word.className = 'np-rev-tier np-t' + k + ' is-pop';
					void el.word.offsetWidth;
					led(Math.round(A.pos));
					SFX.beat(k);
					buzz(12 + k * 8);
					if (k === 4) { A.flash = 0.8; A.flashColor = '#ffd35c'; world.confetti(); SFX.win(); tween(400, function (t) { A.flash = 0.8 * (1 - t); }); }
					setTimeout(function () { el.word.classList.remove('is-pop'); }, 260);
					return wait(560 + k * 90);
				});
			};
		}
	}

	function scooter() {
		var wasTram = A.mode === 'tram';
		if (A.pos > TRAM_END) return Promise.resolve(); // Kroz školu se ne vozi.
		SFX.zoom();
		el.word.textContent = 'BinBin!';
		el.word.className = 'np-rev-tier np-t4';
		A.door = wasTram ? 1 : 0;
		A.mode = 'scooter';
		return tween(260, function (t) { A.hop = t; }).then(function () { A.hop = 0; A.door = 0; });
	}

	/* Od trenutnog mjesta do stanice: tramvajem, pješke ili BinBinom. */
	function travel(target, fast) {
		var from = A.pos;
		if (target <= from) return wait(400);
		if (A.mode === 'tram' && from >= TRAM_END) { A.door = 1; A.mode = 'walk'; SFX.doors(); world.dust(); setTimeout(function () { A.door = 0; tramAway(); }, 350); }
		if (A.mode === 'scooter' && from > TRAM_END) A.mode = 'walk';
		A.moving = true;
		var ms = fast ? 620 : A.mode === 'tram' ? 900 : 820;
		return tween(ms, function (t) {
			var e = ease(t);
			A.pos = from + (target - from) * e;
			if (A.mode === 'tram') { A.tramX = world.x(A.pos); A.tramSpeed = Math.sin(t * Math.PI) * 1.2; }
		}).then(function () {
			A.pos = target; A.moving = false; A.tramSpeed = 0;
			if (A.mode === 'tram') A.tramX = world.x(target);
			if (A.mode !== 'tram') world.dust();
			if (target > TRAM_END + 1 && A.mode === 'scooter') A.mode = 'walk';
			if (target >= GOAL) A.sitting = true;
		});
	}

	function tramAway() {
		var from = A.tramX, t0 = performance.now();
		(function go() {
			var t = (performance.now() - t0) / 1400;
			if (A.mode === 'tram') return;
			A.tramX = from + t * t * 330; A.tramSpeed = t;
			if (t < 1) requestAnimationFrame(go); else { A.tram = false; A.tramSpeed = 0; }
		})();
	}

	function landed(a, before) {
		var g = S.game;
		S.phase = 'feedback';
		S.speed = 1;
		el.stage.classList.add('is-landed');
		el.word.textContent = TIERS[a.tier] + (a.steps === a.tier ? ', +' + a.steps : ', +' + a.steps + ' (pješačenje −1)');
		el.word.className = 'np-rev-tier is-final np-t' + a.tier;
		led(g.position);
		var same = a.same === 0 ? 'Danas se toga još niko nije sjetio.'
			: a.same === 1 ? 'Isto je danas odgovorila još jedna osoba.'
			: 'Isti odgovor danas: još ' + a.same + '.';
		var where = a.steps === 0 ? 'Ostaješ ' + AT(g.position) + '.' : 'Sad si ' + AT(g.position) + '.';
		dock([h('p', { class: 'np-lead', 'aria-live': 'polite', text: where }), h('p', { class: 'np-dim', text: same }), nextButton()]);
		if (g.finished) shell.setStreak(stats().currentStreak);
	}

	function nextButton() {
		var last = S.game.finished;
		return button(last ? 'Sačekaj zvono' : S.game.index === QUESTIONS - 1 ? 'Na zadnje pitanje' : 'Sljedeće pitanje', function () { SFX.tap(); if (last) bell(); else ready(); }, 'np-btn-big');
	}

	function dock(children) {
		var d = h('div', { class: 'np-dock np-in', 'data-dno': '1' }, children);
		el.stage.appendChild(d);
		watchDock();
		var b = d.querySelector('.np-btn');
		if (b) b.focus({ preventScroll: true });
	}

	/* ---------- kontrola ---------- */

	function kicked(before) {
		var inTram = A.mode === 'tram';
		stageSet('reveal', [h('div', { class: 'np-rev is-miss' }, [
			h('h2', { class: 'np-rev-answer', text: inTram ? 'Kontrola!' : 'Vrijeme!' }),
			h('p', { class: 'np-rev-tier np-t0', text: inTram ? 'Karte na pregled.' : 'Stojiš u mjestu.' })
		])]);
		SFX.kick();
		buzz([60, 40, 90]);
		A.flash = 0.6; A.flashColor = '#d8342c';
		tween(450, function (t) { A.flash = 0.6 * (1 - t); });
		var scene = wait(900);
		if (inTram) {
			A.inspector = 1; A.bubbleAt = 'i'; A.bubble = 'Karta?';
			scene = wait(1100).then(function () {
				A.bubble = 'Napolje!'; A.door = 1; A.mode = 'walk'; A.hopX = -18;
				SFX.doors();
				return tween(420, function (t) { A.hop = t; A.hopX = -18 + t * 14; });
			}).then(function () {
				A.hop = 0; A.hopX = 0; world.dust();
				return wait(350);
			}).then(function () { A.door = 0; A.bubble = ''; return tramLeaves(); });
		}
		scene.then(function () {
			A.inspector = -1;
			S.phase = 'feedback';
			led(S.game.position);
			dock([
				h('p', { class: 'np-lead', text: 'Ostaješ ' + AT(before) + '.' }),
				h('p', { class: 'np-dim', text: S.game.finished ? 'To je bilo zadnje pitanje.' : inTram ? 'Pješačiš do sljedeće stanice, pa sljedeći odgovor vrijedi stanicu manje.' : 'Sljedeći odgovor vrijedi stanicu manje.' }),
				nextButton()
			]);
			if (S.game.finished) shell.setStreak(stats().currentStreak);
		});
	}

	/* ---------- zvono u 8:00 ---------- */

	function bell() {
		var g = S.game;
		run++;
		S.speed = 1;
		S.phase = 'moving';
		el.clock.textContent = '7:59';
		A.time = 0.97;
		stageSet('ready', [h('div', { class: 'np-ready' }, [h('p', { class: 'np-ready-n', text: '7:59' })])]);
		var num = el.stage.querySelector('.np-ready-n');
		var beat = function () { SFX.tick(true); num.classList.remove('is-pop'); void num.offsetWidth; num.classList.add('is-pop'); return wait(620); };
		var from = world.x(g.position) + 4, school = world.schoolX;
		beat().then(beat).then(beat).then(function () {
			num.textContent = '8:00';
			num.classList.add('is-ring');
			setClock(25);
			A.ring = true;
			SFX.bell();
			buzz([80, 50, 80, 50, 160]);
			if (g.position >= GOAL) { world.goldRain(); return wait(1700); }
			if (g.position >= ONTIME) return dash();
			// Kamera skoči do škole da se vidi koliko je falilo, pa se vrati po tebe.
			if (!still) { A.camX = school; return wait(900).then(function () { return tween(1100, function (t) { A.camX = school + (from - school) * ease(t); }); }); }
			return wait(1400);
		}).then(function () {
			A.ring = false; A.shake = 0; A.camX = null;
			showResults(true);
		});

		/* Od Sutjeske dalje stižeš: trkom kroz kapiju i uz stepenice, dok zvoni. */
		function dash() {
			num.classList.remove('is-ring');
			num.textContent = 'Trk!';
			A.mode = 'walk'; A.sitting = false; A.moving = true;
			world.dust();
			return tween(700 + (GOAL - g.position) * 480, function (t) {
				A.pos = g.position + (GOAL - g.position) * t;
				el.where.textContent = STOPS[Math.floor(A.pos)];
			}).then(function () {
				A.moving = false; A.sitting = true;
				num.textContent = 'U klupi!';
				world.confetti(); SFX.win();
				return wait(1100);
			});
		}
	}

	/* ---------- kraj ---------- */

	var ONTIME_NOTE = {
		15: 'Sa Sutjeske trkom, i u klupu tačno sa zvonom.',
		16: 'Kapija, hodnik, stepenice, klupa. Sve dok je zvonilo.',
		17: 'Na ulazu kad je zazvonilo, u klupi kad je prestalo.',
		18: 'Iz hodnika do klupe, taman na vrijeme.',
		19: 'Još jedan sprat, i stižeš sa zvonom.'
	};

	function shareText() {
		var g = S.game;
		var rows = g.answers.map(function (a) {
			if (!a.name) return '👮⬛⬛⬛';
			var on = a.tier === 4 ? '🟧' : '🟦', out = '';
			for (var i = 1; i <= 4; i++) out += i <= a.tier ? on : '⬜';
			return out;
		});
		var line = g.position >= GOAL ? 'Zlatna karta! 🎟️' : g.position >= ONTIME ? 'Na času, sa zvonom' : 'Zvono me zateklo ' + AT(g.position);
		return 'Neopravdani #' + S.number + ', ' + g.position + '/' + GOAL + '\n' + line + '\n' + rows.join('\n') + '\n' + (CFG.pageUrl || location.href);
	}

	function showResults(animate) {
		var g = S.game;
		run++;
		S.speed = 1;
		S.phase = 'results';
		calm();
		var golden = g.position >= GOAL, onTime = g.position >= ONTIME;
		var allRight = g.answers.every(function (a) { return a.name; });
		place(onTime ? GOAL : g.position, g.kicked && !onTime);
		setClock(25);
		led(g.position, onTime ? 'Učionica' : '');

		var title, stamp, note;
		if (golden) {
			title = 'U klupi prije zvona';
			stamp = 'Zlatna karta';
			note = 'Svih 20 bodova, bolje ne može.';
		} else if (onTime) {
			title = 'Na času!';
			stamp = 'Na času';
			note = ONTIME_NOTE[g.position] || 'Danas bez izostanka.';
		} else {
			title = 'Zvono te zateklo ' + AT(g.position);
			var miss = (g.ending === 'kasnjenje' ? ONTIME : LATE) - g.position;
			stamp = g.ending === 'kasnjenje' ? 'Kašnjenje' : 'Neopravdani';
			note = g.ending === 'kasnjenje'
				? 'Ulaziš usred časa. Do Sutjeske je falilo još ' + miss + ' ' + stationWord(miss) + '.'
				: 'Za kašnjenje je falilo još ' + miss + ' ' + stationWord(miss) + ', za čas ' + (ONTIME - g.position) + '.';
		}
		if (g.better !== null && g.better !== undefined && g.better > 0) note += ' Dalje od ' + g.better + '% današnjih igrača.';

		var list = h('ol', { class: 'np-log' }, g.answers.map(function (a) {
			return h('li', {}, [
				h('span', { class: 'np-log-main' }, [
					h('span', { class: 'np-log-q', text: a.question }),
					h('strong', { class: a.name ? '' : 'is-miss', text: a.name ? cap(a.name) : 'bez odgovora' })
				]),
				meter(a.name ? a.tier : 0),
				h('span', { class: 'np-log-v', text: a.name ? '+' + a.steps : '0' })
			]);
		}));
		var countdown = h('b', {});
		var st = stats().currentStreak;
		stageSet('results', [
			h('div', { class: 'np-sheet np-end-' + (golden ? 'zlatna' : g.ending) + (animate ? ' np-in' : ''), 'data-dno': '1' }, [
				h('p', { class: 'np-stamp' + (animate ? ' is-slam' : ''), text: stamp }),
				h('h2', { class: 'np-sheet-title', text: title }),
				h('p', { class: 'np-sheet-note', text: note }),
				h('p', { class: 'np-score' }, [h('b', { text: String(g.position) }), '/' + GOAL, allRight ? h('span', { class: 'is-all', text: '5 od 5 tačno' }) : null, st ? h('span', { text: 'niz ' + st }) : null]),
				golden ? ticket() : null,
				h('div', { class: 'np-row' }, [
					button('Podijeli', function () { SFX.tap(); D.share(shell, shareText()); }),
					button('Svi odgovori', showReview, 'is-plain')
				]),
				list,
				h('div', { class: 'np-dock-row' }, [h('span', { class: 'np-dim' }, ['Sljedeća vožnja za ', countdown]), smallButtons()]),
				shell.account,
				h('p', { class: 'np-dim' }, [h('a', { href: CFG.home || '/', text: 'Još igara' })])
			])
		]);
		D.countdown(countdown, Math.max(0, S.nextIn - Math.round((Date.now() - S.loadedAt) / 1000)));
		if (animate) {
			setTimeout(function () { SFX.stamp(); buzz(60); }, 520);
			if (golden) setTimeout(function () { world.goldRain(); SFX.win(); }, 800);
			else if (allRight) setTimeout(function () { world.confetti(); }, 800);
		}
	}

	/* Nagrada za svih 20 bodova: karta s rednim brojem i zlatni tramvaj sutradan. */
	function ticket() {
		var n = stats().golden || 1, d = S.date.split('-');
		return h('div', { class: 'np-ticket' }, [
			h('div', {}, [
				h('b', { text: 'Zlatna karta' }),
				h('span', { text: 'Vožnja #' + S.number + ', ' + parseInt(d[2], 10) + '. ' + parseInt(d[1], 10) + '. ' + d[0] + '.' }),
				h('span', { text: 'Sutra po tebe dolazi zlatni tramvaj.' })
			]),
			h('strong', { 'aria-label': 'Tvoja zlatna karta broj ' + n, text: 'br. ' + n })
		]);
	}

	function showReview() {
		var g = S.game;
		var body = h('div', { class: 'np-review' });
		(g.review || []).forEach(function (q, qi) {
			var mine = g.answers[qi] && g.answers[qi].name;
			var sec = h('details', {}, [h('summary', { text: q.text })]);
			if (qi === 0) sec.setAttribute('open', '');
			q.tiers.slice().reverse().forEach(function (t, ri) {
				var tier = 4 - ri, total = t[0], list = t[1];
				if (!total) return;
				sec.appendChild(h('h3', {}, [meter(tier), TIERS[tier]]));
				var box = h('p', { class: 'np-rev-list' }, list.map(function (x) {
					return h('span', { class: x[0] === mine ? 'is-mine' : '' }, [cap(x[0]), x[1] ? h('b', { title: 'Toliko igrača je danas dalo ovaj odgovor', text: String(x[1]) }) : null]);
				}));
				if (total > list.length) box.appendChild(h('span', { class: 'is-more', text: 'i još ' + (total - list.length) }));
				sec.appendChild(box);
			});
			body.appendChild(sec);
		});
		body.appendChild(h('p', { class: 'dpig-label', text: 'Broj pored odgovora kaže koliko je igrača danas dalo taj odgovor. Fali li nešto tačno? Redakcija vidi šta se upisuje, pa će ga dodati.' }));
		shell.open('Svi odgovori', body);
	}

	/* ---------- prozori ---------- */

	function showHelp() {
		shell.open('Kako se igra', h('div', { class: 'np-help' }, [
			h('p', { text: 'Dobiješ pet pitanja i ' + SECONDS + ' sekundi za svako. Upiši bilo koji tačan odgovor. Ako ga nema na listi, probaj drugi dok ima vremena.' }),
			h('ul', { class: 'np-scale' }, [1, 2, 3, 4].map(function (t) {
				return h('li', {}, [meter(t), h('strong', { text: TIERS[t] }), h('span', { text: ['', '1 stanica', '2 stanice', '3 stanice', '4 stanice, BinBinom'][t] })]);
			})),
			h('p', { text: 'Dok razmišljaš, kontrola ide kroz tramvaj. Ako stigne do tebe prije odgovora, izlaziš, a sljedeći odgovor vrijedi stanicu manje.' }),
			h('h3', { text: 'Gdje te zatekne zvono u 8:00' }),
			h('ul', { class: 'np-help-list' }, [
				h('li', {}, [h('strong', { text: 'Od Sutjeske dalje (15 i više): ' }), 'na času. Utrčiš u klupu dok zvoni.']),
				h('li', {}, [h('strong', { text: 'Od Socijalnog do Marijin Dvora (10 do 14): ' }), 'kašnjenje.']),
				h('li', {}, [h('strong', { text: 'Prije Socijalnog: ' }), 'neopravdani.']),
				h('li', {}, [h('strong', { text: 'Svih 20: ' }), 'zlatna karta, a sutradan po tebe dolazi zlatni tramvaj.'])
			]),
			h('p', { class: 'dpig-label', text: 'Kvačice, množina i sitne greške u kucanju nisu bitne (cevapi = ćevap). Nova pitanja stižu u ponoć.' })
		]));
	}

	function showStats() {
		var st = stats();
		var e = st.endings || {};
		var total = Math.max(1, (e['na-casu'] || 0) + (e.kasnjenje || 0) + (e.neopravdani || 0));
		var bars = h('div', { class: 'np-bars' }, [['na-casu', 'Na času'], ['kasnjenje', 'Kašnjenje'], ['neopravdani', 'Neopravdani']].map(function (r) {
			var n = e[r[0]] || 0;
			return h('div', { class: 'np-bar-row' }, [
				h('span', { text: r[1] }),
				h('span', { class: 'np-bar-track' }, [h('i', { class: 'np-bar-' + r[0], style: 'width:' + Math.max(n ? 6 : 0, Math.round(n / total * 100)) + '%' })]),
				h('b', { text: String(n) })
			]);
		}));
		var body = h('div', {}, [
			D.nums([[st.played, 'vožnji'], [st.currentStreak, 'niz na času'], [st.maxStreak, 'najduži niz'], [st.best + '/' + GOAL, 'najdalje']]),
			st.golden ? h('p', { class: 'np-gold-count', text: 'Zlatnih karata: ' + st.golden }) : null,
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
		calm();
		return D.api(q).then(function (data) {
			S.date = data.date;
			S.number = data.number;
			S.nextIn = data.nextIn;
			S.loadedAt = Date.now();
			S.player = data.player;
			S.game = data.game;
			shell.renderAccount(S.player);
			paintTram();
			if (!S.game) { showNone(); return; }
			saveToken(S.game.token);
			if (S.game.finished && !S.player) guestFinished(S.game.position);
			if (S.game.finished) showResults(false);
			else if (S.game.open) { place(S.game.position, S.game.kicked); showQuestion(); }
			else if (S.game.index === 0) showIntro();
			else {
				// Između dva pitanja (npr. osvježena stranica).
				S.phase = 'feedback';
				place(S.game.position, S.game.kicked);
				setClock(S.game.index * 5);
				led(S.game.position);
				stageSet('reveal', []);
				dock([h('p', { class: 'np-lead', text: (S.game.kicked ? 'Čekaš ' : 'Tramvaj čeka ') + AT(S.game.position) + '.' }), h('p', { class: 'np-dim', text: 'Sat kreće tek kad otvoriš sljedeće pitanje.' }), nextButton()]);
			}
		}).catch(function (e) {
			stageSet('intro', [h('div', { class: 'np-dock', 'data-dno': '1' }, [h('p', { class: 'np-lead', text: (e && e.message) || 'Igra se nije učitala.' }), button('Pokušaj ponovo', load, 'np-btn-big')])]);
		});
	}

	// Table na stanicama se crtaju slovima igre, pa prvo font.
	var fonts = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('18px "Jersey 10"', 'Aa'), document.fonts.load('18px "Jersey 10"', 'čšž'), document.fonts.load('18px "Jersey 15"', 'Aa'), document.fonts.load('18px "Jersey 15"', 'čšž')]) : Promise.resolve();
	Promise.race([fonts.catch(function () {}), new Promise(function (ok) { setTimeout(ok, 2500); })]).then(function () {
		build();
		world.start();
		size = '';
		fit();
		load();
	});
})();

<?php
/**
 * Neopravdani: pet pitanja dnevno, 25 sekundi za svako. Što rjeđi tačan
 * odgovor, to dalje stigneš na putu od Ilidže (tramvaj 3) do učionice u
 * Drugoj gimnaziji. Bez odgovora te izbaci kontrola, pa sljedeći odgovor
 * vrijedi stanicu manje.
 *
 * Pitanja su u data/neopravdani/pitanja.json (tools/neopravdani/build.py).
 * Odgovori nikad ne idu u preglednik prije kraja igre, a vrijeme mjeri server.
 *
 * Prijavljeni igrač: stanje igre je u tabeli dpig_results.
 * Gost: stanje je u potpisanom tokenu koji čuva preglednik.
 *
 * Shortcode: [dp_neopravdani]
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

const DPIG_NP_GAME      = 'neopravdani';
const DPIG_NP_QUESTIONS = 5;
const DPIG_NP_SECONDS   = 25;
const DPIG_NP_GRACE     = 4; // Sporiji telefoni i mreža.
const DPIG_NP_GOAL      = 20;
const DPIG_NP_LATE      = 15; // Stanica Sutjeska.

/** Stanice od Ilidže do učionice. Indeks je broj koraka. */
function dpig_np_stops() {
	return array(
		'Ilidža', 'Energoinvest', 'Stup', 'Avaz', 'Nedžarići', 'Alipašino polje', 'Alipašin most',
		'Otoka', 'Čengić Vila', 'Dolac Malta', 'Socijalno', 'Pofalići', 'Univerzitet', 'Tehnička škola',
		'Marijin Dvor', 'Sutjeska', 'Kapija', 'Ulaz', 'Hodnik', 'Stepenice', 'Učionica',
	);
}

/** Gdje si: isti redoslijed kao dpig_np_stops(), s prijedlogom („na Otoci“). */
function dpig_np_stops_at() {
	return array(
		'na Ilidži', 'kod Energoinvesta', 'na Stupu', 'kod Avaza', 'na Nedžarićima', 'na Alipašinom polju', 'na Alipašinom mostu',
		'na Otoci', 'na Čengić Vili', 'na Dolac Malti', 'na Socijalnom', 'na Pofalićima', 'kod Univerziteta', 'kod Tehničke škole',
		'na Marijin Dvoru', 'na Sutjesci', 'na kapiji', 'na ulazu', 'u hodniku', 'na stepenicama', 'u učionici',
	);
}

/* ---------- Pitanja ---------- */

function dpig_np_data() {
	static $data = null;
	if ( null === $data ) {
		$data = json_decode( (string) file_get_contents( DPIG_DIR . 'data/neopravdani/pitanja.json' ), true );
		$data = is_array( $data ) ? $data : array( 'dani' => array() );
	}
	return $data;
}

/** Broj igre za datum (#1 je prvi dan kad je igra postavljena). */
function dpig_np_number( $date ) {
	return dpig_day_number( 'dpig_np_start', $date );
}

/** Pet pitanja za datum, ili null kad su pitanja potrošena. */
function dpig_np_day( $date ) {
	$days = dpig_np_data()['dani'];
	$n    = dpig_np_number( $date );
	return ( $n >= 1 && isset( $days[ $n - 1 ] ) ) ? $days[ $n - 1 ]['pitanja'] : null;
}

/** Koliko dana s pitanjima je ostalo, računajući i današnji. */
function dpig_np_days_left() {
	return max( 0, count( dpig_np_data()['dani'] ) - dpig_np_number( dpig_today() ) + 1 );
}

/* ---------- Poređenje odgovora ---------- */

/** Mala slova, bez interpunkcije i razmaka, č/ć = c, š = s, ž = z, đ = dj = d. Isto kao key() u build.py. */
function dpig_np_key( $text ) {
	$t = mb_strtolower( (string) $text, 'UTF-8' );
	$t = str_replace( array( '’', "'", '`' ), '', $t );
	$t = preg_replace( '/[^\p{L}\p{N}]+/u', '', $t );
	$t = str_replace( 'dj', 'd', $t );
	$t = remove_accents( $t );
	return strtolower( preg_replace( '/[^a-z0-9]/i', '', $t ) );
}

/** Ključ => indeks odgovora, za jedno pitanje. */
function dpig_np_index( array $q ) {
	$map = array();
	foreach ( $q['odgovori'] as $i => $a ) {
		foreach ( array_merge( array( $a['naziv'] ), $a['oblici'] ) as $form ) {
			$k = dpig_np_key( $form );
			if ( '' !== $k && ! isset( $map[ $k ] ) ) {
				$map[ $k ] = $i;
			}
		}
	}
	return $map;
}

/**
 * Provjeri unos.
 *
 * @return array [ 'ok', indeks ] | [ 'no', poruka ]
 */
function dpig_np_check( array $q, $text ) {
	$k = dpig_np_key( $text );
	if ( '' === $k ) {
		return array( 'no', 'Upiši odgovor.' );
	}
	$map = dpig_np_index( $q );
	if ( isset( $map[ $k ] ) ) {
		return array( 'ok', $map[ $k ] );
	}
	foreach ( $q['ne_prihvata_se'] ?? array() as $r ) {
		foreach ( array_merge( array( $r['unos'] ), $r['oblici'] ?? array() ) as $form ) {
			if ( dpig_np_key( $form ) === $k ) {
				return array( 'no', $r['razlog'] );
			}
		}
	}
	$len = strlen( $k );
	if ( $len >= 5 ) {
		$max = $len >= 9 ? 2 : 1;
		foreach ( array_keys( $map ) as $answer ) {
			if ( abs( strlen( $answer ) - $len ) <= $max && levenshtein( $k, (string) $answer ) <= $max ) {
				return array( 'no', 'Blizu si. Provjeri pravopis.' );
			}
		}
	}
	return array( 'no', 'Nije na listi.' );
}

/* ---------- Stanje igre ---------- */

/**
 * Stanje: d datum, i broj zatvorenih pitanja, o otvoreno pitanje (0/1),
 * t kad je otvoreno, a [[indeks odgovora ili -1, koraci, kazna], …],
 * k izbačen iz tramvaja (0/1), p stanica, s potrošene sekunde.
 */
function dpig_np_new_state( $date ) {
	return array( 'd' => $date, 'i' => 0, 'o' => 0, 't' => 0, 'a' => array(), 'k' => 0, 'p' => 0, 's' => 0 );
}

function dpig_np_finished( array $st ) {
	return $st['i'] >= DPIG_NP_QUESTIONS;
}

function dpig_np_ending( $position ) {
	if ( $position >= DPIG_NP_GOAL ) {
		return 'na-casu';
	}
	return $position >= DPIG_NP_LATE ? 'kasnjenje' : 'neopravdani';
}

/** Rezultat za ljestvicu: dalje je bolje, pa brže. */
function dpig_np_score( array $st ) {
	return (int) $st['p'] * 1000 + ( 999 - min( 999, (int) $st['s'] ) );
}

function dpig_np_token( array $st ) {
	$body = rtrim( strtr( base64_encode( wp_json_encode( $st ) ), '+/', '-_' ), '=' );
	return $body . '.' . substr( dpig_sign( 'np|' . $body ), 0, 32 );
}

function dpig_np_from_token( $token, $date ) {
	$parts = explode( '.', (string) $token );
	if ( 2 !== count( $parts ) || ! hash_equals( substr( dpig_sign( 'np|' . $parts[0] ), 0, 32 ), $parts[1] ) ) {
		return null;
	}
	$st = json_decode( (string) base64_decode( strtr( $parts[0], '-_', '+/' ) ), true );
	return ( is_array( $st ) && ( $st['d'] ?? '' ) === $date ) ? $st : null;
}

/** Stanje za današnji dan: iz baze (prijavljeni) ili iz tokena (gost). */
function dpig_np_load( $player, $date, $token ) {
	if ( $player ) {
		$row = dpig_result_get( $player['id'], DPIG_NP_GAME, $date );
		if ( $row && isset( $row['data']['i'] ) ) {
			return $row['data'];
		}
		// Igrao kao gost pa se prijavio: današnja igra ide na račun.
		$guest = dpig_np_from_token( $token, $date );
		if ( $guest ) {
			dpig_np_save( $player, $guest );
			return $guest;
		}
		return dpig_np_new_state( $date );
	}
	$st = dpig_np_from_token( $token, $date );
	return $st ? $st : dpig_np_new_state( $date );
}

function dpig_np_save( $player, array $st ) {
	if ( ! $player ) {
		return;
	}
	$done   = dpig_np_finished( $st );
	$status = $done ? ( $st['p'] >= DPIG_NP_LATE ? 'won' : 'lost' ) : 'playing';
	dpig_result_save( $player['id'], DPIG_NP_GAME, $st['d'], $st, $status, $done ? dpig_np_score( $st ) : 0 );
}

/** Zatvori otvoreno pitanje: $index je indeks odgovora ili -1 (bez odgovora). */
function dpig_np_close( array $st, array $q, $index ) {
	$used    = min( DPIG_NP_SECONDS, max( 0, time() - (int) $st['t'] ) );
	$penalty = 0;
	if ( $index < 0 ) {
		$steps   = 0;
		$st['k'] = 1;
	} else {
		$steps = (int) $q['odgovori'][ $index ]['bodovi'];
		if ( $st['k'] ) {
			$penalty = 1;
			$steps   = max( 0, $steps - 1 );
		}
		$st['k'] = 0;
		dpig_np_count( $st['d'], $st['i'], $index );
	}
	$st['a'][] = array( $index, $steps, $penalty );
	$st['p']   = min( DPIG_NP_GOAL, $st['p'] + $steps );
	$st['s']  += $index < 0 ? DPIG_NP_SECONDS : $used;
	$st['i']++;
	$st['o'] = 0;
	if ( dpig_np_finished( $st ) ) {
		dpig_count_play( DPIG_NP_GAME, $st['d'], 'finished' );
	}
	return $st;
}

/** Koliko je igrača dalo koji odgovor (svi igrači, i gosti). */
function dpig_np_count( $date, $q, $index ) {
	$key            = 'dpig_np_cnt_' . $date;
	$counts         = get_option( $key, array() );
	$counts         = is_array( $counts ) ? $counts : array();
	$slot           = $q . ':' . $index;
	$counts[ $slot ] = ( $counts[ $slot ] ?? 0 ) + 1;
	update_option( $key, $counts, false );
}

/* ---------- Odgovori serveru ---------- */

function dpig_np_public_answer( array $q, array $a ) {
	return array(
		'name'    => $a[0] >= 0 ? $q['odgovori'][ $a[0] ]['naziv'] : null,
		'tier'    => $a[0] >= 0 ? (int) $q['odgovori'][ $a[0] ]['bodovi'] : 0,
		'steps'   => (int) $a[1],
		'penalty' => (bool) $a[2],
	);
}

/** Ono što preglednik smije znati o igri. */
function dpig_np_payload( array $st, array $day, $player ) {
	$out = array(
		'index'    => (int) $st['i'],
		'open'     => (bool) $st['o'],
		'position' => (int) $st['p'],
		'kicked'   => (bool) $st['k'],
		'answers'  => array(),
		'finished' => dpig_np_finished( $st ),
	);
	foreach ( $st['a'] as $i => $a ) {
		$out['answers'][] = array( 'question' => $day[ $i ]['tekst'] ) + dpig_np_public_answer( $day[ $i ], $a );
	}
	if ( $st['o'] && ! $out['finished'] ) {
		$q                 = $day[ $st['i'] ];
		$out['question']   = array( 'text' => $q['tekst'], 'note' => $q['pojasnjenje'] );
		$out['remaining']  = max( 0, (int) $st['t'] + DPIG_NP_SECONDS - time() );
	}
	if ( $out['finished'] ) {
		$out['ending'] = dpig_np_ending( $st['p'] );
		$out['review'] = dpig_np_review( $st['d'], $day );
	}
	if ( ! $player ) {
		$out['token'] = dpig_np_token( $st );
	}
	return $out;
}

/** Svi odgovori za svako pitanje, po rijetkosti, s brojem igrača. */
function dpig_np_review( $date, array $day ) {
	$counts = get_option( 'dpig_np_cnt_' . $date, array() );
	$review = array();
	foreach ( $day as $qi => $q ) {
		$tiers = array( 1 => array(), 2 => array(), 3 => array(), 4 => array() );
		foreach ( $q['odgovori'] as $ai => $a ) {
			$tiers[ (int) $a['bodovi'] ][] = array( $a['naziv'], (int) ( $counts[ $qi . ':' . $ai ] ?? 0 ) );
		}
		$review[] = array(
			'text'  => $q['tekst'],
			'tiers' => array_values( $tiers ),
		);
	}
	return $review;
}

function dpig_np_player_payload( $player ) {
	if ( ! $player ) {
		return null;
	}
	return array(
		'name'      => $player['name'],
		'email'     => $player['email'],
		'anonymous' => (bool) $player['anonymous'],
		'stats'     => dpig_np_stats( $player['id'] ),
	);
}

function dpig_np_stats( $player_id ) {
	global $wpdb;
	$rows = $wpdb->get_results(
		$wpdb->prepare(
			'SELECT puzzle_date, status, score FROM ' . dpig_table( 'results' ) . " WHERE player_id = %d AND game = %s AND status <> 'playing' ORDER BY puzzle_date",
			$player_id,
			DPIG_NP_GAME
		),
		ARRAY_A
	);
	$won     = array();
	$lost    = array();
	$endings = array( 'na-casu' => 0, 'kasnjenje' => 0, 'neopravdani' => 0 );
	$best    = 0;
	foreach ( $rows as $r ) {
		$pos = intdiv( (int) $r['score'], 1000 );
		$endings[ dpig_np_ending( $pos ) ]++;
		$best = max( $best, $pos );
		if ( 'won' === $r['status'] ) {
			$won[] = $r['puzzle_date'];
		} else {
			$lost[] = $r['puzzle_date'];
		}
	}
	$streaks = dpig_streaks( $won, $lost, dpig_today() );
	return array(
		'played'        => count( $rows ),
		'currentStreak' => $streaks['current'],
		'maxStreak'     => $streaks['best'],
		'best'          => $best,
		'endings'       => $endings,
	);
}

function dpig_np_wrong_day( WP_REST_Request $request ) {
	if ( $request->get_param( 'date' ) !== dpig_today() ) {
		return dpig_response( array( 'error' => 'dpig_new_day', 'message' => 'Počeo je novi dan i nova pitanja. Osvježi stranicu.' ), 409 );
	}
	return null;
}

/** GET neopravdani/state */
function dpig_rest_np_state( WP_REST_Request $request ) {
	$date   = dpig_today();
	$day    = dpig_np_day( $date );
	$player = dpig_current_player();
	$out    = array(
		'date'   => $date,
		'number' => dpig_np_number( $date ),
		'nextIn' => dpig_seconds_to_midnight(),
		'player' => dpig_np_player_payload( $player ),
		'game'   => null,
	);
	if ( $day ) {
		$st = dpig_np_load( $player, $date, (string) $request->get_param( 'token' ) );
		// Pitanje je ostalo otvoreno a vrijeme je isteklo (zatvoren tab): bez odgovora.
		if ( $st['o'] && time() > (int) $st['t'] + DPIG_NP_SECONDS + DPIG_NP_GRACE ) {
			$st = dpig_np_close( $st, $day[ $st['i'] ], -1 );
			dpig_np_save( $player, $st );
		}
		$out['game'] = dpig_np_payload( $st, $day, $player );
	}
	if ( $player ) {
		$out['player'] = dpig_np_player_payload( $player );
	}
	return dpig_response( $out );
}

/** Zajednički početak za open/answer/timeout. */
function dpig_np_begin( WP_REST_Request $request ) {
	$wrong = dpig_np_wrong_day( $request );
	if ( $wrong ) {
		return $wrong;
	}
	$date = dpig_today();
	$day  = dpig_np_day( $date );
	if ( ! $day ) {
		return dpig_error_response( new WP_Error( 'dpig_none', 'Za danas nema pitanja.' ) );
	}
	$player = dpig_current_player();
	$st     = dpig_np_load( $player, $date, (string) $request->get_param( 'token' ) );
	if ( dpig_np_finished( $st ) ) {
		return dpig_error_response( new WP_Error( 'dpig_over', 'Današnja vožnja je gotova. Nova pitanja stižu u ponoć.' ) );
	}
	return array( $day, $player, $st );
}

/** POST neopravdani/open: pokaži sljedeće pitanje i pokreni sat. */
function dpig_rest_np_open( WP_REST_Request $request ) {
	$begin = dpig_np_begin( $request );
	if ( ! is_array( $begin ) ) {
		return $begin;
	}
	list( $day, $player, $st ) = $begin;
	if ( ! $st['o'] ) {
		if ( 0 === (int) $st['i'] ) {
			dpig_count_play( DPIG_NP_GAME, $st['d'], 'started' );
		}
		$st['o'] = 1;
		$st['t'] = time();
		dpig_np_save( $player, $st );
	}
	return dpig_response( array( 'game' => dpig_np_payload( $st, $day, $player ) ) );
}

/** POST neopravdani/answer {text} */
function dpig_rest_np_answer( WP_REST_Request $request ) {
	$begin = dpig_np_begin( $request );
	if ( ! is_array( $begin ) ) {
		return $begin;
	}
	list( $day, $player, $st ) = $begin;
	if ( ! $st['o'] ) {
		return dpig_error_response( new WP_Error( 'dpig_closed', 'Pitanje još nije otvoreno.' ) );
	}
	$q = $day[ $st['i'] ];
	if ( time() > (int) $st['t'] + DPIG_NP_SECONDS + DPIG_NP_GRACE ) {
		$st = dpig_np_close( $st, $q, -1 );
		dpig_np_save( $player, $st );
		return dpig_response( array( 'result' => 'late', 'game' => dpig_np_payload( $st, $day, $player ), 'player' => dpig_np_player_payload( $player ) ) );
	}
	list( $verdict, $value ) = dpig_np_check( $q, mb_substr( (string) $request->get_param( 'text' ), 0, 80 ) );
	if ( 'no' === $verdict ) {
		return dpig_response( array( 'result' => 'no', 'message' => $value ) );
	}
	$st = dpig_np_close( $st, $q, $value );
	dpig_np_save( $player, $st );
	return dpig_response( array( 'result' => 'ok', 'game' => dpig_np_payload( $st, $day, $player ), 'player' => dpig_np_player_payload( $player ) ) );
}

/** POST neopravdani/timeout: vrijeme je isteklo bez odgovora. */
function dpig_rest_np_timeout( WP_REST_Request $request ) {
	$begin = dpig_np_begin( $request );
	if ( ! is_array( $begin ) ) {
		return $begin;
	}
	list( $day, $player, $st ) = $begin;
	if ( ! $st['o'] ) {
		return dpig_error_response( new WP_Error( 'dpig_closed', 'Pitanje još nije otvoreno.' ) );
	}
	if ( time() < (int) $st['t'] + DPIG_NP_SECONDS - 2 ) {
		return dpig_error_response( new WP_Error( 'dpig_early', 'Još imaš vremena.' ) );
	}
	$st = dpig_np_close( $st, $day[ $st['i'] ], -1 );
	dpig_np_save( $player, $st );
	return dpig_response( array( 'result' => 'late', 'game' => dpig_np_payload( $st, $day, $player ), 'player' => dpig_np_player_payload( $player ) ) );
}

add_action(
	'rest_api_init',
	function () {
		dpig_route( 'neopravdani/state', 'GET', 'dpig_rest_np_state' );
		dpig_route( 'neopravdani/open', 'POST', 'dpig_rest_np_open' );
		dpig_route( 'neopravdani/answer', 'POST', 'dpig_rest_np_answer' );
		dpig_route( 'neopravdani/timeout', 'POST', 'dpig_rest_np_timeout' );
	}
);

add_shortcode(
	'dp_neopravdani',
	function () {
		dpig_enqueue_game(
			DPIG_NP_GAME,
			array(
				'title'    => 'Neopravdani',
				'seconds'  => DPIG_NP_SECONDS,
				'stops'    => dpig_np_stops(),
				'stopsAt'  => dpig_np_stops_at(),
				'goal'     => DPIG_NP_GOAL,
				'late'     => DPIG_NP_LATE,
				'question' => DPIG_NP_QUESTIONS,
			)
		);
		return '<div class="dpig dpig-np" id="dpig-root"><noscript>Za igru je potreban JavaScript.</noscript></div>';
	}
);

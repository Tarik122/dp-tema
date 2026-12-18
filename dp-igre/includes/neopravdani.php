<?php
/**
 * Neopravdani: pet pitanja dnevno, 30 sekundi za svako. Što rjeđi tačan
 * odgovor, to dalje stigneš na putu od Ilidže (tramvaj 3) do učionice u
 * Drugoj gimnaziji. Bez odgovora te izbaci kontrola, pa sljedeći odgovor
 * vrijedi stanicu manje.
 *
 * Pitanja su u data/neopravdani/dan-XX.json (pravi ih tools/neopravdani/build.py).
 * Odgovori nikad ne idu u preglednik prije kraja igre, a vrijeme mjeri server.
 * Komplet pitanja kreće od prvog dana na dan kad ga neko prvi put otvori, a kad
 * se potroši, počinje ispočetka. Igra zato nikad ne ostane bez pitanja.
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
const DPIG_NP_SECONDS   = 30;
const DPIG_NP_GRACE     = 4; // Sporiji telefoni i mreža.
const DPIG_NP_GOAL      = 20;
const DPIG_NP_ONTIME    = 15; // Sutjeska: odatle se stigne trkom, sa zvonom. To je 75% bodova.
const DPIG_NP_LATE      = 10; // Od Socijalnog je kašnjenje, prije toga neopravdani.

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

/** Koji je komplet pitanja u dodatku i koliko dana ima. */
function dpig_np_set() {
	static $set = null;
	if ( null === $set ) {
		$set = json_decode( (string) file_get_contents( DPIG_DIR . 'data/neopravdani/komplet.json' ), true );
		$set = is_array( $set ) ? $set : array( 'komplet' => '', 'dana' => 0 );
	}
	return $set;
}

/** Datum od kojeg teče trenutni komplet. Novi komplet kreće od danas. */
function dpig_np_set_start() {
	$set  = dpig_np_set();
	$seen = get_option( 'dpig_np_set' );
	if ( ! is_array( $seen ) || ( $seen['komplet'] ?? '' ) !== $set['komplet'] ) {
		$seen = array( 'komplet' => $set['komplet'], 'od' => dpig_today() );
		update_option( 'dpig_np_set', $seen );
	}
	return $seen['od'];
}

/** Broj igre za datum (#1 je prvi dan kad je igra postavljena). */
function dpig_np_number( $date ) {
	return dpig_day_number( 'dpig_np_start', $date );
}

/** Koji je dan kompleta na redu, od 0. Poslije zadnjeg opet prvi. */
function dpig_np_day_index( $date ) {
	$count = (int) dpig_np_set()['dana'];
	$diff  = (int) ( new DateTimeImmutable( dpig_np_set_start() ) )->diff( new DateTimeImmutable( $date ) )->format( '%r%a' );
	return $count > 0 ? ( ( $diff % $count ) + $count ) % $count : 0;
}

/** Pet pitanja za datum, s odgovorima koje je urednik naknadno prihvatio. */
function dpig_np_day( $date ) {
	if ( ! dpig_np_set()['dana'] ) {
		return null;
	}
	$n   = dpig_np_day_index( $date ) + 1;
	$day = dpig_np_day_file( $n );
	if ( ! $day ) {
		return null;
	}
	// Do kraja 18. 12. 2026 vrijede stari bodovi, da igrači tog dana igraju pod istim pravilima.
	// Pojašnjenja ispod pitanja su već nova.
	if ( $date < '2026-12-19' ) {
		$old = dpig_np_day_file( $n, 'stari/' );
		if ( $old && count( $old ) === count( $day ) ) {
			foreach ( $old as $i => &$q ) {
				$q['napomena'] = $day[ $i ]['napomena'] ?? '';
			}
			unset( $q );
			$day = $old;
		}
	}
	$extra = get_option( 'dpig_np_extra', array() );
	foreach ( $day as &$q ) {
		foreach ( (array) ( $extra[ $q['id'] ] ?? array() ) as $a ) {
			$q['odgovori'][] = array( 'n' => $a[0], 'b' => (int) $a[1], 'k' => array( dpig_np_key( $a[0] ) ) );
		}
	}
	unset( $q );
	return $day;
}

function dpig_np_day_file( $n, $dir = '' ) {
	$file = DPIG_DIR . sprintf( 'data/neopravdani/%sdan-%02d.json', $dir, $n );
	$day  = is_readable( $file ) ? json_decode( (string) file_get_contents( $file ), true ) : null;
	return is_array( $day ) ? $day : null;
}

/** Koliko je dana s novim pitanjima ostalo, računajući i današnji. Poslije toga se ponavljaju. */
function dpig_np_days_left() {
	$diff = (int) ( new DateTimeImmutable( dpig_np_set_start() ) )->diff( new DateTimeImmutable( dpig_today() ) )->format( '%r%a' );
	return max( 0, (int) dpig_np_set()['dana'] - $diff );
}

/* ---------- Poređenje odgovora ---------- */

/** Mala slova, bez interpunkcije i razmaka, č/ć = c, š = s, ž = z, đ = dj = d. Isto kao key() u build.py. */
function dpig_np_key( $text ) {
	$t = mb_strtolower( (string) $text, 'UTF-8' );
	$t = str_replace( 'dj', 'd', $t );
	// Prije remove_accents(): ona na nekim jezicima sajta đ pretvara u dj.
	$t = strtr( $t, array( 'đ' => 'd', 'ö' => 'o', 'ü' => 'u', 'ä' => 'a', 'ø' => 'o', 'ı' => 'i', 'ß' => '' ) );
	$t = remove_accents( $t );
	return preg_replace( '/[^a-z0-9]/', '', strtolower( $t ) );
}

/** Ključ => indeks odgovora, za jedno pitanje. */
function dpig_np_index( array $q ) {
	$map = array();
	foreach ( $q['odgovori'] as $i => $a ) {
		foreach ( $a['k'] as $k ) {
			if ( ! isset( $map[ $k ] ) ) {
				$map[ $k ] = $i;
			}
		}
	}
	return $map;
}

/** Koliko se dvije riječi razlikuju; dva zamijenjena susjedna slova su jedna greška. */
function dpig_np_distance( $a, $b ) {
	$d = levenshtein( $a, $b );
	if ( 2 === $d && strlen( $a ) === strlen( $b ) ) {
		$i = strspn( $a ^ $b, "\0" );
		if ( substr( $a, 0, $i ) . $a[ $i + 1 ] . $a[ $i ] . substr( $a, $i + 2 ) === $b ) {
			return 1;
		}
	}
	return $d;
}

/**
 * Provjeri unos. Sitna greška u kucanju se priznaje kad je jasno na šta se
 * misli (jedno slovo, ili dva u riječima od bar deset slova).
 *
 * @return array [ 'ok', indeks ] | [ 'no', poruka, promašaj ]
 */
function dpig_np_check( array $q, $text ) {
	$k = dpig_np_key( $text );
	if ( '' === $k ) {
		return array( 'no', 'Upiši odgovor.', false );
	}
	$map = dpig_np_index( $q );
	if ( isset( $map[ $k ] ) ) {
		return array( 'ok', $map[ $k ] );
	}
	if ( empty( $q['rjecnik'] ) ) {
		// „FK Sarajevo“, „Crnu Goru“: skraćenica ispred kluba i akuzativ.
		$plain = preg_replace( '/^(fk|fc|nk|afc|hsk|the)\s+/iu', '', trim( $text ) );
		foreach ( array( $plain, preg_replace( '/u(?=\s|$)/u', 'a', mb_strtolower( $plain, 'UTF-8' ) ) ) as $try ) {
			if ( isset( $map[ dpig_np_key( $try ) ] ) ) {
				return array( 'ok', $map[ dpig_np_key( $try ) ] );
			}
		}
	}
	foreach ( $q['ne'] as $r ) {
		if ( in_array( $k, $r['k'], true ) ) {
			return array( 'no', $r['razlog'], false );
		}
	}
	// Kad pitanje traži određena slova, svako slovo je bitno.
	if ( ! empty( $q['rjecnik'] ) ) {
		return array( 'no', 'Nema te riječi u rječniku ili ne odgovara pitanju.', true );
	}
	$len = strlen( $k );
	if ( $len >= 5 ) {
		$max  = $len >= 10 ? 2 : 1;
		$best = $max + 1;
		$hits = array();
		foreach ( $map as $answer => $i ) {
			$answer = (string) $answer;
			if ( $answer[0] !== $k[0] || strlen( $answer ) < 4 || abs( strlen( $answer ) - $len ) > 1 ) {
				continue;
			}
			$d = dpig_np_distance( $k, $answer );
			if ( $d < $best ) {
				$best = $d;
				$hits = array( $i => true );
			} elseif ( $d === $best && $d <= $max ) {
				$hits[ $i ] = true;
			}
		}
		if ( 1 === count( $hits ) ) {
			return array( 'ok', array_key_first( $hits ) );
		}
		if ( $hits ) {
			return array( 'no', 'Blizu si. Provjeri pravopis.', false );
		}
	}
	return array( 'no', 'Nije na listi. Probaj drugi.', true );
}

/**
 * Zapamti odgovor koji nije na listi, da ga urednik može naknadno prihvatiti
 * (Riječ dana → Neopravdani). Pamti se samo tekst i broj, ne i ko ga je upisao.
 */
function dpig_np_log_miss( $qid, $text ) {
	$all = get_option( 'dpig_np_miss', array() );
	$all = is_array( $all ) ? $all : array();
	$key = dpig_np_key( $text );
	$row = $all[ $qid ][ $key ] ?? null;
	if ( $row && $row[1] < 0 ) {
		return; // Urednik ga je sakrio.
	}
	if ( ! $row && count( $all[ $qid ] ?? array() ) >= 300 ) {
		return;
	}
	$all[ $qid ][ $key ] = array( $row ? $row[0] : mb_substr( trim( $text ), 0, 60 ), ( $row ? $row[1] : 0 ) + 1 );
	update_option( 'dpig_np_miss', $all, false );
}

/* ---------- Stanje igre ---------- */

/**
 * Stanje: v komplet pitanja, d datum, i broj zatvorenih pitanja, o otvoreno pitanje (0/1),
 * t kad je otvoreno, a [[indeks odgovora ili -1, koraci, kazna], …],
 * k izbačen iz tramvaja (0/1), p stanica, s potrošene sekunde.
 */
function dpig_np_new_state( $date ) {
	return array( 'v' => dpig_np_set()['komplet'], 'd' => $date, 'i' => 0, 'o' => 0, 't' => 0, 'a' => array(), 'k' => 0, 'p' => 0, 's' => 0 );
}

/** Igra započeta na starim pitanjima (dan kad je dodatak ažuriran) počinje ispočetka. */
function dpig_np_current( $st ) {
	return is_array( $st ) && isset( $st['i'] ) && ( $st['v'] ?? '' ) === dpig_np_set()['komplet'];
}

function dpig_np_finished( array $st ) {
	return $st['i'] >= DPIG_NP_QUESTIONS;
}

function dpig_np_ending( $position ) {
	if ( $position >= DPIG_NP_ONTIME ) {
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
	return ( dpig_np_current( $st ) && ( $st['d'] ?? '' ) === $date ) ? $st : null;
}

/** Stanje za današnji dan: iz baze (prijavljeni) ili iz tokena (gost). */
function dpig_np_load( $player, $date, $token ) {
	if ( $player ) {
		$row = dpig_result_get( $player['id'], DPIG_NP_GAME, $date );
		if ( $row && dpig_np_current( $row['data'] ) ) {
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
	$status = $done ? ( $st['p'] >= DPIG_NP_ONTIME ? 'won' : 'lost' ) : 'playing';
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
		$steps = (int) $q['odgovori'][ $index ]['b'];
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
		dpig_np_count_ending( $st );
	}
	return $st;
}

/** Brojači za dan. Novi komplet pitanja ima svoje, da se stari brojevi ne pomiješaju. */
function dpig_np_counts_key( $date ) {
	return 'dpig_np_cnt_' . $date . '_' . dpig_np_set()['komplet'];
}

/** Gdje su današnje vožnje završile: stanica => broj igrača (u istoj opciji, ključ „s:stanica“). */
function dpig_np_count_ending( array $st ) {
	dpig_np_count( $st['d'], 's', (int) $st['p'] );
}

/** Koliki postotak današnjih igrača je stigao manje daleko, ili null dok ih nema bar pet. */
function dpig_np_better_than( $date, $position ) {
	$all  = 0;
	$less = 0;
	foreach ( (array) get_option( dpig_np_counts_key( $date ), array() ) as $slot => $n ) {
		if ( 0 === strpos( (string) $slot, 's:' ) ) {
			$all  += $n;
			$less += (int) substr( $slot, 2 ) < $position ? $n : 0;
		}
	}
	return $all > 5 ? (int) round( 100 * $less / ( $all - 1 ) ) : null;
}

/** Koliko je današnjih igrača stiglo do koje stanice: niz od 0 do cilja. */
function dpig_np_spread( $date ) {
	$out = array_fill( 0, DPIG_NP_GOAL + 1, 0 );
	foreach ( (array) get_option( dpig_np_counts_key( $date ), array() ) as $slot => $n ) {
		if ( 0 === strpos( (string) $slot, 's:' ) ) {
			$out[ min( DPIG_NP_GOAL, max( 0, (int) substr( $slot, 2 ) ) ) ] += (int) $n;
		}
	}
	return $out;
}

/** Koliko je igrača dalo koji odgovor (svi igrači, i gosti). */
function dpig_np_count( $date, $q, $index ) {
	$key            = dpig_np_counts_key( $date );
	$counts         = get_option( $key, array() );
	$counts         = is_array( $counts ) ? $counts : array();
	$slot           = $q . ':' . $index;
	$counts[ $slot ] = ( $counts[ $slot ] ?? 0 ) + 1;
	update_option( $key, $counts, false );
}

/* ---------- Odgovori serveru ---------- */

function dpig_np_public_answer( array $q, array $a, $same ) {
	$hit = $a[0] >= 0 ? ( $q['odgovori'][ $a[0] ] ?? null ) : null;
	return array(
		'name'    => $hit ? $hit['n'] : null,
		'tier'    => $hit ? (int) $hit['b'] : 0,
		'steps'   => (int) $a[1],
		'penalty' => (bool) $a[2],
		'same'    => $hit ? max( 0, (int) $same - 1 ) : 0, // Koliko je drugih dalo isti odgovor.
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
	$counts = $st['a'] ? get_option( dpig_np_counts_key( $st['d'] ), array() ) : array();
	foreach ( $st['a'] as $i => $a ) {
		$out['answers'][] = array( 'question' => $day[ $i ]['tekst'] ) + dpig_np_public_answer( $day[ $i ], $a, $counts[ $i . ':' . $a[0] ] ?? 1 );
	}
	if ( $st['o'] && ! $out['finished'] ) {
		$q                 = $day[ $st['i'] ];
		$out['question']   = array( 'text' => $q['tekst'], 'note' => $q['napomena'] );
		$out['remaining']  = max( 0, (int) $st['t'] + DPIG_NP_SECONDS - time() );
	}
	if ( $out['finished'] ) {
		$out['ending'] = dpig_np_ending( $st['p'] );
		$out['review'] = dpig_np_review( $st['d'], $day );
		$out['better'] = dpig_np_better_than( $st['d'], $st['p'] );
		$out['spread'] = dpig_np_spread( $st['d'] );
	}
	if ( ! $player ) {
		$out['token'] = dpig_np_token( $st );
	}
	return $out;
}

/**
 * Odgovori za svako pitanje, po rijetkosti: [ ukupno, [ [naziv, broj igrača], … ] ].
 * Najviše 80 po nivou: prvo oni koje je danas neko dao, pa poznatiji.
 */
function dpig_np_review( $date, array $day ) {
	$counts = get_option( dpig_np_counts_key( $date ), array() );
	$review = array();
	foreach ( $day as $qi => $q ) {
		$tiers = array( 1 => array(), 2 => array(), 3 => array(), 4 => array() );
		foreach ( $q['odgovori'] as $ai => $a ) {
			$tiers[ (int) $a['b'] ][] = array( $a['n'], (int) ( $counts[ $qi . ':' . $ai ] ?? 0 ) );
		}
		$out = array();
		foreach ( $tiers as $list ) {
			$given = array_filter( $list, function ( $x ) { return $x[1] > 0; } );
			$rest  = array_filter( $list, function ( $x ) { return 0 === $x[1]; } );
			usort( $given, function ( $a, $b ) { return $b[1] <=> $a[1]; } );
			$out[] = array( count( $list ), array_slice( array_merge( $given, $rest ), 0, 80 ) );
		}
		$review[] = array( 'text' => $q['tekst'], 'tiers' => $out );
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
	$golden  = 0;  // Vožnje sa svih 20 bodova.
	$last    = ''; // Zadnja takva: dan poslije nje tramvaj je zlatan.
	foreach ( $rows as $r ) {
		$pos = intdiv( (int) $r['score'], 1000 );
		if ( $pos >= DPIG_NP_GOAL ) {
			$golden++;
			$last = $r['puzzle_date'];
		}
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
		'golden'        => $golden,
		'lastGolden'    => $last,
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
	$text   = mb_substr( sanitize_text_field( (string) $request->get_param( 'text' ) ), 0, 80 );
	$check  = dpig_np_check( $q, $text );
	$value  = $check[1];
	if ( 'no' === $check[0] ) {
		if ( $check[2] ) {
			dpig_np_log_miss( $q['id'], $text );
		}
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

/** Kuda vodi izlaz iz igre: na roditeljsku stranicu („Igre“), ili na početnu. */
function dpig_np_home_url() {
	$parent = wp_get_post_parent_id( get_the_ID() );
	return $parent ? get_permalink( $parent ) : home_url( '/' );
}

/**
 * Šta igra nudi na kraju: Riječ dana i najnoviji tekst na sajtu.
 * Stranica s Riječi dana se traži po kratkom kodu [dp_wordle].
 */
function dpig_np_more() {
	$more = array( 'site' => home_url( '/' ), 'logo' => DPIG_URL . 'assets/dp-logo.png' );

	$rijec = get_transient( 'dpig_np_rijec' );
	if ( false === $rijec ) {
		$ids   = get_posts(
			array(
				'post_type'   => 'page',
				'post_status' => 'publish',
				's'           => '[dp_wordle',
				'fields'      => 'ids',
				'numberposts' => 5,
			)
		);
		$rijec = '';
		foreach ( $ids as $id ) {
			if ( has_shortcode( get_post_field( 'post_content', $id ), 'dp_wordle' ) ) {
				$rijec = get_permalink( $id );
				break;
			}
		}
		set_transient( 'dpig_np_rijec', $rijec, HOUR_IN_SECONDS );
	}
	if ( $rijec ) {
		$more['rijec'] = $rijec;
		$id            = url_to_postid( $rijec );
		$more['rijecName'] = $id ? html_entity_decode( get_the_title( $id ), ENT_QUOTES, 'UTF-8' ) : 'Riječ dana';
	}

	$post = get_posts( array( 'numberposts' => 1, 'post_status' => 'publish', 'ignore_sticky_posts' => true ) );
	if ( $post ) {
		$more['post'] = array(
			'title' => html_entity_decode( get_the_title( $post[0] ), ENT_QUOTES, 'UTF-8' ),
			'url'   => get_permalink( $post[0] ),
		);
	}
	return $more;
}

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
				'ontime'   => DPIG_NP_ONTIME,
				'late'     => DPIG_NP_LATE,
				'question' => DPIG_NP_QUESTIONS,
				'home'     => dpig_np_home_url(),
				'more'     => dpig_np_more(),
			)
		);
		// Dok se igra učita, već stoji preko cijelog ekrana, da stranica ispod ne bljesne.
		return '<div class="dpig dpig-np" id="dpig-root"><div class="np-cekaj"><p class="np-cekaj-naslov">Neopravdani</p><p class="np-cekaj-tekst">Tramvaj stiže…</p><noscript><p>Za igru je potreban JavaScript.</p></noscript><a href="' . esc_url( dpig_np_home_url() ) . '">Sve igre</a></div></div>';
	}
);

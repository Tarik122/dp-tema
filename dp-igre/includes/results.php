<?php
/**
 * Results and leaderboards for the newer games (Neopravdani).
 *
 * Riječ dana keeps its own table (dpig_games). The newer games share
 * dpig_results: one row per player, game and day.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/** Day number of a game, counted from the option holding its first day. */
function dpig_day_number( $option, $date ) {
	$first = get_option( $option );
	if ( ! $first ) {
		// Missing when the plugin was updated without re-activating. Count from the first day anyone played.
		$games = array( 'dpig_np_start' => 'neopravdani' );
		$first = isset( $games[ $option ] ) ? dpig_first_played( $games[ $option ] ) : '';
		$first = $first ? $first : wp_date( 'Y-m-d' );
		update_option( $option, $first );
	}
	$start = new DateTimeImmutable( $first );
	$day   = new DateTimeImmutable( $date );
	return (int) $start->diff( $day )->format( '%r%a' ) + 1;
}

/** The earliest day anyone played a game, or '' if nobody has. */
function dpig_first_played( $game ) {
	global $wpdb;
	return (string) $wpdb->get_var( $wpdb->prepare( 'SELECT MIN(puzzle_date) FROM ' . dpig_table( 'results' ) . ' WHERE game = %s', $game ) );
}

/** Seconds until the next puzzle (midnight in the site's time zone). */
function dpig_seconds_to_midnight() {
	return ( new DateTimeImmutable( 'tomorrow', wp_timezone() ) )->getTimestamp() - time();
}

function dpig_result_get( $player_id, $game, $date ) {
	global $wpdb;
	$row = $wpdb->get_row(
		$wpdb->prepare(
			'SELECT * FROM ' . dpig_table( 'results' ) . ' WHERE player_id = %d AND game = %s AND puzzle_date = %s',
			$player_id,
			$game,
			$date
		),
		ARRAY_A
	);
	if ( $row ) {
		$data        = json_decode( $row['data'], true );
		$row['data'] = is_array( $data ) ? $data : array();
	}
	return $row;
}

/**
 * Create or update a player's result for a day. Leaderboards are refreshed
 * when a game is finished.
 */
function dpig_result_save( $player_id, $game, $date, array $data, $status = 'playing', $score = 0 ) {
	global $wpdb;
	$table  = dpig_table( 'results' );
	$now    = current_time( 'mysql' );
	$fields = array(
		'data'   => wp_json_encode( $data ),
		'status' => $status,
		'score'  => max( 0, (int) $score ),
	);
	$old = dpig_result_get( $player_id, $game, $date );
	if ( $old ) {
		if ( 'playing' !== $status && 'playing' === $old['status'] ) {
			$fields['finished_at'] = $now;
		}
		$wpdb->update( $table, $fields, array( 'id' => $old['id'] ) );
	} else {
		$fields += array(
			'player_id'   => $player_id,
			'game'        => $game,
			'puzzle_date' => $date,
			'started_at'  => $now,
			'finished_at' => 'playing' === $status ? null : $now,
		);
		$wpdb->insert( $table, $fields );
	}
	if ( 'playing' !== $status ) {
		dpig_flush_leaderboards();
	}
}

/**
 * Neopravdani leaderboards. score = stanica * 1000 + (999 - sekunde), so a
 * higher score is further along, and faster among equals.
 *
 * @param string $game neopravdani
 * @param string $type today | streak | month
 */
function dpig_result_leaderboard( $game, $type ) {
	global $wpdb;
	$today = dpig_today();
	$key   = 'dpig_lb_' . $game . '_' . $type . '_' . $today . '_' . (int) get_option( 'dpig_lb_version', 0 );
	$rows  = get_transient( $key );
	if ( is_array( $rows ) ) {
		return $rows;
	}

	$players = dpig_table( 'players' );
	$results = dpig_table( 'results' );
	$stops   = dpig_np_stops();
	$rows    = array();

	if ( 'today' === $type ) {
		$found = $wpdb->get_results(
			$wpdb->prepare(
				"SELECT p.id, p.name, p.anonymous, r.score
				FROM $results r JOIN $players p ON p.id = r.player_id
				WHERE r.game = %s AND r.puzzle_date = %s AND r.status <> 'playing' AND p.hidden = 0
				ORDER BY r.score DESC, r.finished_at ASC LIMIT 100",
				$game,
				$today
			),
			ARRAY_A
		);
		foreach ( $found as $r ) {
			$pos    = intdiv( (int) $r['score'], 1000 );
			$rows[] = array(
				'id'    => (int) $r['id'],
				'name'  => dpig_display_name( $r ),
				'value' => $pos . '/' . DPIG_NP_GOAL,
				'extra' => $pos >= DPIG_NP_GOAL ? 'zlatna karta' : ( $stops[ $pos ] ?? '' ),
			);
		}
	} elseif ( 'streak' === $type ) {
		$found     = $wpdb->get_results(
			$wpdb->prepare(
				"SELECT p.id, p.name, p.anonymous, r.puzzle_date, r.status
				FROM $results r JOIN $players p ON p.id = r.player_id
				WHERE r.game = %s AND r.status <> 'playing' AND p.hidden = 0
				ORDER BY p.id, r.puzzle_date",
				$game
			),
			ARRAY_A
		);
		$by_player = array();
		foreach ( $found as $r ) {
			$by_player[ $r['id'] ]['player']         = $r;
			$by_player[ $r['id'] ][ $r['status'] ][] = $r['puzzle_date'];
		}
		foreach ( $by_player as $id => $p ) {
			$s = dpig_streaks( $p['won'] ?? array(), $p['lost'] ?? array(), $today );
			if ( $s['current'] > 0 ) {
				$rows[] = array(
					'id'    => (int) $id,
					'name'  => dpig_display_name( $p['player'] ),
					'value' => $s['current'],
					'best'  => $s['best'],
				);
			}
		}
		usort(
			$rows,
			function ( $a, $b ) {
				return array( $b['value'], $b['best'] ) <=> array( $a['value'], $a['best'] );
			}
		);
		$rows = array_slice( $rows, 0, 100 );
		foreach ( $rows as &$row ) {
			$row['value'] = $row['value'] . ' 🔥';
			unset( $row['best'] );
		}
		unset( $row );
	} else {
		// This month: most days at school on time (Sutjeska or further), then the better average.
		$found = $wpdb->get_results(
			$wpdb->prepare(
				"SELECT p.id, p.name, p.anonymous, SUM(r.status = 'won') AS wins, AVG(FLOOR(r.score / 1000)) AS average
				FROM $results r JOIN $players p ON p.id = r.player_id
				WHERE r.game = %s AND r.puzzle_date >= %s AND r.status <> 'playing' AND p.hidden = 0
				GROUP BY p.id, p.name, p.anonymous
				ORDER BY wins DESC, average DESC LIMIT 100",
				$game,
				wp_date( 'Y-m-01' )
			),
			ARRAY_A
		);
		foreach ( $found as $r ) {
			$wins   = (int) $r['wins'];
			$rows[] = array(
				'id'    => (int) $r['id'],
				'name'  => dpig_display_name( $r ),
				'value' => $wins . ' ' . ( 1 === $wins % 10 && 11 !== $wins % 100 ? 'dan' : 'dana' ),
				'extra' => 'prosjek ' . number_format( (float) $r['average'], 1, ',', '' ) . '/' . DPIG_NP_GOAL,
			);
		}
	}

	set_transient( $key, $rows, 10 * MINUTE_IN_SECONDS );
	return $rows;
}

/** GET /board?game=neopravdani&type=today */
function dpig_rest_board( WP_REST_Request $request ) {
	$game = $request->get_param( 'game' );
	if ( ! in_array( $game, array( 'neopravdani' ), true ) ) {
		return dpig_error_response( new WP_Error( 'dpig_game', 'Nepoznata igra.' ) );
	}
	$type = $request->get_param( 'type' );
	if ( ! in_array( $type, array( 'today', 'streak', 'month' ), true ) ) {
		$type = 'today';
	}
	$player = dpig_current_player();
	$rows   = array();
	foreach ( dpig_result_leaderboard( $game, $type ) as $i => $row ) {
		$row['rank'] = $i + 1;
		$row['you']  = $player && (int) $player['id'] === $row['id'];
		unset( $row['id'] );
		$rows[] = $row;
	}
	return dpig_response( array( 'type' => $type, 'rows' => $rows ) );
}

/** Register a route with the same rules as the Riječ dana routes. */
function dpig_route( $path, $method, $callback ) {
	register_rest_route(
		'dpig/v1',
		'/' . $path,
		array(
			'methods'             => $method,
			'callback'            => $callback,
			'permission_callback' => 'dpig_rest_permission',
		)
	);
}

add_action(
	'rest_api_init',
	function () {
		dpig_route( 'board', 'GET', 'dpig_rest_board' );
	}
);

/**
 * Enqueue what every game page needs: the shared styles, Google sign-in
 * (only when it is set up) and the shared script, with the settings the
 * browser needs.
 */
function dpig_enqueue_game( $game, array $extra = array() ) {
	$client_id = trim( get_option( 'dpig_client_id', '' ) );
	wp_enqueue_style( 'dpig-wordle', DPIG_URL . 'assets/wordle.css', array(), DPIG_VERSION );
	wp_enqueue_style( 'dpig-' . $game, DPIG_URL . 'assets/' . $game . '.css', array( 'dpig-wordle' ), DPIG_VERSION );
	$deps = array();
	if ( '' !== $client_id ) {
		wp_enqueue_script( 'dpig-google', 'https://accounts.google.com/gsi/client', array(), null, true );
	}
	wp_enqueue_script( 'dpig-core', DPIG_URL . 'assets/core.js', $deps, DPIG_VERSION, true );
	$game_deps = array( 'dpig-core' );
	if ( is_readable( DPIG_DIR . 'assets/' . $game . '-svijet.js' ) ) {
		wp_enqueue_script( 'dpig-' . $game . '-svijet', DPIG_URL . 'assets/' . $game . '-svijet.js', array(), DPIG_VERSION, true );
		$game_deps[] = 'dpig-' . $game . '-svijet';
	}
	wp_enqueue_script( 'dpig-' . $game, DPIG_URL . 'assets/' . $game . '.js', $game_deps, DPIG_VERSION, true );
	wp_localize_script(
		'dpig-core',
		'DPIG_CONFIG',
		array(
			'api'      => esc_url_raw( rest_url( 'dpig/v1/' ) ),
			'clientId' => $client_id,
			'domain'   => get_option( 'dpig_domain', '' ),
			'pageUrl'  => get_permalink(),
		) + $extra
	);
}

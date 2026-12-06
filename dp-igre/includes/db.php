<?php
/**
 * Database tables and options.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function dpig_table( $name ) {
	global $wpdb;
	return $wpdb->prefix . 'dpig_' . $name;
}

function dpig_activate() {
	dpig_install_tables();

	if ( ! get_option( 'dpig_secret' ) ) {
		update_option( 'dpig_secret', wp_generate_password( 64, true, true ), false );
	}
	if ( ! get_option( 'dpig_start_date' ) ) {
		update_option( 'dpig_start_date', wp_date( 'Y-m-d' ) );
	}
	add_option( 'dpig_domain', '2gimnazija.edu.ba' );
	add_option( 'dpig_client_id', '' );
	add_option( 'dpig_title', 'Riječ dana' );
	// Neopravdani numbers its days from the day it was set up: day 1 uses the first questions.
	dpig_day_number( 'dpig_np_start', wp_date( 'Y-m-d' ) );
	// Kontekst and Ljestve were removed in 2.0: clean up what they left behind.
	wp_clear_scheduled_hook( 'dpig_kx_warm' );
	foreach ( array( 'dpig_kx_start', 'dpig_lj_start', 'dpig_kx_day' ) as $old ) {
		delete_option( $old );
	}
}

function dpig_deactivate() {
	wp_clear_scheduled_hook( 'dpig_kx_warm' );
}

function dpig_maybe_upgrade() {
	if ( get_option( 'dpig_db_version' ) !== DPIG_DB_VERSION ) {
		dpig_activate();
	}
}

function dpig_install_tables() {
	global $wpdb;
	require_once ABSPATH . 'wp-admin/includes/upgrade.php';

	$charset = $wpdb->get_charset_collate();
	$players = dpig_table( 'players' );
	$games   = dpig_table( 'games' );
	$days    = dpig_table( 'days' );

	// Players are identified by their verified school e-mail.
	dbDelta(
		"CREATE TABLE $players (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			email varchar(190) NOT NULL,
			name varchar(190) NOT NULL,
			anonymous tinyint(1) NOT NULL DEFAULT 0,
			hidden tinyint(1) NOT NULL DEFAULT 0,
			created_at datetime NOT NULL,
			PRIMARY KEY  (id),
			UNIQUE KEY email (email)
		) $charset;"
	);

	// One game per player per day. guesses is a JSON array of words.
	dbDelta(
		"CREATE TABLE $games (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			player_id bigint(20) unsigned NOT NULL,
			puzzle_date date NOT NULL,
			guesses text NOT NULL,
			status varchar(10) NOT NULL DEFAULT 'playing',
			num_guesses tinyint(3) unsigned NOT NULL DEFAULT 0,
			started_at datetime NOT NULL,
			finished_at datetime DEFAULT NULL,
			PRIMARY KEY  (id),
			UNIQUE KEY player_day (player_id,puzzle_date),
			KEY puzzle_date (puzzle_date)
		) $charset;"
	);

	// The word for each day. Custom words are planned ahead in the admin
	// panel; automatic words are picked (and locked in) the first time a day
	// is requested, so editing the word list never changes a running puzzle.
	dbDelta(
		"CREATE TABLE $days (
			puzzle_date date NOT NULL,
			word varchar(40) NOT NULL,
			source varchar(10) NOT NULL DEFAULT 'auto',
			note varchar(255) NOT NULL DEFAULT '',
			PRIMARY KEY  (puzzle_date)
		) $charset;"
	);

	// Results of the newer games (Neopravdani): one row per player, game and day.
	// data holds the game's own details as JSON; score is what the leaderboard sorts by.
	$results = dpig_table( 'results' );
	dbDelta(
		"CREATE TABLE $results (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			player_id bigint(20) unsigned NOT NULL,
			game varchar(20) NOT NULL,
			puzzle_date date NOT NULL,
			data longtext NOT NULL,
			status varchar(10) NOT NULL DEFAULT 'playing',
			score int(10) unsigned NOT NULL DEFAULT 0,
			started_at datetime NOT NULL,
			finished_at datetime DEFAULT NULL,
			PRIMARY KEY  (id),
			UNIQUE KEY player_game_day (player_id,game,puzzle_date),
			KEY game_day (game,puzzle_date)
		) $charset;"
	);

	// How many people played each game each day, guests included: one row per game and day.
	$plays = dpig_table( 'plays' );
	dbDelta(
		"CREATE TABLE $plays (
			game varchar(20) NOT NULL,
			play_date date NOT NULL,
			started int(10) unsigned NOT NULL DEFAULT 0,
			finished int(10) unsigned NOT NULL DEFAULT 0,
			PRIMARY KEY  (game,play_date)
		) $charset;"
	);

	update_option( 'dpig_db_version', DPIG_DB_VERSION );
}

/**
 * Count a play: $what is 'started' (first move of the day) or 'finished'.
 * Works the same for guests and signed-in players. The +1 happens in one SQL
 * statement, so two players at the same moment are both counted.
 */
function dpig_count_play( $game, $date, $what ) {
	global $wpdb;
	if ( ! in_array( $what, array( 'started', 'finished' ), true ) ) {
		return;
	}
	$table = dpig_table( 'plays' );
	$wpdb->query( $wpdb->prepare( "INSERT IGNORE INTO $table (game, play_date, started, finished) VALUES (%s, %s, 0, 0)", $game, $date ) );
	$wpdb->query( $wpdb->prepare( "UPDATE $table SET $what = $what + 1 WHERE game = %s AND play_date = %s", $game, $date ) );
}

/** Plays per day for the last $days days: [date => [game => [started, finished]]]. */
function dpig_play_counts( $days = 14 ) {
	global $wpdb;
	$from = gmdate( 'Y-m-d', strtotime( wp_date( 'Y-m-d' ) . ' -' . ( $days - 1 ) . ' days' ) );
	$rows = $wpdb->get_results( $wpdb->prepare( 'SELECT * FROM ' . dpig_table( 'plays' ) . ' WHERE play_date >= %s', $from ), ARRAY_A );
	$out  = array();
	foreach ( (array) $rows as $r ) {
		$out[ $r['play_date'] ][ $r['game'] ] = array( (int) $r['started'], (int) $r['finished'] );
	}
	return $out;
}

/** All-time totals per game: [game => [started, finished]]. */
function dpig_play_totals() {
	global $wpdb;
	$rows = $wpdb->get_results( 'SELECT game, SUM(started) AS s, SUM(finished) AS f FROM ' . dpig_table( 'plays' ) . ' GROUP BY game', ARRAY_A );
	$out  = array();
	foreach ( (array) $rows as $r ) {
		$out[ $r['game'] ] = array( (int) $r['s'], (int) $r['f'] );
	}
	return $out;
}

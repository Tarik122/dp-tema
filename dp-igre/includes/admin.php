<?php
/**
 * Control panel: WP admin → "Riječ dana".
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_action( 'admin_menu', 'dpig_admin_menu' );
add_action( 'admin_post_dpig_save_day', 'dpig_admin_save_day' );
add_action( 'admin_post_dpig_delete_day', 'dpig_admin_delete_day' );
add_action( 'admin_post_dpig_save_words', 'dpig_admin_save_words' );
add_action( 'admin_post_dpig_save_settings', 'dpig_admin_save_settings' );
add_action( 'admin_post_dpig_player_action', 'dpig_admin_player_action' );
add_action( 'admin_post_dpig_np_answers', 'dpig_admin_np_answers' );

function dpig_admin_menu() {
	add_menu_page( 'Riječ dana', 'Riječ dana', 'manage_options', 'dpig', 'dpig_admin_page', 'dashicons-games', 26 );
}

function dpig_admin_url( $tab, $message = '' ) {
	$args = array( 'page' => 'dpig', 'tab' => $tab );
	if ( $message ) {
		$args['dpig_msg'] = rawurlencode( $message );
	}
	return add_query_arg( $args, admin_url( 'admin.php' ) );
}

function dpig_admin_check( $action ) {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( 'Nemate dozvolu.' );
	}
	check_admin_referer( $action );
}

function dpig_admin_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	$tabs = array(
		'stats'    => 'Statistika',
		'neo'      => 'Neopravdani',
		'schedule' => 'Raspored riječi',
		'words'    => 'Liste riječi',
		'players'  => 'Igrači',
		'settings' => 'Postavke',
	);
	$tab  = isset( $_GET['tab'], $tabs[ $_GET['tab'] ] ) ? sanitize_key( $_GET['tab'] ) : 'stats';

	echo '<div class="wrap"><h1>Riječ dana</h1>';
	if ( ! get_option( 'dpig_client_id' ) ) {
		echo '<div class="notice notice-warning"><p>Google prijava nije podešena. Otvori <a href="' . esc_url( dpig_admin_url( 'settings' ) ) . '">Postavke</a>. Do tada se može igrati samo anonimno.</p></div>';
	}
	$np_left = dpig_np_days_left();
	if ( $np_left < 4 ) {
		echo '<div class="notice notice-warning"><p><strong>Neopravdani:</strong> ' . ( $np_left ? 'novih pitanja ima još za ' . (int) $np_left . ' ' . ( 1 === $np_left ? 'dan' : 'dana' ) . ', poslije toga se ponavljaju' : 'nova pitanja su potrošena, pa se ponavljaju od početka' ) . '. Nova dolaze s novom verzijom dodatka.</p></div>';
	}
	if ( ! empty( $_GET['dpig_msg'] ) ) {
		echo '<div class="notice notice-info is-dismissible"><p>' . esc_html( wp_unslash( $_GET['dpig_msg'] ) ) . '</p></div>';
	}
	echo '<nav class="nav-tab-wrapper">';
	foreach ( $tabs as $key => $label ) {
		printf( '<a href="%s" class="nav-tab %s">%s</a>', esc_url( dpig_admin_url( $key ) ), $key === $tab ? 'nav-tab-active' : '', esc_html( $label ) );
	}
	echo '</nav>';
	call_user_func( 'dpig_admin_tab_' . $tab );
	echo '</div>';
}

/* ---------- Statistika: koliko ljudi igra ---------- */

/** Igre koje se broje, ključ => naziv. */
function dpig_counted_games() {
	return array(
		'rijec'       => 'Riječ dana',
		'neopravdani' => 'Neopravdani',
	);
}

function dpig_admin_tab_stats() {
	$games  = dpig_counted_games();
	$counts = dpig_play_counts( 14 );
	$totals = dpig_play_totals();
	$today  = wp_date( 'Y-m-d' );
	echo '<p>Broje se svi igrači, i prijavljeni i oni koji igraju bez prijave. <strong>Počelo</strong> znači da je neko odigrao bar prvi potez (prvu riječ, odnosno otvorio prvo pitanje), <strong>završilo</strong> da je igru odigrao do kraja. Gost koji obriše podatke preglednika ili igra na drugom uređaju broji se ponovo, pa su brojevi za goste približni.</p>';
	echo '<h2>Danas</h2><div style="display:flex;gap:16px;flex-wrap:wrap;margin-bottom:8px">';
	foreach ( $games as $key => $name ) {
		$c = $counts[ $today ][ $key ] ?? array( 0, 0 );
		echo '<div style="background:#fff;border:1px solid #c3c4c7;border-radius:4px;padding:14px 18px;min-width:200px">';
		echo '<div style="font-size:13px;color:#50575e">' . esc_html( $name ) . '</div>';
		echo '<div style="font-size:34px;font-weight:600;line-height:1.2">' . (int) $c[0] . '</div>';
		echo '<div style="color:#50575e">igrača danas, od toga ' . (int) $c[1] . ' do kraja</div></div>';
	}
	echo '</div>';

	echo '<h2>Zadnjih 14 dana</h2><table class="widefat striped" style="max-width:720px"><thead><tr><th>Datum</th>';
	foreach ( $games as $name ) {
		echo '<th>' . esc_html( $name ) . ': počelo / završilo</th>';
	}
	echo '</tr></thead><tbody>';
	$sum = array();
	for ( $i = 0; $i < 14; $i++ ) {
		$date = gmdate( 'Y-m-d', strtotime( $today . ' -' . $i . ' days' ) );
		echo '<tr' . ( $date === $today ? ' style="font-weight:600"' : '' ) . '><td>' . esc_html( date_i18n( 'D, j.n.Y.', strtotime( $date ) ) ) . ( $date === $today ? ' (danas)' : '' ) . '</td>';
		foreach ( $games as $key => $name ) {
			$c = $counts[ $date ][ $key ] ?? array( 0, 0 );
			$sum[ $key ][0] = ( $sum[ $key ][0] ?? 0 ) + $c[0];
			$sum[ $key ][1] = ( $sum[ $key ][1] ?? 0 ) + $c[1];
			echo '<td>' . (int) $c[0] . ' / ' . (int) $c[1] . '</td>';
		}
		echo '</tr>';
	}
	echo '</tbody><tfoot><tr><th>Ukupno, 14 dana</th>';
	foreach ( $games as $key => $name ) {
		echo '<th>' . (int) ( $sum[ $key ][0] ?? 0 ) . ' / ' . (int) ( $sum[ $key ][1] ?? 0 ) . '</th>';
	}
	echo '</tr><tr><th>Ukupno, od početka brojanja</th>';
	foreach ( $games as $key => $name ) {
		$t = $totals[ $key ] ?? array( 0, 0 );
		echo '<th>' . (int) $t[0] . ' / ' . (int) $t[1] . '</th>';
	}
	echo '</tr></tfoot></table>';
	echo '<p class="description">Brojanje je počelo s verzijom 2.2.0 dodatka, pa za ranije dane nema podataka.</p>';
}

/* ---------- Neopravdani: odgovori kojih nema na listi ---------- */

/** Sva pitanja kompleta: id => tekst. */
function dpig_admin_np_questions() {
	$out = array();
	for ( $n = 1; $n <= (int) dpig_np_set()['dana']; $n++ ) {
		foreach ( (array) dpig_np_day_file( $n ) as $q ) {
			$out[ $q['id'] ] = $q['tekst'];
		}
	}
	return $out;
}

function dpig_admin_tab_neo() {
	$questions = dpig_admin_np_questions();
	$miss      = (array) get_option( 'dpig_np_miss', array() );
	$extra     = (array) get_option( 'dpig_np_extra', array() );
	$left      = dpig_np_days_left();
	echo '<p>Danas je igra #' . (int) dpig_np_number( dpig_today() ) . '. ' . ( $left ? 'Novih pitanja ima još za ' . (int) $left . ' dana (računajući danas), poslije se ponavljaju.' : 'Nova pitanja su potrošena, pa se ponavljaju.' ) . '</p>';
	echo '<h2>Šta su igrači upisali, a nije na listi</h2>';
	echo '<p>Ako je odgovor tačan, odaberi koliko stanica vrijedi i klikni <strong>Prihvati</strong>. Od tada ga igra priznaje. <strong>Sakrij</strong> ga trajno sklanja s ovog spiska. Ne pamti se ko je šta upisao.</p>';
	$shown = 0;
	foreach ( $questions as $qid => $text ) {
		$rows = array_filter( (array) ( $miss[ $qid ] ?? array() ), function ( $r ) { return $r[1] > 0; } );
		if ( ! $rows ) {
			continue;
		}
		uasort( $rows, function ( $a, $b ) { return $b[1] <=> $a[1]; } );
		$shown++;
		echo '<h3>' . esc_html( $text ) . '</h3><table class="widefat striped" style="max-width:720px"><thead><tr><th>Upisano</th><th>Puta</th><th>Vrijedi</th><th></th></tr></thead><tbody>';
		foreach ( array_slice( $rows, 0, 25, true ) as $key => $r ) {
			$form = 'np-' . md5( $qid . $key );
			echo '<tr><td><form id="' . esc_attr( $form ) . '" method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '"><input type="hidden" name="action" value="dpig_np_answers"><input type="hidden" name="q" value="' . esc_attr( $qid ) . '"><input type="hidden" name="key" value="' . esc_attr( $key ) . '">';
			wp_nonce_field( 'dpig_np_answers', '_wpnonce', false );
			echo '<input type="text" name="name" value="' . esc_attr( $r[0] ) . '" maxlength="60" aria-label="Kako će pisati u igri"></form></td><td>' . (int) $r[1] . '</td>';
			echo '<td><select name="tier" form="' . esc_attr( $form ) . '" aria-label="Koliko stanica"><option value="1">1, čest</option><option value="2">2, manje čest</option><option value="3" selected>3, rijedak</option><option value="4">4, jako rijedak</option></select></td>';
			echo '<td><button class="button button-primary" form="' . esc_attr( $form ) . '" name="do" value="accept">Prihvati</button> <button class="button" form="' . esc_attr( $form ) . '" name="do" value="hide">Sakrij</button></td></tr>';
		}
		echo '</tbody></table>';
	}
	if ( ! $shown ) {
		echo '<p><em>Još nema ništa. Spisak se puni čim neko upiše odgovor kojeg nema na listi.</em></p>';
	}
	$added = array_filter( $extra );
	if ( $added ) {
		echo '<h2>Naknadno prihvaćeno</h2><ul>';
		foreach ( $added as $qid => $list ) {
			echo '<li>' . esc_html( $questions[ $qid ] ?? $qid ) . ' <strong>' . esc_html( implode( ', ', array_column( $list, 0 ) ) ) . '</strong></li>';
		}
		echo '</ul>';
	}
}

function dpig_admin_np_answers() {
	dpig_admin_check( 'dpig_np_answers' );
	$qid  = sanitize_text_field( wp_unslash( $_POST['q'] ?? '' ) );
	$key  = sanitize_text_field( wp_unslash( $_POST['key'] ?? '' ) );
	$name = trim( sanitize_text_field( wp_unslash( $_POST['name'] ?? '' ) ) );
	$tier = min( 4, max( 1, (int) ( $_POST['tier'] ?? 3 ) ) );
	$miss = (array) get_option( 'dpig_np_miss', array() );
	if ( ! isset( $miss[ $qid ][ $key ] ) ) {
		wp_safe_redirect( dpig_admin_url( 'neo', 'Taj odgovor je već sređen.' ) );
		exit;
	}
	if ( 'accept' === ( $_POST['do'] ?? '' ) && '' !== dpig_np_key( $name ) ) {
		// Samo na kraj liste: započete igre pamte redni broj odgovora.
		$extra           = (array) get_option( 'dpig_np_extra', array() );
		$extra[ $qid ][] = array( $name, $tier );
		update_option( 'dpig_np_extra', $extra, false );
		unset( $miss[ $qid ][ $key ] );
		$message = '„' . $name . '“ je sada tačan odgovor.';
	} else {
		$miss[ $qid ][ $key ][1] = -1;
		$message                 = 'Sakriveno.';
	}
	update_option( 'dpig_np_miss', $miss, false );
	wp_safe_redirect( dpig_admin_url( 'neo', $message ) );
	exit;
}

/* Kutija na Nadzornoj ploči (prva stranica administracije). */
add_action(
	'wp_dashboard_setup',
	function () {
		if ( ! current_user_can( 'manage_options' ) ) {
			return;
		}
		wp_add_dashboard_widget(
			'dpig_plays',
			'Igre: igrači danas',
			function () {
				$today  = wp_date( 'Y-m-d' );
				$counts = dpig_play_counts( 7 );
				echo '<table style="width:100%;border-collapse:collapse"><thead><tr><th style="text-align:left">Igra</th><th style="text-align:right">Danas</th><th style="text-align:right">Zadnjih 7 dana</th></tr></thead><tbody>';
				foreach ( dpig_counted_games() as $key => $name ) {
					$week = 0;
					foreach ( $counts as $day ) {
						$week += $day[ $key ][0] ?? 0;
					}
					$c = $counts[ $today ][ $key ] ?? array( 0, 0 );
					echo '<tr><td style="padding:6px 0">' . esc_html( $name ) . '</td><td style="text-align:right;font-size:18px;font-weight:600">' . (int) $c[0] . '</td><td style="text-align:right">' . (int) $week . '</td></tr>';
				}
				echo '</tbody></table><p style="margin-bottom:0"><a href="' . esc_url( dpig_admin_url( 'stats' ) ) . '">Sva statistika</a>. Broje se i gosti i prijavljeni.</p>';
			}
		);
	}
);

/* ---------- Schedule ---------- */

function dpig_count_games( $date ) {
	global $wpdb;
	return $wpdb->get_row(
		$wpdb->prepare( 'SELECT COUNT(*) AS played, SUM(status = \'won\') AS won FROM ' . dpig_table( 'games' ) . ' WHERE puzzle_date = %s', $date ),
		ARRAY_A
	);
}

function dpig_admin_tab_schedule() {
	global $wpdb;
	$today = dpig_today();
	dpig_day( $today ); // Make sure today's word is picked, so it shows up below.
	$rows = $wpdb->get_results(
		$wpdb->prepare( 'SELECT * FROM ' . dpig_table( 'days' ) . ' WHERE puzzle_date >= %s ORDER BY puzzle_date', gmdate( 'Y-m-d', strtotime( $today . ' -14 days' ) ) ),
		ARRAY_A
	);
	$by_date = array();
	foreach ( $rows as $row ) {
		$by_date[ $row['puzzle_date'] ] = $row;
	}
	$last = $rows ? max( end( $rows )['puzzle_date'], gmdate( 'Y-m-d', strtotime( $today . ' +14 days' ) ) ) : $today;
	?>
	<h2>Dodaj posebnu riječ</h2>
	<p>Za poseban dan (Dan škole, praznik, kraj polugodišta…) odaberi datum i riječ od <?php echo (int) DPIG_WORD_LENGTH; ?> slova. LJ, NJ i DŽ se računaju kao jedno slovo. Poruka (neobavezno) se prikaže igračima kad završe igru.</p>
	<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
		<input type="hidden" name="action" value="dpig_save_day">
		<?php wp_nonce_field( 'dpig_save_day' ); ?>
		<table class="form-table" role="presentation">
			<tr><th><label for="dpig-date">Datum</label></th><td><input type="date" id="dpig-date" name="date" min="<?php echo esc_attr( $today ); ?>" value="<?php echo esc_attr( gmdate( 'Y-m-d', strtotime( $today . ' +1 day' ) ) ); ?>" required></td></tr>
			<tr><th><label for="dpig-word">Riječ</label></th><td><input type="text" id="dpig-word" name="word" required autocomplete="off" style="text-transform:uppercase"></td></tr>
			<tr><th><label for="dpig-note">Poruka</label></th><td><input type="text" id="dpig-note" name="note" class="regular-text" maxlength="255" placeholder="npr. Sretan Dan škole!"></td></tr>
		</table>
		<?php submit_button( 'Spremi riječ' ); ?>
	</form>

	<h2>Raspored</h2>
	<p>Automatske riječi se biraju nasumično iz liste riječi na sam dan, bez ponavljanja. Riječ dana za koji je neko već počeo igrati ne može se promijeniti.</p>
	<table class="widefat striped">
		<thead><tr><th>Datum</th><th>#</th><th>Riječ</th><th>Vrsta</th><th>Poruka</th><th>Igralo / pogodilo</th><th></th></tr></thead>
		<tbody>
		<?php
		for ( $date = gmdate( 'Y-m-d', strtotime( $today . ' -14 days' ) ); $date <= $last; $date = gmdate( 'Y-m-d', strtotime( $date . ' +1 day' ) ) ) {
			$row = $by_date[ $date ] ?? null;
			if ( ! $row && $date < $today ) {
				continue;
			}
			$counts = $date <= $today ? dpig_count_games( $date ) : array( 'played' => 0, 'won' => 0 );
			$style  = $date === $today ? ' style="font-weight:600;background:#fff8e5"' : '';
			echo '<tr' . $style . '>';
			echo '<td>' . esc_html( date_i18n( 'D, j.n.Y.', strtotime( $date ) ) ) . ( $date === $today ? ' (danas)' : '' ) . '</td>';
			echo '<td>' . (int) dpig_puzzle_number( $date ) . '</td>';
			echo '<td>' . ( $row ? '<code>' . esc_html( mb_strtoupper( $row['word'], 'UTF-8' ) ) . '</code>' : '<em>automatski</em>' ) . '</td>';
			echo '<td>' . ( $row && 'custom' === $row['source'] ? '⭐ posebna' : 'automatska' ) . '</td>';
			echo '<td>' . esc_html( $row['note'] ?? '' ) . '</td>';
			echo '<td>' . ( $date <= $today ? (int) $counts['played'] . ' / ' . (int) $counts['won'] : '' ) . '</td>';
			echo '<td>';
			if ( $row && 'custom' === $row['source'] && ! (int) $counts['played'] ) {
				echo '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '" style="display:inline">';
				echo '<input type="hidden" name="action" value="dpig_delete_day"><input type="hidden" name="date" value="' . esc_attr( $date ) . '">';
				wp_nonce_field( 'dpig_delete_day' );
				echo '<button class="button-link-delete" onclick="return confirm(\'Obrisati posebnu riječ?\')">Obriši</button></form>';
			}
			echo '</td></tr>';
		}
		?>
		</tbody>
	</table>
	<?php
}

function dpig_admin_save_day() {
	dpig_admin_check( 'dpig_save_day' );
	global $wpdb;
	$date = sanitize_text_field( wp_unslash( $_POST['date'] ?? '' ) );
	$word = dpig_normalize( sanitize_text_field( wp_unslash( $_POST['word'] ?? '' ) ) );
	$note = sanitize_text_field( wp_unslash( $_POST['note'] ?? '' ) );

	if ( ! preg_match( '/^\d{4}-\d{2}-\d{2}$/', $date ) || $date < dpig_today() ) {
		wp_safe_redirect( dpig_admin_url( 'schedule', 'Odaberi današnji ili neki budući datum.' ) );
		exit;
	}
	if ( ! dpig_is_playable( $word ) ) {
		wp_safe_redirect( dpig_admin_url( 'schedule', sprintf( 'Riječ mora imati tačno %d slova (LJ, NJ i DŽ su jedno slovo) i samo slova bosanske abecede.', DPIG_WORD_LENGTH ) ) );
		exit;
	}
	if ( (int) dpig_count_games( $date )['played'] ) {
		wp_safe_redirect( dpig_admin_url( 'schedule', 'Za taj dan su igrači već počeli igrati, pa se riječ ne može promijeniti.' ) );
		exit;
	}
	$wpdb->replace(
		dpig_table( 'days' ),
		array( 'puzzle_date' => $date, 'word' => $word, 'source' => 'custom', 'note' => $note )
	);
	$message = sprintf( 'Riječ %s je postavljena za %s', mb_strtoupper( $word, 'UTF-8' ), date_i18n( 'j.n.Y.', strtotime( $date ) ) );
	if ( ! dpig_is_valid_guess( $word ) ) {
		$message .= ' (Riječ nije u rječniku, ali će se prihvatati kao pokušaj.)';
	}
	wp_safe_redirect( dpig_admin_url( 'schedule', $message ) );
	exit;
}

function dpig_admin_delete_day() {
	dpig_admin_check( 'dpig_delete_day' );
	global $wpdb;
	$date = sanitize_text_field( wp_unslash( $_POST['date'] ?? '' ) );
	if ( ! (int) dpig_count_games( $date )['played'] ) {
		$wpdb->delete( dpig_table( 'days' ), array( 'puzzle_date' => $date, 'source' => 'custom' ) );
	}
	wp_safe_redirect( dpig_admin_url( 'schedule', 'Posebna riječ je obrisana. Taj dan će dobiti automatsku riječ.' ) );
	exit;
}

/* ---------- Word lists ---------- */

function dpig_admin_tab_words() {
	$answers = get_option( 'dpig_answers' );
	if ( ! is_string( $answers ) || '' === trim( $answers ) ) {
		$answers = dpig_default_answers_text();
	}
	?>
	<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
		<input type="hidden" name="action" value="dpig_save_words">
		<?php wp_nonce_field( 'dpig_save_words' ); ?>
		<h2>Moguće riječi dana (<?php echo count( dpig_answers() ); ?>)</h2>
		<p>Iz ove liste se svaki dan nasumično bira riječ. Jedna riječ po redu (ili odvojene razmakom). Riječi koje nemaju tačno <?php echo (int) DPIG_WORD_LENGTH; ?> slova se preskaču. Dodaj česte, poznate riječi u osnovnom obliku.</p>
		<textarea name="answers" rows="14" class="large-text code"><?php echo esc_textarea( $answers ); ?></textarea>
		<p><label><input type="checkbox" name="reset_answers" value="1"> Vrati početnu listu</label></p>

		<h2>Dodatne dozvoljene riječi</h2>
		<p>Pokušaji se provjeravaju u rječniku od oko 47.000 riječi. Ako neka prava riječ fali, dodaj je ovdje.</p>
		<textarea name="extra" rows="5" class="large-text code"><?php echo esc_textarea( get_option( 'dpig_extra_words', '' ) ); ?></textarea>
		<?php submit_button( 'Spremi liste' ); ?>
	</form>
	<?php
}

function dpig_admin_save_words() {
	dpig_admin_check( 'dpig_save_words' );
	if ( ! empty( $_POST['reset_answers'] ) ) {
		delete_option( 'dpig_answers' );
	} else {
		$answers = implode( "\n", dpig_parse_word_list( wp_unslash( $_POST['answers'] ?? '' ) ) );
		update_option( 'dpig_answers', $answers, false );
	}
	update_option( 'dpig_extra_words', implode( "\n", dpig_parse_word_list( wp_unslash( $_POST['extra'] ?? '' ) ) ), false );
	wp_safe_redirect( dpig_admin_url( 'words', 'Liste su spremljene.' ) );
	exit;
}

/* ---------- Players ---------- */

function dpig_admin_tab_players() {
	global $wpdb;
	$players = $wpdb->get_results( 'SELECT * FROM ' . dpig_table( 'players' ) . ' ORDER BY name', ARRAY_A );
	$today   = dpig_today();
	echo '<p>' . count( $players ) . ' prijavljenih igrača. „Sakrij” uklanja igrača s ljestvice (npr. zbog neprimjerenog imena ili varanja). „Poništi današnju” briše današnju igru pa igrač može ponovo. Ime se pravi iz e-maila bez kvačica, pa ga ovdje možeš ispraviti (npr. Hodzic → Hodžić).</p>';
	echo '<table class="widefat striped"><thead><tr><th>Ime</th><th>E-mail</th><th>Igrao</th><th>Pobjede</th><th>Bodovi</th><th>Niz</th><th>Najduži niz</th><th>Status</th><th></th></tr></thead><tbody>';
	foreach ( $players as $p ) {
		$s = dpig_player_stats( $p['id'] );
		echo '<tr>';
		echo '<td><form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '" style="display:flex;gap:4px">';
		echo '<input type="hidden" name="action" value="dpig_player_action"><input type="hidden" name="player" value="' . (int) $p['id'] . '"><input type="hidden" name="do" value="rename">';
		wp_nonce_field( 'dpig_player_action' );
		echo '<input type="text" name="name" value="' . esc_attr( $p['name'] ) . '" style="width:160px"><button class="button button-small">Spremi</button></form>';
		echo (int) $p['anonymous'] ? '<em>(anonimno na ljestvici)</em>' : '';
		echo '</td>';
		echo '<td>' . esc_html( $p['email'] ) . '</td>';
		echo '<td>' . (int) $s['played'] . '</td><td>' . (int) $s['won'] . '</td><td>' . (int) $s['points'] . '</td>';
		echo '<td>' . (int) $s['currentStreak'] . '</td><td>' . (int) $s['maxStreak'] . '</td>';
		echo '<td>' . ( (int) $p['hidden'] ? 'sakriven' : 'vidljiv' ) . '</td><td>';
		foreach ( array(
			(int) $p['hidden'] ? 'show' : 'hide' => (int) $p['hidden'] ? 'Prikaži' : 'Sakrij',
			'reset'                                => 'Poništi današnju',
			'delete'                               => 'Obriši',
		) as $do => $label ) {
			if ( 'reset' === $do && ! dpig_get_game( $p['id'], $today ) ) {
				continue;
			}
			echo '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '" style="display:inline;margin-right:8px">';
			echo '<input type="hidden" name="action" value="dpig_player_action"><input type="hidden" name="player" value="' . (int) $p['id'] . '"><input type="hidden" name="do" value="' . esc_attr( $do ) . '">';
			wp_nonce_field( 'dpig_player_action' );
			$confirm = 'delete' === $do ? ' onclick="return confirm(\'Obrisati igrača i sve njegove rezultate?\')"' : '';
			echo '<button class="button-link' . ( 'delete' === $do ? ' button-link-delete' : '' ) . '"' . $confirm . '>' . esc_html( $label ) . '</button></form>';
		}
		echo '</td></tr>';
	}
	echo '</tbody></table>';
}

function dpig_admin_player_action() {
	dpig_admin_check( 'dpig_player_action' );
	global $wpdb;
	$id = (int) ( $_POST['player'] ?? 0 );
	$do = sanitize_key( $_POST['do'] ?? '' );
	if ( 'rename' === $do ) {
		$name = sanitize_text_field( wp_unslash( $_POST['name'] ?? '' ) );
		if ( '' !== $name ) {
			$wpdb->update( dpig_table( 'players' ), array( 'name' => mb_substr( $name, 0, 190 ) ), array( 'id' => $id ) );
		}
	} elseif ( 'hide' === $do || 'show' === $do ) {
		$wpdb->update( dpig_table( 'players' ), array( 'hidden' => 'hide' === $do ? 1 : 0 ), array( 'id' => $id ) );
	} elseif ( 'reset' === $do ) {
		$wpdb->delete( dpig_table( 'games' ), array( 'player_id' => $id, 'puzzle_date' => dpig_today() ) );
	} elseif ( 'delete' === $do ) {
		$wpdb->delete( dpig_table( 'games' ), array( 'player_id' => $id ) );
		$wpdb->delete( dpig_table( 'players' ), array( 'id' => $id ) );
	}
	dpig_flush_leaderboards();
	wp_safe_redirect( dpig_admin_url( 'players', 'Spremljeno.' ) );
	exit;
}

/* ---------- Settings ---------- */

function dpig_admin_tab_settings() {
	?>
	<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
		<input type="hidden" name="action" value="dpig_save_settings">
		<?php wp_nonce_field( 'dpig_save_settings' ); ?>
		<table class="form-table" role="presentation">
			<tr><th><label for="dpig-client">Google Client ID</label></th><td>
				<input type="text" id="dpig-client" name="client_id" class="large-text code" value="<?php echo esc_attr( get_option( 'dpig_client_id', '' ) ); ?>" placeholder="123456789-abc….apps.googleusercontent.com">
				<p class="description">Kako ga dobiti (jednom, ~5 minuta):</p>
				<ol class="description">
					<li>Otvori <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener">console.cloud.google.com → APIs &amp; Services → Credentials</a> (najbolje sa školskim Google računom) i napravi projekat.</li>
					<li><em>OAuth consent screen</em>: tip <strong>Internal</strong> (ako je račun iz škole) ili External, ime aplikacije „Druga Perspektiva”.</li>
					<li><em>Create credentials → OAuth client ID → Web application</em>.</li>
					<li>Pod <em>Authorized JavaScript origins</em> dodaj <code><?php echo esc_html( untrailingslashit( home_url() ) ); ?></code> (i verziju sa/bez www ako je koristiš).</li>
					<li>Kopiraj „Client ID” ovdje.</li>
				</ol>
			</td></tr>
			<tr><th><label for="dpig-domain">Dozvoljena domena</label></th><td>
				<input type="text" id="dpig-domain" name="domain" class="regular-text" value="<?php echo esc_attr( get_option( 'dpig_domain', '' ) ); ?>">
				<p class="description">Samo e-mailovi s ove domene se mogu prijaviti. Ime na ljestvici se pravi iz e-maila (ime.prezime → Ime Prezime).</p>
			</td></tr>
			<tr><th><label for="dpig-title">Naziv igre</label></th><td>
				<input type="text" id="dpig-title" name="title" class="regular-text" value="<?php echo esc_attr( get_option( 'dpig_title', 'Riječ dana' ) ); ?>">
			</td></tr>
			<tr><th><label for="dpig-start">Prvi dan (igra #1)</label></th><td>
				<input type="date" id="dpig-start" name="start_date" value="<?php echo esc_attr( get_option( 'dpig_start_date' ) ); ?>">
				<p class="description">Od ovog datuma se broje igre (#1, #2, …).</p>
			</td></tr>
		</table>
		<?php submit_button(); ?>
	</form>
	<h2>Kako dodati igru na stranicu</h2>
	<p>Napravi novu stranicu (npr. „Riječ dana” ili „Neopravdani” kao podstranicu stranice „Igre”) i u nju ubaci kratki kod <code>[dp_wordle]</code> ili <code>[dp_neopravdani]</code>. Neopravdani: danas je igra #<?php echo (int) dpig_np_number( dpig_today() ); ?>, a novih pitanja ima još za <?php echo (int) dpig_np_days_left(); ?> dana, poslije se ponavljaju. Vrijeme promjene riječi se ravna po vremenskoj zoni iz <a href="<?php echo esc_url( admin_url( 'options-general.php' ) ); ?>">Postavke → Općenito</a> (trenutno: <?php echo esc_html( wp_timezone_string() ); ?>).</p>
	<?php
}

function dpig_admin_save_settings() {
	dpig_admin_check( 'dpig_save_settings' );
	update_option( 'dpig_client_id', sanitize_text_field( wp_unslash( $_POST['client_id'] ?? '' ) ) );
	update_option( 'dpig_domain', strtolower( sanitize_text_field( wp_unslash( $_POST['domain'] ?? '' ) ) ) );
	update_option( 'dpig_title', sanitize_text_field( wp_unslash( $_POST['title'] ?? '' ) ) ?: 'Riječ dana' );
	$start = sanitize_text_field( wp_unslash( $_POST['start_date'] ?? '' ) );
	if ( preg_match( '/^\d{4}-\d{2}-\d{2}$/', $start ) ) {
		update_option( 'dpig_start_date', $start );
	}
	wp_safe_redirect( dpig_admin_url( 'settings', 'Postavke su spremljene.' ) );
	exit;
}

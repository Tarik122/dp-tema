<?php
/**
 * Title: O nama
 * Slug: druga-perspektiva/o-nama
 * Categories: druga-perspektiva, text
 * Keywords: o nama, redakcija, o novinama, kontakt, pridruži se
 * Description: Cijela stranica "O nama", u istom izgledu kao članak: naslov, podnaslov, rubrike, redakcija (puni se sama), kako nastaje tekst, najnoviji tekstovi i poziv da nam se pridružite.
 * Block Types: core/post-content
 */

$dp_ig = 'https://www.instagram.com/drugaperspektiva.dgs/';
?>
<!-- wp:group {"align":"wide","className":"dp-article-head dp-about-head dp-about-v6","style":{"spacing":{"blockGap":"1rem"}},"layout":{"type":"constrained","contentSize":"860px"}} -->
<div class="wp-block-group alignwide dp-article-head dp-about-head dp-about-v6">
	<!-- wp:paragraph {"className":"dp-stamp dp-about-stamp"} -->
	<p class="dp-stamp dp-about-stamp">Od 2024.</p>
	<!-- /wp:paragraph -->

	<!-- wp:heading {"level":1,"className":"dp-article-title","fontSize":"display"} -->
	<h1 class="wp-block-heading dp-article-title has-display-font-size">Pišemo o školi u kojoj sjedimo i o svemu oko nje</h1>
	<!-- /wp:heading -->

	<!-- wp:paragraph {"className":"dp-about-dek"} -->
	<p class="dp-about-dek">Druga perspektiva su učeničke novine Druge gimnazije Sarajevo. Pišemo o onome što se dešava u školi i oko nje: o nastavi i takmičenjima, o ljudima iz naših hodnika, o gradu u kojem živimo i o temama o kojima pričamo na odmoru.</p>
	<!-- /wp:paragraph -->
</div>
<!-- /wp:group -->

<!-- wp:paragraph {"className":"dp-about-intro"} -->
<p class="dp-about-intro">Sve što pročitate na ovom sajtu napisali su i uredili učenici. Novine su urednički i finansijski nezavisne: o tome šta ćemo objaviti odlučuje samo redakcija, a ne škola, sponzori ili bilo ko drugi. Druga perspektiva postoji od 2024. godine, a pokrenuo ju je Tarik Bećarević.</p>
<!-- /wp:paragraph -->

<!-- wp:group {"className":"dp-about-rubrike","layout":{"type":"default"}} -->
<div class="wp-block-group dp-about-rubrike">
	<!-- wp:heading -->
	<h2 class="wp-block-heading">O čemu pišemo</h2>
	<!-- /wp:heading -->

	<!-- wp:paragraph {"className":"dp-about-auto"} -->
	<p class="dp-about-auto">Ovdje se same prikazuju rubrike koje imaju tekstove. Rečenicu uz rubriku mijenjate u Članci, Kategorije, polje Opis.</p>
	<!-- /wp:paragraph -->
</div>
<!-- /wp:group -->

<!-- wp:group {"className":"dp-about-redakcija","layout":{"type":"default"}} -->
<div class="wp-block-group dp-about-redakcija">
	<!-- wp:heading -->
	<h2 class="wp-block-heading">Redakcija</h2>
	<!-- /wp:heading -->

	<!-- wp:paragraph {"className":"dp-about-auto"} -->
	<p class="dp-about-auto">Ovdje se sami prikazuju autori koji su objavili tekst, uz rubrike za koje pišu.</p>
	<!-- /wp:paragraph -->
</div>
<!-- /wp:group -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Kako nastaje tekst</h2>
<!-- /wp:heading -->

<!-- wp:group {"className":"dp-about-notes","layout":{"type":"default"}} -->
<div class="wp-block-group dp-about-notes">
	<!-- wp:paragraph -->
	<p><strong>Ideja.</strong> Priča počinje pitanjem. Neko u školi ili gradu primijeti nešto i zapita se šta se zapravo desilo ili zašto je tako. Ako zanima nas, vjerovatno će zanimati i vas.</p>
	<!-- /wp:paragraph -->

	<!-- wp:paragraph -->
	<p><strong>Pisanje.</strong> Autor razgovara s ljudima, provjerava podatke i piše prvu verziju. Ako priči treba fotografija ili ilustracija, i nju napravimo sami.</p>
	<!-- /wp:paragraph -->

	<!-- wp:paragraph -->
	<p><strong>Uređivanje.</strong> Urednik čita tekst kao neko ko o temi ne zna ništa, pita šta nije jasno i provjerava činjenice. Tek kad su sva pitanja riješena, tekst je spreman.</p>
	<!-- /wp:paragraph -->

	<!-- wp:paragraph -->
	<p><strong>Objava.</strong> Tekst izlazi na sajtu, a isti dan i na Instagramu. Ako negdje pogriješimo, ispravku objavimo ispod teksta.</p>
	<!-- /wp:paragraph -->
</div>
<!-- /wp:group -->

<!-- wp:query {"queryId":14,"query":{"perPage":3,"pages":0,"offset":0,"postType":"post","order":"desc","orderBy":"date","author":"","search":"","exclude":[],"sticky":"","inherit":false},"className":"dp-about-latest dp-min-1","metadata":{"name":"Najnovije od nas"}} -->
<div class="wp-block-query dp-about-latest dp-min-1">
	<!-- wp:heading -->
	<h2 class="wp-block-heading">Najnovije od nas</h2>
	<!-- /wp:heading -->

	<!-- wp:post-template {"className":"dp-about-latest-list"} -->
		<!-- wp:post-terms {"term":"category","className":"dp-chip"} /-->
		<!-- wp:post-title {"level":3,"isLink":true,"className":"dp-about-latest-title"} /-->
		<!-- wp:post-author-name {"isLink":true,"className":"dp-about-latest-author"} /-->
	<!-- /wp:post-template -->
</div>
<!-- /wp:query -->

<!-- wp:group {"className":"dp-about-join","layout":{"type":"default"}} -->
<div class="wp-block-group dp-about-join">
	<!-- wp:heading -->
	<h2 class="wp-block-heading">Želiš pisati s nama?</h2>
	<!-- /wp:heading -->

	<!-- wp:paragraph -->
	<p>Ne treba ti iskustvo, samo ideja. Pišemo, fotografišemo, crtamo i pravimo igre, i uvijek tražimo nove ljude. Piši nam na Instagramu, <a href="<?php echo esc_url( $dp_ig ); ?>">@drugaperspektiva.dgs</a>, i dogovorit ćemo se. Tu nam možeš poslati i priču, prijedlog ili ispravku.</p>
	<!-- /wp:paragraph -->
</div>
<!-- /wp:group -->

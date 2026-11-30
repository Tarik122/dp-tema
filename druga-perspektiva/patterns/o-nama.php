<?php
/**
 * Title: O nama
 * Slug: druga-perspektiva/o-nama
 * Categories: druga-perspektiva, text
 * Keywords: o nama, redakcija, o novinama, kontakt, pridruži se
 * Description: Cijela stranica "O nama": veliki naslov, rubrike, redakcija (puni se sama), kako nastaje tekst, najnoviji tekstovi i poziv da nam se pridružite.
 * Block Types: core/post-content
 */

$dp_ig = 'https://www.instagram.com/drugaperspektiva.dgs/';
?>
<!-- wp:group {"align":"wide","className":"dp-about-hero","layout":{"type":"default"}} -->
<div class="wp-block-group alignwide dp-about-hero">
	<!-- wp:heading {"level":1,"className":"dp-about-title"} -->
	<h1 class="wp-block-heading dp-about-title">Pišemo o <mark style="background-color:#3B57E8" class="has-inline-color has-papir-color">školi</mark> u kojoj sjedimo i o svemu <mark style="background-color:#B34E0F" class="has-inline-color has-papir-color">oko nje</mark>.</h1>
	<!-- /wp:heading -->

	<!-- wp:paragraph {"className":"dp-about-sticker"} -->
	<p class="dp-about-sticker">od učenika, za sve</p>
	<!-- /wp:paragraph -->

	<!-- wp:paragraph {"className":"dp-about-dek"} -->
	<p class="dp-about-dek">Druga perspektiva su učeničke novine Druge gimnazije Sarajevo. Pišu ih i uređuju učenici, urednički i finansijski nezavisno. Novine je pokrenuo Tarik Bećarević.</p>
	<!-- /wp:paragraph -->
</div>
<!-- /wp:group -->

<!-- wp:group {"className":"dp-about-sec dp-about-rubrike","layout":{"type":"default"}} -->
<div class="wp-block-group dp-about-sec dp-about-rubrike">
	<!-- wp:group {"className":"dp-sec-head","layout":{"type":"default"}} -->
	<div class="wp-block-group dp-sec-head">
		<!-- wp:heading {"className":"dp-sec-title"} -->
		<h2 class="wp-block-heading dp-sec-title">Rubrike</h2>
		<!-- /wp:heading -->

		<!-- wp:paragraph {"className":"dp-sec-sub"} -->
		<p class="dp-sec-sub">O čemu pišemo.</p>
		<!-- /wp:paragraph -->
	</div>
	<!-- /wp:group -->

	<!-- wp:paragraph {"className":"dp-about-auto"} -->
	<p class="dp-about-auto">Ovdje se same prikazuju rubrike koje imaju tekstove. Rečenicu uz rubriku mijenjate u Članci → Kategorije → Opis.</p>
	<!-- /wp:paragraph -->
</div>
<!-- /wp:group -->

<!-- wp:group {"className":"dp-about-sec dp-about-redakcija","layout":{"type":"default"}} -->
<div class="wp-block-group dp-about-sec dp-about-redakcija">
	<!-- wp:group {"className":"dp-sec-head","layout":{"type":"default"}} -->
	<div class="wp-block-group dp-sec-head">
		<!-- wp:heading {"className":"dp-sec-title"} -->
		<h2 class="wp-block-heading dp-sec-title">Redakcija</h2>
		<!-- /wp:heading -->

		<!-- wp:paragraph {"className":"dp-sec-sub"} -->
		<p class="dp-sec-sub">Ljudi koji pišu Drugu perspektivu.</p>
		<!-- /wp:paragraph -->
	</div>
	<!-- /wp:group -->

	<!-- wp:paragraph {"className":"dp-about-auto"} -->
	<p class="dp-about-auto">Ovdje se sami prikazuju autori koji su objavili tekst, uz rubrike za koje pišu.</p>
	<!-- /wp:paragraph -->
</div>
<!-- /wp:group -->

<!-- wp:pullquote {"className":"dp-about-quote"} -->
<figure class="wp-block-pullquote dp-about-quote"><blockquote><p>Ne pišemo za ocjenu. Pišemo jer imamo šta reći.</p></blockquote></figure>
<!-- /wp:pullquote -->

<!-- wp:group {"align":"wide","className":"dp-about-sec dp-about-koraci","layout":{"type":"default"}} -->
<div class="wp-block-group alignwide dp-about-sec dp-about-koraci">
	<!-- wp:group {"className":"dp-sec-head","layout":{"type":"default"}} -->
	<div class="wp-block-group dp-sec-head">
		<!-- wp:heading {"className":"dp-sec-title"} -->
		<h2 class="wp-block-heading dp-sec-title">Kako nastaje tekst</h2>
		<!-- /wp:heading -->
	</div>
	<!-- /wp:group -->

	<!-- wp:list {"ordered":true,"className":"dp-about-steps"} -->
	<ol class="wp-block-list dp-about-steps">
		<!-- wp:list-item -->
		<li><strong>Ideja.</strong> Neko nešto primijeti na hodniku, u učionici ili u gradu i kaže: o ovome treba pisati.</li>
		<!-- /wp:list-item -->

		<!-- wp:list-item -->
		<li><strong>Pisanje.</strong> Autor istražuje, razgovara s ljudima i piše. Nekad i fotografiše.</li>
		<!-- /wp:list-item -->

		<!-- wp:list-item -->
		<li><strong>Uređivanje.</strong> Urednik čita, pita, skraćuje i provjerava. Nekad i tri puta.</li>
		<!-- /wp:list-item -->

		<!-- wp:list-item -->
		<li><strong>Objava.</strong> Tekst ide na sajt i na Instagram, a mi već tražimo sljedeću priču.</li>
		<!-- /wp:list-item -->
	</ol>
	<!-- /wp:list -->
</div>
<!-- /wp:group -->

<!-- wp:query {"queryId":14,"query":{"perPage":3,"pages":0,"offset":0,"postType":"post","order":"desc","orderBy":"date","author":"","search":"","exclude":[],"sticky":"","inherit":false},"className":"dp-about-sec dp-about-latest dp-min-1","metadata":{"name":"Najnovije iz redakcije"}} -->
<div class="wp-block-query dp-about-sec dp-about-latest dp-min-1">
	<!-- wp:group {"className":"dp-sec-head","layout":{"type":"default"}} -->
	<div class="wp-block-group dp-sec-head">
		<!-- wp:heading {"className":"dp-sec-title"} -->
		<h2 class="wp-block-heading dp-sec-title">Najnovije od nas</h2>
		<!-- /wp:heading -->
	</div>
	<!-- /wp:group -->

	<!-- wp:post-template {"className":"dp-about-latest-list"} -->
		<!-- wp:post-terms {"term":"category","className":"dp-chip"} /-->
		<!-- wp:post-title {"level":3,"isLink":true,"className":"dp-about-latest-title"} /-->
		<!-- wp:post-author-name {"isLink":true,"className":"dp-about-latest-author"} /-->
	<!-- /wp:post-template -->
</div>
<!-- /wp:query -->

<!-- wp:group {"align":"full","className":"dp-about-join","backgroundColor":"plava-chip","textColor":"papir","layout":{"type":"constrained","contentSize":"760px"}} -->
<div class="wp-block-group alignfull dp-about-join has-papir-color has-plava-chip-background-color has-text-color has-background">
	<!-- wp:heading {"className":"dp-about-join-title"} -->
	<h2 class="wp-block-heading dp-about-join-title">Želiš pisati s nama?</h2>
	<!-- /wp:heading -->

	<!-- wp:paragraph {"className":"dp-about-join-text"} -->
	<p class="dp-about-join-text">Ne treba ti iskustvo, samo ideja. Pišemo, fotografišemo, crtamo i pravimo igre, i uvijek tražimo nove ljude. Piši nam i dogovorit ćemo se.</p>
	<!-- /wp:paragraph -->

	<!-- wp:buttons {"className":"dp-about-join-buttons"} -->
	<div class="wp-block-buttons dp-about-join-buttons">
		<!-- wp:button {"backgroundColor":"papir","textColor":"tinta","className":"dp-about-join-button"} -->
		<div class="wp-block-button dp-about-join-button"><a class="wp-block-button__link has-tinta-color has-papir-background-color has-text-color has-background wp-element-button" href="<?php echo esc_url( $dp_ig ); ?>">Piši nam na Instagramu</a></div>
		<!-- /wp:button -->
	</div>
	<!-- /wp:buttons -->

	<!-- wp:paragraph {"className":"dp-about-join-small"} -->
	<p class="dp-about-join-small">Imaš priču, prijedlog ili ispravku? I to nam pošalji.</p>
	<!-- /wp:paragraph -->
</div>
<!-- /wp:group -->

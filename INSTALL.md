# Kako instalirati temu na drugaperspektiva.org

Ukupno oko 20 minuta. Uradite to kad je malo posjeta (npr. navečer).

## 1. Prije svega: rezervna kopija

U WordPressu idite na **Alati → Izvoz → Sav sadržaj → Preuzmi datoteku izvoza**. Ako hosting nudi "Backup" dugme, kliknite i njega. Tako se uvijek možete vratiti.

## 2. Postavite temu

1. **Izgled → Teme → Dodaj novu temu → Pošalji temu** (Upload Theme).
2. Odaberite `druga-perspektiva.zip` i kliknite **Instaliraj sada**.
3. Kliknite **Pregled uživo** (Live Preview) da vidite kako izgleda prije nego što je uključite.
4. Ako je sve u redu, kliknite **Aktiviraj**.

DP logo se sam postavlja kao logo sajta. Datumi se sami pišu kao "11. april 2026.".

## 3. Provjerite ove stranice

- Naslovnica, jedan članak, rubrika (npr. Sport), pretraga i stranica koja ne postoji (npr. `/abc`).
- **/igre**: da li igra radi normalno (ispod plave trake "IGRE"). Plugin za igru mora ostati uključen. Zatim uradite korake iz dijela **Igre** ispod.
- Na telefonu: dugme **Rubrike** otvara meni.

## Stranica "O nama"

Kad otvorite administraciju (wp-admin) nakon postavljanja teme, sama se napravi stranica **O nama** kao **skica** (adresa `/o-nama/`, link je u podnožju). Radi i kad temu samo zamijenite novom verzijom. Otvorite **Stranice → O nama**, pročitajte, izmijenite šta želite i kliknite **Objavi**. Dok je ne objavite, link u podnožju vodi na "stranica ne postoji".

Šta se puni samo, bez ikakvog rada:
- **Rubrike**: samo rubrike koje imaju tekstove, plus Igre. Rečenicu uz rubriku mijenjate u **Članci → Kategorije** → rubrika → polje **Opis**. Ako je Opis prazan, ide rečenica teme.
- **Redakcija**: svako ko je objavio tekst, sa rubrikama za koje najčešće piše. Nalog "admin" se ne prikazuje. Ime se uzima iz **Korisnici → Profil → Prikaži ime javno kao**.
- **Najnovije od nas**: zadnja tri teksta.

Sve ostalo (naslov, podnaslov, koraci, okvir "Želiš pisati s nama?") je običan tekst koji mijenjate direktno u editoru. Stranica koristi ista slova i isti izgled kao članak. Redakcija je jedan red koji se lista u stranu, pa ne zauzima mnogo mjesta ni kad ima puno autora.

Ako je stranica "O nama" već postojala kao skica sa starim tekstom, tekst se zamijeni novim. Objavljena stranica se nikad ne dira; novi izgled tada ubacite sami: otvorite stranicu, obrišite stari tekst, pa **+** gore lijevo → **Šabloni** → **Druga perspektiva** → **O nama**.

## 4. Stara tema i njeni dodaci

Stara tema (tagDiv Newspaper) je instalirala svoje dodatke (tagDiv Composer, tagDiv Cloud Library i slično). Kad nova tema radi nekoliko dana bez problema, te dodatke možete **deaktivirati** u **Dodaci**. Ne brišite ih odmah.

Stranice "Homepage", "Homepage 2…4", "Checkout", "My account" i "Login/Register" ostaci su stare teme. Nova naslovnica ih ne koristi, pa ih kasnije možete prebaciti u smeće.

## 5. Sitnice koje popravljaju izgled

- **Izvodi (podnaslovi):** gotov izvod za svaki članak upisuje dodatak **DP izvodi** (`dp-izvodi.zip`): **Dodaci → Dodaj novi → Otpremi dodatak** → izaberite `dp-izvodi.zip` → **Instaliraj** → **Aktiviraj**. Zatim **Alati → DP izvodi** → **Upiši izvode**. Članci koji već imaju izvod se ne diraju. Poslije toga dodatak možete deaktivirati i obrisati; izvodi ostaju. (Isti izvodi su i u `excerpts.md`, ako ih želite ručno lijepiti.) Izvod se prikazuje kao kurzivni podnaslov ispod naslova, a na naslovnici, u rubrikama i u pretrazi kao kratak opis. **Novi izgled se najviše oslanja na izvode.** Za nove članke izvod pišete sami: članak → desna kolona **Članak → Izvod**.
- **Članak "Druga gimnazija odnijela pobjedu u pripremnoj utakmici…"** ima autora "admin". Promijenite autora u pravo ime.
- **Opis i autor fotografije:** u **Mediji** kliknite sliku i u polje **Opis slike** (Caption) upišite npr. "Učenici na Igmanu. Foto: Ime Prezime". Tema to prikazuje ispod naslovne fotografije članka.
- **Slike iz Google Docsa:** članak o Gimnazijadi ima 3 slike zalijepljene direktno iz Google Docsa. Takve slike mogu prestati raditi. Preuzmite ih i ponovo ubacite kroz **Dodaj medij**.
- **Viška kategorije** (Movies, Music, News, zzdvojeno, Arhiva, Uncategorized) tema ne prikazuje, ali ih možete i obrisati u **Članci → Kategorije**.
- **Biografija autora:** svako u **Korisnici → Profil → Biografske informacije** može napisati rečenicu-dvije o sebi. Prikazuje se na kraju članka.

## 6. Kako naslovnica bira članke

- **Glavna priča:** najnoviji članak. **Vi birate drugu:** otvorite članak → desna kolona **Članak** → uključite **Postavi na vrh bloga** (u novijim verzijama piše **Sticky** ili **Zalijepi**) → **Ažuriraj**. Taj članak ostaje glavna priča dok ga ne isključite. Ako ih je uključeno više, gore je najnoviji od njih.
- **Dva teksta lijevo od glavne priče i Najnovije (desno):** sljedećih šest članaka, strogo od najnovijeg prema starijem.
- **Rubrike (Vijesti, Kultura, Sport, Nauka):** po četiri najnovija teksta iz svake rubrike koji već nisu gore. Prvi je velik, sa fotografijom. Rubrika bez tekstova se ne prikazuje.
- **Podnaslovi rubrika** (npr. "Šta se dešava u školi i u gradu."): mijenjaju se u **Izgled → Uređivač → Šabloni → Naslovnica**, klikom na tekst. Rubrika bez dovoljno tekstova se ne prikazuje. Koje se rubrike prikazuju mijenja se u `functions.php` (`DP_HOME_SECTIONS`) i u šablonu naslovnice.
- **Mišljenje:** najnoviji tekstovi iz rubrike Mišljenje koji već nisu gore.
- **Iz arhive:** tri starija teksta iz kategorije **Izdvojeno**, mijenjaju se svaki dan.

Ako neki modul nema dovoljno članaka, ne prikazuje se (nema praznih naslova).

## 7. Vijesti

"Vijesti o školi" i "Ostale vijesti" se na sajtu prikazuju kao jedna rubrika: **Vijesti** (plava oznaka). Stari linkovi i dalje rade. Za nove vijesti dovoljno je označiti kategoriju **Vijesti**. Podrubrike ne morate brisati.

## 7a. Citat na naslovnici

Naslovnica prikazuje jedan veliki citat ("Rečeno"), crno-bijelo, između Kulture i Sporta, iz najnovijeg članka koji ima **istaknuti citat**, pored crno-bijele naslovne fotografije tog članka. U članku dodajte blok **Pullquote** (Istaknuti citat), upišite rečenicu i ispod nje ime osobe (npr. "Lejla Sajra Ramović, učenica Druge gimnazije"). Citat se tada pojavi i u članku i na naslovnici, sa linkom na tekst. Ako nijedan članak nema istaknuti citat, taj dio naslovnice se ne prikazuje.

Dobar kandidat za prvi citat: tekst "Održan performans u Drugoj gimnaziji s porukom ljubavi i mira" počinje rečenicom „Ni jedna ljudska duša u sebi istinski ne može da nosi mržnju.“ Pretvorite taj prvi pasus u blok Pullquote.

## Igre (/igre)

Stranica **/igre** je sada početna za sve igre, u stilu kockaste sveske: naslov od pločica sa slovima, a ispod kartica za svaku igru. Svaka igra je posebna stranica ispod stranice Igre (npr. `/igre/rijec/`).

Igru **Riječ** pravi dodatak **DP igre** (`dp-igre.zip`, izvorni kod u folderu `dp-igre/`). Ako još nije instaliran: **Dodaci → Dodaj novi → Otpremi dodatak** → izaberite `dp-igre.zip` → **Instaliraj** → **Aktiviraj**. Kontrolni panel je u meniju **Riječ dana** (posebne riječi za određeni dan, liste riječi, igrači, Google prijava). Detaljne upute su u `dp-igre/README.md`.

**Jednom, poslije instalacije teme: premjestite Wordle na njegovu stranicu**

1. **Stranice → Dodaj novu.** Naslov: **Riječ** (ili kako god želite da se igra zove).
2. U sadržaj dodajte blok **Shortcode** i upišite `[dp_wordle]`.
3. U desnoj koloni: **Roditeljska stranica** (Parent) → **Igre**.
4. **Izvod** (Excerpt): jedna rečenica o igri, npr. "Pogodite skrivenu riječ u šest pokušaja." Ona se piše na kartici igre.
5. **Objavi.** Igra je sada na `/igre/rijec/`.
6. Otvorite stranicu **Igre**, obrišite `[dp_wordle]` iz nje i kliknite **Ažuriraj**. Stranica može ostati prazna ili dodajte kratak uvod.

Dok to ne uradite, igra se i dalje prikazuje na `/igre`, pa ništa ne prestaje raditi. Poslije premještanja provjerite da li igra radi na novoj adresi (npr. da li dugme za dijeljenje rezultata i dalje radi).

**Nova igra**

Isto kao koraci 1 do 5: nova stranica, roditelj **Igre**, izvod, objavi. Tema je sama:

- doda karticu na `/igre` i link u plavu traku na naslovnici (do pet igara),
- napravi sliku kartice od slova naziva igre (ako želite pravu sliku, postavite **Istaknutu sliku**),
- stavi oznaku **Novo** prvih 30 dana,
- ispod svake igre prikaže **Više igara**.

**Broj igrača (verzija 2.2.0 dodatka DP igre)**

Nakon ažuriranja dodatka (`dp-igre.zip`, **Zamijeni postojeći**) u administraciji pod **Riječ dana → Statistika** piše koliko je ljudi danas i zadnjih 14 dana igralo Riječ dana i Neopravdane, i prijavljenih i onih bez prijave (počelo / završilo). Isti brojevi za danas su i u kutiji **Igre: igrači danas** na Nadzornoj ploči. Brojanje počinje od dana ažuriranja. Gost koji obriše podatke preglednika ili igra na drugom uređaju broji se ponovo, pa su brojevi za goste približni.

**Tema 3.6.1 i DP igre 3.2.4**

- Riječle ima svoju sliku u pikselima, kao Neopravdani (Druga gimnazija ujutro, zimi sa snijegom).
- Popravljeno: na računaru se traka s igrama na naslovnici raspadala kad se klikne na igru.
- Na kraju Neopravdanih kartica za Riječle piše pravi naziv igre.

Otpremite oba: `druga-perspektiva.zip` (Izgled → Teme → Otpremi temu → Zamijeni postojeću) i `dp-igre.zip` (Dodaci → Otpremi dodatak → Zamijeni postojeći). Može odmah.

**Neopravdani 3.2.3 (u 3.2.4 i dalje): manje teksta, manje „jako rijetkih“ odgovora, bodovi svih igrača**

Samo dodatak: **Dodaci → Dodaj novi → Otpremi dodatak** → `dp-igre.zip` → **Zamijeni postojeći**, pa ispraznite keš. Tema ostaje ista.

- Prije pitanja piše samo broj pitanja. Pojašnjenje ispod pitanja ostalo je samo kod sedam pitanja gdje je potrebno (npr. da se LJ broji kao jedno slovo).
- Oko 2.300 odgovora je prešlo iz „jako rijedak“ u „rijedak“. „Jako rijedak“ je sada samo ono čega se rijetko ko sjeti.
- Na kraju igre je grafikon: koliko je današnjih igrača osvojilo koliko bodova, i gdje si ti.
- Na kraju igre stoje Riječ dana i najnoviji tekst sa sajta. Riječ dana se nađe sama (stranica s kratkim kodom `[dp_wordle]`).

Može se otpremiti odmah. Pitanja od 18. decembra 2026. zadržavaju stare bodove do ponoći, a nove vrijede od 19. decembra (stari su u `data/neopravdani/stari/`; poslije tog dana se ne koriste).

**Neopravdani u pikselima: dodatak DP igre 3.1.1 i tema 3.6.0**

Ažurirajte oboje, istim redom:

1. **Dodaci → Dodaj novi → Otpremi dodatak** → `dp-igre.zip` → **Zamijeni postojeći**.
2. **Izgled → Teme → Dodaj novu → Otpremi temu** → `druga-perspektiva.zip` → **Zamijeni postojeću**.
3. Nije obavezno: `dp-postavke.zip` (1.1.2) na isti način kao dodatak. Dodaje samo link do odgovora za Neopravdane.
4. Ako sajt koristi keširanje (LiteSpeed i sl.), ispraznite keš.
5. Otvorite `/igre/neopravdani/`. Od tog trenutka teče novih 14 dana pitanja; poslije toga se ponavljaju, pa igra nikad nije prazna.

Šta tema sada radi sama, čim je na stranici kratki kod `[dp_neopravdani]`:

- stranica koristi šablon **Igre: igra preko cijelog ekrana** (bez zaglavlja i podnožja), i ako je ranije bio odabran **Igre: jedna igra**;
- kartica na `/igre`, u plavoj traci na naslovnici i pod **Još igara** ima sliku iz igre, od decembra do februara sa snijegom. Ako želite drugu sliku na `/igre`, postavite **Istaknutu sliku**;
- kad neko podijeli link (WhatsApp, Viber, Instagram poruke), pojavi se slika igre. Ako imate SEO dodatak (Yoast, Rank Math…), to ostaje njemu, pa sliku postavite tamo (`assets/images/podijeli-neopravdani.png` u temi).

Predlog za **Izvod** stranice Neopravdani (piše na kartici): *Pet pitanja, 30 sekundi i tramvaj 3. Stigni u klupu prije zvona.*

Ko je taj dan već igrao staru verziju, može odigrati i novu. Nizovi i ljestvice ostaju.

Pod **Riječ dana → Neopravdani** piše šta su igrači upisali, a nije na listi. Tačan odgovor se dodaje jednim klikom. Vrijedi pogledati svaki dan prvih sedmica.

**Neopravdani (od verzije 2.0.0 dodatka DP igre): Kontekst i Ljestve su izbačeni**

1. Ažurirajte dodatak: **Dodaci → Dodaj novi → Otpremi dodatak** → `dp-igre.zip` → **Zamijeni postojeći**. Dodatak je sada mnogo manji (oko 0,5 MB), jer više nema rječnika za Kontekst.
2. Stranice **Kontekst** i **Ljestve** (pod **Igre**) premjestite u **Smeće**. Kratki kodovi `[dp_kontekst]` i `[dp_ljestve]` više ne rade, pa bi te stranice bile prazne.
3. Napravite novu stranicu kao u koracima 1 do 5 iznad:

| Naslov | Kratki kod | Izvod (za karticu) |
|---|---|---|
| Neopravdani | `[dp_neopravdani]` | Pet pitanja, 30 sekundi i tramvaj 3. Stigni u klupu prije zvona. |

Roditeljska stranica je **Igre**, a šablon tema odabere sama. Igra #1 je dan kad ste ažurirali dodatak. Pitanja se pišu u `tools/neopravdani/pitanja/`, a `tools/neopravdani/build.py` ih pripremi za dodatak. Prijava školskim mailom, ljestvice i nizovi rade isto kao u Riječi.

**Redoslijed i boje:** igre idu redom kojim su objavljene, pa nova igra ide na kraj. Kartice su redom plava, narandžasta, zelena i crna. Za drugi redoslijed koristite polje **Redoslijed** (Order) u postavkama stranice: manji broj ide prvi.

## 9. Dodatak DP postavke (kontrolna ploča teme)

Dodatak **DP postavke** (`dp-postavke.zip`) daje više kontrole nad temom bez diranja koda. Instalacija: **Dodaci → Dodaj novi → Otpremi dodatak** → `dp-postavke.zip` → **Instaliraj** → **Aktiviraj**. U meniju se pojavi **Druga perspektiva**.

- **Naslovnica:**
  - **Glavna priča:** birate članak iz liste, bez zakačivanja.
  - **Najnovije:** uključujete ili isključujete stupac desno od glavne priče.
  - **Rubrike:** za svaku birate redoslijed, prikaz, iz koje kategorije uzima članke, koliko ih prikazuje i podnaslov.
  - **Iz arhive:** birate koliko stari tekstovi dolaze.
- **Članak:** uključujete ili isključujete:
  - veliko početno slovo i DP znak na kraju;
  - vrijeme čitanja i okvir o autoru;
  - "Pročitajte još", i birate koliko članaka prikazuje.
- **Podnožje:** tekst o novinama, linkovi (Instagram, e-mail, TikTok…) i mala poruka na dnu.
- **Kategorije:** boja oznake za svaku rubriku (plava, narandžasta, zelena, crna).
- **Opcije:** datum u zaglavlju, i koliko dana igre nose oznaku "Novo!".

Svaka kartica ima link **Vrati postavke teme za ovu karticu**, ako nešto želite vratiti na početno.
- **Čišćenje:** briše ono što je ostalo od stare teme:
  - demo stranice ("Homepage", "Checkout", "My account"…);
  - demo slike koje nijedan članak ne koristi;
  - prazne kategorije i postavke stare teme;
  - podatke isključenih dodataka uz članke;
  - po želji još stare menije, stare verzije članaka i Otpad.

  Kako se koristi:
  1. **Prvo napravite sigurnosnu kopiju baze** (na hostingu ili dodatkom UpdraftPlus).
  2. Pregledajte listu i otvorite "Pogledaj šta je pronađeno".
  3. Skinite kvačice sa onoga što želite zadržati.
  4. Označite "Imam sigurnosnu kopiju baze" i kliknite **Očisti izabrano**.

  Naslovna stranica, jedna politika privatnosti i stranice Igre se nikad ne diraju. Podaci dodataka koji su još uključeni (npr. LiteSpeed Cache) se također ne diraju. Stranice idu u Otpad, a sve ostalo se briše trajno.

Tema radi i bez ovog dodatka; tada vrijede zadane postavke.

## 8. Uređivanje izgleda

**Izgled → Editor** (Site Editor). Tu se mijenjaju zaglavlje (meni), podnožje (tekst "O nama", linkovi) i rasporedi. Meni je u **Šabloni → Zaglavlje**.

Korisni blokovi za pisanje su u editoru članka pod **+ → Šabloni → Druga perspektiva**: info okvir, intervju, foto galerija, ispravka, napomena redakcije.

Meni se mijenja u **Zaglavlje**.

Ako nešto pođe po zlu u Site Editoru: otvorite šablon → tri tačke → **Resetuj** i vraća se originalni izgled teme.

## 10. Dodatak DP objave (Instagram objave i storyji)

**Dodaci → Dodaj novi → Otpremi dodatak** → `dp-objave.zip` → **Aktiviraj**. U meniju se pojavi **Objave za mreže**.

Kod svakog članka (u listi članaka, kad pređete mišem preko naslova) je link **Napravi objavu**: naslov, rubrika, fotografija i citati se popune sami. Tekst, boje i fotografije se mijenjaju desno od pregleda, fotografija se pomjera povlačenjem. **Preuzmi sve** spremi slike (PNG) u tačnoj veličini za Instagram. Kliknite **Objavi** da se dizajn spremi za kasnije; na sajtu se ne pojavljuje.


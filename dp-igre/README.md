# Druga Perspektiva – Igre

Daily games for drugaperspektiva.org, packaged as one WordPress plugin: **Riječ dana** (a Bosnian Wordle, `[dp_wordle]`) and **Neopravdani** (rare answers get you to school, `[dp_neopravdani]`). Both share the school Google sign-in, streaks and leaderboards. Kontekst and Ljestve were removed in 2.0.0.
It runs on your existing WordPress hosting, so nothing else needs to be hosted.

## Features

- **One word per day, the same for everyone.** It changes at midnight in the site's time zone (Settings → General, set it to Sarajevo).
- **Bosnian alphabet.** LJ, NJ and DŽ are single letters with their own keys, and Č, Ć, Đ, Š and Ž are on the keyboard.
  Typing L+J, N+J or D+Ž on a physical keyboard joins them into one letter automatically.
- **Guesses are checked against about 47,000 Bosnian/Croatian/Serbian words.** You can add missing words in the admin panel.
- **Google sign-in, school accounts only.** Only `@2gimnazija.edu.ba` can sign in, and the server checks this.
  The leaderboard name comes from the email (`amina.hodzic` → "Amina Hodzic"), and an admin can fix it to "Amina Hodžić".
- **Anonymous play.**
  - Anyone can play without signing in. Their stats and streak are kept only in their browser, and they don't appear on leaderboards.
  - Signed-in students can tick "Sakrij moje ime na ljestvici" to show up as "Anonimni igrač".
  - If someone plays as a guest and then signs in, today's game carries over to their account.
- **Streaks.** A 🔥 badge shows the current streak, and the stats window shows current and longest streak. A missed day or a lost game resets the streak.
- **Leaderboards:**
  - **Danas:** fewest guesses, then whoever solved it first.
  - **Niz:** longest current streak.
  - **Ovaj mjesec** and **Ukupno:** points (6 for a first-try win … 1 for a sixth-try win).
- **Fair play.** The answer never reaches the browser until the game is over, and a signed-in player gets one game per day.
- **Look.** The game matches the site's Igre pages: notebook-style letter tiles with a black edge, blue for a right letter in the right spot, orange for a right letter in the wrong spot. On phones the board and keyboard size themselves to fit the screen, and the Google sign-in button moves into the Statistika window.
- **Sharing.** A share button copies an emoji grid (🟦🟧⬜) that students can paste into chats.

## Neopravdani

- **Five questions a day, 30 seconds each, the same for everyone.** Each question has a list of correct answers in four rarity tiers. A rarer answer moves you further along the morning ride to school: common 1 stop, less common 2, rare 3, very rare 4 (on a scooter).
- **The ride:** tram 3 from Ilidža to Marijin Dvor (15 real stops), on foot to the Sutjeska bus stop in front of the school, then the gate, entrance, hallway, stairs and classroom: 20 steps in all.
- **Endings:** 15 or more (75% of the points) is **Na času** (on time): from Sutjeska you sprint to your desk while the bell rings. 10–14 is **Kašnjenje** (late), under 10 is **Neopravdani**.
- **Golden ticket:** all 20 points give a numbered **Zlatna karta**, and the next day's tram is golden. Answering all five questions shows "5 od 5 tačno" on the result.
- **Look:** full screen, pixel art, drawn on a canvas by `assets/neopravdani-svijet.js` (no image files). The sky goes from night to morning as the clock moves from 7:35 to 8:00. There is snow in December, January and February.
- **Suspense:** before each question the game says what is at stake. While you think, the ticket inspector walks through the tram towards you and reaches you at zero. After an answer the ride goes one stop at a time, with the same pause at every stop, so you don't know if it goes further. The card before each question stays long enough to read; a tap skips it. At the end the clock goes from 7:59 to 8:00. A tap speeds up the animations. "Reduce motion" on the phone turns them off.
- **Sound** is made in the browser (no files) and has a button at the top. The choice is remembered.
- **No answer in time:** the inspector throws you off the tram, and your next answer is worth one stop less.
- **Typing:** case, punctuation, spaces and č/ć/š/ž/đ do not matter. Plurals, cases, ekavian forms (mleko) and small typos are accepted when it is clear what was meant. In questions about letters every letter counts. Some wrong answers have their own explanation ("Dubai je grad.").
- **Fair play:** the answers never reach the browser before the game is over, and the server keeps the time (with 4 seconds of grace for slow phones). Guests keep their game in a signed token; signed-in players get one ride a day.
- **Results:** how far you got, how many of today's players you passed (once at least six have finished), your five answers, a share text, and the accepted answers with how many players gave each today.
- **Leaderboards:** today (furthest, then fastest), streak (days in a row on time), this month.
- **Missing answers:** whatever players type that is not on a list is counted in WP admin → **Riječ dana → Neopravdani** (only the text and the number, never who typed it). One click adds it to the game.

### Questions

The questions are in `tools/neopravdani/pitanja/*.txt`, in a simple format explained at the top of `tools/neopravdani/build.py`. To add or change some, edit those files and run `python3 tools/neopravdani/build.py`, then build the zip. It writes `data/neopravdani/dan-XX.json`.

There are 14 days. A set starts on day 1 the first time the updated game is opened, and repeats when it runs out, so the game is never empty. When you publish new questions, change `SET` at the bottom of `build.py`, and they start from day 1 that day.

Questions about letters ("ima tačno tri slova") take every matching word from `tools/neopravdani/rjecnik/`, made from the old Kontekst word data (FrequencyWords, CC-BY-SA 4.0, and the LibreOffice bs/hr/sr dictionaries).

The font is Jersey (SIL Open Font License, `assets/fonts/OFL.txt`).

## Admin panel (WP admin → "Riječ dana")

- **Neopravdani.** Answers players typed that are not on a list, with a button to accept them, and how many days of new questions are left.
- **Raspored riječi.** Pick a date and set a special word for it, with an optional message shown after the game ("Sretan Dan škole!"). The table shows past and upcoming days and how many played and solved each day.
  - Words for normal days are picked at random from the word list on the day itself, without repeats.
  - A day's word can't be changed once someone has started playing it.
- **Liste riječi.** Edit the list of possible daily words (225 common words to start with), and add extra words that should count as valid guesses.
- **Igrači.** Rename players (to add č/ć/š/ž), hide someone from the leaderboard, reset today's game, or delete a player.
- **Postavke.** Google Client ID, allowed domain, game title, and the date of game #1.

## Installation

1. Download `dp-igre.zip` from this repository.
2. WordPress admin → **Plugins → Add New → Upload Plugin**, choose the zip, then **Activate**.
3. Create a page for each game (for example "Riječ dana" and "Neopravdani" under "Igre") and put its shortcode in it: `[dp_wordle]` or `[dp_neopravdani]`. If you had Kontekst or Ljestve pages, move them to the trash.
4. **Settings → General → Timezone:** choose **Sarajevo**.
5. Set up Google sign-in. Until you do, the game works but anonymous play only.
   1. Go to <https://console.cloud.google.com/apis/credentials>. It's best to use a school Google account.
   2. **OAuth consent screen:** choose type **Internal** if you're using a school account, so only school accounts can use it. Set the app name to "Druga Perspektiva".
   3. Go to **Create credentials → OAuth client ID → Web application**.
   4. Under **Authorized JavaScript origins**, add `https://www.drugaperspektiva.org` and `https://drugaperspektiva.org`.
   5. Copy the Client ID into **Riječ dana → Postavke**.

## Notes

- **Caching:** if the site uses a caching plugin (LiteSpeed Cache, WP Rocket, etc.), you normally don't need to change anything. All game data comes from `/wp-json/dpig/v1/…`, which is sent with no-cache headers, and the page itself contains no personal data.
- **Server requirements:** the server must be able to reach `oauth2.googleapis.com`, which is used to verify Google sign-ins. Almost all shared hosting can.
- **Building the zip:** from the repository root run `zip -r dp-igre.zip dp-igre` (delete the old zip first).
- **Word data:** the list of accepted guesses comes from [FrequencyWords](https://github.com/hermitdave/FrequencyWords) (OpenSubtitles, CC-BY-SA 4.0), filtered to 5-letter words.

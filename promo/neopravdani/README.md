# Neopravdani: Instagram story i slike

| Datoteka | Šta je |
|---|---|
| `neopravdani-story.mp4` | Story, 21 sekunda, sa zvukom (1080 × 1920) |
| `neopravdani-story.png` | Ista završna slika bez pokreta |
| `story.html`, `render-story.mjs` | Izvor. Svijet crta ista datoteka koja crta igru |
| `naslovna.html`, `render.mjs` | Slika za kartice na sajtu i za dijeljenje linka |

## Objava

1. Objavite video kao story.
2. Dodajte naljepnicu **Link** sa `https://drugaperspektiva.org/igre/neopravdani/` i stavite je preko žute adrese ili odmah ispod nje.

Naljepnica stoji cijelo vrijeme, pa za prvih 17 sekundi prekriva dio table s pitanjem ako je previsoko. Najmanje smeta odmah ispod žute adrese, iznad tramvaja.

Pitanje „Navedi boju.“ je izmišljeno za video i nije u igri, da se ne otkrije nijedan odgovor.

## Izmjena

Tekst i vremena su u `story.html`. Zatim iz korijena repozitorija: `node promo/neopravdani/render-story.mjs` (treba Playwright i ffmpeg).

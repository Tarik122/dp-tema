# 3D scena za karusel o sapunu

Papir i predmete pravi Blender kroz Python, bez otvaranja programa. Pozadina je providna, pa boju daje `dizajn.html`.
Za izmjenu teksta ovo ne treba: promijenite `dizajn.html` i pokrenite `node promo/sapun/render.mjs`.

Ako treba pomjeriti ili promijeniti neki predmet:

1. `python3 -m venv okruzenje && okruzenje/bin/pip install bpy fonttools brotli` (Python 3.13)
2. Lato 900 pretvoriti u `.ttf` i putanju staviti u varijablu `LATO900`
   (natpisi „šampon“, „sapun“ i „maramice“).
3. `python scena.py <slajd 2-10> <razmjera> <uzorci> <folder>`, na primjer `python scena.py 3 0.5 12 .` za brzu probu
   i `python scena.py 3 2 32 .` za konačnu sliku.
4. Dobijeni `sloj-3.png` pretvoriti u `sloj-3.webp`.

Predmeti su u `predmeti.py`, a papir, svjetlo i kamera u `scena.py`.

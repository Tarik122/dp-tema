"""Sastavi dp-igre/data/neopravdani/pitanja.json.

Dan 1 dolazi iz dan_1_izvor.json (ranija lista, ista struktura),
dani 2-7 iz dani_2_7.py. Skripta pravi sve prihvaćene oblike i provjerava:
- da se dva različita odgovora istog pitanja ne poklapaju nakon poređenja,
- pravila igara riječima (slova, samoglasnici, anagrami),
- da odbijeni odgovor nije ujedno i prihvaćen.

Pokretanje (iz korijena repozitorija):  python3 tools/neopravdani/build.py
"""

import json
import re
import sys
import unicodedata
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(Path(__file__).parent))
from dani_2_7 import DANI  # noqa: E402

TIERS = [("čest", 1), ("manje čest", 2), ("rijedak", 3), ("jako rijedak", 4)]
KEYS = ["cest", "manje", "rijedak", "jako"]
FOLD = str.maketrans({"č": "c", "ć": "c", "š": "s", "ž": "z", "đ": "d"})


def clean(text):
    """Isto kao dpig_np_clean() u PHP-u: mala slova, bez interpunkcije."""
    t = text.lower().replace("’", "").replace("'", "").replace("`", "")
    t = re.sub(r"[^\w]+", " ", t, flags=re.UNICODE)
    return re.sub(r"\s+", " ", t).strip()


def key(text):
    """Isto kao dpig_np_key() u PHP-u: bez razmaka i bez kvačica, dj = đ = d."""
    t = clean(text).replace(" ", "").replace("dj", "d").translate(FOLD)
    return unicodedata.normalize("NFKD", t).encode("ascii", "ignore").decode()


def forms(spec):
    """'Naziv|drugi oblik' -> (naziv, [oblici])."""
    parts = [p.strip() for p in spec.split("|") if p.strip()]
    out = []
    for p in parts:
        c = clean(p)
        variants = {c, c.translate(FOLD), c.replace("đ", "dj").translate(FOLD), c.replace(" ", ""), c.translate(FOLD).replace(" ", "")}
        for v in sorted(variants, key=lambda x: (x != c, x)):
            if v not in out:
                out.append(v)
    return parts[0], out


def tiles(word):
    out, i = [], 0
    while i < len(word):
        if word[i : i + 2] in ("lj", "nj", "dž"):
            out.append(word[i : i + 2])
            i += 2
        else:
            out.append(word[i])
            i += 1
    return out


def anagram_ok(word, source):
    pool, need = Counter(tiles(source)), Counter(tiles(word))
    return len(tiles(word)) >= 3 and word != source and all(need[k] <= pool[k] for k in need)


RULES = {
    "Navedi riječ koja počinje sa „nj“.": lambda w: w.startswith("nj"),
    "Navedi riječ koja počinje sa „dž“.": lambda w: w.startswith("dž"),
    "Navedi riječ koja počinje sa „lj“.": lambda w: w.startswith("lj"),
    "Navedi riječ u kojoj se slovo „a“ pojavljuje bar tri puta.": lambda w: w.count("a") >= 3,
    "Navedi riječ koja ima tačno dva slova.": lambda w: len(tiles(w)) == 2,
    "Navedi životinju čiji naziv na bosanskom ima tačno četiri slova.": lambda w: len(tiles(w)) == 4,
    "Navedi riječ koju možeš složiti od slova riječi GIMNAZIJA.": lambda w: anagram_ok(w, "gimnazija"),
    "Navedi riječ koju možeš složiti od slova riječi SARAJEVO.": lambda w: anagram_ok(w, "sarajevo"),
    "Navedi riječ koja ima sva pet samoglasnika: a, e, i, o i u.": lambda w: set("aeiou") <= set(w),
    "Navedi riječ koja se završava na „-ište“.": lambda w: w.endswith("ište"),
}


def build_question(qid, q):
    answers, seen, problems = [], {}, []
    for (tier, steps), k in zip(TIERS, KEYS):
        for spec in q[k]:
            name, obl = forms(spec)
            rule = RULES.get(q["tekst"])
            if rule:
                for p in spec.split("|"):
                    if not rule(clean(p)):
                        problems.append(f"{qid}: „{p}“ ne poštuje pravilo pitanja")
            for o in obl:
                kk = key(o)
                if kk in seen and seen[kk] != name:
                    problems.append(f"{qid}: „{name}“ i „{seen[kk]}“ se poklapaju ({kk})")
                seen[kk] = name
            if any(a["naziv"] == name for a in answers):
                problems.append(f"{qid}: „{name}“ je naveden dvaput")
                continue
            answers.append({"naziv": name, "rijetkost": tier, "bodovi": steps, "oblici": obl})
    rejected = []
    for spec, why in q.get("ne", []):
        name, obl = forms(spec)
        for o in obl:
            if key(o) in seen:
                problems.append(f"{qid}: odbijeni „{name}“ je i među prihvaćenim")
        rejected.append({"unos": name, "oblici": obl, "razlog": why})
    out = {
        "id": qid,
        "tekst": q["tekst"],
        "pojasnjenje": q.get("pojasnjenje", ""),
        "tema": q.get("tema", ""),
        "izvor": q.get("izvor", ""),
        "ukupno_odgovora": len(answers),
        "po_rijetkosti": {t: sum(1 for a in answers if a["rijetkost"] == t) for t, _ in TIERS},
        "odgovori": answers,
        "ne_prihvata_se": rejected,
    }
    return out, problems


def day1():
    """Pitanja iz uzorak.json, preračunata na stanice (1, 2, 3, 4)."""
    src = json.loads((Path(__file__).parent / "dan_1_izvor.json").read_text(encoding="utf-8"))
    names = dict(TIERS)
    days = []
    for p in src["pitanja"]:
        q = {k: [] for k in KEYS}
        q.update({"tekst": p["tekst"], "pojasnjenje": p.get("pojasnjenje", ""), "tema": p.get("tema", ""), "izvor": p.get("izvor", "")})
        used = set()
        for a in p["odgovori"]:
            if key(a["naziv"]) in used:  # npr. Šanica i Sanica: ista riječ za igru, ostaje prva
                continue
            used.add(key(a["naziv"]))
            extra = [o for o in a.get("oblici", []) if key(o) != key(a["naziv"])]
            q[KEYS[names[a["rijetkost"]] - 1]].append("|".join([a["naziv"]] + extra))
        q["ne"] = [[r["unos"], r["razlog"]] for r in p.get("ne_prihvata_se", [])]
        days.append(q)
    return days


def main():
    all_days = [day1()] + DANI
    out_days, problems = [], []
    for d, qs in enumerate(all_days, 1):
        if len(qs) != 5:
            problems.append(f"dan {d}: {len(qs)} pitanja umjesto 5")
        built = []
        for i, q in enumerate(qs, 1):
            b, p = build_question(f"d{d}p{i}", q)
            built.append(b)
            problems += p
        out_days.append({"dan": d, "pitanja": built})
    data = {
        "igra": "Neopravdani",
        "opis": "Pet pitanja dnevno, 25 sekundi za svako. Što rjeđi tačan odgovor, to dalje stigneš na putu od Ilidže do Druge gimnazije.",
        "jezik": "bs (ijekavica)",
        "rijetkost": [{"naziv": t, "bodovi": s, "znaci": f"{s} {'stanica' if s == 1 else 'stanice'} naprijed" + (" (romobil)" if s == 4 else "")} for t, s in TIERS],
        "pravila_unosa": {
            "poredjenje": "Mala slova; apostrofi se brišu; ostala interpunkcija i razmaci se ne gledaju; č/ć = c, š = s, ž = z, đ = dj = d. Zatim se traži tačno poklapanje s nekim od 'oblici'.",
            "pravopis": "Ako je unos vrlo blizu nekog odgovora (jedno slovo razlike, ili dva u dugim riječima), igra kaže 'Provjeri pravopis' i ne prihvata ga.",
            "lista": "Lista je zatvorena: prihvata se samo ono što je u 'oblici'.",
        },
        "dani": out_days,
    }
    dest = ROOT / "dp-igre/data/neopravdani/pitanja.json"
    dest.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    total = sum(len(q["odgovori"]) for d in out_days for q in d["pitanja"])
    print(f"{dest.relative_to(ROOT)}: {len(out_days)} dana, {total} odgovora")
    for p in problems:
        print("  PROBLEM:", p)
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())

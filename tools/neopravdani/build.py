"""Sastavi pitanja za Neopravdane: dp-igre/data/neopravdani/.

Pitanja se pišu u tools/neopravdani/pitanja/*.txt:

    == 1                              novi dan
    ? Navedi voće.                    pitanje
    ~ LJ, NJ i DŽ su jedno slovo.     pojašnjenje, samo kad je stvarno potrebno
    1: jabuka, banana                 čest odgovor (1 stanica)
    2: lubenica                       manje čest (2)
    3: kivi|aktinidija                rijedak (3); iza | su drugi nazivi istog odgovora
    4: papaja                         jako rijedak (4)
    - krompir: To je povrće.          ne prihvata se, s objašnjenjem
    ! pocetak:ž                       umjesto lista: sve riječi iz rječnika po pravilu

Odgovori se odvajaju zarezom i razmakom. Ne treba pisati oblike bez kvačica,
množinu i padeže, ni ekavicu (mlijeko/mleko): to se pravi samo.

Pokretanje (iz korijena repozitorija):  python3 tools/neopravdani/build.py
"""

import gzip
import json
import re
import sys
import unicodedata
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
DEST = ROOT / "dp-igre/data/neopravdani"
FOLD = str.maketrans({"č": "c", "ć": "c", "š": "s", "ž": "z", "đ": "d"})
VOWELS = set("aeiou")


def key(text):
    """Isto kao dpig_np_key() u PHP-u: mala slova, bez razmaka, znakova i kvačica, dj = đ = d."""
    t = text.lower().replace("dj", "d").translate(FOLD)
    t = unicodedata.normalize("NFKD", t.replace("ı", "i").replace("ø", "o").replace("ł", "l"))
    return re.sub(r"[^a-z0-9]", "", t.encode("ascii", "ignore").decode())


def spoken(text):
    """Ekavica i suho/suvo: mlijeko -> mleko, hljeb -> hleb, muha -> muva."""
    t = text.lower()
    out = {
        re.sub(r"ije", "e", t),
        re.sub(r"(?<=[bcčćdfghklmnprsštvzž])je", "e", t),
        re.sub(r"(?<=[ln])je", "e", t),
        re.sub(r"uh(?=[aoeiu])", "uv", t),
    }
    return out - {t}


# ---------------------------------------------------------------- rječnik

def load_words():
    words = []
    with gzip.open(HERE / "rjecnik/rjecnik.txt.gz", "rt", encoding="utf-8") as f:
        for line in f:
            base, _, rest = line.rstrip("\n").partition("\t")
            words.append((base, [x for x in rest.split(" ") if x]))
    return words


WORDS = load_words()
FORM_OF = {}
for _i, (_b, _f) in enumerate(WORDS):
    for _x in [_b] + _f:
        FORM_OF.setdefault(_x, _i)
SKIP = set((HERE / "rjecnik/preskoci.txt").read_text(encoding="utf-8").split())


# Psovke i besmislice iz titlova ne ulaze u liste.
BAD = re.compile(r"jeb|kurv|kurac|kurc|kurč|pizd|pičk|picka|sranj|srat|drkad|peder|cigan|^(.)\1\1$")


def tiles(word):
    return re.findall(r"lj|nj|dž|.", word)


def rule(spec):
    name, _, arg = spec.partition(":")
    if name == "tri_slova":
        return lambda w: len(tiles(w)) == 3
    if name == "kraj":
        end, _, notw = arg.partition(":")
        return lambda w: w.endswith(end) and w != notw and len(w) > len(end)
    if name == "pocetak":
        return lambda w: w.startswith(arg) and len(w) > 2
    if name == "sadrzi":
        return lambda w: arg in w
    if name == "isto_slovo":
        return lambda w: len(tiles(w)) >= 3 and tiles(w)[0] == tiles(w)[-1]
    if name == "samo_a":
        return lambda w: len(tiles(w)) >= 4 and VOWELS & set(w) == {"a"}
    raise ValueError(spec)


def rule_answers(spec):
    """Sve riječi iz rječnika po pravilu. Što rjeđa riječ u govoru, to više stanica."""
    ok = rule(spec)
    found = []
    for rank, (base, other) in enumerate(WORDS):
        if base in SKIP or BAD.search(base) or not re.fullmatch(r"[a-zčćšžđ]+", base):
            continue
        hits = [w for w in [base] + other if w not in SKIP and ok(w)]
        if hits:
            found.append((rank, hits))
    n = len(found)
    # Jako rijedak je samo zadnjih 40 % riječi po učestalosti.
    cut = [max(5, round(n * 0.04)), max(16, round(n * 0.18)), max(40, round(n * 0.60))]
    out = []
    for pos, (_, hits) in enumerate(found):
        tier = 1 + sum(pos >= c for c in cut)
        out.append((tier, hits))
    return out


# ---------------------------------------------------------------- pitanja

def parse(path):
    days, day, q = [], None, None
    for n, line in enumerate(path.read_text(encoding="utf-8").split("\n"), 1):
        line = line.rstrip()
        if not line or line.startswith("#"):
            continue
        tag, rest = line[:2], line[2:].strip()
        if tag == "==":
            day = []
            days.append(day)
        elif tag == "? ":
            q = {"tekst": rest, "napomena": "", "nivoi": {1: [], 2: [], 3: [], 4: []}, "ne": [], "pravilo": None, "gdje": f"{path.name}:{n}"}
            day.append(q)
        elif tag == "~ ":
            q["napomena"] = rest
        elif tag == "! ":
            q["pravilo"] = rest
        elif tag == "- ":
            names, _, why = rest.partition(": ")
            q["ne"].append((names.split("|"), why))
        elif re.match(r"[1-4]:", tag):
            q["nivoi"][int(tag[0])] += [x.strip() for x in rest.split(", ") if x.strip()]
        else:
            raise SystemExit(f"{path.name}:{n}: ne razumijem red „{line}“")
    return days


def build(q, qid, report):
    answers, owner = [], {}

    def claim(i, text):
        k = key(text)
        if k and k not in owner:
            owner[k] = i
            answers[i]["k"].append(k)

    if q["pravilo"]:
        for tier, hits in rule_answers(q["pravilo"]):
            if key(hits[0]) in owner:
                continue
            answers.append({"n": hits[0], "b": tier, "k": []})
            for h in hits:
                claim(len(answers) - 1, h)
    else:
        extra = []
        rejected = {key(x) for names, _ in q["ne"] for x in names}
        for tier in (1, 2, 3, 4):
            for spec in q["nivoi"][tier]:
                names = [x.strip() for x in spec.split("|") if x.strip()]
                hit = next((owner[key(x)] for x in names[:1] if key(x) in owner), None)
                if hit is None:
                    answers.append({"n": names[0], "b": tier, "k": []})
                    hit = len(answers) - 1
                for x in names:
                    if key(x) in rejected:
                        report.append(f"{q['gdje']}: „{x}“ je i prihvaćen i odbijen")
                    claim(hit, x)
                extra.append((hit, names))
        # Tek kad svi nazivi imaju svoje mjesto: množina, padeži i ekavica.
        for hit, names in extra:
            for x in names:
                low = x.lower()
                if " " not in low and low in FORM_OF and len(low) > 2:
                    base, other = WORDS[FORM_OF[low]]
                    for w in [base] + other:
                        if key(w) not in rejected:
                            claim(hit, w)
                for w in spoken(x):
                    if key(w) not in rejected:
                        claim(hit, w)
    counts = [sum(a["b"] == t for a in answers) for t in (1, 2, 3, 4)]
    if counts[0] < 3 or len(answers) < 20:
        report.append(f"{q['gdje']}: premalo odgovora {counts}")
    return {
        "id": qid,
        "tekst": q["tekst"],
        "napomena": q["napomena"],
        "odgovori": answers,
        "rjecnik": bool(q["pravilo"]),
        "ne": [{"k": sorted({key(x) for x in names}), "razlog": why} for names, why in q["ne"]],
    }, counts


def main():
    days, report, total = [], [], 0
    for path in sorted((HERE / "pitanja").glob("*.txt")):
        days += parse(path)
    DEST.mkdir(parents=True, exist_ok=True)
    for old in DEST.glob("*.json"):
        old.unlink()
    texts = set()
    for d, qs in enumerate(days, 1):
        if len(qs) != 5:
            report.append(f"dan {d}: {len(qs)} pitanja umjesto 5")
        out = []
        for i, q in enumerate(qs, 1):
            if q["tekst"] in texts:
                report.append(f"{q['gdje']}: pitanje se ponavlja")
            texts.add(q["tekst"])
            b, counts = build(q, f"{SET}-d{d}p{i}", report)
            total += sum(counts)
            print(f"  {d:>2}.{i} {sum(counts):>5} {counts}  {q['tekst']}")
            out.append(b)
        (DEST / f"dan-{d:02d}.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    (DEST / "komplet.json").write_text(json.dumps({"komplet": SET, "dana": len(days)}) + "\n", encoding="utf-8")
    print(f"{len(days)} dana, {total} odgovora, komplet „{SET}“")
    for r in report:
        print("  PROBLEM:", r)
    return 1 if report else 0


# Promijeni ovu oznaku kad objaviš nova pitanja: igra tada kreće od prvog dana novog kompleta.
SET = "2026-12"

if __name__ == "__main__":
    sys.exit(main())

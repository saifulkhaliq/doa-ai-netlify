"""Read-only Arabic text audit. No network, database writes or text normalization.
python scripts/audit-arabic.py --quran-xml PATH [--snapshot PATH]
Snapshot: JSON array of current doa_entries rows (id, arab, status required).
Without a snapshot, reads shipped seeds in their actual import order.
"""
import argparse
import hashlib
import json
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
def digest(text):
    return hashlib.sha256(text.encode("utf-8")).hexdigest()

def seed_entries():
    entries = {}
    for module in ("curated-corpus.ts", "reading-corpus.ts"):
        source = ROOT / "data" / module
        for relative in re.findall(r"import\s+\w+\s+from\s+['\"](.+?\.json)['\"]", source.read_text(encoding="utf-8")):
            content = json.loads((source.parent / relative).read_text(encoding="utf-8"))
            for row in content if isinstance(content, list) else content["doa"]:
                entries.setdefault(row["id"], row)  # normalizeCorpus: first ID wins.
    return list(entries.values())

def tokens(text):
    # Ignore layout whitespace only. Tatweel can carry a combining hamza; preserve it.
    return text.split()

def quran_match(text, expected):
    cursor = 0
    for segment in re.split(r"\.{3}|…", text):
        part = tokens(segment)
        if not part:
            continue
        found = next((i for i in range(cursor, len(expected) - len(part) + 1)
                      if expected[i:i + len(part)] == part), None)
        if found is None:
            return False
        cursor = found + len(part)
    return cursor > 0

def audit(entries, manifest, verses=None):
    approved = {row["id"]: row for row in manifest["entries"]}
    errors = []
    counts = {"entries": len(entries), "quran": 0, "hadith": 0}
    for row in entries:
        ident, text = row["id"], row["arab"]
        record = approved.get(ident)
        if record is None:
            errors.append(ident + ": missing review record")
            continue
        if digest(text) != record["arab_sha256"]:
            errors.append(ident + ": text changed since audit; review before updating fingerprint")
        if any(c == "\ufffd" or 0xFB50 <= ord(c) <= 0xFDFF
               or 0xFE70 <= ord(c) <= 0xFEFF or 0x202A <= ord(c) <= 0x202E
               or c in "\u200b\u200c\u200d" for c in text):
            errors.append(ident + ": replacement, presentation-form or hidden directional character")
        kind = record["kind"]
        if re.match(r"https://(?:www\.)?quran\.com/", row.get("sumber", {}).get("url", "")) and kind != "quran":
            errors.append(ident + ": Quran source misclassified as hadith")
        counts[kind] += 1
        if kind == "quran" and verses is not None:
            expected = []
            for section in record["sections"]:
                if section["basmala"]:
                    expected += tokens(verses[1, 1])
                expected += tokens(" ".join(verses[section["sura"], v]
                                           for v in range(section["first"], section["last"] + 1)))
            if not quran_match(text, expected):
                errors.append(ident + ": excerpt differs from the referenced Uthmani words/signs")
        if kind == "hadith" and any(c == "\u0671" or 0x06D6 <= ord(c) <= 0x06ED for c in text):
            errors.append(ident + ": Quran-specific sign in a hadith record; inspect source, do not strip automatically")
    return counts, errors

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--quran-xml", type=Path)
    parser.add_argument("--snapshot", type=Path)
    args = parser.parse_args()
    manifest = json.loads((ROOT / "data/arabic-audit-manifest.json").read_text(encoding="utf-8"))
    entries = json.loads(args.snapshot.read_text(encoding="utf-8")) if args.snapshot else seed_entries()
    if len({row["id"] for row in entries}) != len(entries):
        parser.error("duplicate snapshot IDs")
    verses = None
    if args.quran_xml:
        source = args.quran_xml.read_bytes()
        if hashlib.sha256(source).hexdigest() != manifest["quran_xml_sha256"]:
            parser.error("reference XML fingerprint differs; verify source/version before replacing audit reference")
        tree = ET.fromstring(source)
        verses = {(int(s.get("index")), int(a.get("index"))): a.get("text")
                  for s in tree.findall("sura") for a in s.findall("aya")}
        if len(verses) != 6236:
            parser.error("incomplete reference XML")
        short_passages = json.loads((ROOT / "data/dhikr-verse-manifest.json").read_text(encoding="utf-8"))
        for passage in short_passages:
            if passage["basmala"] != verses[1, 1] or any(
                    part["text"] != verses[passage["sura"], part["verse"]] for part in passage["verses"]):
                parser.error("verse display boundaries differ from canonical Quran: " + passage["id"])
    counts, errors = audit(entries, manifest, verses)
    expected_ids = {row["id"] for row in manifest["entries"]
                    if args.snapshot or row["status"] == "disetujui"}
    if {row["id"] for row in entries} != expected_ids:
        errors.append("entry set differs from audited " + ("snapshot" if args.snapshot else "published seeds"))
    print(json.dumps({**counts, "canonical_comparison": verses is not None, "errors": errors}, ensure_ascii=True))
    return bool(errors)

if __name__ == "__main__":
    sys.exit(main())

#!/usr/bin/env python3
"""
Transliterator Arab -> Latin untuk korpus DOA-AI.
Dua standar (keputusan permanen 2026-10-13):
  - kemenag : SKB 158/1987 (untuk field `transliterasi`)
  - alalc   : ALA-LC Romanization (untuk field `transliterasi_en`)

Pemakaian:
  python3 scripts/transliterasi.py --standar kemenag "بِسْمِ اللَّهِ"
  python3 scripts/transliterasi.py --standar alalc --file /tmp/masuk.txt

Hanya membaca teks Arab berharakat; tanda waqaf Qur'an diabaikan.
"""

import argparse
import re
import sys

# ---------------- Peta konsonan: (kemenag, alalc) ----------------
KONSONAN = {
    'ب': ('b', 'b'),
    'ت': ('t', 't'),
    'ث': ('ts', 'th'),
    'ج': ('j', 'j'),
    'ح': ('h', 'ḥ'),
    'خ': ('kh', 'kh'),
    'د': ('d', 'd'),
    'ذ': ('dz', 'dh'),
    'ر': ('r', 'r'),
    'ز': ('z', 'z'),
    'س': ('s', 's'),
    'ش': ('sy', 'sh'),
    'ص': ('sh', 'ṣ'),
    'ض': ('dl', 'ḍ'),
    'ط': ('th', 'ṭ'),
    'ظ': ('zh', 'ẓ'),
    'ع': ("'", 'ʿ'),
    'غ': ('gh', 'gh'),
    'ف': ('f', 'f'),
    'ق': ('q', 'q'),
    'ك': ('k', 'k'),
    'ل': ('l', 'l'),
    'م': ('m', 'm'),
    'ن': ('n', 'n'),
    'ه': ('h', 'h'),
    'و': ('w', 'w'),
    'ي': ('y', 'y'),
    'ة': ('h', 'h'),   # ta marbuta; jadi 't' bila idafah (ditangani khusus)
    'ء': ("'", 'ʾ'),
}

SYAMSIYAH = set('تثدذرزسشصضطظلن')
QAMARIYAH = set('ابجحخعغفقكمهويءة')

VOKAL_PANJANG = {
    'kemenag': {'a': 'â', 'i': 'î', 'u': 'û'},
    'alalc': {'a': 'ā', 'i': 'ī', 'u': 'ū'},
}
DIFTONG = {
    'kemenag': {'ai': 'ai', 'au': 'au'},
    'alalc': {'ai': 'ay', 'au': 'aw'},
}

# Tanda waqaf / hiasan Qur'an: abaikan total
ABAIKAN = set('ۖۗۙۚ۞۟۠ۢۤۥۦ۪ۭۧۛۜ')

# Harakat
FATHAH, DAMMAH, KASRAH = 'َ', 'ُ', 'ِ'
FATHATAN, DAMMATAN, KASRATAN = 'ً', 'ٌ', 'ٍ'
SUKUN, SYADDAH = 'ْ', 'ّ'
MADDAH, HAMZAH_ATAS = 'ٓ', 'ٔ'
SUPER_ALEF = 'ٰ'
WASLA = 'ٱ'
TATWIL = 'ـ'

DIACRITICS = set('ًٌٍَُِّْٰٓٔ')


def normalisasi(teks):
    out = []
    for c in teks:
        if c in ABAIKAN or c == TATWIL:
            continue
        out.append(c)
    s = ''.join(out)
    # ligatur Allah
    s = s.replace('ﷲ', 'الله')
    # Kanonisasi urutan diakritik: vokal + syaddah -> syaddah + vokal
    s = re.sub(r'([ًٌٍَُِ])(ّ)', r'\2\1', s)
    # Instruksi pengulangan dalam kurung -> (Nx), bukan ditransliterasi
    # mis. (عَشر مَرَّات) -> (10x)
    s = _konversi_instruksi(s)
    # Angka Arab-Indik dalam kurung (nomor ayat) -> angka Latin: (١) -> (1)
    s = re.sub(r'\(([٠-٩]+)\)', lambda m: '(' + ''.join(str('٠١٢٣٤٥٦٧٨٩'.index(c)) for c in m.group(1)) + ')', s)
    return s


# Kata bilangan Arab -> angka (untuk instruksi pengulangan)
BILANGAN = {
    'واحد': 1, 'واحدة': 1, 'إحدى': 1,
    'اثنان': 2, 'اثنين': 2, 'اثنتان': 2, 'اثنتين': 2,
    'ثلاث': 3, 'ثلاثة': 3,
    'أربع': 4, 'أربعة': 4,
    'خمس': 5, 'خمسة': 5,
    'ست': 6, 'ستة': 6,
    'سبع': 7, 'سبعة': 7,
    'ثمان': 8, 'ثمانية': 8,
    'تسع': 9, 'تسعة': 9,
    'عشر': 10, 'عشرة': 10, 'عَشر': 10,
    'مائة': 100, 'مئة': 100,
    'ألف': 1000,
}

def _konversi_instruksi(s):
    """Ubah (kata-bilangan + مرة/مرات) dalam kurung menjadi (Nx)."""
    def ganti(m):
        isi = m.group(1)
        # bersihkan harakat untuk pencocokan
        bersih = re.sub(r'[ًٌٍَُِّْٰٓٔ]', '', isi).strip()
        for kata, angka in BILANGAN.items():
            kata_bersih = re.sub(r'[ًٌٍَُِّْٰٓٔ]', '', kata)
            if kata_bersih in bersih and 'مر' in bersih:
                return f'({angka}x)'
        return m.group(0)  # tidak dikenali: biarkan
    return re.sub(r'\(([^)]*)\)', ganti, s)


def tokenize(kata):
    """Pecah kata jadi list (huruf, set diakritik)."""
    toks = []
    for c in kata:
        if c in DIACRITICS or c == WASLA and False:
            if toks:
                toks[-1][1].add(c)
            # diakritik tanpa huruf sebelumnya: abaikan
        elif c == WASLA:
            toks.append(['ا', {'wasla'}])
        else:
            toks.append([c, set()])
            # cek: apakah c sebenarnya diakritik yang lolos?
    # pindahkan diakritik yang menempel setelah huruf ke token huruf tsb.
    # (sudah ditangani di atas karena diakritik selalu mengikuti huruf)
    return [(b, d) for b, d in toks]


def _vokal(d):
    if FATHATAN in d:
        return 'an'
    if DAMMATAN in d:
        return 'un'
    if KASRATAN in d:
        return 'in'
    if FATHAH in d:
        return 'a'
    if DAMMAH in d:
        return 'u'
    if KASRAH in d:
        return 'i'
    return ''


class Transliterator:
    def __init__(self, standar):
        assert standar in ('kemenag', 'alalc')
        self.s = standar
        self.panjang = VOKAL_PANJANG[standar]
        self.diftong = DIFTONG[standar]

    def K(self, huruf):
        """Ambil padanan konsonan sesuai standar."""
        return KONSONAN[huruf][0 if self.s == 'kemenag' else 1]

    def hamzah(self, awal_kata):
        if self.s == 'kemenag':
            return "'"
        return '' if awal_kata else 'ʾ'

    def kata(self, kata):
        if not kata:
            return ''
        # Kata khusus: Allah dan turunannya
        khusus = self._kata_khusus(kata)
        if khusus is not None:
            return khusus
        toks = tokenize(kata)
        return self._badan(toks, awal=True)

    def _kata_khusus(self, kata):
        # الله / لله / بالله / تالله / والله — sederhanakan pola umum
        # Catatan: لِلَّهِ = لِ + لَّهِ (satu lam + syaddah).
        # Pola ditulis dengan escape eksplisit agar urutan diakritik kanonis.
        LAM, SYADDAH = 'ل', 'ّ'
        FATHAH, KASRAH, DAMMAH = 'َ', 'ِ', 'ُ'
        WASLA = 'ٱ'
        ALEF = '(?:ٱ|ا)?'
        # اللَّهُمَّ (vocative) -> allâhumma / allāhumma
        if re.fullmatch(f'{ALEF}{LAM}{LAM}{SYADDAH}{FATHAH}ه{DAMMAH}م{SYADDAH}{FATHAH}', kata):
            return 'all' + ('āhumma' if self.s == 'alalc' else 'âhumma')
        # inti: اللَّهِ / اللَّهُ / اللَّهَ (dengan/tanpa wasla) atau لَّهِ/لَّهُ/لَّهَ
        inti_lafaz = (
            f'{ALEF}{LAM}{LAM}{SYADDAH}{FATHAH}ه{KASRAH}'
            f'|{ALEF}{LAM}{LAM}{SYADDAH}{FATHAH}ه{DAMMAH}'
            f'|{ALEF}{LAM}{LAM}{SYADDAH}{FATHAH}ه{FATHAH}'
            f'|{LAM}{SYADDAH}{FATHAH}ه{KASRAH}'
            f'|{LAM}{SYADDAH}{FATHAH}ه{DAMMAH}'
            f'|{LAM}{SYADDAH}{FATHAH}ه{FATHAH}'
        )
        prefiks = f'(ب{KASRAH}|ل{KASRAH}|ل{FATHAH}|و{FATHAH}|ت{FATHAH}|ف{FATHAH})?'
        m = re.fullmatch(prefiks + f'({inti_lafaz})', kata)
        if not m:
            # tanpa harakat lengkap pun kenali
            bersih = re.sub(r'[ًٌٍَُِّْٰٓٔٱ]', '', kata)
            if bersih in ('الله', 'لله', 'بالله', 'والله', 'تالله', 'فلله'):
                kata = bersih  # fallback kasar
            else:
                return None
            m = re.fullmatch(r'(بِ|لِ|لَ|وَ|تَ|فَ)?(الله|لله)', kata)
            if not m:
                return None
        depan, inti = m.group(1) or '', m.group(2)
        # vokal akhir inti menentukan -a/-i/-u
        akhir = 'ah'
        if 'ِ' in kata:
            akhir = 'ahi'
        elif 'ُ' in kata:
            akhir = 'ahu'
        elif 'َ' in kata:
            akhir = 'aha'
        # inti 'للَّهِ' (tanpa alef, mis. dalam لِلَّهِ) -> 'llāhi'; 'اللَّهِ' -> 'Allāhi'
        tanpa_alef = inti.lstrip('ٱ').startswith('ل')
        dasar = 'll' if tanpa_alef else 'All'
        pjg = 'ā' if self.s == 'alalc' else 'â'
        lafaz = dasar + pjg + 'h'
        if akhir == 'ahi':
            lafaz = dasar + pjg + 'hi'
        elif akhir == 'ahu':
            lafaz = dasar + pjg + 'hu'
        elif akhir == 'aha':
            lafaz = dasar + pjg + 'ha'
        # prefiks
        pref = ''
        if depan:
            d = depan.replace('ِ', '').replace('َ', '')
            if d == 'ب':
                pref = 'bi'
            elif d in ('ل',):
                # li- / la- tergantung harakat
                pref = 'li' if 'ِ' in (m.group(1) or '') else 'la'
            elif d == 'وَ':
                pref = 'wa'
            elif d == 'ت':
                pref = 'ta'
            elif d == 'ف':
                pref = 'fa'
        return pref + lafaz if pref else lafaz

    def _badan(self, toks, awal):
        out = []
        i = 0
        n = len(toks)
        vokal_terakhir = ''  # vokal pendek terakhir yang diemisikan ('a'/'i'/'u')
        tahan_ganda = False  # asimilasi ال syamsiyah: tahan penggandaan syaddah

        def em(v):
            out.append(v)

        # ---- Deteksi ال di awal kata ----
        # Syamsiyah: tulis a + konsonan + '-', lalu konsonan hurufnya tunggal
        # (syaddah ditahan karena penggandaan sudah terwakili).
        # Qamariyah: tulis al-.
        if n >= 2 and toks[0][0] == 'ا' and toks[1][0] == 'ل':
            if n >= 3 and toks[2][0] in SYAMSIYAH and toks[2][0] in KONSONAN:
                em('a' + self.K(toks[2][0]) + '-')
                tahan_ganda = True
            else:
                em('al-')
            i = 2
            awal = False
        elif (n >= 2 and toks[0][0] == 'ا' and toks[0][1] == {'wasla'}
                and toks[1][0] == 'ل'):
            if n >= 3 and toks[2][0] in SYAMSIYAH and toks[2][0] in KONSONAN:
                em('a' + self.K(toks[2][0]) + '-')
                tahan_ganda = True
            else:
                em('al-')
            i = 2
            awal = False

        while i < n:
            b, d = toks[i]
            syaddah = SYADDAH in d

            # ---- alef ----
            if b == 'ا':
                if MADDAH in d or b == 'آ':
                    em('ā' if self.s == 'alalc' else 'â')
                    vokal_terakhir = ''
                elif 'wasla' in d:
                    pass  # silent
                else:
                    # mater: panjangkan vokal sebelumnya bila cocok
                    if vokal_terakhir == 'a':
                        # ganti emisian terakhir 'a' -> panjang
                        if out and out[-1] == 'a':
                            out[-1] = self.panjang['a']
                        elif out and out[-1] == 'an':
                            out[-1] = 'ān' if self.s == 'alalc' else 'ân'
                        vokal_terakhir = ''
                    elif i == 0 and awal:
                        em(self.hamzah(True) + 'a')
                        vokal_terakhir = 'a'
                    # selain itu silent
                i += 1
                continue

            # ---- alef maqsura ----
            if b == 'ى':
                # panjangkan 'a' sebelumnya bila ada, bukan tambah baru
                if vokal_terakhir == 'a' and out and out[-1] == 'a':
                    out[-1] = self.panjang['a']
                else:
                    em(self.panjang['a'])
                vokal_terakhir = ''
                i += 1
                continue

            # ---- superscript alef ----
            if b == SUPER_ALEF:
                if vokal_terakhir == 'a' and out and out[-1] == 'a':
                    out[-1] = self.panjang['a']
                else:
                    em(self.panjang['a'])
                vokal_terakhir = ''
                i += 1
                continue

            # ---- hamzah di atas/bawah alef ----
            if b in ('أ', 'إ', 'آ'):
                if b == 'آ':
                    em('ā' if self.s == 'alalc' else 'â')
                elif b == 'أ':
                    em(self.hamzah(i == 0 and awal) + 'a')
                else:
                    em(self.hamzah(i == 0 and awal) + 'i')
                vokal_terakhir = 'a' if b != 'إ' else 'i'
                i += 1
                continue
            if b in ('ؤ', 'ئ'):
                em(self.hamzah(False))
                # vokal mengikuti harakatnya
                v = _vokal(d)
                if v in ('a', 'i', 'u'):
                    em(v)
                    vokal_terakhir = v
                i += 1
                continue
            if b == 'ء':
                em(self.hamzah(i == 0 and awal))
                v = _vokal(d)
                if v in ('a', 'i', 'u', 'an', 'un', 'in'):
                    em(v)
                    vokal_terakhir = v[0]
                i += 1
                continue

            # ---- waw / ya: mater, diftong, atau konsonan ----
            if b in ('و', 'ي'):
                # و di awal kata tanpa harakat = konjungsi وَ (wa-)
                if b == 'و' and i == 0 and awal and not d:
                    em('wa')
                    vokal_terakhir = 'a'
                    i += 1
                    continue
                sukun = SUKUN in d or not _vokal(d)
                # diftong: fathah + sukun
                if sukun and vokal_terakhir == 'a':
                    if out and out[-1] == 'a':
                        out[-1] = self.diftong['ai' if b == 'ي' else 'au']
                    vokal_terakhir = ''
                    i += 1
                    continue
                # vokal panjang: kasrah+ya, dammah+waw
                if sukun and ((b == 'ي' and vokal_terakhir == 'i') or (b == 'و' and vokal_terakhir == 'u')):
                    if out:
                        out[-1] = self.panjang[vokal_terakhir]
                    vokal_terakhir = ''
                    i += 1
                    continue
                # konsonan biasa
                kons = self.K(b)
                if syaddah:
                    kons = kons + kons
                em(kons)
                v = _vokal(d)
                if v:
                    em(v)
                    vokal_terakhir = v[0] if v[0] in 'aiu' else ''
                else:
                    vokal_terakhir = ''
                i += 1
                continue

            # ---- ta marbuta ----
            if b == 'ة':
                # bertanwin -> 't'; di akhir kata (waqf) -> 'h'; idafah -> 't'
                ada_tanwin = bool({FATHATAN, DAMMATAN, KASRATAN} & d)
                em('t' if (ada_tanwin or self._idafah(toks, i)) else 'h')
                v = _vokal(d)
                if v:
                    em(v)
                vokal_terakhir = ''
                i += 1
                continue

            # ---- konsonan biasa ----
            if b in KONSONAN:
                kons = self.K(b)
                if syaddah and not tahan_ganda:
                    kons = kons + kons
                tahan_ganda = False
                em(kons)
                v = _vokal(d)
                if v:
                    em(v)
                    vokal_terakhir = v[0] if v[0] in 'aiu' else ''
                else:
                    vokal_terakhir = ''
                i += 1
                continue

            # ---- tidak dikenal: lewati ----
            i += 1

        return ''.join(out)

    def _idafah(self, toks, i):
        # ta marbuta jadi 't' bila BUKAN di akhir kata (ada huruf sesudahnya)
        return i < len(toks) - 1

    def kalimat(self, teks):
        teks = normalisasi(teks)
        # pecah per kata, pertahankan spasi & tanda baca
        bagian = re.split(r'(\s+|[،.,;:!?()«»"“”\-–—/\\|])', teks)
        out = []
        for bg in bagian:
            if not bg:
                continue
            if bg == '،':
                out.append(',')  # koma Arab -> koma Latin
            elif re.fullmatch(r'\s+|[.,;:!?()«»"“”\-–—/\\|]', bg):
                out.append(bg)
            elif re.search(r'[\u0600-\u06FF]', bg):
                out.append(self.kata(bg))
            else:
                out.append(bg)  # angka dsb: biarkan
        hasil = ''.join(out)
        # rapikan spasi sebelum tanda baca Latin & spasi ganda
        hasil = re.sub(r'\s+([,.;:!?])', r'\1', hasil)
        hasil = re.sub(r'[ \t]{2,}', ' ', hasil)
        return hasil.strip()


def main():
    ap = argparse.ArgumentParser(description='Transliterasi Arab -> Latin (kemenag / alalc).')
    ap.add_argument('--standar', choices=['kemenag', 'alalc'], required=True)
    ap.add_argument('teks', nargs='?', help='teks Arab langsung')
    ap.add_argument('--file', help='baca dari file (satu teks per baris)')
    a = ap.parse_args()
    tr = Transliterator(a.standar)
    if a.file:
        for baris in open(a.file, encoding='utf-8'):
            baris = baris.rstrip('\n')
            if baris.strip():
                print(tr.kalimat(baris))
    elif a.teks:
        print(tr.kalimat(a.teks))
    else:
        for baris in sys.stdin:
            baris = baris.rstrip('\n')
            if baris.strip():
                print(tr.kalimat(baris))


if __name__ == '__main__':
    main()

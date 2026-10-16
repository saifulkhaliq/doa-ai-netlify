"""Regression checks for distinctions that an Arabic search normalizer must not erase."""
import importlib.util
from pathlib import Path
import unittest

spec = importlib.util.spec_from_file_location("arabic_audit", Path(__file__).resolve().parents[1] / "scripts/audit-arabic.py")
audit = importlib.util.module_from_spec(spec)
spec.loader.exec_module(audit)

class QuranTextComparison(unittest.TestCase):
    def test_tatweel_and_spacing_are_presentation_only(self):
        self.assertTrue(audit.quran_match("وَلَا  ئَُودُهُۥ\nحِفْظُهُمَا", audit.tokens("وَلَا يَـُٔودُهُۥ حِفْظُهُمَا")))

    def test_imlai_hamza_is_not_silently_equated(self):
        self.assertFalse(audit.quran_match("يَؤُودُهُ", audit.tokens("يَـُٔودُهُۥ")))

    def test_missing_vowel_and_quran_sign_fail(self):
        for changed in ("ئَودهُۥ", "ئَُودُهُ"):
            self.assertFalse(audit.quran_match(changed, audit.tokens("يَـُٔودُهُۥ")))

    def test_editorial_omissions_preserve_word_order(self):
        reference = audit.tokens("قَالَ رَبِّ ٱشْرَحْ لِى صَدْرِى")
        self.assertTrue(audit.quran_match("... رَبِّ ٱشْرَحْ ... صَدْرِى", reference))
        self.assertFalse(audit.quran_match("صَدْرِى ... رَبِّ", reference))

    def test_substrings_are_not_complete_words(self):
        self.assertFalse(audit.quran_match("رَبِّ", audit.tokens("بِرَبِّ")))

if __name__ == "__main__":
    unittest.main()

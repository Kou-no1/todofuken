#!/usr/bin/env python3
"""Unit checks for cumulative candidate selection; no writes or network."""
import copy
import importlib.util
import pathlib
import unittest

spec = importlib.util.spec_from_file_location("import_prepared_atlas", pathlib.Path(__file__).with_name("import-prepared-atlas.py"))
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)

def artwork(aid):
    return {"id": aid, "sourceUrl": "https://example.org/", "originalSha256": "a" * 64,
            "thumb": {"sha256": "b" * 64}, "detail": {"sha256": "c" * 64}}

class TestPreparedImport(unittest.TestCase):
    def setUp(self):
        self.a, self.b = artwork("prefecture-ibaraki"), artwork("prefecture-tochigi")
        self.prepared = {m["id"]: {**copy.deepcopy(m), "status": "prepared-candidate", "registered": False} for m in (self.a,self.b)}

    def test_two_new(self):
        self.assertEqual(mod.select_candidates([self.a,self.b], [], self.prepared), ([self.a["id"],self.b["id"]], []))

    def test_skip_same(self):
        self.assertEqual(mod.select_candidates([self.a,self.b], [self.a], self.prepared), ([self.b["id"]], [self.a["id"]]))
        self.assertEqual(mod.select_candidates([self.a,self.b], [self.a,self.b], self.prepared), ([], [self.a["id"],self.b["id"]]))

    def test_conflict(self):
        different = copy.deepcopy(self.a)
        different["detail"]["sha256"] = "d"*64
        with self.assertRaises(ValueError):
            mod.select_candidates([self.a,self.b], [different], self.prepared)

    def test_missing_or_mismatched_prepared(self):
        with self.assertRaises(ValueError):
            mod.select_candidates([self.b], [], {})
        different = copy.deepcopy(self.b)
        different["originalSha256"] = "e"*64
        with self.assertRaises(ValueError):
            mod.select_candidates([different], [], self.prepared)

if __name__ == "__main__":
    unittest.main()

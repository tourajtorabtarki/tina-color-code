# Results (stage 1)

| Language | Status | Original bytes | Tina bytes | Tests (Orig/Tina) | Median wall ms incl. startup (Orig/Tina) |
|---|---|---:|---:|---|---|
| Assembly | TESTED | 1382 | 1699 | PASS/PASS | 0.925/0.863 |
| C | TESTED | 574 | 1059 | PASS/PASS | 0.958/1.106 |
| SQL | TESTED | 425 | 742 | PASS/PASS | 3.727/3.674 |
| C++ | TESTED | 607 | 936 | PASS/PASS | 1.785/1.882 |
| Perl | TESTED | 425 | 857 | PASS/PASS | 5.431/5.445 |
| Python | TESTED | 364 | 788 | PASS/PASS | 26.917/27.796 |
| Java | TESTED | 655 | 1016 | PASS/PASS | 58.799/53.457 |
| JavaScript | TESTED | 415 | 830 | PASS/PASS | 95.169/84.901 |
| Rust | TESTED | 561 | 947 | PASS/PASS | 1.232/1.174 |

Method: `tests/run_tests.py` builds/runs each version 15 times, compares exact stdout to the expected output, reports median wall time including process startup. Memory, human readability and AI navigation accuracy: UNKNOWN (not measured). Tina source is larger than Original at this stage; no size or speed superiority claimed.

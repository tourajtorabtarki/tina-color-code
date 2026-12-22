# Results — measured 2026-12-22

| Project | Language | Original bytes | Tina bytes | Tests Orig/Tina | Median wall ms incl. startup Orig/Tina |
|---|---|---:|---:|---|---|
| Tina AI Structure | TypeScript | 392 | 756 | PASS/PASS | 137.613 / 133.787 |
| Tina AI Brain | Python | 373 | 743 | PASS/PASS | 25.786 / 26.404 |
| Tina AI Vision | JavaScript | 382 | 707 | PASS/PASS | 85.466 / 83.097 |
| Tina AI Engine | Rust | 468 | 775 | PASS/PASS | 1.384 / 1.39 |
| Tina AI Core | C++ | 573 | 929 | PASS/PASS | 1.896 / 1.885 |

Honest limits: Tina versions are currently **larger** (color/ID markers + structure); smaller size is a target, not a result. Wall times include process startup and prove no speed advantage. Memory, human readability, and AI navigation accuracy: **UNKNOWN** (not measured). No project is INDEPENDENTLY VERIFIED yet. TypeScript ran via Node type-stripping (erasable syntax only), not tsc.

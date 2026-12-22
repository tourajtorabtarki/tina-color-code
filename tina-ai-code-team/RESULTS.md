# Tina World Systems

# Results — measured 2026-12-22

| Project | Language | Original bytes | Tina bytes | Tests Orig/Tina | Median wall ms incl. startup Orig/Tina |
|---|---|---:|---:|---|---|
| Tina AI Structure | TypeScript | 414 | 778 | PASS/PASS | 134.854 / 138.973 |
| Tina AI Brain | Python | 394 | 764 | PASS/PASS | 28.362 / 26.779 |
| Tina AI Vision | JavaScript | 404 | 729 | PASS/PASS | 87.894 / 83.96 |
| Tina AI Engine | Rust | 490 | 797 | PASS/PASS | 1.292 / 1.412 |
| Tina AI Core | C++ | 595 | 951 | PASS/PASS | 1.965 / 1.968 |

Honest limits: Tina versions are currently **larger** (color/ID markers + structure); smaller size is a target, not a result. Wall times include process startup and prove no speed advantage. Memory, human readability, and AI navigation accuracy: **UNKNOWN** (not measured). No project is INDEPENDENTLY VERIFIED yet. TypeScript ran via Node type-stripping (erasable syntax only), not tsc.

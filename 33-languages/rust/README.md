# Rust — Original vs Tina

Same small program in both folders: count, sum, min, max and even-count of `[3, 1, 4, 1, 5]`.
Expected output in both versions:

```
count=5
sum=14
min=1
max=5
even=1
```

- `original/` — standard implementation, unchanged style.
- `tina/` — same algorithm and output, split into fixed-color parts with stable IDs
  (yellow `elm_data`, green `elm_calc`, blue `elm_display`); see `tina/manifest.json`.
- Environment used for the recorded test: rustc 1.100.1.
- Run: `rustc -O -o /tmp/a original/main.rs && /tmp/a  (same for tina/)`
- Shared test for all built languages: `python3 ../tests/run_tests.py`

# Perl — Original vs Tina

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
- Environment used for the recorded test: Perl 5.38.2.
- Run: `perl original/main.pl  /  perl tina/main.pl`
- Shared test for all built languages: `python3 ../tests/run_tests.py`

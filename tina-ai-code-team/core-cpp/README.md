# Tina World Systems

# Tina AI Core — C++

Core — power, organized.

Same program in two versions: `original/` (standard, unchanged) and `tina/` (same behavior, fixed color + stable ID per part + `manifest.json` for AI). Shared spec: count/sum/min/max/even of [3,1,4,1,5,9,2,6].

Run (swap `original` for `tina`):

```sh
g++ -O2 original/main.cpp -o /tmp/app && /tmp/app
```

Expected output:

```
count=8
sum=31
min=1
max=9
even=3
```

AI collaboration: find a part by its stable ID in `tina/manifest.json` (elm_data yellow, elm_calc green, elm_display blue), propose changes only in a test copy, run `../tests/run_tests.py`, report measured results. No AI may change the Original without permission.

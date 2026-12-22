# Tina 33 Languages — Original vs Tina (Stage 1)

33 programming languages, one small sample program, two versions per language:
**Original** (standard implementation) and **Tina** (same algorithm and output,
split into fixed-color parts with stable IDs for humans and AI).

Sample program: count, sum, min, max and even-count of `[3, 1, 4, 1, 5]`.
Expected output everywhere:

```
count=5
sum=14
min=1
max=5
even=1
```

Color law: yellow `elm_data` = input data, green `elm_calc` = calculation,
blue `elm_display` = display result. Color is an address; it never changes behavior.
Each Tina version carries a machine-readable `tina/manifest.json` mapping
color + stable ID + role + file + line range.

## Honest stage-1 status

- **9 of 33 languages built and tested** — the ones with a working
  compiler/interpreter in the stage-1 build environment.
- **24 languages NOT STARTED** — folder reserved with `STATUS.md`,
  no code claimed, because they could not be executed/tested here honestly.
- Tina sources are **larger** than Original in this stage (markers, structure,
  manifest). Smaller size is a target, not a result. No speed, memory,
  readability or AI-navigation superiority is claimed: memory, human readability
  and AI navigation accuracy are **UNKNOWN** (not measured).
- Wall times below are median process wall time including startup on one
  machine; they compare nothing across languages and prove no superiority.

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

Full registry (all 33): `registry.json` and `REGISTRY.md`. Machine-readable
results: `results.csv`. Run the shared test: `python3 tests/run_tests.py`
(missing tool for a language is reported BLOCKED, not PASS).

## خلاصهٔ فارسی

۳۳ زبان برنامه‌نویسی، یک برنامهٔ نمونهٔ کوچک، دو نسخه برای هر زبان:
نسخهٔ **Original** معمولی و نسخهٔ **Tina** با همان الگوریتم و خروجی،
تقسیم‌شده به قسمت‌های رنگی ثابت با شناسهٔ پایدار برای انسان و هوش مصنوعی:
زرد یعنی داده، سبز یعنی حساب، آبی یعنی نمایش نتیجه. رنگ یعنی نشانی.

در مرحلهٔ اول، 9 زبان ساخته و آزمایش شدند (آن‌هایی که در محیط ساخت
ابزار اجرایشان بود) و 24 زبان **شروع نشده‌اند** و صادقانه همین‌طور
ثبت شده‌اند؛ برایشان کدی ادعا نمی‌شود. نسخه‌های تینا در این مرحله بزرگ‌ترند،
نه کوچک‌تر؛ کوچکی هدف است، نه نتیجه. هیچ برتری سرعت، حافظه، خوانایی یا
دقت هوش مصنوعی ادعا نمی‌شود؛ این‌ها هنوز **UNKNOWN** هستند.

Tina World Systems — Reality decides.

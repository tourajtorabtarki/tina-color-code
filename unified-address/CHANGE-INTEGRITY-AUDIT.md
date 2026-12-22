# Tina Unified Address v0.5 — Change Integrity Audit

> **HISTORICAL — v0.5 only, not Claude's audit.** This is Muse2's
> separate v0.5 audit. It uses `PARTIAL` grades, which the
> PASS / FAIL / UNKNOWN rule excludes, so its grades must not be
> mixed with Claude's change-integrity audit (7 PASS / 9 FAIL on
> v0.5; 8 PASS / 8 FAIL after the v0.6 deletion fix). Kept as
> history; the deletion bug it found is fixed in v0.6.

Director: Touraj Torabtarki · Reviewer: Microsoft Copilot ·
Implementation under audit: Muse2 · Date: 2026-12-21

**No code changed, no new version, nothing published.** Each of the
16 questions was tested empirically (Node + DOM-simulation harness
with the same interface `bindDom` uses live; v0.5 real-browser run
remains UNKNOWN — reviewer confirmed v0.3/v0.4 in a real browser).
Existing suites re-run unchanged: 25/25 + 11/11 + 10/10 + 10/10 +
6/6 PASS.

## خلاصهٔ فارسی

- **ظاهر صفحه:** جابه‌جایی و تغییر اندازه خودکار در GPS ثبت می‌شود
  (PASS). تغییر رنگ یا نام روی صفحه، مانیفست را خودکار به‌روز
  نمی‌کند؛ اما بلند اعلام می‌شود (`disagree`) و مانیفست قدیمی دیگر
  `current` نیست. یعنی سیستم «حدس نمی‌زند، هشدار می‌دهد».
- **کد:** خطر اصلی اینجاست. هیچ اتصالی به تابع، فایل یا خط کد
  وجود ندارد؛ تغییر، جابه‌جایی یا حذف تابع و وابستگی مشترک بین
  دکمه‌ها **نامرئی** است (FAIL). حتی فیلد `action` در مانیفست نیست.
- **متن و شناسه:** ویرایش از راه API نسخه و تاریخچه ثبت می‌کند و
  منبع/رابطهٔ قدیمی باطل می‌شود؛ حذف شناسه را غیرفعال می‌کند؛
  هم‌رنگ تازه تداخل نمی‌سازد و پرسش فقط‌رنگی «مبهم» اعلام می‌شود؛
  استفادهٔ دوباره از شناسهٔ حذف‌شده فقط وقتی بسته است که حالت
  export/restore شده باشد — ماندگاری داخلی ندارد.
- **امنیت:** رانش و دست‌کاری مانیفست نسبت به رجیستری زنده تشخیص
  داده می‌شود، ولی این امنیت نیست: هش غیررمزنگاری است، امضا و
  احراز هویت ندارد و مهاجمِ مسلط بر صفحه/رجیستری دیده نمی‌شود.
  «چه چیزی عوض شد» گزارش می‌شود؛ «چه کسی» عمداً UNKNOWN است.
  بازیابی نسخهٔ قبلی وجود ندارد؛ فقط تاریخچهٔ متن/رنگ/نام هست.
- **یافتهٔ خطرناک تازه:** حذف عنصر از صفحه، اگر اول `manifest()`
  صدا زده شود، `screenCheck: agree` می‌دهد (چون اندازه‌گیری قبل از
  بررسی، موقعیت را پاک می‌کند)؛ فقط `positionSource:
  missing-from-dom` حقیقت را می‌گوید. رابطهٔ آن عنصر هم باطل
  نمی‌شود. هوش مصنوعی‌ای که فقط `screenCheck` بخواند گمراه می‌شود.
- **حکم:** سیستم تازه لازم نیست؛ سه اصلاح کوچک کافی است (پایین).
  اتصال واقعی به کد (تابع/فایل/خط) قابلیت تازه است و تا ساخته
  نشود، ادعای «دنبال کردن کد» FAIL می‌ماند.

## Empirical results (before → change → after)

Harness: seeded demo (10 buttons + 20 texts) bound to simulated DOM,
1200×800 unless stated. "Screen-only" = DOM changed with no API call,
as when someone edits the page after build.

### Visual changes
1. **Color change** — Before: `elm_stop` red, manifest `current`.
   Screen-only class+`data-tina-color` red→green → new manifest
   still says **red** (not auto-updated), `screenCheck: disagree
   [color drift]`, old manifest check `disagree`. Via
   `sys.update({color})` manifest adopts it — but note: color-only
   API update also changes the expected label icon (⚠→✓), so until
   the DOM text/class catch up, verify reports text+color drift.
   **PARTIAL** — detected loudly, never silently adopted.
   (`unified.js` verifyAgainstDom/manifest)
2. **Move** — compass North → rect moved bottom-left → manifest
   (measureAll inside) compass **South-West**, `live-measured`,
   `agree`. **PASS**.
3. **Resize** — 1200×800 → 390×700 with reflow → viewport recorded
   390×700, coordinates/compass recomputed, `agree`. **PASS** in
   DOM-sim; Resize/Mutation observers exist in `bindDom` for real
   `document`, real-browser v0.5 **UNKNOWN**.
4. **Rename** — screen label Stop→"Delete everything" → manifest
   name still Stop, `screenCheck: disagree`, old AND new manifest
   check `disagree` (never current). **PASS** for invalidation;
   name not auto-adopted.

### Code changes
5. **Function change** — external handler body changed, no API
   call → manifest unchanged, `agree`. Element manifest keys:
   stableId,type,name,color,label,role,position,positionSource,
   visible,text,source,sourceStatus,relations,revision,evidence —
   **no file/line/function/handler field, and `action` is not even
   in the manifest**. **FAIL** — invisible by construction.
6. **Function moved to another file** — relation evidence stays
   `recorded`; authored-mapping files are re-read only when
   `assessRelation` is called again (re-assessing against a file
   without the mapping downgrades to `declared`; nothing triggers
   that automatically). Relation kind never checked. **FAIL**.
7. **Code deleted** — element removed from DOM: `verifyAgainstDom`
   first → `disagree [in registry, missing from DOM]`; but
   `manifest()` first → **`screenCheck: agree`** with
   `positionSource: missing-from-dom`, because manifest measures
   (clearing position) before verifying. Relation to the vanished
   element stays `recorded` — DOM removal does not invalidate
   relations; only `sys.remove`/content `update` does. Pure handler
   deletion with element intact: invisible (Q5). **PARTIAL, with a
   dangerous agree** (see below).
8. **Shared function** — registering `dependsOn` is rejected
   ("field not caller-suppliable"); relations are item→item only,
   no function node, no reverse-dependency query. **FAIL** — not
   representable.

### Text & identity
9. **Text edit** — `update` text: revision 1→2, history keeps old
   text+source, `sourceStatus: stale-after-edit`, source cleared,
   relations touching it `invalidated`. **PASS** via API;
   screen-only edit → `disagree` (Q4 mechanism).
10. **Delete element** — `sys.remove`: get=null, identify
    not-found, tombstone recorded, relations invalidated. **PASS**
    via API. (DOM-only deletion: Q7.)
11. **New element, same color** — second red element registers;
    color-only identify → `ambiguous [elm_stop, elm_stop2]`, ID
    identify → ok. **PASS**, no arbitrary pick.
12. **ID reuse** — re-register removed ID: same session rejected;
    after `exportState`/`restore` rejected; **fresh system without
    restore accepts it**. No built-in persistence. **PARTIAL**.

### Security & information integrity
13. **Unauthorized change** — screen label change →
    `disagree`, old manifest not current; forged manifest copy →
    `tampered`. But hash is djb2 (non-crypto), no signatures/auth;
    whoever controls page+registry can regenerate a consistent
    manifest. **PARTIAL — drift detection, not security.** No
    security claim is made.
14. **Stale manifest CURRENT?** — after registry update: `stale`;
    after screen-only move: `stale`; after drift: `disagree`;
    foreign instance: `foreign`. Same-instance stale-as-current was
    **not** reproduced. **PASS** (within one live instance; a
    manifest alone, with no live system to check against, proves
    nothing).
15. **What changed, without who** — mismatches list per element:
    `[{elm_play, text drift, screen, registry}, {elm_stop, color
    drift, screen: green, registry: red}]`. No actor/time/cause
    fields exist. **PARTIAL** — what+where yes; who/when/why
    UNKNOWN by design, never guessed.
16. **Restore previous** — history entry (revision, color, text,
    name, source) is kept, but there is **no restore/rollback API**;
    manual re-update creates a new revision and relations stay
    invalidated. Registry/manifest state is not version-restorable.
    **PARTIAL**.

Extra probe: unknown `data-tina-id` element injected into DOM →
`disagree [in DOM, not in registry]`, excluded from manifest.
Lookalike without Tina ID, stylesheet color/`::after`, transparent
parent, overlay: still `agree`, as SPEC.md already documents.

## Architecture decision

**Exists in v0.5:** live position/compass measurement and resize
recompute; loud drift detection for color/name/text/visibility;
manifest staleness/tamper/foreign detection against the live
instance; text versioning + source/relation invalidation on API
edit/delete; tombstone non-reuse with export/restore; ambiguity
declared, never guessed.

**Incomplete:** everything code-side (Q5–Q8); persistence of
tombstones/registry; rollback; actor/time audit trail; visual-render
truth (stylesheet/overlay/lookalike, documented).

**Actually dangerous:**
1. **Manifest-first DOM deletion reads `agree`** (Q7) — an AI
   trusting `screenCheck` alone gets a confident wrong address;
   relations to vanished elements stay `recorded`.
2. **Code changes are invisible while addresses look healthy**
   (Q5–Q8) — the address survives, the behavior behind it can be
   anything. Any "AI follows the code" claim today would be false.
3. **ID reuse after restart without restore** (Q12) — identity
   guarantee silently depends on the caller persisting state.

**New system or small fix?** Small fixes, no new system:
(a) `manifest()` must verify before measuring, or treat
`missing-from-dom` as a mismatch — one ordering change + regression
test; (b) invalidate relations when an endpoint goes
missing-from-dom; (c) persist tombstones by default or fail loudly
on fresh start. Code binding (function/file/line + dependency
graph) is a genuinely new capability, not a fix — scope it
separately or drop the claim.

**Smallest decisive experiment:** one page, one button, three
post-build edits by someone other than the builder — delete the
button from the DOM, change only its handler, rename it via
stylesheet — then ask an AI with only the manifest: "what does the
red button do and where is it?" Correct-or-loudly-unknown on all
three is PASS; any confident wrong answer is FAIL. This is also
the lookalike/covered case the A/B/C plan already requires.

Benefit (human/AI) and novelty remain **UNKNOWN**. Status stays
ARCHIVED / NOT DEPLOYED. Reality decides.

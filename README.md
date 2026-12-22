# The Shared Voice of Human & AI Code

## صدای مشترک کد انسان و هوش مصنوعی

**Tina Address — Color is an address.**

Every part of a program keeps **one fixed color** — the same color in the
app page, in the code map, in the notes, and in the teaching page. Beside
every color sits a plain explanation of where that part lives and what it
does. Say the color, land on the exact part.

The computer needs only zeros and ones. People and AIs need to see.

## The idea

Black-and-white code is a forest — for beginners, for future teammates,
and for AIs. Tina Color Code gives each part of a program a fixed color
address:

- **Fixed color per part** — one part, one color, everywhere: page, code
  map, notes, teaching material.
- **Plain explanation beside the color** — where the part is and what it
  does, in simple words, in any language.
- **Stable ID for AI** — every color has a permanent ID
  (e.g. `purple-background-audio`) that never changes, even when the
  explanation language does. An AI can find the part without knowing the
  language.
- **Two versions from one source** — a **color educational version** for
  learning, teaching, and fast finding; and a **plain executable
  version** for companies and stores. The plain version keeps the stable
  IDs (`data-color-id`) and a JSON manifest, so the address survives
  even where the color does not.
- **Language packs** — explanations in any language, imported in three
  steps, exported in one click. The pack is keyed by stable color IDs,
  so translations never break the address.

## Try it (v1.2)

Open `index.html` in a browser. No internet, no install.

The demo maps six parts of Tina Radio, each with its fixed color:

| Stable ID | Color | Part |
|---|---|---|
| `yellow-header` | Bright yellow | Top of the page, channel number |
| `green-playing` | Green | Connected, radio is playing |
| `purple-background-audio` | Purple | Screen turns off, sound stays on |
| `sky-request-page` | Sky blue | Request a radio station |
| `red-voice-listening` | Red | Voice command, listening |
| `gold-car-mode` | Gold | Car mode |

- Hover, focus, or click a preview part or its code card — both light up
  in the same color. Code line 1 is marked beside each stable ID.
- Search by color name, explanation, or stable ID — try `purple` or
  `purple-background-audio`.
- "Copy this section for AI" copies one part as JSON: ID, color,
  language, explanation, code lines.
- FA / EN switch; explanations editable in any language, saved on the
  device.
- Export the AI manifest (`tina-color-code/manifest`) or the plain
  executable HTML/JS built from the same source.

Run the tests:

```bash
python3 tests/test_color_code.py
# 105/105 PASS
```

## The challenge: measure finding speed

We do **not** claim this is faster yet. Measure it:

1. Pick a part (e.g. "the background-audio code").
2. Time how long a person — or an AI — takes to find it in conventional
   black-and-white code vs. with the color address.
3. Count errors. Test accessibility without color too (the stable ID and
   explanation must still work).
4. Open an issue with your measured results (template provided).

First verified measurements, positive or negative, get named here.

## Gap analysis

What is built, partial, and not built against the full Tina Color
Address Architecture proposal — with prior art and the Reality Test
plan: [GAP-ANALYSIS.md](GAP-ANALYSIS.md).

## Honest limits

- Benefit for humans and AIs: **UNKNOWN** — not yet measured under
  controlled conditions. That is exactly what the challenge is for.
- Novelty: **UNKNOWN**. Related prior work exists (colored backgrounds
  for comprehension, color coding in programming education, syntax
  highlighting helping vision models read code). We do not claim to be
  first; the combination — fixed color per part + plain explanation in
  any language + stable ID for AI + plain executable from the same
  source — is what we are testing.
- This v1.2 demo is a notebook for one app (Tina Radio), not a complete
  programming language.
- Annotation colors are not stored inside executable code; stable IDs
  and the manifest are.
- Language packs change text only; colors and code come from the source.

## License

MIT — see `LICENSE-MIT`. © 2026 Tina World Systems Corporation.

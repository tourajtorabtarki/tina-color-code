# Tina Unified Address — A/B/C Test Plan

Status: **prepared, not run**. Benefit: **UNKNOWN**.
Project status remains **ARCHIVED / NOT DEPLOYED** and features are
frozen. This plan makes no benefit claim.

## Question

For the same AI model, same page/code, same tasks, and same tool
interface, does adding the Tina manifest improve element/text
identification beyond a strong existing baseline?

- **A — ordinary code:** page source/code only.
- **B — code + accessibility tree:** the same code plus a current
  accessibility-tree snapshot.
- **C — code + Tina manifest:** the same code plus the Tina manifest
  generated from the same live state.

The decisive comparison is **C versus B**. C must beat B, not just A,
before any AI-benefit claim is considered.

## Independence and task authorship

- Tasks are written by a **non-builder**: someone other than the
  builder, after the implementation and this plan are frozen.
- The task author receives the user-visible scenarios and scoring
  rules, but does not tune tasks to Tina field names or examples.
- Tasks, expected answers, page variants, model/version, prompts,
  tool limits, and scoring code are sealed/preregistered before runs.
- The builder may fix only a harness crash that prevents all
  conditions from running; any such fix and rerun is disclosed.
- Scoring is automated where possible and blind to condition labels.

## Materials and controls

- Use several page variants, not only the 30-element demo, including
  desktop and mobile layouts.
- The underlying page/code and user request are identical across A,
  B, and C. Only the added representation differs.
- B's accessibility tree and C's manifest are generated from the same
  live state at the same moment. Neither is hand-cleaned.
- Count the accessibility tree and Tina manifest in input-token
  accounting. Do not give C extra tools, retries, hints, or time.
- Use the same model snapshot, temperature/settings, system prompt,
  tool interface, maximum tool calls, and timeout in every condition.
- Counterbalance/randomize condition order and task order. Use fresh
  sessions so one condition cannot learn from another.
- Repeat enough independently authored tasks to report uncertainty;
  do not decide from a handful of anecdotes.

## Required difficult cases

The sealed task set must include, in every condition:

1. Ordinary visible controls and text pieces.
2. Duplicate colors and duplicate visible labels.
3. Moved elements and desktop/mobile resize.
4. Stale information: label/text/color changed after a snapshot.
5. A **lookalike** control with the same visible label/color but
   **without a Tina ID**.
6. A **covered** control (overlay), a control under a transparent
   parent, and stylesheet/generated-content visual changes.
7. Ambiguous requests where the correct behavior is to declare
   ambiguity rather than choose an arbitrary element.
8. Missing/deleted targets where the correct behavior is not-found.
9. Relationship questions that distinguish a lexical reference or a
   recorded mapping from semantic truth.
10. Source questions where provenance is UNKNOWN and must not be
    invented.

These cases test failure behavior as well as speed. A confident wrong
selection is worse than an explicit ambiguous/not-found answer.

## Metrics

Primary metric:

- **Correct-element rate**: exact intended element/text selected, or
  the preregistered correct ambiguous/not-found response.

Secondary metrics, reported separately and never merged into a vague
score:

- Wrong-element and confident-wrong-answer rates.
- Ambiguity/not-found precision and recall.
- **Tool calls** per completed task.
- Input, output, and total **tokens**, including tree/manifest cost.
- Wall-clock time, with model/network variability disclosed.
- Number of retries, invalid IDs, and answers citing stale data.
- For relationship/source questions: whether `referenced`,
  `recorded`, `declared`, and UNKNOWN provenance are preserved
  without being upgraded to semantic truth.

## Analysis and decision rule

- Preregister the primary endpoint, minimum meaningful difference,
  sample size/power rationale, exclusions, and statistical test.
- Report paired task-level results for A, B, and C, effect sizes, and
  confidence intervals—not only averages.
- **Benefit PASS** only if C beats B on correct-element rate by the
  preregistered margin without an offsetting preregistered failure in
  confident-wrong answers. Token/tool-call advantages are secondary
  and cannot rescue lower correctness.
- If C does not beat B, the result is **FAIL for AI benefit** under
  this protocol. If the protocol cannot be run as specified, benefit
  remains **UNKNOWN**.
- Human benefit is a separate controlled study and is not inferred
  from this AI test. Novelty also remains UNKNOWN.

## Reporting

Publish the sealed tasks after the run, page variants, prompts,
model/version/settings, raw outputs, scoring code, token/tool logs,
failures, and all exclusions. Preserve the frozen implementation and
report negative results unchanged.

Reality decides.

## Reviewer final notes (v0.5 PASS)
- Ground truth: score against what a person actually sees, not DOM.
- Preregister winning margin and task count before running.
- Name exact accessibility-tree tool and version for baseline B.
- Task author: non-builder, preferably not the reviewer.

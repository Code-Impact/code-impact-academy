# Week-page generator

A small Node script that generates the bootcamp's weekly lesson pages
from content files. All generated pages share one HTML/CSS template, so
content lives in data and the layout lives in code.

It builds two separate course parts:

| Target | Command | Content file | Writes to |
|--------|---------|--------------|-----------|
| Part 1 (weeks 5–12) | `node gen.js` (or `node gen.js part-1`) | `content.js` | `weeks/week-05.html` … `week-12.html` |
| Part 2 (weeks 13–20) | `node gen.js part-2` | `content-part2.js` | `part-2/weeks/week-13.html` … `week-20.html` |

## Scope: weeks 1–4 are hand-authored

Weeks **01–04** (`weeks/week-01.html` … `weeks/week-04.html`) are
**hand-authored** and are **not** produced by this generator. Do not
regenerate or overwrite them — this script never touches them.

The landing pages (`index.html` and `part-2/index.html`) are also
hand-authored.

## Source of truth

`content.js` is the source of truth for weeks 5–12, and
`content-part2.js` for weeks 13–20. To change any of those pages,
**edit the content file, re-run the generator for that part, and commit
the regenerated HTML** — do not hand-edit the generated `week-XX.html`
files, as your changes would be lost on the next run.

`gen.js` holds the shared template (HTML skeleton + CSS + rendering
logic) and the per-part settings (`TARGETS`: output folder, brand
subtitle, title suffix, footer). Edit the template only when you want to
change layout/styling for every generated page at once.

## How to run

```
cd tools/week-generator
node gen.js          # Part 1
node gen.js part-2   # Part 2
```

Requires Node (developed against v22, works on v20). Output paths are
resolved relative to the script location, so it works regardless of
where the repo is checked out.

On Windows, Git may show regenerated Part 1 files as modified even
when nothing changed (the generator writes LF line endings; the checkout
uses CRLF). `git diff` will be empty — run `git checkout -- weeks/` to
clear it.

## Per-week content shape

Each content file exports an array of week objects. Each object has:

- `num` — zero-padded week number as a string, e.g. `'05'`.
- `accent` — theme color: `'blue'`, `'purple'`, `'green'`, or `'amber'`.
- `phase` — the phase label, e.g. `'Build with AI'`.
- `title` — the week's title.
- `desc` — meta description (used in `<meta name="description">`).
- `time` — estimated time chip, e.g. `'≈ 3 hours'`.
- `ship` — the week's "ship" chip (HTML allowed).
- `lead` — the intro paragraph under the title (HTML allowed).
- `objectives` — array of HTML strings ("by the end of this week").
- `intro` — `{ cls, icon, html }` for the callout note under objectives
  (`cls` is a note modifier such as `''`, `'tip'`, or `'warn'`).
- `steps` — array of `{ id, toc, title, est, body }`. `id` is the
  anchor/section id, `toc` is the short label shown in the on-page table
  of contents, `title` is the section heading, `est` is the time
  estimate, and `body` is the section's HTML. Steps are numbered
  automatically and cycle through six accent styles.
- `done` — array of HTML strings for the "Definition of done" checklist.
- `demo` — array of HTML strings for the Friday demo list.
- `faqs` — array of `{ q, a }` for the "Common snags" accordion.
- `prev` — `{ href, label }` for the previous-page pager card.
- `next` — `{ href, label }` for the next-page pager card. Add
  `soon: true` to render it as a disabled "(soon)" card.

Content strings are embedded into a JS template literal, so avoid
literal backticks inside them, and write any literal `${` (for example
GitHub Actions expressions) as `\${`.

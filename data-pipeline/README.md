# yu-data (data pipeline)

Crawlers and parsers for Yaşar University academic data.

Two things live here:

1. **OBS Bologna catalog crawler** — fetches the current curriculum of every
   associate, bachelor, master, doctorate and proficiency in art program from the OBS Bologna information system
   (<https://obs.yasar.edu.tr/oibs/bologna/>) and emits one canonical, bilingual
   (TR + EN) catalog JSON plus a diagnostics report.
2. **Term course-list PDF parser** — converts the registrar's "AÇILACAK DERS
   LİSTESİ" PDF for any term (fall, spring or summer school, e.g.
   `2026-2027-GUZ-DONEMI-ACILAN-DERSLER.pdf`) into YuScheduler term JSON.

## Relationship to YuScheduler

This directory lives inside the [YuScheduler](../README.md) repository and feeds its web app: it crawls, parses, and exports normalized Yaşar University academic data into the scheduler's `static/data/`. All commands below are run from this `data-pipeline/` directory.

## Setup

```bash
uv sync
```

The term-PDF parser additionally needs `pdftotext` (poppler-utils) on `PATH`.

## Usage

```bash
# Crawl OBS and write dist/catalog/2026-2027.json + dist/reports/2026-2027-crawl-report.json
uv run yu-data crawl-obs --academic-year 2026-2027

# Quick dry run: one program per degree
uv run yu-data crawl-obs --limit-per-degree 1

# Parse a term PDF into ../static/data/terms/2026-2027_fall.json and add it to
# the top of ../static/data/terms/index.json (--no-manifest -o <path> for a preview)
uv run yu-data parse-term-pdf data/raw/2026-2027-GUZ-DONEMI-ACILAN-DERSLER.pdf \
    --term "2026-2027 Fall"

# Slim dist/catalog/<year>.json into the scheduler's static data
# (writes ../static/data/catalog/<year>.json by default)
uv run yu-data export-catalog --academic-year 2026-2027
```

## Course links and missing titles

From `data-pipeline/`, use the existing scheduler term and catalog files.
The browser pass uses the parent project's Playwright installation and a
visible Chromium window. Install Chromium with `pnpm exec playwright install
chromium` from the repository root if necessary.

```bash
uv run yu-data course-links ../static/data/terms/2026-2027_fall.json --dry-run
uv run yu-data course-links ../static/data/terms/2026-2027_fall.json
uv run yu-data export-catalog --academic-year 2026-2027 \
  --term-pdf data/raw/2026-2027-GUZ-DONEMI-ACILAN-DERSLER.pdf
```

The browser saves bilingual doctoral and art curricula plus one Turkish grid
per pending source program in `dist/obs/<year>/`. Both commands read this
cache. The browser stops on HTTP errors and saves each successful page.
Respect the server's Retry-After interval before resuming. Use `--offline`
with `course-links` to apply just the saved pages to the scheduler catalog.
Move the cache aside to refresh the same year's curricula.

OBS stores the course ID in the info control's `prolizOpenCourseDetails`
handler. The parser builds both detail links from that ID. Older grids without
an ID retain the program link. No per-course request is necessary.

The export starts from the full catalog. Repeat `--term-pdf` for each term
whose missing titles should be included. A previous year's translation is
reused only when the normalized course code and title match the PDF.
The export keeps the current program requirements unchanged.

### Alternative curricula

The year selector on an OBS program page exposes earlier curricula and
parallel tracks such as YU-COOP. Pass each program's `curSunit` followed by
the option values from `#cmbYillar`. For example, run the following commands
from this directory to recover the fall 2026 courses.

```bash
node src/yu_data/obs/alternatives.mjs dist/obs/2026-2027 \
  104:402845 401159:402844,402964 101:402835 401258:402834 \
  71:402938 72:402714 401216:402522 401109:402700
uv run yu-data export-catalog --academic-year 2026-2027 \
  --term-pdf data/raw/2026-2027-GUZ-DONEMI-ACILAN-DERSLER.pdf
```

The browser saves each selected grid separately in `dist/obs/<year>/alternatives/`.
Rerunning skips saved grids. The exporter only fills records missing both
credits and links. It requires matching code and title and skips conflicting
credit values. A matching empty course group can confirm credits. Only an
actual course row can supply the link. Shared courses use their centralized OBS
listing when available. Within each source the newest matching curriculum
takes priority. Ties with different IDs leave the link blank. Historical
credits reflect that curriculum and may differ from those assigned to a newer course with the same name.

## Crawl scope (v1)

The crawler reads **curriculum tables only** (`#grdBolognaDersler` on
`progCourses.aspx`): course codes, bilingual names, AKTS, and elective-group
structure. It stores only the curriculum OBS currently shows as selected.

Per-course detail pages (`progCourseDetails.aspx`) are **not** fetched, so
`instructors` / `coordinator` / `prerequisites` are left empty and courses are
keyed by course code. The
schema already reserves those fields for a later pass. The standalone elective
pseudo-program (`curUnit=98 & curSunit=401109`) is excluded and recorded in the
report.

## Output

- `dist/catalog/<year>.json` — `academic_year`, `generated_at`, `source`,
  `programs[]` (bilingual names, faculty, selected-curriculum metadata,
  `requirements[]` of either a course or an elective group with `options[]`),
  and a `courses{}` map keyed by course code.
- `dist/reports/<year>-crawl-report.json` — counts, skipped programs, parse
  warnings, missing translations, and duplicate course-code conflicts.

`export-catalog` then projects the catalog onto the slim schema YuScheduler
consumes — `courses{}` (bilingual `title`, `akts`, `obs` links) and `programs[]`
(`id`, `degree`, bilingual `name`/`faculty`, and the flat list of member
`courses`) — written to `../static/data/catalog/<year>.json`.

## Layout

```
src/yu_data/
  cli.py                 # `yu-data` entrypoint (crawl-obs, parse-term-pdf, export-catalog)
  obs/                   # OBS Bologna crawler (client, programs, curriculum, catalog)
  schedules/term_pdf.py
data/raw/                # source PDFs
dist/                    # generated catalog + reports (gitignored)
tests/fixtures/          # saved OBS HTML + a PDF-text fixture
```

## Tests

```bash
uv run pytest
```

Tests run fully offline against saved fixtures in `tests/fixtures/`.

## License

MIT License. See [LICENSE](LICENSE).

### Course credits from published curricula

`data/course-overrides.json` is keyed by academic year and normalized course
code. Each entry supplies a credit value and either a PDF URL or a program
page with `tr`, `en` URLs and a `year` to select. MRRP 2033 appears in the
2025–2026 program under third- and fourth-semester electives. The
exporter applies these after OBS and the term PDF. It fills only missing
fields on existing courses. The planner prefers an OBS link in either
language over a curriculum link.

For 2026–2027 the engineering and logistics entries come from the 2026
YU-COOP tables. INAR 4000 uses the 2025–2026 interior architecture curriculum
(page 2). Review the original tables before adding entries for another year.

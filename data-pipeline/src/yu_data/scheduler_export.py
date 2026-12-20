#!/usr/bin/env python3
"""Slim the OBS catalog down to what YuScheduler's UI needs.

The full ``dist/catalog/<year>.json`` is ~7 MB and curriculum-centric. The
scheduler only needs, per course, a bilingual title + AKTS + an OBS link, and,
per program, the set of course codes that belong to it (so the picker can be
filtered to one program). This module produces that slim view and writes it
straight into the scheduler's ``static/data/catalog/<year>.json`` (mirroring how
``schedules/term_pdf.py`` writes term JSON into ``static/data/terms/``).
"""

from __future__ import annotations

import argparse
import json
import subprocess
from collections import Counter
from pathlib import Path
from typing import Any

from .schedules.term_pdf import extract_text, TIMED_ROW_RE, UNTIMED_ROW_RE, TRAILING_TIME_RE
from .obs.links import doctoral_catalog, resolve_links, unit_of
from .obs.supplement import supplement
from .obs.text import normalize_ws


def _clean(text: Any) -> Any:
    """Collapse whitespace on string values; pass ``None``/non-strings through."""
    return normalize_ws(text) if isinstance(text, str) else text


def _localized(value: Any) -> dict[str, str | None]:
    """Return a ``{"tr", "en"}`` dict, tolerating missing/partial input.

    Whitespace is normalized here as a defensive net so re-running
    ``export-catalog`` against an already-crawled ``dist/`` catalog still emits
    canonical, single-spaced names/titles (the crawler also normalizes at parse
    time, but the full catalog it reads from may predate that).
    """
    source = value if isinstance(value, dict) else {}
    return {"tr": _clean(source.get("tr")), "en": _clean(source.get("en"))}


def _program_course_codes(program: dict) -> list[str]:
    """Flatten a program's requirements into a deduped, sorted code list.

    A requirement is either a plain course (``course_code``) or an elective
    group whose ``options[]`` each carry a ``course_code``.
    """
    codes: set[str] = set()
    for req in program.get("requirements", []):
        if not isinstance(req, dict):
            continue
        if req.get("type") == "course":
            code = req.get("course_code")
            if code:
                codes.add(code)
        elif req.get("type") == "group":
            for option in req.get("options", []):
                if isinstance(option, dict) and option.get("course_code"):
                    codes.add(option["course_code"])
    return sorted({normalize_ws(code) for code in codes})


# OBS occasionally returns the same English name for a program's thesis and
# non-thesis variants while the Turkish names still differ (e.g. "BİLİŞİM VE
# TEKNOLOJİ HUKUKU TÜRKÇE TEZLİ" vs "... TEZSİZ" both map to "INFORMATICS AND
# TECHNOLOGY LAW"). The scheduler's program picker shows ``name.en`` alone, so
# such a pair is indistinguishable. These tokens map the distinguishing Turkish
# words onto the "(Thesis/Language)" suffix OBS already attaches to the English
# names of most such pairs.
_THESIS_TOKENS = {"TEZSİZ": "Non-Thesis", "TEZLİ": "Thesis"}
_LANGUAGE_TOKENS = {"İNGİLİZCE": "English", "TÜRKÇE": "Turkish"}


def _en_disambiguator(name_tr: str | None) -> str | None:
    """Build an English "(Thesis/Language)" suffix from a Turkish program name.

    Catalog program names are uppercase, so the distinguishing words are matched
    as exact tokens (no casefolding, which would mangle the Turkish dotted/dotless
    i). Returns ``None`` when neither distinguishing word is present.
    """
    tokens = (name_tr or "").split()
    thesis = next((v for token, v in _THESIS_TOKENS.items() if token in tokens), None)
    language = next(
        (v for token, v in _LANGUAGE_TOKENS.items() if token in tokens), None
    )
    parts = [part for part in (thesis, language) if part]
    return f"({'/'.join(parts)})" if parts else None


def _disambiguate_en_names(programs: list[dict]) -> None:
    """Suffix duplicate English program names so the EN-only picker stays unambiguous.

    Programs are grouped by ``(degree, name.en)``; every member of a group that
    shares a non-empty English name gets a "(Thesis/Language)" suffix derived from
    its Turkish name. Mutates ``programs`` in place.
    """
    by_en: dict[tuple[Any, str], list[dict]] = {}
    for program in programs:
        name_en = program["name"]["en"]
        if name_en:
            by_en.setdefault((program["degree"], name_en), []).append(program)

    for (_degree, name_en), members in by_en.items():
        if len(members) < 2:
            continue
        for program in members:
            suffix = _en_disambiguator(program["name"]["tr"])
            if suffix:
                program["name"]["en"] = f"{name_en} {suffix}"


def normalized_courses(courses: dict) -> dict:
    """Match frontend whitespace rules without losing OBS data to duplicate keys."""
    result = {}
    for raw_code, course in courses.items():
        code = normalize_ws(raw_code)
        if code not in result:
            result[code] = course
            continue
        current = result[code]
        if current.get("akts") is None and course.get("akts") is not None:
            current["akts"] = course["akts"]
        for field in ("obs", "title"):
            for lang, value in (course.get(field) or {}).items():
                if value and not (current.get(field) or {}).get(lang):
                    current.setdefault(field, {})[lang] = value
    return result


def build_scheduler_catalog(catalog: dict) -> dict:
    """Project the full OBS catalog onto the slim scheduler schema."""
    courses = {
        code: {
            "title": _localized(course.get("title")),
            "akts": course.get("akts"),
            "obs": _localized(course.get("source_urls")),
        }
        for code, course in (catalog.get("courses") or {}).items()
    }

    programs = [
        {
            "id": program.get("id"),
            "degree": program.get("degree"),
            "name": _localized(program.get("name")),
            "faculty": _localized(program.get("faculty")),
            "courses": _program_course_codes(program),
        }
        for program in (catalog.get("programs") or [])
    ]
    _disambiguate_en_names(programs)

    return {
        "academic_year": catalog.get("academic_year"),
        "generated_at": catalog.get("generated_at"),
        "courses": normalized_courses(courses),
        "programs": programs,
    }


def write_json(path: Path, data: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(
        json.dumps(data, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )


def enrich(catalog: dict, cache: Path) -> None:
    courses = catalog["courses"] = normalized_courses(catalog["courses"])
    existing_ids = {p["id"] for p in catalog["programs"]}
    slim = build_scheduler_catalog(doctoral_catalog(cache, existing_ids))
    catalog["programs"].extend(slim["programs"])
    for code, course in slim["courses"].items():
        current = courses.get(code, {})
        if (current.get("akts") is None or current.get("curriculum")) and not any(
            (current.get("obs") or {}).values()
        ):
            courses[code] = course

    resolve_links(courses, cache)


def apply_overrides(catalog: dict, path: Path) -> None:
    """Only supplement existing records in the specified academic year."""
    if not path.is_file():
        return
    overrides = json.loads(path.read_text(encoding="utf-8"))
    for code, source in overrides.get(catalog.get("academic_year"), {}).items():
        course = catalog["courses"].get(normalize_ws(code))
        if course is None:
            continue
        if course.get("akts") is None:
            course["akts"] = source["akts"]
        if not any((course.get("obs") or {}).values()):
            course["curriculum"] = source["curriculum"]


def course_links(args: argparse.Namespace) -> int:
    year = args.term.stem.split("_")[0]
    path = args.term.parent.parent / "catalog" / f"{year}.json"
    catalog = json.loads(path.read_text(encoding="utf-8"))
    term = json.loads(args.term.read_text(encoding="utf-8"))
    courses = normalized_courses(catalog["courses"])
    codes = dict.fromkeys(normalize_ws(code) for code in term)
    units = Counter(unit for code in codes if (unit := unit_of(courses.get(code, {}))))
    print(f"{units.total()} pending courses across {len(units)} programs", flush=True)
    if args.dry_run:
        return 0
    cache = Path("dist/obs") / year
    cache.mkdir(parents=True, exist_ok=True)
    status = 0
    if not args.offline:
        result = subprocess.run([
            "node", str(Path(__file__).parent / "obs" / "browser.mjs"), str(cache),
            *(unit for unit, _ in units.most_common()),
        ])
        status = result.returncode
    enrich(catalog, cache)
    apply_overrides(catalog, Path("data/course-overrides.json"))
    tmp = path.with_suffix(".json.tmp")
    tmp.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    tmp.replace(path)
    return status


def add_titles(slim: dict, text: str, previous: dict) -> None:
    """Use a prior translation only when the registrar confirms code and title."""
    slim["courses"] = normalized_courses(slim["courses"])
    old = normalized_courses(previous.get("courses", {}))
    for line in text.splitlines():
        row = TIMED_ROW_RE.match(line) or UNTIMED_ROW_RE.match(line)
        if not row:
            continue
        code = f"{row['prefix']} {row['number']}"
        title = normalize_ws(row["title"])
        if code in slim["courses"] or not title or TRAILING_TIME_RE.search(title):
            continue
        names = _localized(old.get(code, {}).get("title"))
        if title not in names.values():
            # The PDF has no language column. Follow localizedTitle's convention
            # for untranslated text unless the spelling marks it as Turkish.
            turkish = any(char in title for char in "ÇĞİÖŞÜçğıöşü")
            names = {"tr": title, "en": None if turkish else title}
        slim["courses"][code] = {"title": names, "akts": None, "obs": _localized(None)}


def configure_parser(parser: argparse.ArgumentParser) -> None:
    """Register the export-catalog arguments on ``parser``."""
    parser.add_argument("--term-pdf", type=Path, action="append", default=[])
    parser.add_argument("--academic-year", default="2025-2026")
    parser.add_argument(
        "--catalog",
        type=Path,
        default=None,
        help="Full catalog JSON to read (default: dist/catalog/<year>.json).",
    )
    parser.add_argument(
        "-o",
        "--output",
        type=Path,
        default=None,
        help=(
            "Slim catalog output path "
            "(default: ../static/data/catalog/<year>.json)."
        ),
    )


def run(args: argparse.Namespace) -> int:
    year = args.academic_year
    # Anchor defaults to the working directory, not __file__: after a wheel
    # install __file__ lives under site-packages. Run from the repo root, the
    # cwd is data-pipeline/ and its parent is the scheduler repo root.
    cwd = Path.cwd()
    catalog_path = args.catalog or cwd / "dist" / "catalog" / f"{year}.json"
    output = args.output or cwd.parent / "static/data/catalog" / f"{year}.json"

    if not catalog_path.is_file():
        raise FileNotFoundError(
            f"Catalog not found: {catalog_path}. Run `yu-data crawl-obs` first."
        )

    catalog = json.loads(catalog_path.read_text(encoding="utf-8"))
    slim = build_scheduler_catalog(catalog)
    enrich(slim, cwd / "dist" / "obs" / year)
    if args.term_pdf:
        start = int(year.split("-")[0])
        prior = output.parent / f"{start - 1}-{start}.json"
        previous = json.loads(prior.read_text(encoding="utf-8")) if prior.is_file() else {}
        known = set(slim["courses"])
        for pdf in args.term_pdf:
            add_titles(slim, extract_text(pdf), previous)
        missing = {k: v for k, v in slim["courses"].items() if k not in known}
        supplement(missing, catalog["programs"], cwd / "dist" / "obs" / year)
    apply_overrides(slim, cwd / "data" / "course-overrides.json")
    write_json(output, slim)

    print(
        f"Wrote {len(slim['courses'])} courses and {len(slim['programs'])} "
        f"programs to {output}"
    )
    return 0


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Slim the OBS catalog into YuScheduler-compatible catalog JSON."
    )
    configure_parser(parser)
    return run(parser.parse_args(argv))


if __name__ == "__main__":
    raise SystemExit(main())

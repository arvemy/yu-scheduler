"""Enrich an existing scheduler catalog from cached, server-rendered OBS grids."""

from pathlib import Path
from urllib.parse import parse_qs, urlsplit

from .catalog import _build_program, detail_urls
from .curriculum import parse_curriculum
from .programs import merge_languages, parse_program_list


def unit_of(course: dict) -> str | None:
    url = (course.get("obs") or {}).get("tr") or ""
    unit = parse_qs(urlsplit(url).query).get("curSunit", [""])[0]
    return unit if unit.isdecimal() else None


def doctoral_catalog(cache: Path, existing_ids: set[str]) -> dict:
    extra = {"programs": [], "courses": {}}
    listings = [cache / f"dok-{lang}" for lang in ("tr", "en")]
    if all(path.is_file() for path in listings):
        programs = merge_languages(*(
            parse_program_list(path.read_text(encoding="utf-8"), "doctorate", lang)
            for path, lang in zip(listings, ("tr", "en"))
        ))
        report = {"skipped_programs": [], "duplicate_course_codes": [], "missing_translations": []}
        conflicts = set()
        for program in programs:
            # Exclude the whole cached curriculum, including its course records.
            if program.id in existing_ids:
                continue
            pages = [cache / f"{program.cur_sunit}-{lang}" for lang in ("en", "tr")]
            if not all(path.is_file() for path in pages):
                continue
            en, tr = (parse_curriculum(path.read_text(encoding="utf-8")) for path in pages)
            entry = _build_program(program, en, tr, extra["courses"], report, conflicts)
            if entry:
                extra["programs"].append(entry)
    return extra


def resolve_links(courses: dict, cache: Path) -> None:
    # Use only the program selected by the catalog for each shared code.
    units = {unit for course in courses.values() if (unit := unit_of(course))}
    for unit in sorted(units):
        page = cache / f"{unit}-tr"
        if not page.is_file():
            continue
        grid = parse_curriculum(page.read_text(encoding="utf-8"))
        for row in grid.rows:
            if row.course_id and row.code in courses and unit_of(courses[row.code]) == unit:
                courses[row.code]["obs"] = detail_urls(row.course_id)

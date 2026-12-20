"""Match term-only courses without importing another curriculum's requirements."""

from collections import defaultdict
from pathlib import Path

from .catalog import detail_urls
from .curriculum import parse_curriculum
from .models import EXCLUDED_PROGRAM
from .text import normalize_ws


# MRRP 2033 has credits in the grid, but both language versions of this
# particular detail record returned "Kayıt Yok" with HTTP 200 on 2026-12-20.
_EMPTY_DETAIL_IDS = {"4005000972716"}


def supplement(courses: dict, programs: list[dict], cache: Path) -> None:
    """Fill missing PDF records only. Never interpret an elective group ID as a course ID."""
    pending = {
        code: course for code, course in courses.items()
        if course.get("akts") is None and not any((course.get("obs") or {}).values())
    }
    if not pending:
        return

    credits = defaultdict(set)
    details = defaultdict(set)
    for program in programs:
        for req in program.get("requirements", []):
            if req.get("type") != "group" or req.get("options"):
                continue
            code = normalize_ws(req.get("group_code") or "")
            if code not in pending or req.get("akts") is None:
                continue
            title = normalize_ws((req.get("name") or {}).get("tr") or "")
            if title and title == pending[code]["title"]["tr"]:
                credits[code].add(req["akts"])

    for path in sorted((cache / "alternatives").glob("*-tr")):
        unit, selection, _ = path.name.split("-")
        grid = parse_curriculum(path.read_text(encoding="utf-8"))
        if grid.selected_value != selection or not unit.isdecimal():
            raise ValueError(f"Unexpected OBS curriculum in {path}")
        year = (grid.selected_label or "")[:4]
        if not year.isdecimal():
            continue
        for row in grid.rows:
            if row.kind != "course" or row.code not in pending or not row.title:
                continue
            if row.title != pending[row.code]["title"]["tr"]:
                continue
            if row.akts is not None:
                credits[row.code].add(row.akts)
            if row.course_id and row.course_id not in _EMPTY_DETAIL_IDS:
                # A common course can have a different ID in each major. Prefer
                # its shared OBS listing without exposing it as a degree program.
                shared = int(unit) == EXCLUDED_PROGRAM[1]
                details[row.code].add(((shared, year), row.course_id))

    for code, course in pending.items():
        if len(credits[code]) > 1:
            continue
        if credits[code]:
            course["akts"] = next(iter(credits[code]))
        if details[code]:
            best = max(rank for rank, _ in details[code])
            ids = {key for rank, key in details[code] if rank == best}
            if len(ids) == 1:
                course["obs"] = detail_urls(ids.pop())

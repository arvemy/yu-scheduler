import json
from pathlib import Path

from yu_data import cli
from yu_data.obs.catalog import detail_urls
from yu_data.obs.curriculum import parse_curriculum
from yu_data.scheduler_export import add_titles, enrich

FIXTURES = Path(__file__).parent / "fixtures"


def grid(lang):
    page = (FIXTURES / f"progCourses_{lang}.html").read_text(encoding="utf-8")
    return page.replace('bgcolor="#f2f2f2"', 'style="background-color:#f2f2f2;"').replace(
        '<a id="grdBolognaDersler_btnDersAyrinti_3"',
        '<a onclick="return prolizOpenCourseDetails(4005000568064);" '
        'id="grdBolognaDersler_btnDersAyrinti_3"',
    )


def test_inline_details_and_old_grid():
    courses = [row for row in parse_curriculum(grid("tr")).rows if row.kind == "course"]
    assert courses[0].semester == 1
    assert courses[0].course_id == "4005000568064"
    assert courses[1].course_id is None
    assert detail_urls(courses[0].course_id)["en"].endswith(
        "progCourseDetails.aspx?curCourse=4005000568064&lang=en"
    )


def test_degree_groups_and_idempotent_enrichment(tmp_path):
    for lang in ("en", "tr"):
        listing = """<div id="accordion"><div class="panel"><ul class="list-group">
        <li><a href="index.aspx?curOp=showPac&curUnit=50&curSunit=1">DOKTORA</a></li>
        <li><a href="index.aspx?curOp=showPac&curUnit=50&curSunit=2">SANATTA YETERLİK</a></li>
        </ul></div></div>"""
        (tmp_path / f"dok-{lang}").write_text(listing)
        for unit in (1, 2):
            (tmp_path / f"{unit}-{lang}").write_text(grid(lang))
    catalog = {"courses": {"ARCH 1013": {"obs": {"tr": None}}}, "programs": []}
    enrich(catalog, tmp_path)
    enrich(catalog, tmp_path)
    assert [p["degree"] for p in catalog["programs"]] == ["doctorate", "arts"]
    assert catalog["courses"]["ARCH 1013"]["obs"] == detail_urls("4005000568064")
    assert catalog["courses"]["ARCH 1013"]["akts"] == 6


def test_offline_links_only_from_matching_program(tmp_path, monkeypatch, capsys):
    monkeypatch.chdir(tmp_path)
    cache = tmp_path / "dist/obs/2026-2027"
    cache.mkdir(parents=True)
    (cache / "42-tr").write_text(grid("tr"))
    term = tmp_path / "terms/2026-2027_fall.json"
    path = tmp_path / "catalog/2026-2027.json"
    term.parent.mkdir()
    path.parent.mkdir()
    term.write_text('{"ARCH 1013": []}')
    args = ["course-links", str(term)]
    for unit in (43, 42):
        course = {"obs": {"tr": f"progCourses.aspx?curSunit={unit}"}}
        path.write_text(json.dumps({"courses": {"ARCH  1013": course}, "programs": []}))
        assert cli.main(args + ["--dry-run"]) == 0
        assert "1 pending courses" in capsys.readouterr().out
        assert cli.main(args + ["--offline"]) == 0
        updated = json.loads(path.read_text())["courses"]["ARCH 1013"]
        assert updated["obs"] == (detail_urls("4005000568064") if unit == 42 else course["obs"])


def test_pdf_fallback_keeps_only_confirmed_titles():
    old = {"courses": {
        "MOTP  1113": {"title": {"tr": "OTEL İŞLETMECİLİĞİ", "en": "HOTEL MANAGEMENT"}, "akts": 6},
        "SE 4851": {"title": {"tr": "ESKİ AD", "en": "OLD TITLE"}},
    }}
    catalog = {"courses": {"SE 4852": {"akts": 5}}}
    add_titles(catalog, """1 MOTP 1113 OTEL İŞLETMECİLİĞİ Pazartesi 09:00 09:50
1 SE 4851 ENDÜSTRİYEL DENEYİM I
1 SE 4852 ENDÜSTRİYEL DENEYİM II
1 ARCH 5699-3 TEZ""", old)
    courses = catalog["courses"]
    assert courses["MOTP 1113"]["title"]["en"] == "HOTEL MANAGEMENT"
    assert courses["MOTP 1113"]["akts"] is None
    assert courses["SE 4851"]["title"] == {"tr": "ENDÜSTRİYEL DENEYİM I", "en": None}
    assert courses["SE 4852"] == {"akts": 5}
    assert courses["ARCH 5699-3"]["obs"] == {"tr": None, "en": None}


def test_existing_course_wins_over_pdf_and_duplicate_placeholder():
    course = {"title": {"tr": "OTEL İŞLETMECİLİĞİ", "en": "HOTEL MANAGEMENT"},
              "akts": 6, "obs": {"tr": "progCourses.aspx?curSunit=42"}}
    slim = {"courses": {
        "MOTP  1113": course,
        "MOTP 1113": {"akts": None, "obs": {"tr": None}},
    }}
    add_titles(slim, "1 MOTP 1113 OTEL İŞLETMECİLİĞİ", {})
    assert slim["courses"] == {"MOTP 1113": course}
    assert slim["courses"]["MOTP 1113"]["akts"] == 6
    assert slim["courses"]["MOTP 1113"]["obs"]["tr"].endswith("curSunit=42")


def test_pdf_untagged_english_uses_frontend_untranslated_convention():
    slim = {"courses": {}}
    add_titles(slim, "1 ADSG 5609 VISUAL CULTURE", {})
    assert slim["courses"]["ADSG 5609"]["title"] == {
        "tr": "VISUAL CULTURE", "en": "VISUAL CULTURE",
    }


def test_current_curriculum_takes_precedence_over_stale_cache(tmp_path):
    for lang in ("en", "tr"):
        (tmp_path / f"dok-{lang}").write_text("""
            <div id="accordion"><div class="panel"><ul class="list-group">
            <li><a href="index.aspx?curOp=showPac&curUnit=50&curSunit=1">DOKTORA</a></li>
            </ul></div></div>""")
        (tmp_path / f"1-{lang}").write_text(grid(lang))
    fresh = {"id": "doctorate-50-1", "courses": ["COMP 9999"]}
    catalog = {"programs": [fresh], "courses": {"COMP 9999": {"akts": 8}}}
    enrich(catalog, tmp_path)
    assert catalog["programs"] == [{"id": "doctorate-50-1", "courses": ["COMP 9999"]}]
    assert set(catalog["courses"]) == {"COMP 9999"}


def test_alternate_curricula_only_fill_matching_pdf_records(tmp_path):
    from yu_data.obs.supplement import supplement

    cache = tmp_path / "alternatives"
    cache.mkdir()
    page = grid("tr")
    (cache / "1-402848-tr").write_text(page)
    older = page.replace("402848", "402847").replace("2025", "2024").replace(
        "4005000568064", "12345"
    )
    (cache / "1-402847-tr").write_text(older)

    def fallback():
        return {"title": {"tr": "MİMARİ GEOMETRİ VE ÇİZİM"}, "akts": None}

    courses = {"ARCH 1013": fallback(), "ARCH 1014": fallback()}
    supplement(courses, [], tmp_path)
    assert courses["ARCH 1013"]["obs"] == detail_urls("4005000568064")
    assert courses["ARCH 1013"]["akts"] == 6
    assert courses["ARCH 1014"] == fallback()

    (cache / "1-402847-tr").write_text(older.replace("<td>6</td>", "<td>5</td>"))
    courses = {"ARCH 1013": fallback()}
    supplement(courses, [], tmp_path)
    assert courses["ARCH 1013"] == fallback()
    courses["ARCH 1013"]["akts"] = 8
    supplement(courses, [], tmp_path)
    assert courses["ARCH 1013"]["akts"] == 8
    courses = {"ARCH 1013": {"title": {"tr": "ANOTHER TITLE"}}}
    supplement(courses, [], tmp_path)
    assert "obs" not in courses["ARCH 1013"]


def test_empty_group_can_supply_credits_but_never_a_detail_link(tmp_path):
    from yu_data.obs.supplement import supplement

    group = {"type": "group", "group_code": "IE  4830", "name": {"tr": "STAJ"},
             "akts": 4, "options": []}
    courses = {"IE 4830": {"title": {"tr": "STAJ"}}}
    supplement(courses, [{"requirements": [group, group]}], tmp_path)
    assert courses["IE 4830"] == {"title": {"tr": "STAJ"}, "akts": 4}


def test_shared_listing_resolves_ambiguous_program_links(tmp_path):
    from yu_data.obs.supplement import supplement

    cache = tmp_path / "alternatives"
    cache.mkdir()
    page = grid("tr")
    (cache / "1-402848-tr").write_text(page)
    (cache / "2-402848-tr").write_text(page.replace("4005000568064", "123"))
    records = {"ARCH 1013": {"title": {"tr": "MİMARİ GEOMETRİ VE ÇİZİM"}}}
    supplement(records, [], tmp_path)
    assert "obs" not in records["ARCH 1013"]

    (cache / "401109-402848-tr").write_text(page.replace("4005000568064", "456"))
    records = {"ARCH 1013": {"title": {"tr": "MİMARİ GEOMETRİ VE ÇİZİM"}}}
    supplement(records, [], tmp_path)
    assert records["ARCH 1013"]["obs"] == detail_urls("456")


def test_empty_obs_detail_record_keeps_grid_credits(tmp_path):
    from yu_data.obs.supplement import supplement

    cache = tmp_path / "alternatives"
    cache.mkdir()
    page = grid("tr").replace("4005000568064", "4005000972716")
    page = page.replace("ARCH 1013", "MRRP 2033").replace("MİMARİ GEOMETRİ VE ÇİZİM", "YAPIM DETAYLARI")
    (cache / "401159-402848-tr").write_text(page.replace("<td>6</td>", "<td>4</td>"))
    courses = {"MRRP 2033": {"title": {"tr": "YAPIM DETAYLARI"}}}
    supplement(courses, [], tmp_path)
    assert courses["MRRP 2033"] == {"title": {"tr": "YAPIM DETAYLARI"}, "akts": 4}


def test_curriculum_overrides_fill_only_missing_fields_in_their_year(tmp_path):
    from yu_data.scheduler_export import apply_overrides

    url = "https://feng.yasar.edu.tr/example.pdf#page=1"
    path = tmp_path / "course-overrides.json"
    path.write_text(json.dumps({"2026-2027": {
        code: {"akts": 5, "curriculum": url}
        for code in ["CE  4851", "X 1", "X 2", "X 3"]
    }}))
    courses = {
        "CE 4851": {"akts": None, "obs": {"tr": None, "en": None}},
        "X 1": {"akts": 0, "obs": {"en": "obs-link"}},
        "X 2": {"akts": 7},
    }
    apply_overrides({"academic_year": "2025-2026", "courses": courses}, path)
    assert courses["CE 4851"]["akts"] is None
    apply_overrides({"academic_year": "2026-2027", "courses": courses}, path)
    assert courses["CE 4851"]["akts"] == 5
    assert courses["CE 4851"]["curriculum"] == url
    assert courses["X 1"] == {"akts": 0, "obs": {"en": "obs-link"}}
    assert courses["X 2"] == {"akts": 7, "curriculum": url}
    assert "X 3" not in courses

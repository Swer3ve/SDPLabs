# Лаб 10 — Автомат тест, CI

Тестлэсэн функц: `app/job_search.py` → `search_jobs()` болон `/jobs` endpoint.
Тестийн файл: `app/test_app.py` (pytest, AAA бүтэцтэй).

| # | Төрөл | Тест |
| --- | --- | --- |
| 1 | Хэвийн | `test_finds_open_job_by_title` |
| 2 | Хэвийн | `test_returns_only_open_jobs` |
| 3 | Хилийн | `test_blank_keyword_returns_nothing` |
| 4 | Хилийн | `test_empty_job_list_returns_nothing` |
| 5 | Mock | `test_jobs_endpoint_passes_query_to_search`: `unittest.mock.patch`-аар `search_jobs`-ийг орлуулж, зөвхөн endpoint-ийн логикийг шалгана |

## Локал ажиллуулах

```bash
cd app
python -m pip install -r requirements.txt pytest
python -m pytest -v
```

## CI

`.gitlab-ci.yml`-д `app_tests` job нэмэгдсэн. Лаб 7-ийн `python_tests` job хэвээрээ ажиллана.
Push хийгээд GitLab → Build → Pipelines дээр ногоон pipeline-ийн screenshot аваарай.

## Санаатайгаар унагаах (алхам 8)

`app/job_search.py` дотор `job["status"] == "open"` нөхцлийг устгаад push хий.
`test_returns_only_open_jobs` унаж, MR улаан болно. Дараа нь буцааж засна.

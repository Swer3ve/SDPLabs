# Лаб 11 — Статик шинжилгээ, эмзэг байдал

> **Тэмдэглэл (2026-12-08):** Энэ тайланд хийсэн шинжилгээ хуучин Flask апп дээр хийгдсэн. Одоо `app/` Node.js болж солигдсон тул `pylint` зөвхөн `lab7/` дээр ажилладаг. Хуучин кодыг харах: `git show c6488d0:app/app.py`. "Төсөл Python дээр бичигдсэн тул jest-ийг ашигладаггүй" гэсэн өгүүлбэр одоо хүчингүй, учир нь `app/` тестүүд jest-ээр ажилладаг.

Хэрэгсэл: **pylint** (linter), **pip-audit** (Python dependency), **npm audit** (`package-lock.json`).
Бүх түүхий гаралт `docs/lab11/` дотор `*-before.txt` / `*-after.txt` хэлбэрээр хадгалагдсан.

## Linter: өмнө / дараа

| | `app/` | `lab7/` | root `job_search.py` |
| --- | --- | --- | --- |
| Өмнө | 6.84/10 | 4.71/10 | 6.36/10 |
| Дараа | 10.00/10 | 10.00/10 | устгасан |

Засварууд:
1. Root-д байсан `job_search.py` нь `lab7/job_search.py`-ийн хуучин хуулбар байсан (`redefined-outer-name` анхааруулгатай). Устгасан.
2. Файлын төгсгөлд мөр шилжүүлэлт дутуу байсан (`missing-final-newline`, 3 файл). Нэмсэн.
3. Module болон функцэд docstring дутуу байсан (`missing-module-docstring`, `missing-function-docstring`). Нэмсэн.
4. `.pylintrc` нэмсэн: `test_` функцэд docstring шаардахгүй, учир нь тестийн нэр нь өөрөө тайлбар болдог.

Локал ажиллуулах: `cd app && pylint --rcfile=../.pylintrc *.py`

## Dependency scan

| Эх сурвалж | Сан | Ноцтой байдал | Шийдвэр |
| --- | --- | --- | --- |
| pip-audit | pytest 8.4.2 (PYSEC-2026-1845) | — (PYSEC ангилал өгөөгүй) | `lab7/requirements.txt`-ийг `pytest>=9.0.3,<10` болгож шинэчилсэн → 0 эмзэг байдал |
| npm audit | cross-spawn 7.0.x | **Critical** | `npm audit fix` → 7.1.2 болж засагдсан |
| npm audit | minimatch, glob, … (18 ширхэг) | Moderate | Засаагүй. Шалтгааныг доор бичсэн. |

Үлдсэн 18 moderate эмзэг байдлын шалтгаан: бүгд `jest`-ийн dev-dependency мод дотор байгаа. Засахын тулд `npm audit fix --force` хийх шаардлагатай бөгөөд энэ нь jest-ийг өөр major хувилбар руу солино. Төсөл Python дээр бичигдсэн тул jest-ийг ашигладаггүй, production image-д (`app/Dockerfile`) ч ордоггүй. Хэрэв jest хэрэггүй бол `package.json` болон `package-lock.json`-ийг устгавал 18 бүгд арилна.

## CI

`.gitlab-ci.yml`-д `lint` stage болон `pylint` job нэмсэн. Энэ нь `test` stage-ээс өмнө ажилладаг тул lint унавал тест ажиллахгүй.

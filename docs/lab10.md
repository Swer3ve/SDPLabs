# Лаб 10 — Автомат тест, CI

> **Тэмдэглэл (2026-12-08):** Апп Flask-аас Node.js болж солигдсон тул тестүүдийг jest дээр дахин бичсэн. Хуучин pytest тестүүдийг харах: `git show c6488d0:app/test_app.py`.

Тестлэсэн функц: `app/services/matchingService.js` → `matchCVToAllJobs()` болон `POST /api/match/json` endpoint.
Тестийн файл: `app/matchingService.test.js` (jest, AAA бүтэцтэй).

| # | Төрөл | Тест |
| --- | --- | --- |
| 1 | Хэвийн | `ranks the job with matching skills first and drops jobs with no technical match` |
| 2 | Хэвийн | `lists the job skills the CV is missing` |
| 3 | Хилийн | `returns no more than topN results` |
| 4 | Хилийн | `CV with no skills matches nothing` |
| 5 | Mock | `POST /api/match/json reads jobs from DB and passes top matches to the AI step`: `jest.mock`-оор MongoDB-ийн `Job` model болон Groq-ийн `generateRecommendation`-ийг орлуулна. Ингэснээр тест өгөгдлийн сан, API key-гүйгээр зөвхөн endpoint-ийн логикийг шалгана |

## Локал ажиллуулах

```bash
cd app
npm ci
npm test
```

## CI

`.gitlab-ci.yml`-ийн `app_tests` job нь `node:22-slim` image дээр `npm ci && npm test` ажиллуулна. Лаб 7-ийн `python_tests` job хэвээрээ ажиллана.
Push хийгээд GitLab → Build → Pipelines дээр ногоон pipeline-ийн screenshot аваарай.

## Санаатайгаар унагаах (алхам 8)

`app/services/matchingService.js`-ийн `matchCVToAllJobs` доторх `&& r.breakdown.technicalScore > 0` нөхцлийг устгаад push хий.
1, 4-р тест унаж, MR улаан болно. Учир нь техникийн ур чадвар огт таараагүй ажил ч жагсаалтад орж ирнэ. Дараа нь буцааж засна.

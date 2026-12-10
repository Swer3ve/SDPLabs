# Лаборатори 10 — Автомат тест ба GitHub Actions

CV-д тохирох ажлын байруудыг шүүж, эрэмбэлдэг `matchCVToAllJobs()` функц болон `POST /api/match/json` endpoint-ийг Jest-ээр шалгасан. Тестүүдийг Lab 7-ийн GitHub Actions workflow-д `app_tests` job болгон нэмсэн.

[Тестийн файл](https://github.com/Swer3ve/SDPLabs/blob/lab10-ci/app/matchingService.test.js) · [CI workflow](https://github.com/Swer3ve/SDPLabs/blob/lab10-ci/.github/workflows/ci.yml)

## Тестийн тохиолдлууд

| Төрөл | Шалгасан үр дүн |
| --- | --- |
| Хэвийн | `Web Dev` нь `Frontend Dev`-ээс түрүүлж, техникийн ур чадвар таараагүй `Accountant` жагсаалтаас хасагдана. |
| Хэвийн | `missingTechnical` дотор CV-д байхгүй `typescript` ур чадвар гарна. |
| Хилийн | Таван тохирох ажлаас `topN = 3` үед гурав нь буцна. |
| Хилийн | CV-ийн техникийн ур чадварын жагсаалт хоосон үед үр дүн хоосон байна. |
| Mock | `POST /api/match/json` нь ажлын байрыг `Job.find()`-аар авч, хамгийн сайн тохирсон ажлыг зөвлөмжийн функцэд дамжуулна. MongoDB болон Groq-ийн дуудлагыг mock хийсэн. |

Эхний тестэд **Arrange** хэсэгт CV болон гурван ажлын байр бэлдэж, **Act** хэсэгт `matchCVToAllJobs()`-ийг дуудаж, **Assert** хэсэгт үлдсэн хоёр ажлын нэр болон дарааллыг шалгасан.

## Локал ажиллуулах

`SDPLabs` репогийн үндсэн хавтаснаас ажиллуулна.

```bash
npm --prefix app ci
npm --prefix app test -- --runInBand
```

## GitHub Actions-ийн үр дүн

Workflow нь `push` болон `pull_request` trigger-тэй. `app_tests` нь Ubuntu runner дээр Node.js 22 ашиглан Jest тестүүдийг ажиллуулна. Lab 7-ийн `python_tests` мөн энэ workflow-д ажиллана.

| Run | Төлөв | Үр дүн |
| --- | --- | --- |
| [#7 — Эхний шалгалт](https://github.com/Swer3ve/SDPLabs/actions/runs/48601679846/job/149349747444) | Амжилттай | `5 passed` |
| [#8 — Зориуд алдаа оруулсан](https://github.com/Swer3ve/SDPLabs/actions/runs/48603361376/job/149355459384) | Амжилтгүй | `2 failed, 3 passed` |
| [#9 — Шүүлтүүрийг сэргээсэн](https://github.com/Swer3ve/SDPLabs/actions/runs/48604625016/job/149359998082) | Амжилттай | `5 passed` |

## Зориуд оруулсан алдаа

`matchCVToAllJobs()`-ийн шүүлтүүрээс `r.breakdown.technicalScore > 0` нөхцөлийг түр авсан. Ингэхэд техникийн ур чадвар таараагүй ажил нийт оноогоороо үр дүнд орж, тохироогүй ажлыг хасах тест болон хоосон CV-ийн тест унасан. Нөхцөлийг сэргээсний дараа таван тест дахин тэнцсэн.

![Амжилттай CI — 5 тест тэнцсэн](lab10/ci-success.png)

![Амжилтгүй CI — 2 тест унасан](lab10/ci-failure.png)
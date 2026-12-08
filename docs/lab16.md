# Лаб 16 — Бие даалт 2: хамгаалалт, демо

Төсөл: **Ажил горилогчийн ур чадварыг хиймэл оюунаар үнэлэх систем**. Энэ улиралд CV-г ажлын байртай тааруулдаг вэб апп (Node.js API + React UI) хөгжүүлж, түүнд CI/CD, контейнер, Kubernetes, хяналтын хэрэгслийг нэмсэн.

## Танилцуулгын script (6 минут)

| Хугацаа | Хэсэг | Хэн | Агуулга |
| --- | --- | --- | --- |
| 0:00–1:00 | 1. Асуудал, шийдэл | PO | Ажил горилогч өөрт тохирох ажлыг олох, ямар ур чадвар дутуу байгаагаа мэдэх хэрэгтэй. Шийдэл: PDF CV оруулахад 233 ажлын байртай тааруулж, оноо, дутуу ур чадвар, AI зөвлөмж гаргана. 15 user story, INVEST шалгалт (`backlog.md`, `invest-review.md`) |
| 1:00–2:00 | 2. Архитектур | Хөгжүүлэгч | React UI → Express API (+ MongoDB, Groq AI) → Docker image → Kubernetes (3 replica + NodePort) → Prometheus/Grafana. Diagram: доорх |
| 2:00–4:00 | 3. CI/CD демо (амьд) | Хөгжүүлэгч | Доорх демо дараалал |
| 4:00–5:00 | 4. AI ашиглалт | SM | Лаб 12: ерөнхий ба дэлгэрэнгүй prompt-ийн ялгаа. AI сэрэмжлүүлсэн, бид баталгаажуулж зассан `password²` алдаа ба регрессийн тест |
| 5:00–6:00 | 5. Сурсан зүйл | Бүгд | DORA үр дүн (High), ретроспективоос 2–3 action item |

```
 push → GitLab CI [lint: pylint (lab7)] → [test: lab7 pytest + app jest]
                                         │
 docker build ─► myapp:1.0 ─► minikube (Deployment ×3, Service, mongo)
                     │
                     └─► /metrics ─► Prometheus ─► Grafana (dashboard + alert)
```

## Демо дараалал

Урьдчилан бэлдэх (танилцуулгаас 10 минутын өмнө):
- `docker compose up -d`, `docker compose exec app npm run seed`, `cd cv-matcher-ui && npm start`. UI http://localhost:3001, Grafana http://localhost:3002 болон GitLab pipeline хуудсыг tab-д нээж бэлдэнэ.
- `demo/broken` гэсэн branch-ийг бэлэн байлгана. Сүүлийн ногоон pipeline-ийн screenshot-ийг нөөцөд хадгална. Сүлжээ тасарвал түүнийг үзүүлнэ.

Амьд хэсэг:
0. UI дээр PDF CV оруулж тохирох ажлууд, AI зөвлөмжийг харуулна.
1. `app/services/matchingService.js`-аас `&& r.breakdown.technicalScore > 0` нөхцлийг устгаад `demo/broken` руу push хийж MR нээнэ.
2. GitLab дээр `pylint` ногоон, `app_tests` **улаан** болохыг харуулна (2 jest тест унасан: ур чадвар таараагүй ажил жагсаалтад орж ирсэн).
3. Өөрчлөлтийг буцаан push хийнэ → pipeline **ногоон** болно. Merge-г зөвхөн ногоон pipeline-тай үед хийнэ гэдгийг онцолно.
4. `./monitoring/load.sh 500` ажиллуулна → Grafana-ийн requests/sec график өсөхийг харуулна. Prometheus Alerts дээр `HighRequestRate` нь pending, дараа нь firing болно.
5. (Цаг байвал) `kubectl delete pod <name>`, дараа нь `kubectl get pods` ажиллуулна → Kubernetes шинэ Pod үүсгэхийг харуулна.

## Бэлтгэсэн асуулт, хариулт

**1. Яагаад энэ архитектурыг сонгосон бэ?**
Express нь жижиг, JSON API-д хангалттай. Ажлын байрны бүтэц янз бүр тул MongoDB (document DB) сонгосон. CV задлах, зөвлөмж гаргахад Groq API ашигласан, учир нь локал LLM ажиллуулах GPU шаардлагагүй. Docker нь "миний машин дээр ажилладаг" гэсэн асуудлыг арилгадаг. Kubernetes нь replica-аар self-healing хийдэг (Лаб 9 дээр Pod устгаж шалгасан). Prometheus/Grafana нь нээлттэй эх, Docker Compose-оор нэг командаар асдаг.

**2. AI-г хэрхэн ашигласан бэ, түүний кодонд итгэж болох уу?**
Claude Code-оор validation функц бичүүлсэн. Ерөнхий prompt өгөхөд AI бидний хүсээгүй асуудлыг шийдсэн (нууц үгийн hash). Дэлгэрэнгүй prompt өгөхөд шаардлагад нийцсэн код гарсан. AI өөрөө `isdigit()` нь Unicode цифрийг хүлээн авдаг гэсэн эрсдэлийг сэрэмжлүүлсэн. Бид анхны кодыг ажиллуулж `password²` нэвтэрч байгааг баталгаажуулаад зассан. Шууд хуулаагүй, засаад тестээр баталгаажуулсан. AI-ийн кодыг бусад хөгжүүлэгчийн кодтой адил review, тестгүйгээр merge хийдэггүй.

**3. DORA үзүүлэлт тань юуг харуулж байна, юуг сайжруулах вэ?**
Lead time-ийн медиан 0.67 цаг, change failure rate 6.3%, сэргээх хугацаа 9 минут гурав Elite түвшинд байна. Deploy-ийн давтамж High түвшинд байна. Харин 16 deploy-ийн 10 нь review-гүй шууд push байсан бөгөөд нэг commit 14 өдрийн дараа main-д орсон. Тиймээс `main`-ийг protected болгож, жижиг MR-ээр ажиллахаар шийдсэн.

## Слайд (6 хуудас)

1. Гарчиг + багийн гишүүд
2. Асуудал → шийдэл
3. Архитектурын diagram (дээрх)
4. CI/CD pipeline-ийн screenshot (улаан → ногоон)
5. AI: prompt харьцуулалт + олдсон алдаа
6. DORA хүснэгт + action items

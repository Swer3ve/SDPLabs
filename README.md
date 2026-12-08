# Ажил горилогчийн ур чадварыг хиймэл оюунаар үнэлэх систем

Энэ бол бидний Программ хангамж хөгжүүлэлтийн процесс
хичээлийн анхны төсөл.

## Багийн гишүүд - Г.Эрхэмбаяр (Product Owner) - Х.Цогтбаяр (Scrum Master) - А.Адъяахүү (Хөгжүүлэгч) - Н.Ган-оргил (Хөгжүүлэгч)

## Төслийн зорилго

Энэ төслөөр бид Scrum аргачлалыг дагаж, жижиг веб аппликейшн
хөгжүүлэх болно.

## Kanban самбар

[Trello — SDP](https://trello.com/invite/b/6ad6b560a99d2fe28e0fcf8b/ATTIc71bd791147d8c69cb2da1dcc787d691582851EC/sdp)

- [15 User Story, priority, notes, хүлээн авах шалгуур](backlog.md)
- [Story бүрийн INVEST шалгалт](invest-review.md)
- [GitLab Work items](https://gitlab.com/sdp475840/sdplabs/-/work_items)
- [GitLab Backlog board](https://gitlab.com/sdp475840/sdplabs/-/boards)

## Лабораторийн ажлууд

| Лаб | Сэдэв | Гол файлууд | Тайлан |
| --- | --- | --- | --- |
| 8 | Dockerfile, image, container, Docker Compose | `app/Dockerfile`, `docker-compose.yml` | [docs/lab8.md](docs/lab8.md) |
| 9 | Minikube: Deployment (3 replica), Service, self-healing | `k8s/deployment.yaml`, `k8s/service.yaml` | [docs/lab9.md](docs/lab9.md) |
| 10 | Автомат тест (AAA, edge case, mock), CI-д нэгтгэх | `app/matchingService.test.js`, `.gitlab-ci.yml` | [docs/lab10.md](docs/lab10.md) |
| 11 | Статик шинжилгээ (pylint), dependency scan (pip-audit, npm audit) | `.pylintrc`, `.gitlab-ci.yml` | [docs/lab11.md](docs/lab11.md) |
| 12 | AI ашиглан код бичих, review хийх | `app/validation.py`, `app/test_validation.py` (Flask хувилбар, одоо устсан: `git show c6488d0:app/validation.py`) | [docs/lab12.md](docs/lab12.md) |
| 13 | Prometheus, Grafana хяналтын самбар, alert | `monitoring/`, `docker-compose.yml` | [docs/lab13.md](docs/lab13.md) |
| 14 | DORA metrics, спринт ретроспектив | `docs/lab14/dora.py`, `docs/lab14/DORA.xlsx` | [docs/lab14.md](docs/lab14.md) |

## Систем

| Хэсэг | Хавтас | Порт |
| --- | --- | --- |
| Backend API (Node.js, Express) | `app/` | 3000 |
| Frontend (React) | `cv-matcher-ui/` | 3001 |
| MongoDB (ажлын байрны өгөгдөл) | `docker-compose.yml` | дотоод |
| Prometheus / Grafana | `monitoring/` | 9090 / 3002 |

CV-ээс мэдээлэл задлах, AI зөвлөмж, chat нь [Groq](https://console.groq.com) API ашигладаг.

## Ажиллуулах заавар

### Шаардлага

- [Docker](https://docs.docker.com/get-docker/) (Docker Compose-той)
- [Node.js](https://nodejs.org/) 20 ба түүнээс дээш (UI болон тест ажиллуулахад)
- Groq API key: https://console.groq.com/keys дээрээс үнэгүй авна

### 1. Repo татах, key тохируулах

```bash
git clone https://github.com/Swer3ve/SDPLabs.git
cd SDPLabs
cp .env.example .env      # .env дотор GROQ_API_KEY=... гэж бөглөнө
```

`.env` файл git-д орохгүй. Key-ээ хэзээ ч commit хийж болохгүй.

### 2. Backend асаах

```bash
docker compose up --build -d          # app, mongo, prometheus, grafana
docker compose exec app npm run seed  # 233 ажлын байрыг Mongo руу оруулна (анх нэг удаа)
curl localhost:3000/health            # {"status":"ok",...} гарвал бэлэн
```

### 3. UI асаах (шинэ terminal)

```bash
cd cv-matcher-ui
npm ci       # анх нэг удаа
npm start
```

http://localhost:3001 нээгээд PDF CV оруулна. Тохирох ажлын байрууд, дутуу ур чадвар, AI зөвлөмж гарна. Chat-аар асуулт асууж болно.

### API

| Method | Endpoint | Тайлбар |
| --- | --- | --- |
| GET | `/health` | Сервер ажиллаж байгаа эсэх |
| POST | `/api/match?top=5` | PDF CV (`resume` field) → тохирох ажлууд |
| POST | `/api/match/json?top=5` | CV JSON (`technicalSkills` массив заавал) → тохирох ажлууд |
| POST | `/api/chat` | `{"question": "..."}` → AI хариулт |
| GET | `/metrics` | Prometheus метрик |

```bash
curl -X POST localhost:3000/api/match/json -H "Content-Type: application/json" \
  -d '{"technicalSkills":["react","node.js"],"experienceYears":2}'
```

### Тест

```bash
cd app
npm ci
npm test
```

### Мониторинг

```bash
./monitoring/load.sh 100    # туршилтын ачаалал
```

- Prometheus: http://localhost:9090
- Grafana: http://localhost:3002 (admin / admin) → Dashboards → **myapp**

### Зогсоох

```bash
docker compose down         # Mongo-гийн өгөгдөл volume-д үлдэнэ
docker compose down -v      # өгөгдлийг бас устгана
```

### Түгээмэл асуудал

- **AI хэсэг "Серверийн алдаа" өгнө**: `.env` дотор `GROQ_API_KEY` байгаа эсэхийг шалгаад `docker compose up -d` дахин ажиллуулна.
- **"Ажлын байр олдсонгүй"**: `docker compose exec app npm run seed` ажиллуулаагүй байна.
- **Порт эзлэгдсэн**: 3000, 3001, 3002, 9090 порт өөр программд ашиглагдаж байгаа эсэхийг шалгана.

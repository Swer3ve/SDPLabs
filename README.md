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
| 10 | Автомат тест (AAA, edge case, mock), CI-д нэгтгэх | `app/test_app.py`, `.gitlab-ci.yml` | [docs/lab10.md](docs/lab10.md) |
| 11 | Статик шинжилгээ (pylint), dependency scan (pip-audit, npm audit) | `.pylintrc`, `.gitlab-ci.yml` | [docs/lab11.md](docs/lab11.md) |
| 12 | AI ашиглан код бичих, review хийх | `app/validation.py`, `app/test_validation.py` | [docs/lab12.md](docs/lab12.md) |
| 13 | Prometheus, Grafana хяналтын самбар, alert | `monitoring/`, `docker-compose.yml` | [docs/lab13.md](docs/lab13.md) |
| 14 | DORA metrics, спринт ретроспектив | `docs/lab14/dora.py`, `docs/lab14/DORA.xlsx` | [docs/lab14.md](docs/lab14.md) |

### Хурдан эхлүүлэх

```bash
cp .env.example .env               # GROQ_API_KEY-г бөглөнө
docker compose up --build -d        # app :3000, Prometheus :9090, Grafana :3002
docker compose exec app npm run seed   # ажлын байруудыг Mongo руу оруулах
cd app && npm ci && npm test          # тестүүд
cd cv-matcher-ui && npm ci && npm start   # UI :3001
```

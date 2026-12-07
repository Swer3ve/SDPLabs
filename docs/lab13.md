# Лаб 13 — Prometheus, Grafana

## Бүрэлдэхүүн

| Файл | Үүрэг |
| --- | --- |
| `app/app.py` | `/metrics` endpoint. `app_requests_total` (Counter: method, endpoint, status) болон `app_request_duration_seconds` (Histogram) гэсэн 2 metric |
| `docker-compose.yml` | app (3000), Prometheus (9090), Grafana (3001) |
| `monitoring/prometheus.yml` | `app:3000`-ийг 5 секунд тутам scrape хийнэ |
| `monitoring/alert-rules.yml` | `HighRequestRate`: 1 минутын дунджаар секундэд 5-аас олон хүсэлт ирж, 30 секунд үргэлжилбэл alert өгнө |
| `monitoring/grafana/...` | Datasource болон dashboard автоматаар нэмэгдэнэ (provisioning) |
| `monitoring/load.sh` | Хиймэл ачаалал үүсгэнэ (зарим хүсэлт нь 404) |

Dashboard `myapp`-ийн 4 panel:
1. Endpoint тус бүрийн секунд дэх хүсэлт
2. p95 latency
3. Нийт хүсэлтийн тоо
4. 4xx/5xx алдааны хувь хэмжээ

## Ажиллуулах

```bash
docker compose up --build -d
```

- http://localhost:3000/metrics : түүхий metric
- http://localhost:9090 → Status → Targets: `myapp` нь **UP** байна. Alerts цэсэнд `HighRequestRate` харагдана.
- http://localhost:3001 (admin / admin) → Dashboards → **myapp**

## Хиймэл ачаалал

```bash
./monitoring/load.sh 1000
```

Dashboard 5 секунд тутам шинэчлэгдэх тул график шууд өсөх нь харагдана → screenshot аваарай. Ачаалал ~30 секунд үргэлжилсний дараа Prometheus → Alerts дээр `HighRequestRate` нь **FIRING** болно.

## Тайлбар

Endpoint label-д бодит URL биш route-ийн загварыг (`/jobs`) ашигласан. Санамсаргүй URL-аар скан хийхэд label-ийн тоо хязгааргүй өсөхөөс (cardinality explosion) сэргийлэхийн тулд олдоогүй зам бүгд `unmatched` гэсэн нэг label-д ордог.

## Screenshot

![Prometheus target myapp UP](lab13/prometheus-targets.png)

![Grafana dashboard ачааллын үед](lab13/grafana-dashboard.png)

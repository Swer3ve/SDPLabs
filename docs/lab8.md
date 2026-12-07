# Лаб 8 — Dockerfile, Image, Container

Апп: `app/` (Flask, `search_jobs`-ийг `/jobs?q=` endpoint-оор гаргана, порт 3000).

## Командууд (repo-ийн root-оос)

```powershell
docker --version
docker build -t myapp:1.0 ./app          # screenshot 2: build output
docker run -d -p 3000:3000 --name myapp myapp:1.0
# Browser: http://localhost:3000/jobs?q=developer   # screenshot 1
docker logs myapp
docker rm -f myapp

# Docker Compose
docker compose up --build
```

## Layer caching шалгах

1. `app/app.py` дотор `index()`-ийн текстийг жоохон өөрчил.
2. `docker build -t myapp:1.0 ./app` дахин ажиллуул.
3. `COPY requirements.txt` болон `RUN pip install` алхмууд `CACHED` гэж харагдана. Зөвхөн `COPY . .` алхам дахин ажиллана. Энэ гаралтыг screenshot ав.

Яагаад: `requirements.txt` өөрчлөгдөөгүй тул dependency layer кэшээс ирнэ. Код нь хамгийн сүүлд хуулагддаг.

Өгөгдлийн сан ашиглаагүй тул compose-д зөвхөн `app` сервис бий. Лаб 13-т Prometheus/Grafana нэмнэ.

## Screenshot

![Ажиллаж буй апп: /jobs?q=developer](lab8/app-running.png)

![Layer caching: pip алхам CACHED, зөвхөн COPY . . дахин ажилласан](lab8/layer-caching.png)

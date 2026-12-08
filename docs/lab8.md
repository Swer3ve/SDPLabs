# Лаб 8 — Dockerfile, Image, Container

Апп: `app/` (Node.js, Express. CV-г ажлын байртай тааруулах API, порт 3000).

> **Тэмдэглэл (2026-12-08):** Лаб хийх үед апп Flask дээр байсан. Одоо Node.js болж солигдсон тул командуудыг шинэчилсэн. Доорх screenshot-ууд Flask хувилбараас авсан.

## Командууд (repo-ийн root-оос)

```powershell
docker --version
docker build -t myapp:1.0 ./app          # screenshot 2: build output
docker run -d -p 3000:3000 --name myapp myapp:1.0
# Browser: http://localhost:3000/health   # screenshot 1
# Тэмдэглэл: Mongo байхгүй тул энэ container ганцаараа асахгүй. Бүтэн аппыг compose-оор асаана.
docker logs myapp
docker rm -f myapp

# Docker Compose
docker compose up --build
docker compose exec app npm run seed   # ажлын байруудыг Mongo руу оруулна
```

## Layer caching шалгах

1. `app/app.js` дотор `/health`-ийн хариуг жоохон өөрчил.
2. `docker build -t myapp:1.0 ./app` дахин ажиллуул.
3. `COPY package*.json` болон `RUN npm ci` алхмууд `CACHED` гэж харагдана. Зөвхөн `COPY . .` алхам дахин ажиллана. Энэ гаралтыг screenshot ав.

Яагаад: `package.json`, `package-lock.json` өөрчлөгдөөгүй тул dependency layer кэшээс ирнэ. Код нь хамгийн сүүлд хуулагддаг.

Compose-д `app`, `mongo` (ажлын байрны өгөгдөл), Лаб 13-ын Prometheus/Grafana сервисүүд бий. Groq API key-г `.env`-ээс уншина (`.env.example`-ийг үз).

## Screenshot

![Ажиллаж буй апп (Flask хувилбар): /jobs?q=developer](lab8/app-running.png)

![Layer caching (Flask хувилбар): pip алхам CACHED, зөвхөн COPY . . дахин ажилласан](lab8/layer-caching.png)

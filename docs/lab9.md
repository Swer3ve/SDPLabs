# Лаб 9 — Minikube: Deployment, Service

Файлууд: `k8s/deployment.yaml` (3 replica), `k8s/service.yaml` (NodePort), `k8s/mongo.yaml` (MongoDB, 1 replica).

> **Тэмдэглэл (2026-12-08):** Апп Node.js болж солигдсон бөгөөд MongoDB шаарддаг болсон. Тиймээс `k8s/mongo.yaml` нэмсэн. Screenshot-ууд Flask хувилбараас авсан.

## Командууд (repo-ийн root-оос)

```bash
minikube start
kubectl get nodes

docker build -t myapp:1.0 ./app
minikube image load myapp:1.0   # image registry-д байхгүй тул minikube руу шууд ачаална

kubectl apply -f k8s/mongo.yaml
kubectl apply -f k8s/deployment.yaml
kubectl apply -f k8s/service.yaml
kubectl get pods                 # 3 Pod Running   -> screenshot 1

kubectl exec deploy/myapp -- npm run seed   # ажлын байруудыг Mongo руу оруулна
minikube service myapp-service   # browser нээгдэнэ, /health
```

## Self-healing

```bash
kubectl get pods
kubectl delete pod <pod-name>
kubectl get pods                 # шинэ Pod (AGE цөөн секунд) гарч ирнэ -> screenshot 2
```

Deployment нь `replicas: 3` төлөвийг барьдаг тул устгагдсан Pod-ийн оронд ReplicaSet шинэ Pod үүсгэнэ.

`ErrImageNeverPull` гарвал `minikube image load myapp:1.0`-г ажиллуулаагүй байна.

Mongo-д volume тохируулаагүй тул mongo Pod дахин үүсэхэд өгөгдөл устна. Тэгвэл seed-ийг дахин ажиллуулна. AI хэсэг k8s дээр ажиллахгүй, учир нь `GROQ_API_KEY` Secret нэмээгүй.

## Screenshot

![3 Pod Running](lab9/pods-running.png)

![Pod устгасны дараа шинэ Pod (ktc59) автоматаар үүссэн](lab9/self-healing.png)

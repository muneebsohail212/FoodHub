# FoodHub - 3-tier DevOps project (FA23-BSE-212)
Testing automatic CI/CD trigger for Task B2.
Frontend (nginx) + Backend (Node/Express API) + Database (PostgreSQL), containerized, CI/CD with GitHub Actions, deployed on Kubernetes (kind) and tested with Selenium.

```
frontend/   index/menu/cart/database pages, nginx.conf, Dockerfile
backend/    server.js, src/, test/, Dockerfile
database/   init/01_schema.sql, init/02_seed.sql, Dockerfile
k8s/        kind-config.yaml, foodhub.yaml (Secret, PVC, 3 Deployments, 3 Services)
selenium/   test_app.py (8 test cases)
.github/workflows/ci-cd.yml
docker-compose.yml
screenshots/   put your submission screenshots here
Report/     assignment report (Word)
```

## A. Docker Compose
```bash
docker compose up -d --build
docker ps                      # screenshot: 3 containers
```
Open http://localhost  (database tables: http://localhost/database.html)

## B. CI/CD
Push to GitHub. Add repo secrets `DOCKERHUB_USERNAME` and `DOCKERHUB_TOKEN` (Settings > Secrets > Actions).
Workflow `.github/workflows/ci-cd.yml` runs on push and pull request to `main`:
build + tests (unit + Selenium) -> push images to Docker Hub -> deploy to Kubernetes.

## C. Kubernetes on Docker (kind)
```bash
# push images once (or let the pipeline do it)
docker compose build
for n in frontend backend db; do docker push YOURUSER/foodhub-$n:latest; done   # after: docker login

kind create cluster --config k8s/kind-config.yaml
sed -i "s/DOCKERHUB_USER/YOURUSER/g" k8s/foodhub.yaml      # PowerShell: (gc k8s/foodhub.yaml) -replace 'DOCKERHUB_USER','YOURUSER' | sc k8s/foodhub.yaml
kubectl apply -f k8s/foodhub.yaml
kubectl get pods
kubectl get svc
```
App link: `http://localhost:30080` or `http://<your-local-IP>:30080` (find IP with `ipconfig` / `ip a`).
Docker Desktop's built-in Kubernetes also works (same manifest, NodePort 30080).
Set `DOCKERHUB_USER=YOURUSER` before `docker compose build` so the images are tagged for your account.

## D. Selenium
```bash
cd selenium
pip install -r requirements.txt
python test_app.py http://localhost            # visible Chrome
python test_app.py http://localhost --headless
```
Screenshots of each test land in `selenium/screenshots/`.

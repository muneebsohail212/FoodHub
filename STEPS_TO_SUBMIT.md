# Step-by-step: what to run and which screenshot to take (FA23-BSE-212)

Do these on YOUR computer (Docker Desktop running). Put every screenshot in the `screenshots/` folder.

## Q-A  Containerization
1. `docker compose up -d --build`
2. `docker ps`  -> SCREENSHOT A1 (3 containers: foodhub-frontend, foodhub-backend, foodhub-db)
3. Open http://localhost -> SCREENSHOT A2 (app) and http://localhost/database.html -> A3 (DB tables)
4. Persistence proof: place an order, then `docker compose down` (NOT -v), `docker compose up -d`, reload database.html -> order still there. SCREENSHOT A4

## Q-B  CI/CD (GitHub Actions)
1. Create a GitHub repo, push this folder to branch `main`.
2. Docker Hub -> Account Settings -> Security -> New Access Token.
3. GitHub repo -> Settings -> Secrets and variables -> Actions -> add `DOCKERHUB_USERNAME` and `DOCKERHUB_TOKEN`.
4. Push (or open a pull request) -> Actions tab -> open the run.
5. SCREENSHOT B1: run page showing build-and-test, docker-push, deploy-k8s all green. SCREENSHOT B2: Docker Hub showing the 3 pushed images.

## Q-C  Kubernetes on Docker (kind)
1. `docker login`
2. `set DOCKERHUB_USER=YOURUSER` (PowerShell: `$env:DOCKERHUB_USER="YOURUSER"`), then `docker compose build`
3. `docker push YOURUSER/foodhub-frontend:latest` (same for foodhub-backend and foodhub-db)
4. `kind create cluster --config k8s/kind-config.yaml`
5. Replace DOCKERHUB_USER in k8s/foodhub.yaml with your username, then `kubectl apply -f k8s/foodhub.yaml`
6. `kubectl get pods`  -> SCREENSHOT C1 (all Running)
7. `kubectl get svc`   -> SCREENSHOT C2
8. Find your IP (`ipconfig`), open http://YOUR-IP:30080 -> SCREENSHOT C3 (browser address bar must show the IP). Also open /database.html -> C4.

## Q-D  Selenium
1. `cd selenium && pip install -r requirements.txt`
2. Make sure the app is up (compose or kind), then `python test_app.py http://localhost`
3. SCREENSHOT D1: the terminal showing "ALL TESTS PASSED (8/8)". The per-test screenshots are saved in selenium/screenshots/.

## Q-E  Submission
1. Fill your Name in Report/FA23-BSE-212_Report.docx and paste your screenshots under each section (A, B, C).
2. Zip the whole folder; the zip must be named with your Reg. No: FA23-BSE-212.zip
3. Viva: 23 December 2026 - be ready to explain each Dockerfile, the compose network/volume, each pipeline stage, and the NodePort 30080 mapping.

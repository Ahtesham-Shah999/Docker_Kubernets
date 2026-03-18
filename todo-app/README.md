# 🚀 Todo App — Full-Stack Containerized Application with Docker & Kubernetes

<div align="center">

![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Kubernetes](https://img.shields.io/badge/Kubernetes-326CE5?style=for-the-badge&logo=kubernetes&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Nginx](https://img.shields.io/badge/Nginx-009639?style=for-the-badge&logo=nginx&logoColor=white)

**A fully containerized, production-ready Todo application demonstrating modern DevOps practices**

*Assignment 2 — Containerization and Deployment using Docker & Kubernetes*

</div>

---

## 📋 Table of Contents

1. [Project Overview](#-project-overview)
2. [Application Architecture](#-application-architecture)
3. [Tech Stack](#-tech-stack)
4. [Project Structure](#-project-structure)
5. [Prerequisites](#-prerequisites)
6. [Task 1 — Docker Containerization](#-task-1--docker-containerization)
7. [Task 2 — Docker Compose Multi-Container Setup](#-task-2--docker-compose-multi-container-setup)
8. [Task 3 — Kubernetes Deployment](#-task-3--kubernetes-deployment)
9. [Task 4 — Persistent Storage](#-task-4--persistent-storage)
10. [Task 5 — Horizontal Pod Autoscaling](#-task-5--horizontal-pod-autoscaling)
11. [API Reference](#-api-reference)
12. [Troubleshooting](#-troubleshooting)

---

## 🌟 Project Overview

This project is a **full-stack Todo Application** designed and deployed using modern containerization and orchestration technologies. The application lets users create, complete, and delete tasks with data stored persistently in MongoDB.

The project demonstrates the complete DevOps lifecycle:

| Phase | Technology | Purpose |
|-------|-----------|---------|
| **Develop** | React.js + Node.js | Frontend UI + REST API backend |
| **Containerize** | Docker | Package each service into isolated containers |
| **Compose** | Docker Compose | Run all services together locally with networking |
| **Orchestrate** | Kubernetes | Deploy, scale, and manage containers in production |
| **Persist** | PV + PVC | Ensure database data survives pod restarts |
| **Scale** | HPA | Automatically add/remove backend pods based on CPU load |

### Key Features

- ✅ **Create** new todos with a title
- ✅ **Complete** todos by toggling their status
- ✅ **Delete** individual todos
- ✅ **Persistent storage** — todos survive container restarts
- ✅ **Scalable** — backend automatically scales from 2 to 5 pods under load
- ✅ **Health-checked** — Kubernetes routes traffic only to healthy pods
- ✅ **Fault-tolerant** — backend retries MongoDB connection up to 10 times on startup

---

## 🏗️ Application Architecture

### High-Level Architecture

```
                        ┌─────────────────────────────────────────────┐
                        │              USER'S BROWSER                  │
                        └───────────────────┬─────────────────────────┘
                                            │ HTTP requests
                                            ▼
                        ┌─────────────────────────────────────────────┐
                        │          NGINX (Port 80/3000)                │
                        │   Serves React SPA + Reverse Proxies /api   │
                        └──────────────────┬──────────────────────────┘
                                           │ /api/* proxy_pass
                                           ▼
                        ┌─────────────────────────────────────────────┐
                        │        NODE.JS / EXPRESS (Port 5000)         │
                        │   REST API: GET/POST/PUT/DELETE /api/todos  │
                        └──────────────────┬──────────────────────────┘
                                           │ Mongoose ODM
                                           ▼
                        ┌─────────────────────────────────────────────┐
                        │           MONGODB (Port 27017)               │
                        │   Database: tododb | Collection: todos       │
                        │   Mounted Volume: /data/db (persistent)      │
                        └─────────────────────────────────────────────┘
```

### Kubernetes Architecture

```
                    ┌────────────────────────────────────────────────────────┐
                    │                  KUBERNETES CLUSTER                     │
                    │                                                          │
                    │  ┌─────────────────────────────────────────────────┐   │
                    │  │  NodePort Service :30001                         │   │
                    │  │         │                                         │   │
                    │  │         ▼                                         │   │
                    │  │  Frontend Deployment (3 replicas)                 │   │
                    │  │  [Pod:nginx] [Pod:nginx] [Pod:nginx]             │   │
                    │  │         │ /api proxy                              │   │
                    │  │         ▼                                         │   │
                    │  │  ClusterIP Service :5000 (backend-service)       │   │
                    │  │         │                                         │   │
                    │  │         ▼                                         │   │
                    │  │  Backend Deployment (2→5 replicas via HPA)       │   │
                    │  │  [Pod:node] ... [Pod:node]  ◄── HPA (CPU 70%)   │   │
                    │  │         │                                         │   │
                    │  │         ▼                                         │   │
                    │  │  ClusterIP Service :27017 (mongo-service)        │   │
                    │  │         │                                         │   │
                    │  │         ▼                                         │   │
                    │  │  MongoDB Deployment (1 replica)                  │   │
                    │  │  [Pod:mongo] ←── PVC (1Gi) ←── PV (hostPath)   │   │
                    │  └─────────────────────────────────────────────────┘   │
                    └────────────────────────────────────────────────────────┘
```

### Data Flow

```
Browser → Nginx (serves React) → [/api/*] → Express Backend → MongoDB
                                                    ↑
                                     Mongoose Schema (Todo model)
                                     { title, completed, createdAt }
```

---

## 🛠️ Tech Stack

| Layer | Technology | Version | Role |
|-------|-----------|---------|------|
| **Frontend** | React.js | 18.x | Single-page application UI |
| **Web Server** | Nginx | Alpine | Serves the React build + API reverse proxy |
| **Backend** | Node.js | 18 LTS | JavaScript runtime |
| **API Framework** | Express.js | 4.18.x | REST API server |
| **ODM** | Mongoose | 7.x | MongoDB object modeling |
| **Database** | MongoDB | 6.0 | NoSQL document store |
| **Containerization** | Docker | 20+ | Image building & container runtime |
| **Composition** | Docker Compose | 2.x | Local multi-container orchestration |
| **Orchestration** | Kubernetes | 1.25+ | Production container orchestration |
| **Local K8s** | Minikube | 1.28+ | Local Kubernetes cluster for testing |
| **Autoscaling** | HPA (autoscaling/v2) | — | Horizontal Pod Autoscaler |

---

## 📁 Project Structure

```
Devops_AS2/
└── todo-app/
    ├── 📄 docker-compose.yml          # Multi-service local orchestration
    ├── 📄 README.md                   # This documentation file
    │
    ├── 🎨 frontend/
    │   ├── Dockerfile                 # Multi-stage: Node build → Nginx serve
    │   ├── nginx.conf                 # Nginx config with /api reverse proxy
    │   ├── package.json               # React 18 + dependencies
    │   ├── public/
    │   │   └── index.html             # HTML entry point
    │   └── src/
    │       ├── App.js                 # Main React component (full CRUD UI)
    │       ├── App.css                # Dark-themed modern styles
    │       └── index.js               # React DOM entry point
    │
    ├── ⚙️ backend/
    │   ├── Dockerfile                 # Node.js 18 Alpine image
    │   ├── package.json               # Express, Mongoose, cors, dotenv
    │   ├── server.js                  # Express REST API + MongoDB retry logic
    │   └── models/
    │       └── Todo.js                # Mongoose schema: title, completed, createdAt
    │
    └── ☸️ k8s/
        ├── frontend-deployment.yaml   # Frontend: 3 replicas, Nginx pods
        ├── frontend-service.yaml      # NodePort service on port 30001
        ├── backend-deployment.yaml    # Backend: 3 replicas + readiness/liveness probes
        ├── backend-service.yaml       # ClusterIP service on port 5000
        ├── mongo-deployment.yaml      # MongoDB: 1 replica with PVC volume mount
        ├── mongo-service.yaml         # ClusterIP service on port 27017
        ├── mongo-pv.yaml              # PersistentVolume: 1Gi hostPath
        ├── mongo-pvc.yaml             # PersistentVolumeClaim: 1Gi request
        └── hpa.yaml                   # HPA: min=2, max=5, CPU target=70%
```

---

## ✅ Prerequisites

Make sure the following tools are installed before starting:

| Tool | Installation | Purpose |
|------|-------------|---------|
| **Docker Desktop** | [docker.com/products/docker-desktop](https://www.docker.com/products/docker-desktop) | Build & run containers |
| **kubectl** | `winget install Kubernetes.kubectl` | Kubernetes CLI |
| **Minikube** | `winget install Kubernetes.minikube` | Local Kubernetes cluster |
| **Git** | [git-scm.com](https://git-scm.com) | Clone & version control |
| **Node.js 18+** | [nodejs.org](https://nodejs.org) | (Optional) local development only |

---

## 🐳 Task 1 — Docker Containerization

Each service has its own `Dockerfile`. Here's how each is built and run independently.

### Frontend Dockerfile (Multi-Stage Build)

```dockerfile
# Stage 1: Build React app
FROM node:18-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Stage 2: Serve with Nginx
FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

**Why multi-stage?** The Node.js build tools (~300MB) are discarded after building. The final Nginx image is only ~25MB.

### Backend Dockerfile

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 5000
CMD ["node", "server.js"]
```

### Build & Run Commands

```bash
# Navigate to project root
cd todo-app

# ── Build Images ──────────────────────────────────────────
docker build -t todo-frontend:latest ./frontend
docker build -t todo-backend:latest ./backend

# ── Run Containers Individually ───────────────────────────
# Frontend (visit http://localhost:3000)
docker run -d -p 3000:80 --name test-frontend todo-frontend:latest

# Backend (requires a running MongoDB)
docker run -d -p 5000:5000 \
  -e MONGO_URI=mongodb://host.docker.internal:27017/tododb \
  --name test-backend todo-backend:latest

# ── Verify Running Containers ─────────────────────────────
docker ps

# ── View Logs ─────────────────────────────────────────────
docker logs test-backend
docker logs test-frontend

# ── Test Backend Health ───────────────────────────────────
curl http://localhost:5000/health
# Expected: {"status":"ok","db":"connected"}

# ── Clean Up Test Containers ──────────────────────────────
docker rm -f test-frontend test-backend
```

---

## 🐙 Task 2 — Docker Compose Multi-Container Setup

Docker Compose runs all three services together with a shared network, environment variables, and volume configuration.

### Services Overview

| Service | Image | Port | Role |
|---------|-------|------|------|
| `frontend` | `todo-app-frontend` | `3000:80` | Nginx serving React app |
| `backend` | `todo-app-backend` | `5000:5000` | Express REST API |
| `mongo` | `mongo:6.0` | `27018:27017` | MongoDB database |

### Key Features of `docker-compose.yml`

- **MongoDB Healthcheck**: Backend only starts _after_ MongoDB passes a ping test
- **Named Volume** `mongo-data`: Data persists across container restarts
- **Shared Network** `todo-network`: All services communicate securely by name
- **Environment Variables**: Database URI, port configs injected at runtime

### Commands

```bash
# Navigate to project root
cd todo-app

# ── Start All Services (build images + run) ───────────────
docker compose up --build -d

# ── Check Status of All Services ─────────────────────────
docker compose ps

# ── View Logs ─────────────────────────────────────────────
docker compose logs -f              # All services
docker compose logs -f backend      # Backend only
docker compose logs -f mongo        # MongoDB only

# ── Stop All Services (keep data volume) ─────────────────
docker compose down

# ── Stop & Delete All Data (full reset) ──────────────────
docker compose down -v

# ── Restart a Single Service ──────────────────────────────
docker compose restart backend
```

### Access Points

| Service | URL |
|---------|-----|
| 🌐 Frontend App | http://localhost:3000 |
| 🔌 Backend API | http://localhost:5000/api/todos |
| 💊 Health Check | http://localhost:5000/health |
| 🍃 MongoDB (Docker) | mongodb://localhost:27018 |

### Expected Logs After Startup

```
todo-mongo    | {"t":{"$date":"..."},"s":"I","c":"NETWORK","id":23015,"ctx":"listener","msg":"Listening"}
todo-backend  | MongoDB connection attempt 1/10 → mongodb://mongo:27017/tododb
todo-backend  | 🚀 Server running on port 5000
todo-backend  | ✅ Connected to MongoDB: tododb
```

---

## ☸️ Task 3 — Kubernetes Deployment

### Step 1: Start Minikube

```bash
minikube start
```

### Step 2: Point Docker to Minikube's Registry

```bash
# Windows PowerShell
& minikube -p minikube docker-env --shell powershell | Invoke-Expression

# Linux / macOS
eval $(minikube docker-env)
```

### Step 3: Build Images Inside Minikube

```bash
docker build -t todo-frontend:latest ./frontend
docker build -t todo-backend:latest ./backend
```

> ⚠️ This step is **critical**. Images must be built inside Minikube's Docker daemon because `imagePullPolicy: Never` is set, meaning Kubernetes won't pull from Docker Hub.

### Step 4: Apply Kubernetes Manifests

```bash
# Apply in the correct order (dependencies first)
kubectl apply -f k8s/mongo-pv.yaml
kubectl apply -f k8s/mongo-pvc.yaml
kubectl apply -f k8s/mongo-deployment.yaml
kubectl apply -f k8s/mongo-service.yaml
kubectl apply -f k8s/backend-deployment.yaml
kubectl apply -f k8s/backend-service.yaml
kubectl apply -f k8s/frontend-deployment.yaml
kubectl apply -f k8s/frontend-service.yaml
kubectl apply -f k8s/hpa.yaml

# OR apply everything at once
kubectl apply -f k8s/
```

### Step 5: Verify All Resources

```bash
# All pods (should show Running)
kubectl get pods -o wide

# All services
kubectl get services

# All deployments (check READY column)
kubectl get deployments

# Storage status (PVC should show "Bound")
kubectl get pv,pvc

# Autoscaler status
kubectl get hpa

# Pod logs (if troubleshooting)
kubectl logs -l app=backend
kubectl logs -l app=mongo
```

### Step 6: Access the Application

```bash
# Get the frontend URL
minikube service frontend-service --url

# Or open directly in browser
minikube service frontend-service
```

### Kubernetes Deployments Summary

| Deployment | Replicas | Image | Key Config |
|-----------|---------|-------|-----------|
| `frontend-deployment` | 3 | `todo-frontend:latest` | Resources: 50m CPU / 64Mi RAM |
| `backend-deployment` | 3 | `todo-backend:latest` | Resources: 100m CPU / 128Mi RAM + Health Probes |
| `mongo-deployment` | 1 | `mongo:6.0` | PVC volume mounted at `/data/db` |

---

## 💾 Task 4 — Persistent Storage

MongoDB data is stored on a **PersistentVolume** so that data survives pod crashes and restarts.

### How It Works

```
MongoDB Pod
    │
    │  volumeMount: /data/db
    ▼
PersistentVolumeClaim (mongo-pvc)
    │
    │  binds to (storageClassName: manual)
    ▼
PersistentVolume (mongo-pv)
    │
    │  hostPath
    ▼
Minikube Node Disk: /data/mongo-storage
```

### Storage Configuration

| Parameter | Value |
|-----------|-------|
| PV Name | `mongo-pv` |
| PVC Name | `mongo-pvc` |
| Storage Class | `manual` |
| Storage Size | `1Gi` |
| Access Mode | `ReadWriteOnce` |
| Volume Type | `hostPath` → `/data/mongo-storage` |
| Reclaim Policy | `Retain` (data kept even after release) |

### Verify Storage Binding

```bash
kubectl get pv,pvc
```

Expected output:
```
NAME                        CAPACITY  ACCESS MODES  RECLAIM POLICY  STATUS  CLAIM
persistentvolume/mongo-pv   1Gi       RWO           Retain          Bound   default/mongo-pvc

NAME                              STATUS  VOLUME    CAPACITY  ACCESS MODES
persistentvolumeclaim/mongo-pvc   Bound   mongo-pv  1Gi       RWO
```

> The `STATUS` column must show **`Bound`** — this confirms PV and PVC are correctly linked.

---

## 📈 Task 5 — Horizontal Pod Autoscaling

The **HorizontalPodAutoscaler (HPA)** automatically adjusts the number of backend pods based on CPU usage.

### HPA Configuration

| Parameter | Value |
|-----------|-------|
| Target | `backend-deployment` |
| Minimum Pods | **2** |
| Maximum Pods | **5** |
| Scale-Up Trigger | **CPU > 70%** average |
| API Version | `autoscaling/v2` |

### How Autoscaling Works

```
Normal Load (CPU < 70%):   [Pod] [Pod]            ← 2 pods (minimum)
Medium Load (CPU ~80%):    [Pod] [Pod] [Pod]       ← 3 pods (scaled up)
High Load   (CPU ~90%):    [Pod] [Pod] [Pod] [Pod] ← 4 pods
Peak Load   (CPU 100%):    [Pod] ×5               ← 5 pods (maximum)
```

### Enable Metrics Server (Required for HPA)

```bash
minikube addons enable metrics-server
```

### Monitor Autoscaling in Real-Time

```bash
# Watch HPA status
kubectl get hpa -w

# Generate artificial CPU load (run in separate terminal)
kubectl run -i --tty load-generator --rm \
  --image=busybox \
  --restart=Never -- \
  /bin/sh -c "while sleep 0.01; do wget -q -O- http://backend-service:5000/health; done"
```

---

## 🔌 API Reference

All endpoints are available through the frontend's Nginx proxy at `/api/*` or directly at `http://localhost:5000`.

| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|-------------|---------|
| `GET` | `/api/todos` | Get all todos (sorted newest first) | — | `[{_id, title, completed, createdAt}]` |
| `POST` | `/api/todos` | Create a new todo | `{ "title": "string" }` | `{_id, title, completed, createdAt}` |
| `PUT` | `/api/todos/:id` | Toggle completed status | — | Updated todo object |
| `DELETE` | `/api/todos/:id` | Delete a todo by ID | — | `{ "message": "Todo deleted" }` |
| `GET` | `/health` | Health check + DB status | — | `{ "status": "ok", "db": "connected" }` |

### Example API Calls

```bash
# Get all todos
curl http://localhost:5000/api/todos

# Create a new todo
curl -X POST http://localhost:5000/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title": "Learn Kubernetes"}'

# Toggle todo completed (replace ID with actual MongoDB _id)
curl -X PUT http://localhost:5000/api/todos/64abc123def456

# Delete a todo
curl -X DELETE http://localhost:5000/api/todos/64abc123def456

# Health check
curl http://localhost:5000/health
```

---

## 🔧 Troubleshooting

### ❗ Data shows on frontend but not saving to MongoDB

**Cause:** The backend crashed on startup before MongoDB was ready. Now fixed with:
- `healthcheck` on the `mongo` service in `docker-compose.yml`
- `condition: service_healthy` on backend's `depends_on`
- Retry loop in `server.js` (10 attempts, 3 second delay)

```bash
# Verify backend is connected:
docker compose logs backend
# Should show: ✅ Connected to MongoDB: tododb
```

### ❗ MongoDB not visible in Compass

If you have a local MongoDB running on port 27017, Docker's MongoDB is mapped to **port 27018** to avoid conflict.

Connect Compass to: `mongodb://localhost:27018`

### ❗ Pods stuck in `Pending` state

```bash
kubectl describe pod <pod-name>
# Look at "Events" section at the bottom
```

Common causes:
- PVC not bound → check `kubectl get pvc` (STATUS must be `Bound`)
- Insufficient resources → check node capacity with `kubectl describe node`

### ❗ `ImagePullBackOff` error in Kubernetes

```bash
# Must rebuild images INSIDE Minikube's Docker daemon:
& minikube -p minikube docker-env --shell powershell | Invoke-Expression
docker build -t todo-frontend:latest ./frontend
docker build -t todo-backend:latest ./backend
```

### ❗ HPA shows `<unknown>` for CPU

```bash
# Enable Metrics Server addon
minikube addons enable metrics-server
kubectl rollout restart deployment backend-deployment
```

---

<div align="center">

**Built with ❤️ for DevOps Assignment 2**

*Docker · Kubernetes · MongoDB · React · Node.js*

</div>

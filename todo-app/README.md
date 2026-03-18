# Todo App — Docker & Kubernetes Deployment

## 1. Project Overview

A full-stack web-based **Todo Application** containerized using Docker and orchestrated with Kubernetes. The application allows users to create, complete, and delete todos, with data persisted in MongoDB.

---

## 2. Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js 18 + Nginx |
| Backend | Node.js + Express.js |
| Database | MongoDB 6.0 (Mongoose ODM) |
| Containerization | Docker + Docker Compose |
| Orchestration | Kubernetes (Minikube) |

---

## 3. Application Architecture

```
[Browser]
    │
    ▼
[Nginx:80] ──── serves ────> [React Frontend (SPA)]
    │
    │  /api/* proxy
    ▼
[Express Backend:5000]
    │
    │  Mongoose ODM
    ▼
[MongoDB:27017]
```

In Kubernetes:
```
[NodePort:30001] → [frontend-service] → [Frontend Pods (×3)]
                                              │ /api proxy
                                              ▼
                              [backend-service:5000] → [Backend Pods (×2–5, HPA)]
                                              │
                                              ▼
                              [mongo-service:27017] → [MongoDB Pod (×1)]
                                              │
                                              ▼
                                    [PersistentVolume (1Gi)]
```

---

## 4. Prerequisites

| Tool | Version | Purpose |
|------|---------|---------|
| Docker | 20+ | Build & run containers |
| Docker Compose | 2.x | Multi-container local dev |
| kubectl | 1.25+ | Kubernetes CLI |
| Minikube | 1.28+ | Local Kubernetes cluster |
| Node.js | 18+ | (Optional) Local development |
| Git | Any | Version control |

---

## 5. Docker Build & Run Instructions

### Build Images

```bash
# Build frontend image (multi-stage: React build → Nginx)
docker build -t todo-frontend:latest ./frontend

# Build backend image (Node.js + Express)
docker build -t todo-backend:latest ./backend
```

### Run & Test Individually

```bash
# Run frontend container (accessible at http://localhost:3000)
docker run -d -p 3000:80 --name test-frontend todo-frontend:latest

# Run backend container (requires MongoDB)
docker run -d -p 5000:5000 --name test-backend \
  -e MONGO_URI=mongodb://host.docker.internal:27017/tododb \
  todo-backend:latest

# Verify running containers
docker ps

# Check backend logs
docker logs test-backend

# Cleanup test containers
docker rm -f test-frontend test-backend
```

### Verify Health

```bash
curl http://localhost:5000/health
# Expected: {"status":"ok"}
```

---

## 6. Docker Compose Setup

Docker Compose orchestrates all three services on a shared `todo-network`.

### Start All Services

```bash
# Build images and start all services in detached mode
docker-compose up --build -d

# Check status of all services
docker-compose ps

# View backend logs
docker-compose logs backend

# View all logs with follow
docker-compose logs -f

# Stop all services
docker-compose down

# Stop and remove volumes
docker-compose down -v
```

### Access Points

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:5000/api/todos |
| Health Check | http://localhost:5000/health |
| MongoDB | localhost:27017 |

---

## 7. Kubernetes Deployment Steps

### Step 1: Start Minikube

```bash
minikube start
```

### Step 2: Configure Docker to use Minikube's Docker daemon

```bash
# On Linux/macOS:
eval $(minikube docker-env)

# On Windows (PowerShell):
& minikube -p minikube docker-env --shell powershell | Invoke-Expression
```

### Step 3: Build images inside Minikube

```bash
docker build -t todo-frontend:latest ./frontend
docker build -t todo-backend:latest ./backend
```

### Step 4: Apply all Kubernetes manifests

```bash
# Apply everything at once
kubectl apply -f k8s/

# Or apply in order:
kubectl apply -f k8s/mongo-pv.yaml
kubectl apply -f k8s/mongo-pvc.yaml
kubectl apply -f k8s/mongo-deployment.yaml
kubectl apply -f k8s/mongo-service.yaml
kubectl apply -f k8s/backend-deployment.yaml
kubectl apply -f k8s/backend-service.yaml
kubectl apply -f k8s/frontend-deployment.yaml
kubectl apply -f k8s/frontend-service.yaml
kubectl apply -f k8s/hpa.yaml
```

### Step 5: Verify Deployments

```bash
# Check all pods
kubectl get pods -o wide

# Check all services
kubectl get services

# Check all deployments
kubectl get deployments

# Check PV and PVC
kubectl get pv,pvc

# Check HPA
kubectl get hpa

# Check pod logs
kubectl logs -l app=backend
```

### Step 6: Access the Application

```bash
# Get the frontend URL
minikube service frontend-service --url

# Open in browser directly
minikube service frontend-service
```

---

## 8. Persistent Storage

MongoDB data is persisted using a **PersistentVolume (PV)** + **PersistentVolumeClaim (PVC)** pair.

| Resource | Details |
|----------|---------|
| PV Name | `mongo-pv` |
| PVC Name | `mongo-pvc` |
| Storage Size | 1Gi |
| Access Mode | ReadWriteOnce |
| Type | hostPath (`/data/mongo-storage`) |
| Reclaim Policy | Retain |

**How it works:**
1. `mongo-pv.yaml` creates a PersistentVolume that maps to `/data/mongo-storage` on the Minikube node
2. `mongo-pvc.yaml` creates a PersistentVolumeClaim that requests 1Gi of storage
3. The MongoDB Deployment mounts this PVC at `/data/db` (MongoDB's default data directory)
4. Data persists even if the MongoDB pod is restarted or deleted

```bash
# Verify storage binding
kubectl get pv,pvc
# STATUS should show "Bound" for the PVC
```

---

## 9. HPA Scaling Configuration

The **HorizontalPodAutoscaler (HPA)** automatically scales the backend based on CPU load.

| Parameter | Value |
|-----------|-------|
| Target Deployment | `backend-deployment` |
| Min Replicas | 2 |
| Max Replicas | 5 |
| Scale-Up Trigger | CPU > 70% average |

**How it works:**
- Kubernetes Metrics Server monitors CPU usage across all backend pods
- If average CPU utilization exceeds **70%**, new pods are added (up to 5 max)
- If CPU drops below 70%, pods are scaled down (to minimum 2)

```bash
# Monitor HPA status in real-time
kubectl get hpa -w

# Generate load to test autoscaling (run in a separate terminal)
kubectl run -i --tty load-generator --rm --image=busybox --restart=Never -- \
  /bin/sh -c "while sleep 0.01; do wget -q -O- http://backend-service:5000/health; done"
```

---

## 10. Project Folder Structure

```
todo-app/
├── frontend/
│   ├── Dockerfile              # Multi-stage: React build → Nginx
│   ├── nginx.conf              # Nginx config with /api proxy
│   ├── package.json            # React 18 dependencies
│   └── src/
│       ├── App.js              # Main React component (CRUD UI)
│       ├── index.js            # React entry point
│       └── App.css             # Modern dark-themed styles
├── backend/
│   ├── Dockerfile              # Node.js 18 Alpine image
│   ├── package.json            # Express, Mongoose, cors, dotenv
│   ├── server.js               # Express REST API server
│   └── models/
│       └── Todo.js             # Mongoose Todo schema
├── k8s/
│   ├── frontend-deployment.yaml  # 3 replicas, imagePullPolicy:Never
│   ├── frontend-service.yaml     # NodePort:30001
│   ├── backend-deployment.yaml   # 3 replicas + resource limits
│   ├── backend-service.yaml      # ClusterIP:5000
│   ├── mongo-deployment.yaml     # 1 replica + PVC mount
│   ├── mongo-service.yaml        # ClusterIP:27017
│   ├── mongo-pv.yaml             # 1Gi hostPath PV
│   ├── mongo-pvc.yaml            # 1Gi PVC
│   └── hpa.yaml                  # CPU autoscaler (2–5 replicas)
├── docker-compose.yml          # Local dev orchestration
└── README.md                   # This file
```

---

## API Reference

| Method | Endpoint | Description | Body |
|--------|----------|-------------|------|
| GET | `/api/todos` | Get all todos | — |
| POST | `/api/todos` | Create todo | `{ "title": "..." }` |
| PUT | `/api/todos/:id` | Toggle completed | — |
| DELETE | `/api/todos/:id` | Delete todo | — |
| GET | `/health` | Health check | — |

---

## Troubleshooting

### ❗ Todos show on screen but are NOT saved / MongoDB Compass shows empty DB

**Root Cause:** The backend crashes on startup if it tries to connect to MongoDB before MongoDB is ready. `depends_on` in Docker Compose only waits for the container to *start*, not for MongoDB to *accept connections*.

**Fix applied in this project:**
- The `mongo` service now has a `healthcheck` using `mongosh --eval "db.adminCommand('ping')"`.
- The `backend` service uses `depends_on: mongo: condition: service_healthy` — it only starts after Mongo passes the health check.
- `server.js` has a **retry loop** (10 attempts, 3s apart) so it can survive any remaining startup race.

**To verify everything is working after `docker compose up --build`:**
```bash
# 1. Watch backend logs — you should see "✅ Connected to MongoDB: tododb"
docker compose logs -f backend

# 2. Check all services are healthy
docker compose ps

# 3. Open MongoDB Compass and connect to:
#    mongodb://localhost:27017
#    You'll see the "tododb" database after adding your first todo.
```

---

### Pods stuck in Pending state
```bash
kubectl describe pod <pod-name>
# Check Events section for errors
```

### ImagePullBackOff error
```bash
# Make sure you built images inside Minikube's Docker daemon
eval $(minikube docker-env)   # Linux/macOS
# Windows PowerShell:
& minikube -p minikube docker-env --shell powershell | Invoke-Expression

docker build -t todo-frontend:latest ./frontend
docker build -t todo-backend:latest ./backend
```

### MongoDB connection refused (Kubernetes)
```bash
kubectl logs -l app=backend
# Check that mongo-pvc is Bound before backend starts
kubectl get pvc
# STATUS should read "Bound" — if Pending, check PV storageClassName matches PVC
kubectl describe pvc mongo-pvc
```

### HPA shows `<unknown>` for CPU
```bash
# Metrics Server must be enabled in Minikube
minikube addons enable metrics-server
kubectl get hpa -w
```

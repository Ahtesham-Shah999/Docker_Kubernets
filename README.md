# 🐳 Docker & Kubernetes Enterprise Deployment 

<div align="center">

![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Kubernetes](https://img.shields.io/badge/Kubernetes-326CE5?style=for-the-badge&logo=kubernetes&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Nginx](https://img.shields.io/badge/Nginx-009639?style=for-the-badge&logo=nginx&logoColor=white)

**A fully containerized, production-ready full-stack application demonstrating modern cloud-native DevOps practices.**

[🏗️ Architecture](#-system-architecture) • [🐳 Docker](#-docker-containerization) • [☸️ Kubernetes](#-kubernetes-orchestration) • [📈 Autoscaling](#-horizontal-pod-autoscaling) • [🚀 Quick Start](#-quick-start)

</div>

---

## 📌 Overview

This repository showcases the complete DevOps containerization and orchestration lifecycle for a full-stack **MERN (MongoDB, Express, React, Node.js)** application. 

It demonstrates how to transition an application from local development to a production-ready, scalable Kubernetes cluster. The core project is located within the `todo-app/` directory.

### 🌟 Key Technical Achievements

- **Multi-Stage Docker Builds**: Optimized container image sizes by discarding build tools (Node.js) and serving static assets via lightweight Nginx.
- **Docker Compose Orchestration**: Configured local multi-container networking with precise health-check dependencies.
- **Kubernetes Architecture**: Deployed resilient ReplicaSets using Deployments, exposing them via NodePort and ClusterIP Services.
- **Persistent State Management**: Implemented `PersistentVolume` (PV) and `PersistentVolumeClaim` (PVC) to decouple MongoDB storage from pod lifecycles.
- **Automated Scalability**: Configured Horizontal Pod Autoscaler (HPA) to dynamically scale backend pods based on CPU consumption.
- **Fault Tolerance**: Implemented database connection retry mechanisms and Kubernetes readiness/liveness probes.

---

## 🏗️ System Architecture

### Application Flow

```text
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

---

## 🐳 Docker Containerization

The project utilizes modular Dockerfiles for distinct environments.

### Optimized Frontend (Multi-stage)
React is compiled in a Node.js stage, and the static artifacts are passed to a lightweight Nginx container, dramatically reducing the image footprint and attack surface.

```yaml
# docker-compose.yml excerpt demonstrating healthcheck dependencies
  backend:
    build: ./backend
    depends_on:
      mongo:
        condition: service_healthy # Prevents race conditions during startup
```

---

## ☸️ Kubernetes Orchestration

The application is fully mapped to Kubernetes manifests located in `todo-app/k8s/`, demonstrating a microservices deployment topology.

```text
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
                    │  │  [Pod:node] ... [Pod:node]  ◄── HPA (CPU > 70%) │   │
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

---

## 📈 Horizontal Pod Autoscaling (HPA)

The system automatically responds to traffic spikes by scaling the backend Node.js API.

- **Target**: `backend-deployment`
- **Threshold**: Average CPU utilization > 70%
- **Scale Range**: Minimum 2 pods ↔ Maximum 5 pods
- **Validation**: Load tested by generating artificial traffic to the health endpoint, triggering successful scale-up events.

---

## 🚀 Quick Start

### 1. Local Docker Environment

Navigate to the project and start the multi-container setup:

```bash
cd todo-app
docker compose up --build -d
```
Access the application at `http://localhost:3000`.

### 2. Kubernetes Deployment (Minikube)

Ensure Minikube is running with the metrics-server enabled:

```bash
minikube start
minikube addons enable metrics-server
```

Point your local Docker daemon to Minikube's registry and build the images:

```bash
eval $(minikube docker-env) # Linux/macOS
# OR for Windows PowerShell:
# & minikube -p minikube docker-env --shell powershell | Invoke-Expression

cd todo-app
docker build -t todo-frontend:latest ./frontend
docker build -t todo-backend:latest ./backend
```

Apply the Kubernetes infrastructure:

```bash
kubectl apply -f k8s/
```

Access the deployed application:
```bash
minikube service frontend-service
```

---

## 🗂️ Project Structure

```
Docker_Kubernets/
└── todo-app/
    ├── docker-compose.yml          # Multi-service local orchestration
    ├── frontend/                   # React SPA + Nginx configurations
    │   └── Dockerfile              # Multi-stage build
    ├── backend/                    # Node.js/Express REST API
    │   └── Dockerfile              # Backend container build
    └── k8s/                        # Kubernetes Manifests
        ├── frontend-deployment.yaml
        ├── frontend-service.yaml
        ├── backend-deployment.yaml
        ├── backend-service.yaml
        ├── mongo-deployment.yaml
        ├── mongo-service.yaml
        ├── mongo-pv.yaml           # Persistent Volume definition
        ├── mongo-pvc.yaml          # PV Claim for database storage
        └── hpa.yaml                # Autoscaling rules
```

---

## 👨‍💻 Author

**Ahtesham Shah**
- 🌐 [GitHub](https://github.com/Ahtesham-Shah999)
- 💼 Cloud-Native DevOps & Software Engineering

---

<div align="center">
  <i>⭐ If this project helped you understand Docker and Kubernetes, consider leaving a star!</i>
</div>

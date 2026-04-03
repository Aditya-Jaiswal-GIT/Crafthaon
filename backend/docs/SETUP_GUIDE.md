# 🛠️ PlanSphere Setup & Troubleshooting Guide

This guide covers everything you need to know about setting up, running, and troubleshooting the PlanSphere application.

---

## 🚀 Quick Start

### 1. Start the Server

**Method 1: The Easiest Way (Recommended)**
Simply run the batch file in the root directory:
```bash
run.bat
```

**Method 2: Manual Command**
If you prefer running the command manually:
```bash
.\Roshanenv\Scripts\python.exe -m uvicorn backend.app.main:app --reload --host 0.0.0.0 --port 8000
```

### 2. Access the Application
Open your browser and navigate to: **http://localhost:8000**

---

## 📊 Database Setup

The application uses a PostgreSQL database running in a Docker container.

### Container Information
- **Container Name:** `plansphereai-db-1`
- **Database Name:** `plansphere`
- **User/Password:** `plansphere` / `plansphere`
- **Port:** 5432 (exposed on localhost)

### Managing the Database

**View all tables:**
```bash
docker exec plansphereai-db-1 psql -U plansphere -d plansphere -c "\dt"
```

**Access database shell:**
```bash
docker exec -it plansphereai-db-1 psql -U plansphere -d plansphere
```

**Completely Reset Database:**
If you need to wipe everything and start fresh:
```bash
# Stop everything and remove volumes
docker-compose down -v

# Start fresh database
docker-compose up -d db

# Start web server (creates tables automatically)
run.bat
```

---

## 👤 Creating Users

**Option 1: Web Interface**
1. Go to http://localhost:8000
2. Click "Register"
3. Fill in details and sign up

**Option 2: Command Line Script**
```bash
.\Roshanenv\Scripts\python.exe scripts\create_user.py
```

---

## ⚠️ Troubleshooting "uvicorn not found"

If you try to run `uvicorn` directly and get an error:
```
uvicorn : The term 'uvicorn' is not recognized...
```

**The Reason:**
`uvicorn` is installed inside the `Roshanenv` virtual environment, not globally on your computer.

**The Solution:**
Always use `run.bat` or the full path command shown in the Quick Start section.

---

## ⚡ Quick Reference Cheat Sheet

| Action | Command |
|--------|---------|
| **Start Server** | `run.bat` |
| **Stop Server** | Press `Ctrl+C` |
| **View Database** | `docker exec -it plansphereai-db-1 psql -U plansphere -d plansphere` |
| **Create User** | `.\Roshanenv\Scripts\python.exe scripts\create_user.py` |
| **Check Containers** | `docker ps` |
| **Restart DB** | `docker-compose restart db` |

**Important URLs:**
- Main App: http://localhost:8000
- API Docs: http://localhost:8000/docs
- Health Check: http://localhost:8000/health

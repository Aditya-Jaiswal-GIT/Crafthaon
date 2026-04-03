# PlanSphere.AI - Smart Timetable Management System

A modern, AI-powered timetable generation and management system built with FastAPI and PostgreSQL.

## 🚀 Quick Start

**Start the server:**
```bash
run.bat
```

**Access application:** http://localhost:8000

## 📋 Prerequisites

- Docker Desktop (for database)
- Python 3.10+ (included in `Roshanenv/`)

## 📁 Project Structure

```
PLANSPHERE.AI/
├── app/                    # FastAPI application code
│   ├── main.py            # Application entry point
│   ├── models.py          # Database models
│   ├── schemas.py         # Pydantic schemas
│   ├── database.py        # Database configuration
│   └── api/v1/            # API routes
├── static/                # CSS, JavaScript, images
├── templates/             # HTML templates
├── scripts/               # Utility scripts
│   ├── create_user.py     # Create users
│   ├── security-check.ps1 # Security checks
│   └── inspect_db.py      # Database inspection
├── docs/                  # Documentation
│   ├── QUICK_START.md
│   ├── QUICK_REFERENCE.md
│   ├── FRESH_DATABASE_SETUP.md
│   └── ... (more guides)
├── Roshanenv/             # Python virtual environment
├── images/                # Image assets
├── docker-compose.yml     # Docker configuration
├── requirements.txt       # Python dependencies
├── run.bat                # Quick start script
└── start-local.bat        # Advanced start script
```

## 🎯 Common Tasks

### Starting the Server

**Simplest method:**
```bash
run.bat
```

**With full checks:**
```bash
start-local.bat
```

**Manual command (from the repo root):**
```bash
.\Roshanenv\Scripts\python.exe -m uvicorn backend.app.main:app --reload --host 0.0.0.0 --port 8000
```

### Creating a User

**Method 1: Web Interface (Recommended)**
1. Go to http://localhost:8000
2. Click "Register"
3. Fill in your details and register

**Method 2: Python Script**
```bash
.\Roshanenv\Scripts\python.exe scripts\create_user.py
```

### Stopping the Server
- Press `Ctrl+C` in the terminal

### Database Management

**View all tables:**
```bash
docker exec plansphereai-db-1 psql -U plansphere -d plansphere -c "\dt"
```

**View all users:**
```bash
docker exec plansphereai-db-1 psql -U plansphere -d plansphere -c "SELECT id, email, full_name, is_admin FROM users;"
```

**Access database shell:**
```bash
docker exec -it plansphereai-db-1 psql -U plansphere -d plansphere
```

**Reset database completely:**
```bash
docker-compose down -v
docker-compose up -d db
run.bat
```

## 🔧 Configuration

Environment variables are in:
- `.env.local` - Local development
- `.env` - Docker environment (gitignored)
- `.env.example` - Template

Key variables:
- `DATABASE_URL` - PostgreSQL connection string
- `SECRET_KEY` - JWT secret key
- `GROK_API_KEY` - AI API key (optional)

## 📚 Documentation

All documentation is in the `docs/` folder:

- **[Quick Start Guide](docs/QUICK_START.md)** - Detailed setup
- **[Quick Reference](docs/QUICK_REFERENCE.md)** - Common commands
- **[Fresh Database Setup](docs/FRESH_DATABASE_SETUP.md)** - Database info
- **[Why Uvicorn Doesn't Work](docs/WHY_UVICORN_DOESNT_WORK.md)** - Command help
- **[Timetable Generator Guide](docs/TIMETABLE_GENERATOR_GUIDE.md)** - Using AI generator
- **[Testing Guide](docs/TESTING_GUIDE.md)** - Testing procedures
- **[Implementation Summary](docs/IMPLEMENTATION_SUMMARY.md)** - Technical details

## 🌐 Important URLs

When the server is running:
- **Main App:** http://localhost:8000
- **API Docs (Swagger):** http://localhost:8000/docs
- **API Docs (ReDoc):** http://localhost:8000/redoc

## �️ Development

### Technologies Used
- **Backend:** FastAPI, Python 3.10
- **Database:** PostgreSQL 13
- **ORM:** SQLAlchemy
- **Authentication:** JWT with passlib
- **Containerization:** Docker & Docker Compose
- **Server:** Uvicorn (ASGI)

### Running Tests
```bash
.\Roshanenv\Scripts\python.exe -m pytest
```

### Code Style
```bash
.\Roshanenv\Scripts\python.exe -m black app/
```

## 🔐 Security

- Never commit `.env` files
- Change `SECRET_KEY` in production
- Store API keys in environment variables
- See [SECURITY_FIX_SUMMARY.md](docs/SECURITY_FIX_SUMMARY.md)

## 🆘 Troubleshooting

**Server won't start:**
1. Ensure Docker Desktop is running
2. Check database: `docker ps`
3. Verify port 8000 is not in use

**Database connection errors:**
1. Ensure database container is running
2. Check connection string in `.env.local`
3. Try: `docker-compose restart db`

**"uvicorn not found" error:**
- Use `run.bat` instead
- See [WHY_UVICORN_DOESNT_WORK.md](docs/WHY_UVICORN_DOESNT_WORK.md)

**Python/Module errors:**
- Ensure using Roshanenv: `.\Roshanenv\Scripts\python.exe`

For more help, see documentation in `docs/` folder.

## 📝 License

[Your License Here]

## 🤝 Contributing

1. Make changes in your local environment
2. Test with `run.bat`
3. Test with Docker: `docker-compose up --build`
4. Document any new features

---

**Quick Command Reference:**
```bash
# Start server
run.bat

# Create user
.\Roshanenv\Scripts\python.exe scripts\create_user.py

# View database
docker exec -it plansphereai-db-1 psql -U plansphere -d plansphere

# Stop everything
docker-compose down
```

**Ready to start! Run `run.bat` and visit http://localhost:8000** 🚀

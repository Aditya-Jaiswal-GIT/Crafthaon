# run.bat - Simple server starter
@echo off
cd /d %~dp0
set DATABASE_URL=postgresql+psycopg2://plansphere:plansphere@localhost:5432/plansphere
set SECRET_KEY=dev-secret-change-me-please
..\Roshanenv\Scripts\python.exe -m uvicorn backend.app.main:app --reload --host 0.0.0.0 --port 8000

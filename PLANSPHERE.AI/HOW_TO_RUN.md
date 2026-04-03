# 🚀 How to Run PlanSphere.AI

## Quick Start (Recommended)

Just like in the Mongo-SIH folder, you can now start everything with one click!

### Option 1: Double-Click (Easiest)
Simply **double-click** this file:
```
START_APP.bat
```

This will:
1. ✅ Start the backend server automatically
2. ✅ Open your browser to http://localhost:8000
3. ✅ Show all server logs in the console

### Option 2: Python Script
Run this command in your terminal:
```bash
python run_app.py
```

---

## What Happens When You Run It

```
======================================================================
  PlanSphere.AI - Enhanced Timetable Generator
======================================================================

Starting application...

[1/3] Backend directory: C:\Users\...\PLANSPHERE.AI\backend
[2/3] Starting FastAPI server...
      Waiting for server to start...
      [OK] Server started successfully!

[3/3] Opening browser...
      Opening: http://127.0.0.1:8000

======================================================================
  PlanSphere.AI is now running!
======================================================================

  Frontend URL: http://127.0.0.1:8000
  API Docs: http://127.0.0.1:8000/docs

  Press Ctrl+C to stop the server
======================================================================
```

Your browser will automatically open to the application!

---

## Stopping the Server

Press **Ctrl+C** in the console window to stop the server.

---

## Alternative: Manual Start (Old Way)

If you prefer the manual way:

### Windows (PowerShell):
```powershell
cd backend
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

### Then open browser manually:
```
http://127.0.0.1:8000
```

**IMPORTANT:** Always use `http://127.0.0.1:8000`, NOT `http://localhost:8000`  
(They're the same server but browsers cache them separately causing issues!)

---

## Troubleshooting

### If the browser doesn't open automatically:
Manually go to: **http://127.0.0.1:8000**

### If you get "port already in use":
1. Kill any existing Python/uvicorn process
2. Or use the running instance (it's already serving your app!)

### If you get "module not found":
```bash
cd backend
pip install -r requirements.txt
```

---

## Files Created

- **`run_app.py`** - Python startup script (like Mongo-SIH's app_with_navigation.py)
- **`START_APP.bat`** - Windows batch file for double-click startup

---

## Summary

**Before (Manual)**:
1. Open terminal
2. Navigate to backend
3. Run uvicorn command
4. Remember the URL
5. Open browser manually
6. Type URL

**Now (Automatic)**:
1. Double-click `START_APP.bat` ✨
2. Done! Browser opens automatically 🎉

Enjoy your enhanced PlanSphere.AI! 🚀

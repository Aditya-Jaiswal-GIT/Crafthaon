# Quick Fix: Network Error During Login

## Problem Identified ✅

The backend server wasn't running! That's why you got "Network error during login".

## Solution Applied ✅

I've started the backend server manually. It's now running on:
- **http://localhost:8000**

## Login Now!

**Credentials:**
- Email: `admin@plansphere.ai`  
- Password: `admin`

Open your browser to **http://localhost:8000** and try logging in again!

---

## Why Did This Happen?

The `run_app.py` script starts a subprocess for the server, but sometimes it fails silently or gets terminated. 

## Better Way to Run (Recommended)

Instead of using `run_app.py`, directly run:

### Option 1: Manual Start (Most Reliable)
```bash
cd backend
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Then open browser to: http://localhost:8000

### Option 2: Use PowerShell Script (Alternative)
The `run.ps1` file if it exists, or create a simpler startup method.

---

## Current Status

✅ **Backend Server**: Running on port 8000  
✅ **Database**: Connected and ready  
✅ **Admin User**: Created (admin@plansphere.ai / admin)  

**You can login now!** 🎉

---

## If You Need to Restart

1. Press Ctrl+C in the terminal to stop
2. Run again:
   ```bash
   cd backend
   python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```
3. Open browser to http://localhost:8000

That's it! Simple and reliable.

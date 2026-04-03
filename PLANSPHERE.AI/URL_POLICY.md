# IMPORTANT: Server URL Configuration

## Use ONLY ONE URL

Always use: **http://127.0.0.1:8000**

DO NOT use: ~~http://localhost:8000~~

## Why?

`localhost` and `127.0.0.1` are the same server, but browsers treat them as different domains:
- Different cookies
- Different cache
- Different localStorage
- Creates confusion and bugs!

## What I Fixed

1. Changed `run_app.py` to bind server ONLY to `127.0.0.1` (not `0.0.0.0`)
2. Browser always opens to `http://127.0.0.1:8000`
3. Prevents dual URL access

## Manual Start (if needed)

```bash
cd backend
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Then open browser to: **http://127.0.0.1:8000**

## Clear Your Browser Cache

After this fix:
1. Close ALL instances of http://localhost:8000
2. Clear browser cache (Ctrl+Shift+Delete)
3. Restart the server with the new settings
4. ONLY use http://127.0.0.1:8000

This ensures a single source of truth!

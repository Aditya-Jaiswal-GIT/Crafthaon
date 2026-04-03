"""
PlanSphere.AI Startup Script
Automatically starts the backend server and opens the frontend in your browser
Similar to Mongo-SIH's app_with_navigation.py
"""
import os
import sys
import time
import webbrowser
import subprocess
from pathlib import Path

def main():
    print("=" * 70)
    print("  PlanSphere.AI - Enhanced Timetable Generator")
    print("=" * 70)
    print("\nStarting application...\n")
    
    # Get the project root directory
    project_root = Path(__file__).parent
    backend_dir = project_root / "backend"
    
    # Check if backend directory exists
    if not backend_dir.exists():
        print("ERROR: Backend directory not found!")
        print(f"Expected: {backend_dir}")
        sys.exit(1)
    
    # Change to backend directory
    os.chdir(backend_dir)
    
    print(f"[1/3] Backend directory: {backend_dir}")
    print("[2/3] Starting FastAPI server...")
    
    # Start the uvicorn server
    try:
        # Start server in background - ONLY on localhost (127.0.0.1)
        server_process = subprocess.Popen(
            [sys.executable, "-m", "uvicorn", "app.main:app", "--reload", "--host", "127.0.0.1", "--port", "8000"],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True
        )
        
        print("      Waiting for server to start...")
        time.sleep(3)  # Give server time to start
        
        # Check if server is still running
        if server_process.poll() is None:
            print("      [OK] Server started successfully!")
            print("\n[3/3] Opening browser...")
            
            # Open browser to 127.0.0.1 (not localhost to avoid dual-URL confusion)
            url = "http://127.0.0.1:8000"
            print(f"      Opening: {url}")
            webbrowser.open(url)
            
            print("\n" + "=" * 70)
            print("  PlanSphere.AI is now running!")
            print("=" * 70)
            print(f"\n  Frontend URL: {url}")
            print(f"  API Docs: {url}/docs")
            print("\n  Press Ctrl+C to stop the server")
            print("=" * 70 + "\n")
            
            # Keep the script running and handle server output
            try:
                print("Server is running... (Press Ctrl+C to stop)\n")
                # Wait for the server process
                server_process.wait()
            except KeyboardInterrupt:
                print("\n\nShutting down server...")
                server_process.terminate()
                try:
                    server_process.wait(timeout=5)
                    print("Server stopped successfully!")
                except subprocess.TimeoutExpired:
                    print("Force killing server...")
                    server_process.kill()
                    server_process.wait()
                    print("Server killed!")
                print("\nGoodbye!")
                sys.exit(0)
        else:
            print("      [ERROR] Server failed to start!")
            print("\nERROR OUTPUT:")
            error_output = server_process.stderr.read()
            print(error_output)
            sys.exit(1)
            
    except FileNotFoundError:
        print("\nERROR: Python or uvicorn not found!")
        print("Please install dependencies:")
        print("  pip install -r requirements.txt")
        sys.exit(1)
    except Exception as e:
        print(f"\nERROR: {str(e)}")
        sys.exit(1)


if __name__ == "__main__":
    main()

"""
Quick Database Setup - Fixed Version
Creates tables and admin user with direct bcrypt usage
"""
import sys
from pathlib import Path

# Add backend to path
sys.path.insert(0, str(Path(__file__).parent.parent))

from app.database import engine, SessionLocal, Base
from app.models import User
from sqlalchemy import text
import bcrypt

def setup():
    print("\nSetting up database...")
    
    # Test connection
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        print("[OK] Database connected")
    except Exception as e:
        print(f"[ERROR] Database connection failed: {e}")
        return False
    
    # Create tables
    try:
        Base.metadata.create_all(bind=engine)
        print("[OK] Tables created")
    except Exception as e:
        print(f"[ERROR] Table creation failed: {e}")
        return False
    
    # Create admin user
    db = SessionLocal()
    try:
        admin = db.query(User).filter(User.email == "admin@plansphere.ai").first()
        
        if not admin:
            # Hash password with bcrypt directly
            password = "admin"
            hashed = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
            
            admin = User(
                email="admin@plansphere.ai",
                full_name="Administrator",
                role="admin",
                hashed_password=hashed.decode('utf-8')
            )
            db.add(admin)
            db.commit()
            print("[OK] Admin user created")
            print("\n" + "="*50)
            print("Login Credentials:")
            print("="*50)
            print("  Email:    admin@plansphere.ai")
            print("  Password: admin")
            print("="*50)
        else:
            print("[OK] Admin user already exists")
            print("  Email: admin@plansphere.ai")
            
        return True
    except Exception as e:
        print(f"[ERROR] User creation failed: {e}")
        import traceback
        traceback.print_exc()
        db.rollback()
        return False
    finally:
        db.close()

if __name__ == "__main__":
    if setup():
        print("\n[SUCCESS] Database is ready!\n")
        sys.exit(0)
    else:
        print("\n[FAILED] Setup incomplete\n")
        sys.exit(1)

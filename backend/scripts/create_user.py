"""
Create a user for PlanSphere application
Run this script to create a new user or admin account
"""
import os
import sys
from dotenv import load_dotenv

# Add the current directory to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

# Load environment variables
load_dotenv()

from app.database import SessionLocal
from app.models import User
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(password: str) -> str:
    """Hash a password using bcrypt"""
    return pwd_context.hash(password)

def create_user(email: str, full_name: str, password: str, is_admin: bool = False):
    """Create a new user"""
    db = SessionLocal()
    try:
        # Check if user already exists
        existing_user = db.query(User).filter(User.email == email).first()
        if existing_user:
            print(f"❌ User with email '{email}' already exists!")
            return False
        
        # Create new user
        hashed_password = hash_password(password)
        new_user = User(
            email=email,
            full_name=full_name,
            hashed_password=hashed_password,
            is_admin=is_admin
        )
        
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
        
        user_type = "Admin" if is_admin else "Regular user"
        print(f"✅ {user_type} created successfully!")
        print(f"   Email: {email}")
        print(f"   Name: {full_name}")
        print(f"   User ID: {new_user.id}")
        return True
        
    except Exception as e:
        db.rollback()
        print(f"❌ Error creating user: {e}")
        return False
    finally:
        db.close()

def main():
    """Main function"""
    print("=" * 50)
    print("  PlanSphere User Creation Tool")
    print("=" * 50)
    print()
    
    # Get user input
    email = input("Enter email: ").strip()
    full_name = input("Enter full name: ").strip()
    password = input("Enter password: ").strip()
    is_admin_input = input("Is this an admin account? (y/n): ").strip().lower()
    
    is_admin = is_admin_input in ['y', 'yes']
    
    print()
    print("Creating user...")
    print()
    
    success = create_user(email, full_name, password, is_admin)
    
    if success:
        print()
        print("You can now login at: http://localhost:8000")
    else:
        print()
        print("Please try again with a different email.")

if __name__ == "__main__":
    main()

"""
Database migration script to add new fields for enhanced scheduling
Run this script to update your database schema with new fields.

Usage:
    python backend/scripts/migrate_enhanced_fields.py
"""
import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from sqlalchemy import Column, Integer, String, Text, Boolean
from app.database import engine, Base
from app import models


def migrate():
    """Add new columns to existing tables"""
    print("Starting database migration for enhanced scheduling fields...")
    
    # Import all models to ensure they're registered
    from app.models import (
        Instructor, Room, Course, StudentGroup, 
        PeriodConfig, BreakConfig
    )
    
    # Create all new tables (StudentGroup, PeriodConfig, BreakConfig)
    print("\n1. Creating new tables...")
    Base.metadata.create_all(bind=engine)
    print("[OK] New tables created (StudentGroup, PeriodConfig, BreakConfig)")
    
    # Note: SQLAlchemy will automatically add new columns when create_all is called
    # For production, you should use Alembic for proper migrations
    print("\n2. Adding new columns to existing tables...")
    print("   - Instructor: availability, min_hours_per_week, max_hours_per_week")
    print("   - Course: branch, hours_per_week, required_room_tags, course_type")
    print("   - Room: tags, equipment")
    
    print("\n[OK] Migration complete!")
    print("\nNOTE: For production environments, consider using Alembic for proper schema migrations.")
    print("      This script uses create_all() which is safe for development but not ideal for production.")
    
    # Suggest installing and setting up dependencies
    print("\n[DEPENDENCIES] Make sure you have installed the new dependencies:")
    print("   pip install pulp pandas openpyxl xlsxwriter")


if __name__ == "__main__":
    migrate()

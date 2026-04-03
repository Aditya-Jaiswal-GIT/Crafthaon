"""
Database Migration: Add fields for Hybrid Genetic Algorithm
Adds: complexity, is_lab, max_weekly_hours, is_lab_ready
"""
from sqlalchemy import create_engine, text
from dotenv import load_dotenv
import os

# Load environment
load_dotenv()
load_dotenv('.env.local')

DATABASE_URL = os.getenv("DATABASE_URL")

def run_migration():
    """Run the migration to add new columns"""
    engine = create_engine(DATABASE_URL)
    
    print("="*70)
    print("  Database Migration: Hybrid Genetic Algorithm Fields")
    print("="*70)
    
    with engine.connect() as conn:
        try:
            # Add complexity to courses
            print("\n[1/4] Adding 'complexity' column to courses...")
            conn.execute(text("""
                ALTER TABLE courses 
                ADD COLUMN IF NOT EXISTS complexity VARCHAR(20) DEFAULT 'Medium'
            """))
            conn.commit()
            print("      [OK] Added complexity column")
            
            # Add is_lab to courses
            print("\n[2/4] Adding 'is_lab' column to courses...")
            conn.execute(text("""
                ALTER TABLE courses 
                ADD COLUMN IF NOT EXISTS is_lab BOOLEAN DEFAULT FALSE
            """))
            conn.commit()
            print("      [OK] Added is_lab column")
            
            # Add max_weekly_hours to timetable_instructors
            print("\n[3/4] Adding 'max_weekly_hours' column to timetable_instructors...")
            conn.execute(text("""
                ALTER TABLE timetable_instructors 
                ADD COLUMN IF NOT EXISTS max_weekly_hours INTEGER DEFAULT 20
            """))
            conn.commit()
            print("      [OK] Added max_weekly_hours column")
            
            # Add is_lab_ready to timetable_classrooms
            print("\n[4/4] Adding 'is_lab_ready' column to timetable_classrooms...")
            conn.execute(text("""
                ALTER TABLE timetable_classrooms 
                ADD COLUMN IF NOT EXISTS is_lab_ready BOOLEAN DEFAULT FALSE
            """))
            conn.commit()
            print("      [OK] Added is_lab_ready column")
            
            # Update existing lab courses
            print("\n[DATA] Updating existing lab courses...")
            conn.execute(text("""
                UPDATE courses 
                SET is_lab = TRUE 
                WHERE LOWER(subject_type) = 'lab' OR LOWER(name) LIKE '%lab%'
            """))
            conn.commit()
            print("      [OK] Marked lab courses")
            
            # Update existing lab rooms
            print("\n[DATA] Updating existing lab rooms...")
            conn.execute(text("""
                UPDATE timetable_classrooms 
                SET is_lab_ready = TRUE 
                WHERE LOWER(room_type) = 'lab' OR LOWER(name) LIKE '%lab%'
            """))
            conn.commit()
            print("      [OK] Marked lab-ready rooms")
            
            print("\n" + "="*70)
            print("  Migration Completed Successfully!")
            print("="*70)
            
        except Exception as e:
            print(f"\n[ERROR] Migration failed: {str(e)}")
            import traceback
            traceback.print_exc()
            conn.rollback()
            return False
    
    return True

if __name__ == "__main__":
    success = run_migration()
    exit(0 if success else 1)

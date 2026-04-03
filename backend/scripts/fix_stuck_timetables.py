"""
Script to fix timetables stuck in 'generating' or 'finalized' status
"""
import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.database import get_db
from app import models
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")
if not DATABASE_URL:
    print("ERROR: DATABASE_URL not found in environment variables")
    sys.exit(1)

# Create engine
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def fix_stuck_timetables():
    """Reset timetables stuck in generating or finalized without schedule_data"""
    db = SessionLocal()
    
    try:
        # Find timetables stuck in 'generating' status
        generating_timetables = db.query(models.Timetable).filter(
            models.Timetable.status == 'generating'
        ).all()
        
        print(f"\n Found {len(generating_timetables)} timetables stuck in 'generating' status")
        
        for tt in generating_timetables:
            print(f"   - ID: {tt.id}, Name: {tt.name}")
            # Reset to finalized so user can retry
            tt.status = 'finalized'
            db.add(tt)
        
        # Find timetables in 'finalized' with no schedule_data (failed generation)
        finalized_no_data = db.query(models.Timetable).filter(
            models.Timetable.status == 'finalized',
            models.Timetable.schedule_data == None
        ).all()
        
        print(f"\n Found {len(finalized_no_data)} timetables in 'finalized' with no schedule data")
        
        for tt in finalized_no_data:
            print(f"   - ID: {tt.id}, Name: {tt.name}, Status: keeping as 'finalized' for retry")
        
        # Find timetables with schedule_data but wrong status
        has_data_wrong_status = db.query(models.Timetable).filter(
            models.Timetable.schedule_data != None,
            models.Timetable.status.in_(['finalized', 'generating'])
        ).all()
        
        print(f"\n Found {len(has_data_wrong_status)} timetables with data but wrong status")
        
        for tt in has_data_wrong_status:
            print(f"   - ID: {tt.id}, Name: {tt.name}, Status: {tt.status} -> 'generated'")
            tt.status = 'generated'
            db.add(tt)
        
        db.commit()
        print("\n[OK] Database updated successfully!")
        
        # Show current status
        print("\n[REPORT] Current Timetable Status:")
        all_timetables = db.query(models.Timetable).order_by(models.Timetable.id.desc()).limit(10).all()
        for tt in all_timetables:
            has_data = "[Y]" if tt.schedule_data else "[N]"
            print(f"   ID: {tt.id:3d} | {tt.name:30s} | Status: {tt.status:12s} | Data: {has_data}")
        
    except Exception as e:
        print(f"\n[ERROR] Error: {str(e)}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    print("="*60)
    print("  Fixing Stuck Timetables")
    print("="*60)
    fix_stuck_timetables()

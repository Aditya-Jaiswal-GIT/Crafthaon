"""
Test the algorithm-based timetable generation
"""
import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app import models
from app.api.v1.algorithm_generator import generate_timetable_with_algorithm
from dotenv import load_dotenv
import json

# Load environment variables
load_dotenv()
load_dotenv('.env.local')

DATABASE_URL = os.getenv("DATABASE_URL")
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def test_algorithm_generation(timetable_id):
    """Test generation for a specific timetable"""
    db = SessionLocal()
    
    try:
        # Get timetable
        timetable = db.query(models.Timetable).filter(models.Timetable.id == timetable_id).first()
        if not timetable:
            print(f"[ERROR] Timetable {timetable_id} not found")
            return
        
        print(f"\n[TEST] Testing algorithm generation for timetable {timetable_id}")
        print(f"       Name: {timetable.name}")
        print(f"       Current status: {timetable.status}")
        
        # Set status
        timetable.status = 'generating'
        db.commit()
        
        # Generate
        print("[TEST] Calling algorithm generation...")
        schedule = generate_timetable_with_algorithm(timetable_id, db)
        
        # Check result
        db.refresh(timetable)
        print(f"\n[SUCCESS] Generation completed!")
        print(f"          Status: {timetable.status}")
        print(f"          Method: {timetable.generation_method}")
        
        if timetable.schedule_data:
            data = json.loads(timetable.schedule_data)
            print(f"          Days in schedule: {list(data.keys())}")
            
            total_slots = sum(len(periods) for periods in data.values())
            print(f"          Total slots: {total_slots}")
            
            # Show sample
            for day in list(data.keys())[:2]:
                print(f"\n          {day}:")
                for period, slot in list(data[day].items())[:3]:
                    print(f"            Period {period}: {slot['subject']} - {slot['teacher']} @ {slot['room']}")
        
    except Exception as e:
        print(f"\n[ERROR] Generation failed: {str(e)}")
        import traceback
        traceback.print_exc()
        
    finally:
        db.close()

if __name__ == "__main__":
    timetable_id = int(sys.argv[1]) if len(sys.argv) > 1 else 4
    print("="*70)
    print(f"  Algorithm-Based Timetable Generation Test")
    print("="*70)
    test_algorithm_generation(timetable_id)
    print("="*70)

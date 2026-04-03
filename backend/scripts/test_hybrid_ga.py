"""
Test the Hybrid Genetic Algorithm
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

# Load environment
load_dotenv()
load_dotenv('.env.local')

DATABASE_URL = os.getenv("DATABASE_URL")
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def test_hybrid_algorithm(timetable_id):
    """Test the hybrid genetic algorithm"""
    db = SessionLocal()
    
    try:
        # Get timetable
        timetable = db.query(models.Timetable).filter(
            models.Timetable.id == timetable_id
        ).first()
        
        if not timetable:
            print(f"[ERROR] Timetable {timetable_id} not found")
            return
        
        print(f"\n{'='*70}")
        print(f"  Testing Hybrid Genetic Algorithm")
        print(f"{'='*70}")
        print(f"Timetable: {timetable.name}")
        print(f"Status: {timetable.status}")
        print(f"{'='*70}\n")
        
        # Set status to generating
        timetable.status = 'generating'
        db.commit()
        
        # Run generation
        print("[TEST] Calling hybrid genetic algorithm...")
        schedule = generate_timetable_with_algorithm(timetable_id, db)
        
        # Display results
        db.refresh(timetable)
        
        print(f"\n{'='*70}")
        print(f"  GENERATION COMPLETE")
        print(f"{'='*70}")
        print(f"Status: {timetable.status}")
        print(f"Method: {timetable.generation_method}")
        print(f"Generated at: {timetable.generated_at}")
        
        if timetable.schedule_data:
            data = json.loads(timetable.schedule_data)
            total_slots = sum(len(periods) for periods in data.values())
            
            print(f"\nSchedule Summary:")
            print(f"  Days: {list(data.keys())}")
            print(f"  Total slots filled: {total_slots}")
            
            # Show sample from each day
            print(f"\nSample Schedule:")
            for day in list(data.keys())[:3]:  # First 3 days
                print(f"\n  {day}:")
                for period, slot in list(data[day].items())[:4]:  # First 4 periods
                    print(f"    Period {period}: {slot.get('subject', 'N/A')} - {slot.get('teacher', 'N/A')} @ {slot.get('room', 'N/A')}")
                if len(data[day]) > 4:
                    print(f"    ... ({len(data[day]) - 4} more periods)")
        
        print(f"\n{'='*70}\n")
        
    except Exception as e:
        print(f"\n[ERROR] Generation failed: {str(e)}")
        import traceback
        traceback.print_exc()
        
        # Reset status
        timetable.status = 'finalized'
        db.commit()
        
    finally:
        db.close()

if __name__ == "__main__":
    timetable_id = int(sys.argv[1]) if len(sys.argv) > 1 else 4
    test_hybrid_algorithm(timetable_id)

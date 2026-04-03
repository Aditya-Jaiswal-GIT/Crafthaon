"""
Manually trigger timetable generation for debugging
"""
import sys
import os
import asyncio
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.database import get_db
from app import models
from app.api.v1.generation_helpers import generate_timetable_with_grok
from dotenv import load_dotenv

# Load environment variables
load_dotenv()
load_dotenv('.env.local')

DATABASE_URL = os.getenv("DATABASE_URL")
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

async def test_generation(timetable_id):
    """Test generation for a specific timetable"""
    db = SessionLocal()
    
    try:
        # Get timetable
        timetable = db.query(models.Timetable).filter(models.Timetable.id == timetable_id).first()
        if not timetable:
            print(f"[ERROR] Timetable {timetable_id} not found")
            return
        
        print(f"\n[INFO] Testing generation for timetable {timetable_id}: {timetable.name}")
        print(f"       Current status: {timetable.status}")
        print(f"       Has schedule data: {'Yes' if timetable.schedule_data else 'No'}")
        
        # Set status to generating
        timetable.status = 'generating'
        db.commit()
        print("[INFO] Status changed to 'generating'")
        
        # Try to generate
        print("[INFO] Calling AI generation...")
        result = await generate_timetable_with_grok(timetable_id, db)
        
        # Check result
        db.refresh(timetable)
        print(f"\n[SUCCESS] Generation completed!")
        print(f"          Status: {timetable.status}")
        print(f"          Has schedule data: {'Yes' if timetable.schedule_data else 'No'}")
        if timetable.schedule_data:
            import json
            data = json.loads(timetable.schedule_data)
            print(f"          Schedule days: {list(data.keys())}")
        
    except Exception as e:
        print(f"\n[ERROR] Generation failed: {str(e)}")
        import traceback
        traceback.print_exc()
        
        # Reset status
        timetable.status = 'finalized'
        db.commit()
        print("[INFO] Status reset to 'finalized'")
        
    finally:
        db.close()

if __name__ == "__main__":
    timetable_id = int(sys.argv[1]) if len(sys.argv) > 1 else 11
    print("="*60)
    print(f"  Manual Timetable Generation Test (ID: {timetable_id})")
    print("="*60)
    asyncio.run(test_generation(timetable_id))

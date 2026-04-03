"""
Create Sample Data to Demonstrate Hybrid Genetic Algorithm
Shows: Morning Math rule, Lab blocks, Teacher workload limits
"""
import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app import models
from dotenv import load_dotenv
import json

# Load environment
load_dotenv()
load_dotenv('.env.local')

DATABASE_URL = os.getenv("DATABASE_URL")
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def create_demo_timetable():
    """Create a demo timetable with intelligent constraints"""
    db = SessionLocal()
    
    try:
        # Get a user (assume first user exists)
        user = db.query(models.User).first()
        if not user:
            print("[ERROR] No users found. Please create a user first.")
            return None
        
        print("\n" + "="*70)
        print("  Creating Demo Timetable for Hybrid GA")
        print("="*70)
        
        # Create timetable
        timetable = models.Timetable(
            name="Demo - Smart Algorithm Test",
            term="Spring 2025",
            created_by=user.id,
            status="draft",
            days_of_week="{Monday,Tuesday,Wednesday,Thursday,Friday}",
            periods_per_day=8,
            breaks_per_day=2,
            start_time="08:00",
            period_duration=45
        )
        db.add(timetable)
        db.flush()
        
        print(f"\n[1/4] Created timetable: {timetable.name} (ID: {timetable.id})")
        
        # Create courses with complexity and lab flags
        courses_data = [
            # Hard subjects (should go in morning)
            {"code": "MATH101", "name": "Advanced Mathematics", "complexity": "High", "is_lab": False, "sessions": 4},
            {"code": "PHYS101", "name": "Physics - Mechanics", "complexity": "High", "is_lab": False, "sessions": 3},
            {"code": "DS101", "name": "Data Structures", "complexity": "High", "is_lab": False, "sessions": 3},
            
            # Labs (need 2-hour blocks)
            {"code": "CHEM-L", "name": "Chemistry Lab", "complexity": "Medium", "is_lab": True, "sessions": 2},
            {"code": "CS-L", "name": "Computer Science Lab", "complexity": "Medium", "is_lab": True, "sessions": 2},
            
            # Regular subjects
            {"code": "ENG101", "name": "English Literature", "complexity": "Medium", "is_lab": False, "sessions": 3},
            {"code": "HIST101", "name": "World History", "complexity": "Low", "is_lab": False, "sessions": 2},
            {"code": "PE101", "name": "Physical Education", "complexity": "Low", "is_lab": False, "sessions": 2},
        ]
        
        for course_data in courses_data:
            course = models.Course(
                timetable_id=timetable.id,
                code=course_data["code"],
                name=course_data["name"],
                title=course_data["name"],
                complexity=course_data["complexity"],
                is_lab=course_data["is_lab"],
                sessions_per_week=course_data["sessions"],
                subject_type="Lab" if course_data["is_lab"] else "Theory",
                credits=3
            )
            db.add(course)
        
        db.flush()
        print(f"\n[2/4] Created {len(courses_data)} courses:")
        print(f"      - Hard (High complexity): 3 courses (Math, Physics, DS)")
        print(f"      - Labs: 2 courses (Chemistry Lab, CS Lab)")
        print(f"      - Regular: 3 courses (English, History, PE)")
        
        # Create teachers with different workload limits
        teachers_data = [
            {"name": "Dr. Smith (Senior)", "max_hours": 15},      # Senior - lower load
            {"name": "Prof. Johnson", "max_hours": 20},            # Normal
            {"name": "Dr. Williams (Senior)", "max_hours": 15},   # Senior - lower load
            {"name": "Prof. Brown", "max_hours": 25},             # Experienced - higher load
            {"name": "Dr. Davis", "max_hours": 20},               # Normal
        ]
        
        for teacher_data in teachers_data:
            teacher = models.TimetableInstructor(
                timetable_id=timetable.id,
                name=teacher_data["name"],
                max_weekly_hours=teacher_data["max_hours"],
                expertise="General"
            )
            db.add(teacher)
        
        db.flush()
        print(f"\n[3/4] Created {len(teachers_data)} teachers:")
        print(f"      - Senior teachers (15 hrs max): 2 teachers")
        print(f"      - Normal teachers (20 hrs max): 2 teachers")
        print(f"      - Experienced (25 hrs max): 1 teacher")
        
        # Create classrooms including lab-ready rooms
        rooms_data = [
            {"name": "Room 101", "is_lab": False, "capacity": 40},
            {"name": "Room 102", "is_lab": False, "capacity": 40},
            {"name": "Room 103", "is_lab": False, "capacity": 35},
            {"name": "Chemistry Lab A", "is_lab": True, "capacity": 30},
            {"name": "Computer Lab B", "is_lab": True, "capacity": 30},
            {"name": "Lecture Hall", "is_lab": False, "capacity": 100},
        ]
        
        for room_data in rooms_data:
            room = models.TimetableClassroom(
                timetable_id=timetable.id,
                name=room_data["name"],
                is_lab_ready=room_data["is_lab"],
                capacity=room_data["capacity"],
                room_type="Lab" if room_data["is_lab"] else "Lecture"
            )
            db.add(room)
        
        db.flush()
        print(f"\n[4/4] Created {len(rooms_data)} classrooms:")
        print(f"      - Lab-ready rooms: 2 (Chemistry Lab A, Computer Lab B)")
        print(f"      - Regular classrooms: 4")
        
        db.commit()
        
        print("\n" + "="*70)
        print("  Demo Timetable Created Successfully!")
        print("="*70)
        print(f"\nTimetable ID: {timetable.id}")
        print(f"Total Sessions Needed: {sum(c['sessions'] for c in courses_data)}")
        print(f"\nExpected Smart Behaviors:")
        print(f"  1. Math, Physics, DS -> Periods 1-4 (morning)")
        print(f"  2. Chemistry Lab, CS Lab -> 2-hour continuous blocks")
        print(f"  3. Senior teachers -> Max 15 hours (no penalty)")
        print(f"  4. Labs -> Only in lab-ready rooms")
        print(f"\n" + "="*70)
        
        return timetable.id
        
    except Exception as e:
        print(f"\n[ERROR] Failed to create demo data: {str(e)}")
        import traceback
        traceback.print_exc()
        db.rollback()
        return None
        
    finally:
        db.close()

if __name__ == "__main__":
    timetable_id = create_demo_timetable()
    
    if timetable_id:
        print(f"\nNext step: Run generation test with:")
        print(f"  python scripts\\test_hybrid_ga.py {timetable_id}")

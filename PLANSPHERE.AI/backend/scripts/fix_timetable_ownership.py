"""
Fix timetable ownership - assign orphaned timetables to admin user
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent.parent))

from app.database import SessionLocal
from app.models import Timetable, User
from sqlalchemy import text

db = SessionLocal()

try:
    # Get admin user
    admin = db.query(User).filter(User.email == "admin@plansphere.ai").first()
    
    if not admin:
        print("[ERROR] Admin user not found!")
        sys.exit(1)
    
    print(f"Admin user ID: {admin.id}")
    
    # Find timetables with no owner or wrong owner
    orphaned = db.query(Timetable).filter(
        (Timetable.created_by == None) | (Timetable.created_by != admin.id)
    ).all()
    
    if not orphaned:
        print("[OK] All timetables already owned by admin")
    else:
        print(f"\nFound {len(orphaned)} orphaned timetables")
        for tt in orphaned:
            print(f"  - Timetable {tt.id}: '{tt.name}' (owner: {tt.created_by})")
            tt.created_by = admin.id
        
        db.commit()
        print(f"\n[OK] Updated {len(orphaned)} timetables to be owned by admin")
    
    db.close()
    print("\nDone!")
    
except Exception as e:
    print(f"[ERROR] {e}")
    import traceback
    traceback.print_exc()
    db.rollback()
    sys.exit(1)

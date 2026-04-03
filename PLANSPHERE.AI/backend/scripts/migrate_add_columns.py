"""
SQL migration to add new columns to existing tables
Run this to sync database with enhanced models
"""

migration_sql = """
-- Add new columns to instructors table
ALTER TABLE instructors 
ADD COLUMN IF NOT EXISTS availability TEXT DEFAULT '{}',
ADD COLUMN IF NOT EXISTS min_hours_per_week INTEGER DEFAULT 4,
ADD COLUMN IF NOT EXISTS max_hours_per_week INTEGER DEFAULT 16;

-- Add new columns to courses table  
ALTER TABLE courses
ADD COLUMN IF NOT EXISTS branch VARCHAR(100),
ADD COLUMN IF NOT EXISTS hours_per_week INTEGER DEFAULT 3,
ADD COLUMN IF NOT EXISTS required_room_tags VARCHAR(500),
ADD COLUMN IF NOT EXISTS course_type VARCHAR(50) DEFAULT 'theory';

-- Add new columns to rooms table
ALTER TABLE rooms
ADD COLUMN IF NOT EXISTS tags VARCHAR(500),
ADD COLUMN IF NOT EXISTS equipment TEXT;

-- Create student_groups table if not exists
CREATE TABLE IF NOT EXISTS student_groups (
    id SERIAL PRIMARY KEY,
    timetable_id INTEGER REFERENCES timetables(id),
    name VARCHAR(200) NOT NULL,
    description TEXT,
    total_students INTEGER,
    batches TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create period_configs table if not exists
CREATE TABLE IF NOT EXISTS period_configs (
    id SERIAL PRIMARY KEY,
    timetable_id INTEGER REFERENCES timetables(id),
    periods_per_day INTEGER DEFAULT 8 NOT NULL,
    period_duration_minutes INTEGER DEFAULT 60 NOT NULL,
    day_start_time VARCHAR(10) DEFAULT '09:00' NOT NULL,
    days_of_week VARCHAR(200) DEFAULT 'Monday,Tuesday,Wednesday,Thursday,Friday' NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create break_configs table if not exists
CREATE TABLE IF NOT EXISTS break_configs (
    id SERIAL PRIMARY KEY,
    timetable_id INTEGER REFERENCES timetables(id),
    break_name VARCHAR(100) NOT NULL,
    after_period INTEGER NOT NULL,
    duration_minutes INTEGER NOT NULL,
    "order" INTEGER DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
"""

if __name__ == "__main__":
    import sys
    from pathlib import Path
    sys.path.insert(0, str(Path(__file__).parent.parent))
    
    from app.database import engine
    from sqlalchemy import text
    
    print("Running database migration...")
    print("=" * 70)
    
    try:
        with engine.connect() as conn:
            # Execute the migration
            conn.execute(text(migration_sql))
            conn.commit()
            print("[OK] Migration completed successfully!")
            print("\nColumns added:")
            print("  - instructors: availability, min_hours_per_week, max_hours_per_week")
            print("  - courses: branch, hours_per_week, required_room_tags, course_type")
            print("  - rooms: tags, equipment")
            print("\nTables created:")
            print("  - student_groups")
            print("  - period_configs")
            print("  - break_configs")
            print("\n" + "=" * 70)
            print("Database is now in sync with models!")
    except Exception as e:
        print(f"[ERROR] Migration failed: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

-- Database Migration for AI Timetable Generation
-- Run this SQL against your PostgreSQL database

ALTER TABLE timetables 
ADD COLUMN IF NOT EXISTS schedule_data TEXT,
ADD COLUMN IF NOT EXISTS generated_at TIMESTAMP,
ADD COLUMN IF NOT EXISTS generation_method VARCHAR(50),
ADD COLUMN IF NOT EXISTS periods_per_day INTEGER,
ADD COLUMN IF NOT EXISTS breaks_per_day INTEGER,
ADD COLUMN IF NOT EXISTS start_time VARCHAR(10),
ADD COLUMN IF NOT EXISTS period_duration INTEGER;

-- Update existing timetables to have default wizard values
UPDATE timetables 
SET periods_per_day = 8,
    breaks_per_day = 0,
    start_time = '08:00',
    period_duration = 45
WHERE periods_per_day IS NULL;

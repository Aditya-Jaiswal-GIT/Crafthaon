# app/api/v1/import_export_routes.py
"""
Import/Export endpoints for bulk data operations
Adapted from Mongo-SIH implementation
"""
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
import io
import pandas as pd
from typing import Literal

from ...database import get_db
from ... import models
from ...auth import get_current_user
from ...utils import parse_int, normalize_comma_list, load_dataframe_from_upload

router = APIRouter()


@router.get("/download-template/{entity}")
def download_template(
    entity: Literal["courses", "instructors", "student_groups"],
    format: str = "csv",
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    """
    Download CSV or Excel template for bulk import
    
    Args:
        entity: Type of entity (courses, instructors, student_groups)
        format: File format (csv or xlsx)
    """
    from fastapi.responses import StreamingResponse
    
    # Define column templates
    templates = {
        "courses": [
            'code', 'name', 'credits', 'hours_per_week', 'sessions_per_week',
            'course_type', 'branch', 'required_room_tags', 'complexity', 'is_lab'
        ],
        "instructors": [
            'name', 'email', 'phone', 'expertise', 'max_weekly_hours',
            'min_hours_per_week', 'max_hours_per_week', 'availability'
        ],
        "student_groups": [
            'name', 'description', 'total_students', 'batches'
        ]
    }
    
    if entity not in templates:
        raise HTTPException(status_code=404, detail=f"Template for {entity} not found")
    
    columns = templates[entity]
    filename_base = f"{entity}_template"
    
    if format == "csv":
        # Create CSV
        output = io.StringIO()
        import csv
        writer = csv.writer(output)
        writer.writerow(columns)
        
        mem = io.BytesIO()
        mem.write(output.getvalue().encode('utf-8'))
        mem.seek(0)
        
        return StreamingResponse(
            mem,
            media_type='text/csv',
            headers={'Content-Disposition': f'attachment; filename="{filename_base}.csv"'}
        )
    
    elif format in ('xlsx', 'xls'):
        # Create Excel
        df = pd.DataFrame(columns=columns)
        mem = io.BytesIO()
        
        writer_engine = None
        for engine in ['xlsxwriter', 'openpyxl']:
            try:
                with pd.ExcelWriter(mem, engine=engine) as writer:
                    df.to_excel(writer, index=False, sheet_name='Template')
                writer_engine = engine
                break
            except ModuleNotFoundError:
                mem.seek(0)
                mem.truncate(0)
                continue
        
        if not writer_engine:
            # Fallback to CSV
            output = io.StringIO()
            import csv
            writer = csv.writer(output)
            writer.writerow(columns)
            mem2 = io.BytesIO()
            mem2.write(output.getvalue().encode(' utf-8'))
            mem2.seek(0)
            return StreamingResponse(
                mem2,
                media_type='text/csv',
                headers={'Content-Disposition': f'attachment; filename="{filename_base}.csv"'}
            )
        
        mem.seek(0)
        return StreamingResponse(
            mem,
            media_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            headers={'Content-Disposition': f'attachment; filename="{filename_base}.xlsx"'}
        )
    
    else:
        raise HTTPException(status_code=400, detail="Unsupported format. Use csv or xlsx")


@router.post("/timetables/{tid}/courses/import")
async def import_courses(
    tid: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    """
    Import courses from CSV/Excel file
    
    Supports upsert: updates existing courses (matched by code) or creates new ones
    """
    # Verify timetable access
    timetable = db.query(models.Timetable).filter(models.Timetable.id == tid).first()
    if not timetable or timetable.created_by != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    try:
        df = load_dataframe_from_upload(file)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    
    # Normalize column names
    df.columns = [col.strip().lower() for col in df.columns]
    
    required_columns = {'code', 'name'}
    if not required_columns.issubset(set(df.columns)):
        raise HTTPException(
            status_code=400,
            detail=f'Missing required columns. Required: {", ".join(sorted(required_columns))}'
        )
    
    created, updated = 0, 0
    
    for _, row in df.iterrows():
        row_data = row.to_dict()
        code = str(row_data.get('code', '')).strip()
        if not code:
            continue
        
        # Check if exists
        course = db.query(models.Course).filter(
            models.Course.timetable_id == tid,
            models.Course.code == code
        ).first()
        
        # Parse data
        name = str(row_data.get('name', code)).strip()
        credits = parse_int(row_data.get('credits'), 0)
        hours_per_week = parse_int(row_data.get('hours_per_week'), 3)
        sessions_per_week = parse_int(row_data.get('sessions_per_week'), hours_per_week)
        
        course_type = str(row_data.get('course_type', row_data.get('type', 'theory'))).lower()
        course_type = 'practical' if 'prac' in course_type or 'lab' in course_type else 'theory'
        
        branch = str(row_data.get('branch', '')).strip() or None
        required_room_tags = row_data.get('required_room_tags', row_data.get('room_tags', ''))
        tags = ','.join(t.strip() for t in str(required_room_tags).split(',') if t.strip())
        
        complexity = str(row_data.get('complexity', 'Medium')).strip() or 'Medium'
        is_lab = str(row_data.get('is_lab', '')).lower() in ('true', '1', 'yes') or course_type == 'practical'
        
        if course:
            # Update
            course.name = name
            course.title = name
            course.credits = credits
            course.hours_per_week = hours_per_week
            course.sessions_per_week = sessions_per_week
            course.course_type = course_type
            course.branch = branch
            course.required_room_tags = tags
            course.complexity = complexity
            course.is_lab = is_lab
            updated += 1
        else:
            # Create
            course = models.Course(
                timetable_id=tid,
                code=code,
                name=name,
                title=name,
                credits=credits,
                hours_per_week=hours_per_week,
                sessions_per_week=sessions_per_week,
                course_type=course_type,  
                branch=branch,
                required_room_tags=tags,
                complexity=complexity,
                is_lab=is_lab
            )
            db.add(course)
            created += 1
    
    db.commit()
    
    return {
        'success': True,
        'created': created,
        'updated': updated,
        'message': f'Imported {created} new and updated {updated} existing courses'
    }


@router.post("/timetables/{tid}/instructors/import")
async def import_instructors(
    tid: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    """
    Import instructors from CSV/Excel file
    
    Supports upsert: updates existing instructors (matched by email) or creates new ones
    """
    # Verify timetable access
    timetable = db.query(models.Timetable).filter(models.Timetable.id == tid).first()
    if not timetable or timetable.created_by != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    try:
        df = load_dataframe_from_upload(file)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    
    # Normalize column names
    df.columns = [col.strip().lower() for col in df.columns]
    
    required_columns = {'name', 'email'}
    if not required_columns.issubset(set(df.columns)):
        raise HTTPException(
            status_code=400,
            detail=f'Missing required columns. Required: {", ".join(sorted(required_columns))}'
        )
    
    created, updated = 0, 0
    
    for _, row in df.iterrows():
        row_data = row.to_dict()
        email = str(row_data.get('email', '')).strip()
        if not email:
            continue
        
        # Check if exists
        instructor = db.query(models.TimetableInstructor).filter(
            models.TimetableInstructor.timetable_id == tid,
            models.TimetableInstructor.email == email
        ).first()
        
        # Parse data
        name = str(row_data.get('name', '')).strip()
        if not name:
            continue
        
        phone = str(row_data.get('phone', '')).strip() or None
        expertise = ','.join(normalize_comma_list(row_data.get('expertise', '')))
        max_weekly_hours = parse_int(row_data.get('max_weekly_hours'), 20)
        
        # Enhanced fields
        min_hours_per_week = parse_int(row_data.get('min_hours_per_week'), 4)
        max_hours_per_week = parse_int(row_data.get('max_hours_per_week'), max_weekly_hours)
        
        availability_raw = row_data.get('availability', '{}')
        if isinstance(availability_raw, (dict, list)):
            import json
            availability = json.dumps(availability_raw)
        elif not isinstance(availability_raw, str):
            availability = '{}'
        else:
            availability = availability_raw
        
        if instructor:
            # Update
            instructor.name = name
            instructor.phone = phone
            instructor.expertise = expertise
            instructor.max_weekly_hours = max_weekly_hours
            updated += 1
        else:
            # Create
            instructor = models.TimetableInstructor(
                timetable_id=tid,
                name=name,
                email=email,
                phone=phone,
                expertise=expertise,
                max_weekly_hours=max_weekly_hours
            )
            db.add(instructor)
            created += 1
    
    db.commit()
    
    return {
        'success': True,
        'created': created,
        'updated': updated,
        'message': f'Imported {created} new and updated {updated} existing instructors'
    }


@router.post("/timetables/{tid}/student-groups/import")
async def import_student_groups(
    tid: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    """
    Import student groups from CSV/Excel file
    """
    # Verify timetable access
    timetable = db.query(models.Timetable).filter(models.Timetable.id == tid).first()
    if not timetable or timetable.created_by != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    try:
        df = load_dataframe_from_upload(file)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    
    # Normalize column names
    df.columns = [col.strip().lower() for col in df.columns]
    
    required_columns = {'name'}
    if not required_columns.issubset(set(df.columns)):
        raise HTTPException(
            status_code=400,
            detail=f'Missing required columns. Required: {", ".join(sorted(required_columns))}'
        )
    
    created, updated = 0, 0
    
    for _, row in df.iterrows():
        row_data = row.to_dict()
        name = str(row_data.get('name', '')).strip()
        if not name:
            continue
        
        # Check if exists
        group = db.query(models.StudentGroup).filter(
            models.StudentGroup.timetable_id == tid,
            models.StudentGroup.name == name
        ).first()
        
        # Parse data
        description = str(row_data.get('description', '')).strip() or None
        total_students = parse_int(row_data.get('total_students'), 0)
        batches = str(row_data.get('batches', '')).strip() or None
        
        if group:
            # Update
            group.description = description
            group.total_students = total_students
            group.batches = batches
            updated += 1
        else:
            # Create
            group = models.StudentGroup(
                timetable_id=tid,
                name=name,
                description=description,
                total_students=total_students,
                batches=batches
            )
            db.add(group)
            created += 1
    
    db.commit()
    
    return {
        'success': True,
        'created': created,
        'updated': updated,
        'message': f'Imported {created} new and updated {updated} existing student groups'
    }

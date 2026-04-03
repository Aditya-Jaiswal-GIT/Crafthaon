# Helper functions for Grok AI timetable generation
import os
import json
import httpx
from datetime import datetime

from ... import models

async def gather_timetable_context(timetable_id: int, db):
    """Gather all context needed for AI timetable generation"""
    
    # Get timetable
    timetable = db.query(models.Timetable).filter(models.Timetable.id == timetable_id).first()
    if not timetable:
        return None
    
    # Get associated courses
    courses = db.query(models.Course).filter(models.Course.timetable_id == timetable_id).all()
    
    # Get associated instructors
    instructors = db.query(models.TimetableInstructor).filter(
        models.TimetableInstructor.timetable_id == timetable_id
    ).all()
    
    # Get associated classrooms
    classrooms = db.query(models.TimetableClassroom).filter(
        models.TimetableClassroom.timetable_id == timetable_id
    ).all()
    
    # Parse days of week
    days = []
    if timetable.days_of_week:
        days_str = timetable.days_of_week.replace("{", "").replace("}", "")
        days = [d.strip() for d in days_str.split(",") if d.strip()]
    
    context = {
        "timetable": {
            "id": timetable.id,
            "name": timetable.name,
            "periods_per_day": timetable.periods_per_day or 8,
            "breaks_per_day": timetable.breaks_per_day or 0,
            "start_time": timetable.start_time or "08:00",
            "period_duration": timetable.period_duration or 45,
            "days_of_week": days or ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]
        },
        "courses": [
            {
                "id": c.id,
                "code": c.code,
                "name": c.name or c.title,
                "sessions_per_week": c.sessions_per_week or 3,
                "type": c.subject_type or "Theory"
            }
            for c in courses
        ],
        "instructors": [
            {
                "id": i.id,
                "name": i.name,
                "expertise": i.expertise
            }
            for i in instructors
        ],
        "classrooms": [
            {
                "id": c.id,
                "name": c.name,
                "type": c.room_type or "Lecture",
                "capacity": c.capacity
            }
            for c in classrooms
        ]
    }
    
    return context


def construct_grok_prompt(context):
    """Construct a detailed prompt for Grok AI"""
    
    tt = context["timetable"]
    courses_list = "\n".join([f"  - {c['code']}: {c['name']} ({c['sessions_per_week']} sessions/week, Type: {c['type']})" 
                               for c in context["courses"]])
    instructors_list = "\n".join([f"  - {i['name']}" for i in context["instructors"]])
    classrooms_list = "\n".join([f"  - {c['name']} ({c['type']})" for c in context["classrooms"]])
    
    days = ", ".join(tt["days_of_week"])
    
    prompt = f"""You are an expert timetable scheduling algorithm. Generate a weekly class schedule with these constraints:

CONFIGURATION:
- Days: {days}
- Periods per day: {tt['periods_per_day']}
- Start time: {tt['start_time']}
- Period duration: {tt['period_duration']} minutes

COURSES:
{courses_list if courses_list else "  (No courses provided)"}

TEACHERS:
{instructors_list if instructors_list else "  (No instructors provided)"}

CLASSROOMS:
{classrooms_list if classrooms_list else "  (No classrooms provided)"}

STRICT RULES:
1. No teacher can be in two places at the same time
2. No classroom can be double-booked
3. Distribute courses evenly across the week based on sessions_per_week
4. Lab courses should use lab rooms when available

OUTPUT FORMAT - Return ONLY valid JSON (no markdown, no explanations):
{{
  "Monday": {{
    "1": {{"subject": "Course Name", "subject_code": "CODE", "teacher": "Teacher Name", "room": "Room Name", "type": "Theory"}},
    "2": {{"subject": "Course Name", "subject_code": "CODE", "teacher": "Teacher Name", "room": "Room Name", "type": "Lab"}}
  }},
  "Tuesday": {{
    "1": {{"subject": "Course Name", "subject_code": "CODE", "teacher": "Teacher Name", "room": "Room Name", "type": "Theory"}}
  }}
}}

Generate the complete weekly schedule now:"""
    
    return prompt


async def call_grok_api(prompt: str):
    """Call Grok AI API to generate schedule"""
    
    api_key = os.getenv("GROK_API_KEY")
    api_url = os.getenv("GROK_API_URL", "https://api.x.ai/v1/chat/completions")
    
    if not api_key:
        raise Exception("GROK_API_KEY not configured in environment")
    
    async with httpx.AsyncClient(timeout=60.0) as client:
        response = await client.post(
            api_url,
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {api_key}"
            },
            json={
                "messages": [
                    {
                        "role": "system",
                        "content": "You are a timetable scheduling expert. Always return valid JSON only."
                    },
                    {
                        "role": "user",
                        "content": prompt
                    }
                ],
                "model": "grok-beta",
                "temperature": 0.3
            }
        )
        
        if response.status_code != 200:
            raise Exception(f"Grok API error: {response.status_code} - {response.text}")
        
        return response.json()


def parse_grok_response(grok_response):
    """Extract and parse the schedule JSON from Grok's response"""
    
    try:
        # Get the assistant's message
        content = grok_response["choices"][0]["message"]["content"]
        
        # Strip markdown code fences if present
        content = content.strip()
        if content.startswith("```"):
            # Remove ```json or ``` at start
            content = content.split("\n", 1)[1] if "\n" in content else content[3:]
        if content.endswith("```"):
            content = content.rsplit("\n", 1)[0] if "\n" in content else content[:-3]
        
        content = content.strip()
        
        # Parse JSON
        schedule = json.loads(content)
        
        return schedule
    except Exception as e:
        raise Exception(f"Failed to parse Grok response: {str(e)}")


async def generate_timetable_with_grok(timetable_id: int, db):
    """Main function to generate timetable using Grok AI"""
    
    # Validate API key is configured before proceeding
    api_key = os.getenv("GROK_API_KEY")
    if not api_key or api_key == "your-grok-api-key-here":
        raise Exception("GROK_API_KEY not configured. Please set a valid API key in the .env file.")
    
    # 1. Gather context
    context = await gather_timetable_context(timetable_id, db)
    if not context:
        raise Exception("Timetable not found")
    
    # 2. Construct prompt
    prompt = construct_grok_prompt(context)
    
    # 3. Call Grok API
    grok_response = await call_grok_api(prompt)
    
    # 4. Parse response
    schedule = parse_grok_response(grok_response)
    
    # 5. Update database
    timetable = db.query(models.Timetable).filter(models.Timetable.id == timetable_id).first()
    timetable.schedule_data = json.dumps(schedule)
    timetable.status = "generated"
    timetable.generated_at = datetime.utcnow()
    timetable.generation_method = "ai"
    db.commit()
    
    return schedule


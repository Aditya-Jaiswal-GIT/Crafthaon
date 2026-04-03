"""
Utility functions for timetable generation and data processing
Ported from Mongo-SIH implementation
"""
import json
import math
import warnings
from typing import Dict, Any, Tuple, List


def time_to_minutes(time_str: str) -> int:
    """Convert time string (HH:MM) to minutes since midnight
    
    Args:
        time_str: Time in format "HH:MM"
        
    Returns:
        Minutes since midnight as integer
        
    Example:
        >>> time_to_minutes("09:30")
        570
    """
    h, m = map(int, time_str.split(':'))
    return h * 60 + m


def minutes_to_time(minutes: int) -> str:
    """Convert minutes since midnight to time string (HH:MM)
    
    Args:
        minutes: Minutes since midnight
        
    Returns:
        Time string in format "HH:MM"
        
    Example:
        >>> minutes_to_time(570)
        "09:30"
    """
    h = minutes // 60
    m = minutes % 60
    return f"{h:02d}:{m:02d}"


def parse_int(value: Any, default: int = 0) -> int:
    """Safely parse value to integer with default fallback
    
    Args:
        value: Value to parse (can be None, NaN, string, etc.)
        default: Default value if parsing fails
        
    Returns:
        Parsed integer or default value
    """
    try:
        if value is None or (isinstance(value, float) and math.isnan(value)):
            return default
        return int(float(value))
    except (TypeError, ValueError):
        return default


def normalize_comma_list(value: Any) -> List[str]:
    """Normalize various input formats into a clean comma-separated list
    
    Args:
        value: Input value (string, list, tuple, set, or other)
        
    Returns:
        List of cleaned string items
        
    Example:
        >>> normalize_comma_list("math, physics, chemistry")
        ['math', 'physics', 'chemistry']
        >>> normalize_comma_list(['math', 'physics'])
        ['math', 'physics']
    """
    if value is None:
        return []
    if isinstance(value, str):
        return [item.strip() for item in value.split(',') if item.strip()]
    if isinstance(value, (list, tuple, set)):
        return [str(item).strip() for item in value if str(item).strip()]
    text_value = str(value).strip()
    return [text_value] if text_value else []


def validate_faculty_availability(availability_data: Any, 
                                  periods_per_day: int = 8, 
                                  days_of_week: List[str] = None) -> Tuple[bool, str, float]:
    """
    Validates that faculty is available for at least 70% of total periods.
    
    Args:
        availability_data: Dict or JSON string with availability data
        periods_per_day: Number of periods per day (default 8)
        days_of_week: List of working days (default Mon-Fri)
        
    Returns:
        Tuple of (is_valid, error_message, availability_percentage)
        
    Example:
        >>> data = {"Monday": [1, 2, 3, 4, 5, 6, 7], "Tuesday": [1, 2, 3, 4, 5, 6, 7]}
        >>> validate_faculty_availability(data, 8, ["Monday", "Tuesday", "Wednesday"])
        (False, "Faculty must be available...", 58.3)
    """
    if days_of_week is None:
        days_of_week = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
    
    total_periods = periods_per_day * len(days_of_week)
    min_required_periods = math.ceil(total_periods * 0.70)  # 70% threshold
    
    # Parse availability data
    if isinstance(availability_data, str):
        try:
            availability_data = json.loads(availability_data)
        except:
            availability_data = {}
    
    if not isinstance(availability_data, dict):
        availability_data = {}
    
    # Count available periods
    available_periods = 0
    for day in days_of_week:
        if day in availability_data:
            day_periods = availability_data[day]
            if isinstance(day_periods, list):
                available_periods += len(day_periods)
    
    availability_percentage = (available_periods / total_periods * 100) if total_periods > 0 else 0
    
    if available_periods < min_required_periods:
        error_msg = (
            f"Faculty must be available for at least 70% of periods. "
            f"Currently available for {available_periods}/{total_periods} periods "
            f"({availability_percentage:.1f}%). Minimum required: {min_required_periods} periods."
        )
        return False, error_msg, availability_percentage
    
    return True, "", availability_percentage


def generate_time_slots_from_config(
    periods_per_day: int,
    period_duration_minutes: int,
    day_start_time: str,
    days_of_week: str,
    breaks: List[Dict[str, Any]] = None
) -> List[Dict[str, Any]]:
    """
    Generate time slots based on period configuration and break schedules
    
    Args:
        periods_per_day: Number of periods per day
        period_duration_minutes: Duration of each period in minutes
        day_start_time: Start time in "HH:MM" format
        days_of_week: Comma-separated string of days
        breaks: List of break configs with {after_period, duration_minutes}
        
    Returns:
        List of time slot dictionaries with {day, period, start_time, end_time}
        
    Example:
        >>> slots = generate_time_slots_from_config(
        ...     8, 60, "09:00", "Monday,Tuesday",
        ...     [{"after_period": 2, "duration_minutes": 15}]
        ... )
        >>> len(slots)
        16  # 8 periods × 2 days
    """
    if breaks is None:
        breaks = []
    
    # Build break map
    break_map = {br['after_period']: br for br in breaks}
    
    days = [d.strip() for d in days_of_week.split(',')]
    start_minutes = time_to_minutes(day_start_time)
    
    time_slots = []
    
    for day in days:
        current_time = start_minutes
        
        for period_num in range(1, periods_per_day + 1):
            # Calculate period start and end
            period_start = current_time
            period_end = period_start + period_duration_minutes
            
            # Create time slot
            time_slots.append({
                'day': day,
                'period': period_num,
                'start_time': minutes_to_time(period_start),
                'end_time': minutes_to_time(period_end)
            })
            
            # Move to next period start
            current_time = period_end
            
            # Add break duration if there's a break after this period
            if period_num in break_map:
                current_time += break_map[period_num]['duration_minutes']
    
    return time_slots


def load_dataframe_from_upload(upload_file):
    """
    Load a pandas DataFrame from uploaded CSV or Excel file
    
    Args:
        upload_file: File upload object with .filename attribute
        
    Returns:
        pandas DataFrame
        
    Raises:
        ValueError: If file type is not supported
    """
    import pandas as pd
    
    filename = upload_file.filename.lower()
    if filename.endswith('.csv'):
        return pd.read_csv(upload_file.file)
    if filename.endswith('.xlsx') or filename.endswith('.xls'):
        return pd.read_excel(upload_file.file)
    raise ValueError('Unsupported file type. Upload CSV or Excel (.xlsx, .xls)')


def hydrate_default_faculty_values(db_session, Faculty):
    """
    Ensure faculty records have default values for new fields
    
    Args:
        db_session: Database session
        Faculty: Faculty model class
    """
    updated = False
    for faculty in db_session.query(Faculty).all():
        if faculty.min_hours_per_week is None:
            faculty.min_hours_per_week = 4
            updated = True
        if faculty.max_hours_per_week is None:
            faculty.max_hours_per_week = 16
            updated = True
        if not faculty.availability:
            faculty.availability = "{}"
            updated = True
    if updated:
        db_session.commit()

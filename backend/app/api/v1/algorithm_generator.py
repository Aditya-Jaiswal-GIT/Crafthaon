"""
Algorithm-based Timetable Generation
Wrapper for the HybridGeneticScheduler service
"""
import json
from datetime import datetime
from ...services.scheduler_algorithm import HybridGeneticScheduler, prepare_data_from_timetable


def generate_timetable_with_algorithm(timetable_id: int, db) -> dict:
    """
    Main entry point for hybrid genetic algorithm-based timetable generation
    Uses the HybridGeneticScheduler to solve the CSP with advanced heuristics
    
    Args:
        timetable_id: ID of the timetable to generate
        db: Database session
    
    Returns:
        Generated schedule dictionary
    """
    from ... import models
    
    print(f"[AlgoGen] Starting HYBRID GENETIC ALGORITHM for timetable {timetable_id}")
    
    # Get timetable
    timetable = db.query(models.Timetable).filter(
        models.Timetable.id == timetable_id
    ).first()
    
    if not timetable:
        raise Exception("Timetable not found")
    
    # Prepare data for hybrid genetic algorithm
    print("[AlgoGen] Preparing data for HybridGeneticScheduler...")
    data = prepare_data_from_timetable(timetable, db)
    
    print(f"[AlgoGen] Data prepared:")
    print(f"          Subjects: {len(data['subjects'])}")
    print(f"          Teachers: {len(data['teachers'])}")
    print(f"          Classes: {len(data['classes'])}")
    print(f"          Rooms: {len(data['rooms'])}")
    print(f"          Days: {data['timeslots']['days']}")
    print(f"          Periods/day: {data['timeslots']['periods_per_day']}")
    
    # Run hybrid genetic algorithm
    print("[AlgoGen] Initializing HybridGeneticScheduler...")
    scheduler = HybridGeneticScheduler(data)
    
    print("[AlgoGen] Running evolution...")
    schedule = scheduler.run()
    
    print(f"[AlgoGen] Schedule generated successfully")
    print(f"          Final fitness: {scheduler.best_fitness:.2f}")
    
    # Count total slots
    total_slots = sum(len(day_schedule) for day_schedule in schedule.values())
    print(f"          Total slots filled: {total_slots}")
    
    # Save to database
    timetable.schedule_data = json.dumps(schedule)
    timetable.status = "generated"
    timetable.generated_at = datetime.utcnow()
    timetable.generation_method = "hybrid_genetic_algorithm"
    db.commit()
    
    print(f"[AlgoGen] Schedule saved to database")
    
    return schedule

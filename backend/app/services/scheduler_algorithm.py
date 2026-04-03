"""
Hybrid Genetic Algorithm for Timetable Generation
Implements heuristic initialization, advanced fitness function, and intelligent evolution
"""
import random
import json
import copy
from typing import List, Dict, Any, Tuple, Optional, Set
from dataclasses import dataclass
from datetime import datetime
from collections import defaultdict


@dataclass
class Slot:
    """Represents a single scheduled class slot"""
    class_id: int
    class_name: str
    teacher_id: int
    teacher_name: str
    subject_id: int
    subject_name: str
    subject_code: str
    room_id: int
    room_name: str
    is_lab: bool = False
    complexity: str = "Medium"


class Schedule:
    """
    Chromosome structure: Day -> Period -> Slot
    Represents a complete weekly timetable
    """
    def __init__(self, days: List[str], periods_per_day: int):
        self.days = days
        self.periods_per_day = periods_per_day
        self.grid: Dict[str, Dict[int, Optional[Slot]]] = {
            day: {period: None for period in range(1, periods_per_day + 1)}
            for day in days
        }
        self.fitness_score: float = 0.0
    
    def get_slot(self, day: str, period: int) -> Optional[Slot]:
        """Get slot at specific day and period"""
        return self.grid.get(day, {}).get(period)
    
    def set_slot(self, day: str, period: int, slot: Optional[Slot]):
        """Set slot at specific day and period"""
        if day in self.grid and period in self.grid[day]:
            self.grid[day][period] = slot
    
    def is_empty(self, day: str, period: int) -> bool:
        """Check if slot is empty"""
        return self.get_slot(day, period) is None
    
    def count_filled_slots(self) -> int:
        """Count total filled slots"""
        return sum(1 for day in self.grid for slot in self.grid[day].values() if slot is not None)


class HybridGeneticScheduler:
    """
    Advanced Hybrid Genetic Algorithm Scheduler
    Features:
    - Heuristic initialization (greedy placement)
    - Multi-tier fitness function (hard + soft constraints)
    - Intelligent evolution (elitism + crossover + mutation)
    """
    
    def __init__(self, data: Dict[str, Any]):
        """Initialize the scheduler"""
        self.subjects = data.get('subjects', [])
        self.teachers = data.get('teachers', [])
        self.classes = data.get('classes', [])
        self.rooms = data.get('rooms', [])
        self.timeslots = data.get('timeslots', {})
        
        # Configuration
        config = data.get('config', {})
        self.population_size = config.get('population_size', 50)
        self.max_generations = config.get('max_generations', 100)
        self.elite_ratio = config.get('elite_ratio', 0.2)
        self.mutation_rate = config.get('mutation_rate', 0.15)
        
        # Extract days and periods
        self.days = self.timeslots.get('days', ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'])
        self.periods_per_day = self.timeslots.get('periods_per_day', 8)
        
        # Build lookups
        self._build_lookup_maps()
        
        # Classify subjects
        self._classify_subjects()
        
        # Best solution tracking
        self.best_schedule: Optional[Schedule] = None
        self.best_fitness: float = float('-inf')
    
    def _build_lookup_maps(self):
        """Build lookup dictionaries"""
        self.teacher_map = {t['id']: t for t in self.teachers}
        self.class_map = {c['id']: c for c in self.classes}
        self.room_map = {r['id']: r for r in self.rooms}
        self.subject_map = {s['id']: s for s in self.subjects}
    
    def _classify_subjects(self):
        """Classify subjects for heuristic initialization"""
        self.hard_subjects = []  # High complexity
        self.lab_subjects = []   # Lab courses
        self.regular_subjects = []  # Others
        
        for subject in self.subjects:
            complexity = subject.get('complexity', 'Medium')
            is_lab = subject.get('is_lab', False)
            
            if is_lab:
                self.lab_subjects.append(subject)
            elif complexity == 'High':
                self.hard_subjects.append(subject)
            else:
                self.regular_subjects.append(subject)
        
        print(f"[Classifier] Hard: {len(self.hard_subjects)}, Labs: {len(self.lab_subjects)}, Regular: {len(self.regular_subjects)}")
    
    def _greedy_initialize(self) -> Schedule:
        """
        Heuristic initialization using greedy placement
        Priority: Labs (2-hour blocks) -> Hard subjects (morning) -> Regular
        """
        schedule = Schedule(self.days, self.periods_per_day)
        
        # Track usage
        teacher_busy = {day: defaultdict(set) for day in self.days}  # {day: {period: set of teacher_ids}}
        room_busy = {day: defaultdict(set) for day in self.days}
        class_busy = {day: defaultdict(set) for day in self.days}
        
        # Phase 1: Place labs in 2-hour continuous blocks
        print("[Greedy] Phase 1: Placing labs...")
        for subject in self.lab_subjects:
            self._place_lab_subject(schedule, subject, teacher_busy, room_busy, class_busy)
        
        # Phase 2: Place hard subjects in morning slots (Periods 1-4)
        print("[Greedy] Phase 2: Placing hard subjects in morning...")
        for subject in self.hard_subjects:
            self._place_subject(schedule, subject, teacher_busy, room_busy, class_busy, 
                              preferred_periods=[1, 2, 3, 4])
        
        # Phase 3: Place regular subjects
        print("[Greedy] Phase 3: Placing regular subjects...")
        for subject in self.regular_subjects:
            self._place_subject(schedule, subject, teacher_busy, room_busy, class_busy)
        
        print(f"[Greedy] Initialization complete: {schedule.count_filled_slots()} slots filled")
        return schedule
    
    def _place_lab_subject(self, schedule: Schedule, subject: Dict, teacher_busy, room_busy, class_busy):
        """Place a lab subject in continuous 2-hour blocks"""
        sessions_needed = subject.get('sessions_per_week', 2)
        
        # For each class that needs this subject
        for cls in self.classes:
            subject_reqs = cls.get('subject_requirements', {})
            if subject['id'] not in subject_reqs:
                continue
            
            periods_needed = subject_reqs[subject['id']]
            placed = 0
            
            # Try to place in 2-hour blocks
            for day in self.days:
                if placed >= periods_needed:
                    break
                
                for start_period in range(1, self.periods_per_day):
                    if placed >= periods_needed:
                        break
                    
                    # Check if we can place 2 continuous periods
                    if start_period + 1 > self.periods_per_day:
                        continue
                    
                    period1, period2 = start_period, start_period + 1
                    
                    # Find lab-ready room
                    lab_room = self._find_lab_room(day, period1, period2, room_busy)
                    if not lab_room:
                        continue
                    
                    # Find available teacher
                    teacher = self._find_teacher(subject['id'], day, [period1, period2], teacher_busy)
                    if not teacher:
                        continue
                    
                    # Check class availability for both periods
                    if (period1 in class_busy[day][cls['id']] or 
                        period2 in class_busy[day][cls['id']]):
                        continue
                    
                    # Place the 2-hour block
                    for period in [period1, period2]:
                        slot = Slot(
                            class_id=cls['id'],
                            class_name=cls['name'],
                            teacher_id=teacher['id'],
                            teacher_name=teacher['name'],
                            subject_id=subject['id'],
                            subject_name=subject['name'],
                            subject_code=subject.get('code', 'LAB'),
                            room_id=lab_room['id'],
                            room_name=lab_room['name'],
                            is_lab=True,
                            complexity=subject.get('complexity', 'Medium')
                        )
                        schedule.set_slot(day, period, slot)
                        
                        # Mark as busy
                        teacher_busy[day][period].add(teacher['id'])
                        room_busy[day][period].add(lab_room['id'])
                        class_busy[day][cls['id']].add(period)
                    
                    placed += 2
    
    def _place_subject(self, schedule: Schedule, subject: Dict, teacher_busy, room_busy, class_busy,
                      preferred_periods: Optional[List[int]] = None):
        """Place a regular subject"""
        for cls in self.classes:
            subject_reqs = cls.get('subject_requirements', {})
            if subject['id'] not in subject_reqs:
                continue
            
            periods_needed = subject_reqs[subject['id']]
            placed = 0
            
            # Determine period order
            all_periods = list(range(1, self.periods_per_day + 1))
            if preferred_periods:
                # Try preferred periods first, then others
                period_order = preferred_periods + [p for p in all_periods if p not in preferred_periods]
            else:
                period_order = all_periods
                random.shuffle(period_order)  # Add randomness for diversity
            
            for day in self.days:
                if placed >= periods_needed:
                    break
                
                for period in period_order:
                    if placed >= periods_needed:
                        break
                    
                    # Check if slot is empty
                    if not schedule.is_empty(day, period):
                        continue
                    
                    # Find teacher
                    teacher = self._find_teacher(subject['id'], day, [period], teacher_busy)
                    if not teacher:
                        continue
                    
                    # Find room
                    room = self._find_room(day, period, room_busy, is_lab=False)
                    if not room:
                        continue
                    
                    # Check class availability
                    if period in class_busy[day][cls['id']]:
                        continue
                    
                    # Place the slot
                    slot = Slot(
                        class_id=cls['id'],
                        class_name=cls['name'],
                        teacher_id=teacher['id'],
                        teacher_name=teacher['name'],
                        subject_id=subject['id'],
                        subject_name=subject['name'],
                        subject_code=subject.get('code', 'N/A'),
                        room_id=room['id'],
                        room_name=room['name'],
                        is_lab=False,
                        complexity=subject.get('complexity', 'Medium')
                    )
                    schedule.set_slot(day, period, slot)
                    
                    # Mark as busy
                    teacher_busy[day][period].add(teacher['id'])
                    room_busy[day][period].add(room['id'])
                    class_busy[day][cls['id']].add(period)
                    placed += 1
    
    def _find_lab_room(self, day: str, period1: int, period2: int, room_busy) -> Optional[Dict]:
        """Find a lab-ready room available for both periods"""
        lab_rooms = [r for r in self.rooms if r.get('is_lab_ready', False)]
        
        for room in lab_rooms:
            if (period1 not in room_busy[day][room['id']] and
                period2 not in room_busy[day][room['id']]):
                return room
        
        return None
    
    def _find_room(self, day: str, period: int, room_busy, is_lab: bool = False) -> Optional[Dict]:
        """Find an available room"""
        available_rooms = []
        
        for room in self.rooms:
            if period in room_busy[day][room['id']]:
                continue
            
            # If looking for lab room, check is_lab_ready
            if is_lab and not room.get('is_lab_ready', False):
                continue
            
            available_rooms.append(room)
        
        return random.choice(available_rooms) if available_rooms else None
    
    def _find_teacher(self, subject_id: int, day: str, periods: List[int], teacher_busy) -> Optional[Dict]:
        """Find an available teacher"""
        available_teachers = []
        
        for teacher in self.teachers:
            # Check if teacher is available for all requested periods
            is_available = all(period not in teacher_busy[day][teacher['id']] for period in periods)
            
            if is_available:
                available_teachers.append(teacher)
        
        return random.choice(available_teachers) if available_teachers else None
    
    def _calculate_fitness(self, schedule: Schedule) -> float:
        """
        Advanced fitness function with hard and soft constraints
        Starting score: 1000
        """
        fitness = 1000.0
        
        # Hard constraints (-1000 each)
        teacher_conflicts = self._count_teacher_conflicts(schedule)
        room_conflicts = self._count_room_conflicts(schedule)
        class_conflicts = self._count_class_conflicts(schedule)
        lab_room_violations = self._count_lab_room_violations(schedule)
        
        fitness -= teacher_conflicts * 1000
        fitness -= room_conflicts * 1000
        fitness -= class_conflicts * 1000
        fitness -= lab_room_violations * 1000
        
        # Soft constraints
        workload_penalty = self._calculate_workload_penalty(schedule)
        spacing_penalty = self._calculate_spacing_penalty(schedule)
        prime_time_penalty = self._calculate_prime_time_penalty(schedule)
        broken_lab_penalty = self._calculate_broken_lab_penalty(schedule)
        
        fitness -= workload_penalty
        fitness -= spacing_penalty
        fitness -= prime_time_penalty
        fitness -= broken_lab_penalty
        
        return fitness
    
    def _count_teacher_conflicts(self, schedule: Schedule) -> int:
        """Count teacher double-bookings"""
        conflicts = 0
        
        for day in self.days:
            for period in range(1, self.periods_per_day + 1):
                teachers_at_slot = []
                
                for cls in self.classes:
                    slot = schedule.get_slot(day, period)
                    if slot:
                        teachers_at_slot.append(slot.teacher_id)
                
                # Count duplicates
                if len(teachers_at_slot) != len(set(teachers_at_slot)):
                    conflicts += len(teachers_at_slot) - len(set(teachers_at_slot))
        
        return conflicts
    
    def _count_room_conflicts(self, schedule: Schedule) -> int:
        """Count room double-bookings"""
        conflicts = 0
        
        for day in self.days:
            teacher_at_period = defaultdict(list)
            
            for period in range(1, self.periods_per_day + 1):
                slot = schedule.get_slot(day, period)
                if slot:
                    teacher_at_period[period].append(slot.teacher_id)
            
            # Count duplicates per period
            for period, teachers in teacher_at_period.items():
                if len(teachers) != len(set(teachers)):
                    conflicts += len(teachers) - len(set(teachers))
        
        return conflicts
    
    def _count_class_conflicts(self, schedule: Schedule) -> int:
        """Count class double-bookings"""
        conflicts = 0
        
        for cls in self.classes:
            for day in self.days:
                periods_used = []
                
                for period in range(1, self.periods_per_day + 1):
                    slot = schedule.get_slot(day, period)
                    if slot and slot.class_id == cls['id']:
                        periods_used.append(period)
                
                # Check for duplicates
                if len(periods_used) != len(set(periods_used)):
                    conflicts += len(periods_used) - len(set(periods_used))
        
        return conflicts
    
    def _count_lab_room_violations(self, schedule: Schedule) -> int:
        """Count labs placed in non-lab rooms"""
        violations = 0
        
        for day in self.days:
            for period in range(1, self.periods_per_day + 1):
                slot = schedule.get_slot(day, period)
                if slot and slot.is_lab:
                    room = self.room_map.get(slot.room_id)
                    if room and not room.get('is_lab_ready', False):
                        violations += 1
        
        return violations
    
    def _calculate_workload_penalty(self, schedule: Schedule) -> float:
        """Calculate workload balance penalty (-50 per extra hour)"""
        penalty = 0.0
        
        teacher_hours = defaultdict(int)
        
        # Count hours per teacher
        for day in self.days:
            for period in range(1, self.periods_per_day + 1):
                slot = schedule.get_slot(day, period)
                if slot:
                    teacher_hours[slot.teacher_id] += 1
        
        # Check against max_load
        for teacher_id, hours in teacher_hours.items():
            teacher = self.teacher_map.get(teacher_id)
            if teacher:
                max_load = teacher.get('max_weekly_hours', 20)
                if hours > max_load:
                    penalty += (hours - max_load) * 50
        
        return penalty
    
    def _calculate_spacing_penalty(self, schedule: Schedule) -> float:
        """Penalty for lab+lecture of same subject on same day (-30)"""
        penalty = 0.0
        
        for cls in self.classes:
            for day in self.days:
                subject_types = defaultdict(set)  # {subject_id: set of types (lab/lecture)}
                
                for period in range(1, self.periods_per_day + 1):
                    slot = schedule.get_slot(day, period)
                    if slot and slot.class_id == cls['id']:
                        slot_type = 'lab' if slot.is_lab else 'lecture'
                        subject_types[slot.subject_id].add(slot_type)
                
                # Check if any subject has both lab and lecture same day
                for subject_id, types in subject_types.items():
                    if 'lab' in types and 'lecture' in types:
                        penalty += 30
        
        return penalty
    
    def _calculate_prime_time_penalty(self, schedule: Schedule) -> float:
        """Penalty for high complexity in afternoon (-10)"""
        penalty = 0.0
        prime_time = [1, 2, 3, 4]
        afternoon = [5, 6, 7, 8]
        
        for day in self.days:
            for period in afternoon:
                if period > self.periods_per_day:
                    continue
                
                slot = schedule.get_slot(day, period)
                if slot and slot.complexity == 'High':
                    penalty += 10
        
        return penalty
    
    def _calculate_broken_lab_penalty(self, schedule: Schedule) -> float:
        """Penalty for labs not in 2-hour blocks (-500)"""
        penalty = 0.0
        
        # Track lab sessions
        lab_sessions = defaultdict(list)  # {(class_id, subject_id, day): [periods]}
        
        for day in self.days:
            for period in range(1, self.periods_per_day + 1):
                slot = schedule.get_slot(day, period)
                if slot and slot.is_lab:
                    key = (slot.class_id, slot.subject_id, day)
                    lab_sessions[key].append(period)
        
        # Check if periods are continuous
        for key, periods in lab_sessions.items():
            periods.sort()
            
            # Check for continuous 2-hour blocks
            is_continuous = False
            for i in range(len(periods) - 1):
                if periods[i+1] == periods[i] + 1:
                    is_continuous = True
                    break
            
            if not is_continuous and len(periods) >= 2:
                penalty += 500
        
        return penalty
    
    def _select_elite(self, population: List[Schedule]) -> List[Schedule]:
        """Select top performers (elite ratio)"""
        population.sort(key=lambda s: s.fitness_score, reverse=True)
        elite_count = max(int(len(population) * self.elite_ratio), 10)
        return population[:elite_count]
    
    def _crossover(self, parent1: Schedule, parent2: Schedule) -> Schedule:
        """
        Day-based crossover: Mon-Wed from Parent A, Thu-Fri from Parent B
        """
        child = Schedule(self.days, self.periods_per_day)
        
        # First 3 days from parent1, last 2 from parent2
        split_point = 3
        
        for i, day in enumerate(self.days):
            if i < split_point:
                child.grid[day] = copy.deepcopy(parent1.grid[day])
            else:
                child.grid[day] = copy.deepcopy(parent2.grid[day])
        
        return child
    
    def _mutate(self, schedule: Schedule) -> Schedule:
        """Random slot swapping mutation"""
        if random.random() > self.mutation_rate:
            return schedule
        
        mutated = copy.deepcopy(schedule)
        
        # Pick two random slots
        day1 = random.choice(self.days)
        period1 = random.randint(1, self.periods_per_day)
        day2 = random.choice(self.days)
        period2 = random.randint(1, self.periods_per_day)
        
        # Swap them
        slot1 = mutated.get_slot(day1, period1)
        slot2 = mutated.get_slot(day2, period2)
        
        mutated.set_slot(day1, period1, slot2)
        mutated.set_slot(day2, period2, slot1)
        
        return mutated
    
    def run(self) -> Dict[str, Any]:
        """Run the hybrid genetic algorithm"""
        print(f"\n{'='*70}")
        print(f"  HYBRID GENETIC ALGORITHM - Timetable Generation")
        print(f"{'='*70}")
        print(f"Population: {self.population_size}, Generations: {self.max_generations}")
        print(f"Subjects: {len(self.subjects)} (Hard: {len(self.hard_subjects)}, Labs: {len(self.lab_subjects)})")
        print(f"Teachers: {len(self.teachers)}, Rooms: {len(self.rooms)}, Classes: {len(self.classes)}")
        print(f"Days: {len(self.days)}, Periods/day: {self.periods_per_day}")
        print(f"{'='*70}\n")
        
        # Initialize population with greedy heuristic
        print("[Evolution] Generating initial population...")
        population = []
        for i in range(self.population_size):
            schedule = self._greedy_initialize()
            schedule.fitness_score = self._calculate_fitness(schedule)
            population.append(schedule)
            
            if schedule.fitness_score > self.best_fitness:
                self.best_fitness = schedule.fitness_score
                self.best_schedule = schedule
        
        print(f"[Evolution] Initial best fitness: {self.best_fitness:.2f}\n")
        
        # Evolution loop
        for generation in range(self.max_generations):
            # Check for perfect score (early termination)
            if self.best_fitness >= 1000:
                print(f"\n[Evolution] PERFECT SCORE REACHED at generation {generation}!")
                break
            
            # Selection
            elite = self._select_elite(population)
            
            # Generate new population
            new_population = elite.copy()
            
            while len(new_population) < self.population_size:
                # Crossover
                parent1, parent2 = random.sample(elite, 2)
                child = self._crossover(parent1, parent2)
                
                # Mutation
                child = self._mutate(child)
                
                # Calculate fitness
                child.fitness_score = self._calculate_fitness(child)
                
                new_population.append(child)
                
                # Update best
                if child.fitness_score > self.best_fitness:
                    self.best_fitness = child.fitness_score
                    self.best_schedule = child
            
            population = new_population
            
            # Progress logging
            if generation % 20 == 0:
                avg_fitness = sum(s.fitness_score for s in population) / len(population)
                print(f"[Gen {generation:3d}] Best: {self.best_fitness:7.2f} | Avg: {avg_fitness:7.2f}")
        
        print(f"\n{'='*70}")
        print(f"  EVOLUTION COMPLETE")
        print(f"  Final Best Fitness: {self.best_fitness:.2f} / 1000.00")
        print(f"  Slots Filled: {self.best_schedule.count_filled_slots()}")
        print(f"{'='*70}\n")
        
        return self._format_output(self.best_schedule)
    
    def _format_output(self, schedule: Schedule) -> Dict[str, Any]:
        """Format schedule to frontend JSON"""
        output = {}
        
        for day in self.days:
            output[day] = {}
            
            for period in range(1, self.periods_per_day + 1):
                slot = schedule.get_slot(day, period)
                
                if slot:
                    output[day][str(period)] = {
                        'subject': slot.subject_name,
                        'subject_code': slot.subject_code,
                        'teacher': slot.teacher_name,
                        'room': slot.room_name,
                        'class': slot.class_name,
                        'type': 'Lab' if slot.is_lab else 'Lecture'
                    }
        
        return output


# Integration function
def prepare_data_from_timetable(timetable, db):
    """Prepare data for HybridGeneticScheduler"""
    from app import models
    
    # Get related data
    courses = db.query(models.Course).filter(
        models.Course.timetable_id == timetable.id
    ).all()
    
    instructors = db.query(models.TimetableInstructor).filter(
        models.TimetableInstructor.timetable_id == timetable.id
    ).all()
    
    classrooms = db.query(models.TimetableClassroom).filter(
        models.TimetableClassroom.timetable_id == timetable.id
    ).all()
    
    # Parse days
    days = []
    if timetable.days_of_week:
        days_str = str(timetable.days_of_week).replace("{", "").replace("}", "")
        days = [d.strip() for d in days_str.split(",") if d.strip()]
    
    # Prepare data
    data = {
        'subjects': [
            {
                'id': c.id,
                'name': c.name or c.title,
                'code': c.code,
                'complexity': c.complexity or 'Medium',
                'is_lab': c.is_lab or False
            }
            for c in courses
        ],
        'teachers': [
            {
                'id': i.id,
                'name': i.name,
                'max_weekly_hours': i.max_weekly_hours or 20,
                'subject_ids': []
            }
            for i in instructors
        ],
        'classes': [
            {
                'id': 1,
                'name': 'Main Class',
                'subject_requirements': {
                    c.id: c.sessions_per_week or 3
                    for c in courses
                }
            }
        ],
        'rooms': [
            {
                'id': c.id,
                'name': c.name,
                'capacity': c.capacity or 30,
                'is_lab_ready': c.is_lab_ready or False
            }
            for c in classrooms
        ],
        'timeslots': {
            'days': days or ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
            'periods_per_day': timetable.periods_per_day or 8
        },
        'config': {
            'population_size': 50,
            'max_generations': 100,
            'elite_ratio': 0.2,
            'mutation_rate': 0.15
        }
    }
    
    # Add default teachers/rooms if empty
    if not data['teachers']:
        data['teachers'] = [
            {'id': i, 'name': f'Teacher {i}', 'max_weekly_hours': 20, 'subject_ids': []}
            for i in range(1, min(len(courses) + 1, 6))
        ]
    
    if not data['rooms']:
        data['rooms'] = [
            {'id': i, 'name': f'Room {i}', 'capacity': 30, 'is_lab_ready': i <= 2}
            for i in range(1, 6)
        ]
    
    return data

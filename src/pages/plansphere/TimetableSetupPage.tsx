import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  getTimetable, 
  updateTimetable,
  Timetable,
  getTimetableCourses,
  addTimetableCourse,
  getTimetableInstructors,
  addTimetableInstructor,
  getTimetableClassrooms,
  addTimetableClassroom,
  Course,
  Instructor,
  Room,
  getCourses,
  getInstructors,
  getRooms
} from '../../services/planSphereApi';
import { Check, ChevronRight, Play, Plus } from 'lucide-react';

const STEPS = ['Basic Info', 'Courses', 'Instructors', 'Classrooms', 'Settings', 'Generate'];

const TimetableSetupPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [currentStep, setCurrentStep] = useState(0);
  const [timetable, setTimetable] = useState<Timetable | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Scoped Items
  const [linkedCourses, setLinkedCourses] = useState<Course[]>([]);
  const [linkedInstructors, setLinkedInstructors] = useState<Instructor[]>([]);
  const [linkedRooms, setLinkedRooms] = useState<Room[]>([]);
  
  // All Global Items Data
  const [availableCourses, setAvailableCourses] = useState<Course[]>([]);
  const [availableInstructors, setAvailableInstructors] = useState<Instructor[]>([]);
  const [availableRooms, setAvailableRooms] = useState<Room[]>([]);

  // Generation specific
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (!id) return;
    
    const fetchAll = async () => {
      try {
        const tid = parseInt(id);
        const [
          tbl, tCourses, tInst, tRooms, 
          allCourses, allInst, allRooms
        ] = await Promise.all([
          getTimetable(tid),
          getTimetableCourses(tid),
          getTimetableInstructors(tid),
          getTimetableClassrooms(tid),
          getCourses(),
          getInstructors(),
          getRooms()
        ]);
        
        setTimetable(tbl);
        setLinkedCourses(tCourses);
        setLinkedInstructors(tInst);
        setLinkedRooms(tRooms);
        
        setAvailableCourses(allCourses);
        setAvailableInstructors(allInst);
        setAvailableRooms(allRooms);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [id]);

  const handleNextStep = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(curr => curr + 1);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(curr => curr - 1);
    }
  };

  const handleAddCourse = async (courseId: number) => {
    try {
      if (!id) return;
      const tid = parseInt(id);
      const course = availableCourses.find(c => c.id === courseId);
      if (course) {
        await addTimetableCourse(tid, { id: courseId });
        setLinkedCourses([...linkedCourses, course]);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddInstructor = async (instId: number) => {
    try {
      if (!id) return;
      const tid = parseInt(id);
      const inst = availableInstructors.find(i => i.id === instId);
      if (inst) {
        await addTimetableInstructor(tid, { id: instId });
        setLinkedInstructors([...linkedInstructors, inst]);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddRoom = async (roomId: number) => {
    try {
      if (!id) return;
      const tid = parseInt(id);
      const room = availableRooms.find(r => r.id === roomId);
      if (room) {
        await addTimetableClassroom(tid, { id: roomId });
        setLinkedRooms([...linkedRooms, room]);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleGenerate = async () => {
    if (!id) return;
    setIsGenerating(true);
    try {
      await updateTimetable(parseInt(id), { status: 'finalized' });
      navigate(`/plansphere/timetables/generated/${id}`);
    } catch (e) {
      console.error(e);
      setIsGenerating(false);
    }
  };

  if (loading || !timetable) {
    return (
      <div className="flex items-center justify-center p-24">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-md-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* HEADER */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-md-on-background">Setup: {timetable.name}</h1>
          <p className="text-md-on-surface-variant text-sm mt-1">Map resources to generate the perfect schedule</p>
        </div>
      </div>

      {/* STEPPER */}
      <div className="card p-6 bg-md-surface-container rounded-[24px] shadow-sm border border-md-outline/10">
        <div className="flex items-center w-full">
          {STEPS.map((step, idx) => (
            <React.Fragment key={step}>
              <div className="flex flex-col items-center group cursor-pointer" onClick={() => setCurrentStep(idx)}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm mb-2 transition-colors duration-300
                  ${currentStep === idx 
                    ? 'bg-md-primary text-white shadow-md shadow-md-primary/30' 
                    : currentStep > idx 
                      ? 'bg-md-secondary-container text-md-on-secondary-container' 
                      : 'bg-md-surface-variant text-md-on-surface-variant'}`}
                >
                  {currentStep > idx ? <Check className="w-5 h-5" /> : idx + 1}
                </div>
                <span className={`text-xs font-semibold uppercase tracking-wider ${currentStep === idx ? 'text-md-primary' : 'text-md-outline/60'}`}>
                  {step}
                </span>
              </div>
              {idx < STEPS.length - 1 && (
                <div className={`flex-1 h-1 mx-4 rounded-full transition-colors ${currentStep > idx ? 'bg-md-secondary-container' : 'bg-md-surface-variant'}`} />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* CONTENT AREA */}
      <div className="card min-h-[400px] p-8 bg-md-surface-container rounded-[24px] shadow-sm border border-md-outline/10 flex flex-col">
        <div className="flex-1">
          {currentStep === 0 && (
            <div className="max-w-md animate-in fade-in slide-in-from-right-4 duration-300">
              <h2 className="text-xl font-bold text-md-on-background mb-4">Basic Information</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider mb-1">Name</label>
                  <input type="text" readOnly value={timetable.name} className="w-full bg-md-surface-variant rounded-xl px-4 py-3 text-md-on-surface opacity-70" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider mb-1">Term</label>
                  <input type="text" readOnly value={timetable.term || 'Not specified'} className="w-full bg-md-surface-variant rounded-xl px-4 py-3 text-md-on-surface opacity-70" />
                </div>
              </div>
            </div>
          )}

          {currentStep === 1 && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-300">
              <h2 className="text-xl font-bold text-md-on-background mb-4">Select Courses</h2>
              <p className="text-sm text-md-on-surface-variant mb-6">Choose the specific courses that will be scheduled in this timetable.</p>
              
              <div className="grid grid-cols-2 gap-8">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-widest text-md-outline mb-3">Available Courses</h3>
                  <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                    {availableCourses.filter(ac => !linkedCourses.some(lc => lc.id === ac.id)).map(course => (
                      <div key={course.id} className="flex justify-between items-center bg-md-surface-variant/30 hover:bg-md-surface-variant/70 p-3 rounded-xl transition-colors">
                        <div>
                          <p className="font-bold text-sm text-md-on-background">{course.code}</p>
                          <p className="text-xs text-md-on-surface-variant">{course.name}</p>
                        </div>
                        <button onClick={() => handleAddCourse(course.id)} className="p-1.5 rounded-full bg-md-primary/10 text-md-primary hover:bg-md-primary hover:text-white transition-colors">
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-widest text-md-outline mb-3">Selected Courses ({linkedCourses.length})</h3>
                  <div className="space-y-2 bg-md-surface-variant/20 p-4 rounded-2xl min-h-[200px]">
                    {linkedCourses.length === 0 ? (
                      <p className="text-sm text-center text-md-on-surface-variant mt-4">No courses selected yet.</p>
                    ) : (
                      linkedCourses.map(course => (
                        <div key={`link-${course.id}`} className="flex justify-between items-center bg-md-surface-container p-3 rounded-xl border border-md-outline/10 shadow-sm">
                          <div>
                            <p className="font-bold text-sm text-md-on-background">{course.code}</p>
                            <p className="text-xs text-md-on-surface-variant">{course.name}</p>
                          </div>
                          <Check className="w-4 h-4 text-green-500" />
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-300">
              <h2 className="text-xl font-bold text-md-on-background mb-4">Select Instructors</h2>
              <div className="grid grid-cols-2 gap-8">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-widest text-md-outline mb-3">Available Instructors</h3>
                  <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                    {availableInstructors.filter(ai => !linkedInstructors.some(li => li.id === ai.id)).map(inst => (
                      <div key={inst.id} className="flex justify-between items-center bg-md-surface-variant/30 hover:bg-md-surface-variant/70 p-3 rounded-xl transition-colors">
                        <div>
                          <p className="font-bold text-sm text-md-on-background">{inst.name}</p>
                          <p className="text-xs text-md-on-surface-variant">{inst.department}</p>
                        </div>
                        <button onClick={() => handleAddInstructor(inst.id)} className="p-1.5 rounded-full bg-md-primary/10 text-md-primary hover:bg-md-primary hover:text-white transition-colors">
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-widest text-md-outline mb-3">Selected Instructors ({linkedInstructors.length})</h3>
                  <div className="space-y-2 bg-md-surface-variant/20 p-4 rounded-2xl min-h-[200px]">
                    {linkedInstructors.length === 0 ? (
                      <p className="text-sm text-center text-md-on-surface-variant mt-4">No instructors selected yet.</p>
                    ) : (
                      linkedInstructors.map(inst => (
                        <div key={`link-${inst.id}`} className="flex justify-between items-center bg-md-surface-container p-3 rounded-xl border border-md-outline/10 shadow-sm">
                          <div>
                            <p className="font-bold text-sm text-md-on-background">{inst.name}</p>
                          </div>
                          <Check className="w-4 h-4 text-green-500" />
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-300">
              <h2 className="text-xl font-bold text-md-on-background mb-4">Select Classrooms</h2>
              <div className="grid grid-cols-2 gap-8">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-widest text-md-outline mb-3">Available Rooms</h3>
                  <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                    {availableRooms.filter(ar => !linkedRooms.some(lr => lr.id === ar.id)).map(room => (
                      <div key={room.id} className="flex justify-between items-center bg-md-surface-variant/30 hover:bg-md-surface-variant/70 p-3 rounded-xl transition-colors">
                        <div>
                          <p className="font-bold text-sm text-md-on-background">{room.name}</p>
                          <p className="text-xs text-md-on-surface-variant">Cap: {room.capacity}</p>
                        </div>
                        <button onClick={() => handleAddRoom(room.id)} className="p-1.5 rounded-full bg-md-primary/10 text-md-primary hover:bg-md-primary hover:text-white transition-colors">
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-widest text-md-outline mb-3">Selected Rooms ({linkedRooms.length})</h3>
                  <div className="space-y-2 bg-md-surface-variant/20 p-4 rounded-2xl min-h-[200px]">
                    {linkedRooms.length === 0 ? (
                      <p className="text-sm text-center text-md-on-surface-variant mt-4">No classrooms selected yet.</p>
                    ) : (
                      linkedRooms.map(room => (
                        <div key={`link-${room.id}`} className="flex justify-between items-center bg-md-surface-container p-3 rounded-xl border border-md-outline/10 shadow-sm">
                          <div>
                            <p className="font-bold text-sm text-md-on-background">{room.name}</p>
                          </div>
                          <Check className="w-4 h-4 text-green-500" />
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {currentStep === 4 && (
            <div className="max-w-md animate-in fade-in slide-in-from-right-4 duration-300">
              <h2 className="text-xl font-bold text-md-on-background mb-4">Constraints & Settings</h2>
              <div className="p-4 bg-md-surface-variant/30 rounded-2xl border border-md-outline/10 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-sm text-md-on-background">Strict Instructor Availability</span>
                  <div className="w-10 h-5 bg-md-primary rounded-full relative">
                    <div className="w-4 h-4 rounded-full bg-white absolute right-0.5 top-0.5" />
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium text-sm text-md-on-background">Minimize Building Transitions</span>
                  <div className="w-10 h-5 bg-md-primary rounded-full relative">
                    <div className="w-4 h-4 rounded-full bg-white absolute right-0.5 top-0.5" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {currentStep === 5 && (
            <div className="flex flex-col items-center justify-center pt-8 text-center animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="w-20 h-20 bg-md-primary/10 rounded-full flex items-center justify-center mb-6">
                <Play className="w-10 h-10 text-md-primary ml-1" />
              </div>
              <h2 className="text-2xl font-bold text-md-on-background mb-2">Ready to Generate</h2>
              <p className="text-md-on-surface-variant max-w-md mx-auto mb-8">
                The PlanSphere AI engine will now analyze {linkedCourses.length} courses, {linkedInstructors.length} instructors, and {linkedRooms.length} rooms to resolve all constraints and output a conflict-free timetable.
              </p>
              
              <button 
                onClick={handleGenerate}
                disabled={isGenerating}
                className="bg-md-primary text-white rounded-full px-12 py-4 text-lg font-bold shadow-lg shadow-md-primary/30 transition-all hover:scale-105 disabled:opacity-70 disabled:hover:scale-100 flex items-center"
              >
                {isGenerating ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-3" />
                    Generating Schedule...
                  </>
                ) : (
                  'Start AI Generation'
                )}
              </button>
            </div>
          )}
        </div>

        {/* STEP CONTROLS */}
        <div className="mt-8 pt-6 border-t border-md-outline/10 flex justify-between">
          <button 
            onClick={handlePrevStep}
            disabled={currentStep === 0 || isGenerating}
            className="px-6 py-2.5 rounded-full font-medium border border-md-outline/20 text-md-on-surface hover:bg-md-surface-variant transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
          >
            Back
          </button>
          
          {currentStep < STEPS.length - 1 && (
            <button 
              onClick={handleNextStep}
              className="px-6 py-2.5 rounded-full font-medium bg-md-secondary-container text-md-on-secondary-container hover:brightness-95 transition-all flex items-center"
            >
              Continue
              <ChevronRight className="w-4 h-4 ml-1" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default TimetableSetupPage;

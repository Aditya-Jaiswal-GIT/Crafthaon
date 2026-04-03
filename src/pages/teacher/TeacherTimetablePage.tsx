import React, { useState, useEffect } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import { 
  Sparkles, 
  Clock, 
  User, 
  Plus, 
  History,
  Zap,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { classesService } from '../../services/classes.service';
import { timetableService } from '../../services/timetable.service';
import { subjectsService } from '../../services/subjects.service';

const TeacherTimetablePage: React.FC = () => {
  const [classes, setClasses] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [timetable, setTimetable] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  
  const [extraModalOpen, setExtraModalOpen] = useState(false);

  const days = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
  const periods = [1, 2, 3, 4, 5, 6, 7, 8];

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (selectedClassId) {
      fetchTimetable();
    }
  }, [selectedClassId]);

  const fetchInitialData = async () => {
    try {
      const [clsRes, subRes] = await Promise.all([
        classesService.getMyClasses(),
        subjectsService.listSubjects()
      ]);
      if (clsRes.success) {
        setClasses(clsRes.data);
        if (clsRes.data.length > 0) setSelectedClassId(clsRes.data[0].id);
      }
      if (subRes.success) setSubjects(subRes.data);
    } catch (err) {
      console.error('Error fetching initial data:', err);
    }
  };

  const fetchTimetable = async () => {
    setLoading(true);
    try {
      const res = await timetableService.getTimetableByClass(selectedClassId, 'TERM_1', 2026);
      if (res.success) setTimetable(res.data);
      else setTimetable(null);
    } catch (err) {
      setTimetable(null);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateAI = async () => {
    setGenerating(true);
    try {
      const res = await timetableService.generateAITimetable({
        classId: selectedClassId,
        term: 'TERM_1',
        academicYear: 2026
      });
      if (res.success) {
         setTimetable(res.data);
         alert('AI-driven schedule mapping completed successfully!');
      }
    } catch (err) {
      alert('AI Generation failed. Check faculty resource constraints.');
    } finally {
      setGenerating(false);
    }
  };

  const decodeDay = (day: string) => day.charAt(0) + day.slice(1).toLowerCase();

  const getSlot = (day: string, period: number) => {
    if (!timetable || !timetable.slots) return null;
    return timetable.slots.find((s: any) => s.dayOfWeek === day && s.periodNumber === period);
  };

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-md-on-background">Kinetic Timetable Hub</h1>
          <p className="text-md-on-surface-variant font-medium mt-1">Institutional resource scheduling via AI-driven heuristic optimization.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" size="sm" className="rounded-2xl border-md-outline/10 h-11 px-6 font-black uppercase text-[10px] tracking-widest" onClick={() => setExtraModalOpen(true)}>
             <Zap size={18} className="mr-2" /> Schedule Extra Class
          </Button>
          <Button 
            size="sm" 
            onClick={handleGenerateAI} 
            isLoading={generating}
            className="rounded-2xl h-11 px-8 shadow-2xl shadow-md-primary/20 bg-gradient-to-br from-md-primary via-md-tertiary to-md-on-surface-variant font-black uppercase text-[10px] tracking-[0.2em]"
          >
            <Sparkles size={18} className="mr-3" /> AI Flow Generate
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* SIDEBAR */}
        <div className="lg:col-span-1 space-y-6">
            <Card title="Active Protocol">
                <div className="space-y-4 pt-4">
                    <div className="space-y-1.5 px-1">
                        <label className="text-[10px] font-black uppercase tracking-widest text-md-outline/60 ml-2">Classroom Context</label>
                        <select 
                          value={selectedClassId} 
                          onChange={(e) => setSelectedClassId(e.target.value)}
                          className="w-full h-14 px-5 bg-md-surface-container-high border border-md-outline/10 rounded-[22px] text-sm font-bold focus:ring-4 focus:ring-md-primary/10 transition-all outline-none"
                        >
                            {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>

                    <div className="p-6 rounded-[32px] bg-md-primary/5 border border-md-primary/10 group overflow-hidden relative">
                         <h4 className="text-[10px] font-black uppercase tracking-widest text-md-primary mb-5">Weekly Capacity</h4>
                         <div className="space-y-4 relative z-10">
                             {[
                                 { l: 'Core Periods', v: '48/48', p: '100%' },
                                 { l: 'Lab Slots', v: '6/8', p: '75%' },
                                 { l: 'Extra Load', v: '02', p: '20%', amber: true }
                             ].map((stat, i) => (
                                 <div key={i}>
                                     <div className="flex justify-between text-[10px] font-black uppercase mb-1.5 opacity-60">
                                         <span>{stat.l}</span>
                                         <span>{stat.v}</span>
                                     </div>
                                     <div className="w-full h-1 bg-md-primary/10 rounded-full">
                                         <div className={`h-full rounded-full ${stat.amber ? 'bg-amber-500' : 'bg-md-primary'}`} style={{ width: stat.p }}></div>
                                     </div>
                                 </div>
                             ))}
                         </div>
                         <div className="absolute top-[-20%] right-[-10%] w-24 h-24 bg-md-primary/5 rounded-full blur-2xl group-hover:scale-150 transition-all duration-700"></div>
                    </div>
                </div>
            </Card>

            <Card title="Context Symbols">
                <div className="space-y-4 pt-4">
                    <div className="flex items-center gap-3 p-3 bg-md-primary/10 border border-md-primary/10 rounded-xl">
                        <div className="w-3 h-3 rounded-full bg-md-primary shadow-[0_0_10px_rgba(var(--md-primary),0.5)]"></div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-md-primary">Standard Block</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-amber-500/10 border border-amber-500/10 rounded-xl">
                        <div className="w-3 h-3 rounded-full bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)] animate-pulse"></div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-amber-600">Extra / Audit</span>
                    </div>
                </div>
            </Card>
        </div>

        {/* WORKSPACE GRID */}
        <div className="lg:col-span-3">
            <Card className="p-0 overflow-hidden min-h-[700px] flex flex-col pt-4">
                {loading ? (
                    <div className="flex-1 flex flex-col items-center justify-center gap-6">
                        <div className="w-20 h-20 border-[6px] border-md-primary/5 border-t-md-primary rounded-full animate-spin"></div>
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-md-outline/60">Fetching Registry...</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto custom-scrollbar">
                        <table className="w-full border-collapse table-fixed min-w-[900px]">
                            <thead>
                                <tr className="bg-md-surface-container-low border-b border-md-outline/5">
                                    <th className="w-24 p-6 border-r border-md-outline/5 text-[9px] font-black uppercase tracking-widest text-md-outline/40">Chronicle</th>
                                    {days.map(day => (
                                        <th key={day} className="p-6 text-center border-r border-md-outline/5 text-[10px] font-black uppercase tracking-[0.2em] text-md-on-background/60">
                                            {decodeDay(day)}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-md-outline/5">
                                {periods.map(period => (
                                    <tr key={period} className="group">
                                        <td className="p-6 text-center border-r border-md-outline/5 bg-md-surface-container-low/30 sticky left-0 z-10 transition-colors group-hover:bg-md-surface-container-low">
                                            <p className="text-sm font-black text-md-primary italic">P{period}</p>
                                            <p className="text-[9px] font-bold text-md-outline/40 mt-1 uppercase tracking-widest">{9+period}:00 H</p>
                                        </td>
                                        {days.map(day => {
                                            const slot = getSlot(day, period);
                                            const isExtra = slot && slot.reason; // Mock logic for extra classes
                                            return (
                                                <td key={day} className="p-2 border-r border-md-outline/5 h-[120px] align-top relative group/slot">
                                                    {slot ? (
                                                        <div className={`h-full w-full p-4 rounded-[28px] flex flex-col justify-between shadow-lg group-hover/slot:scale-[1.03] active:scale-[0.98] transition-all cursor-pointer relative overflow-hidden group/box ${isExtra ? 'bg-amber-500 text-white shadow-amber-500/20 shadow-xl' : 'bg-md-primary text-white shadow-md-primary/30'}`}>
                                                            <div className="relative z-10">
                                                                <div className="flex items-center justify-between mb-2">
                                                                    <span className="text-[9px] font-black uppercase tracking-[0.2em] opacity-40">{slot.subject?.code || 'GEN-X'}</span>
                                                                    {isExtra ? <Zap size={14} className="fill-white" /> : <Clock size={12} className="opacity-40" />}
                                                                </div>
                                                                <h4 className="text-xs font-black leading-tight tracking-tight uppercase italic">{slot.subject?.name}</h4>
                                                                {isExtra && (
                                                                    <p className="text-[8px] font-black uppercase tracking-tight mt-1 opacity-70">REASON: {slot.reason}</p>
                                                                )}
                                                            </div>
                                                            <div className="relative z-10 flex items-center justify-between pt-3 border-t border-white/10 mt-2">
                                                                <div className="flex items-center gap-2">
                                                                    <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-md">
                                                                        <User size={10} />
                                                                    </div>
                                                                    <span className="text-[9px] font-black uppercase tracking-widest opacity-80">{slot.teacher?.firstName || 'STAFF'}</span>
                                                                </div>
                                                                <button className="opacity-0 group-hover/slot:opacity-100 transition-opacity p-1 hover:bg-white/10 rounded-lg">
                                                                    <History size={12} className="rotate-45" />
                                                                </button>
                                                            </div>
                                                            {/* Backdrop effect */}
                                                            <div className={`absolute top-[-20%] right-[-10%] w-24 h-24 rounded-full blur-2xl transition-transform duration-700 group-hover/box:scale-150 ${isExtra ? 'bg-white/20' : 'bg-black/10'}`}></div>
                                                        </div>
                                                    ) : (
                                                        <div className="h-full rounded-[28px] border-2 border-dashed border-md-outline/5 group-hover/slot:border-md-primary/30 group-hover/slot:bg-md-primary/5 transition-all flex flex-col items-center justify-center gap-2">
                                                            <div 
                                                                onClick={() => setExtraModalOpen(true)}
                                                                className="w-10 h-10 rounded-2xl bg-md-surface-container-high text-md-outline/20 group-hover/slot:bg-md-primary/20 group-hover/slot:text-md-primary flex items-center justify-center transition-all hover:scale-110 active:scale-90"
                                                            >
                                                                <Plus size={20} />
                                                            </div>
                                                            <p className="text-[8px] font-black uppercase tracking-[0.2em] text-md-outline/20 group-hover/slot:text-md-primary/40">Allocate Slot</p>
                                                        </div>
                                                    )}
                                                </td>
                                            );
                                        })}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>

            <div className="mt-8 flex justify-end items-center gap-8">
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                        <CheckCircle2 size={16} className="text-green-500" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant opacity-60">Verified Integrity</span>
                    </div>
                    <div className="w-px h-6 bg-md-outline/10"></div>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" className="rounded-2xl border-md-outline/10 h-14 px-10">Abort Redesign</Button>
                    <Button className="rounded-2xl h-14 px-16 shadow-2xl shadow-md-primary/20 font-black uppercase tracking-widest text-xs">Commit & Publish</Button>
                </div>
            </div>
        </div>
      </div>

      {/* EXTRA CLASS MODAL */}
      <Modal isOpen={extraModalOpen} onClose={() => setExtraModalOpen(false)} title="Audit Schedule Allocation">
         <form className="space-y-6" onSubmit={async (e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            Object.fromEntries(formData.entries());
            
            try {
                // Mock logic for extra class creation
                alert('Extra class scheduled and broadcasted to students.');
                setExtraModalOpen(false);
                fetchTimetable();
            } catch (err) {
                 alert('Allocation clash detected. Try shifting period offset.');
            }
         }}>
             <div className="grid grid-cols-2 gap-6">
                <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-md-outline/60 ml-2">Target Day</label>
                    <select name="day" className="w-full h-15 bg-md-surface-container-high border border-md-outline/10 rounded-[22px] px-6 text-sm font-bold outline-none border-none">
                        {days.map(d => <option key={d} value={d}>{decodeDay(d)}</option>)}
                    </select>
                </div>
                <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-md-outline/60 ml-2">Period Slice</label>
                    <select name="period" className="w-full h-15 bg-md-surface-container-high border border-md-outline/10 rounded-[22px] px-6 text-sm font-bold outline-none border-none">
                        {periods.map(p => <option key={p} value={p}>Period {p} ({9+p}:00 H)</option>)}
                    </select>
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-md-outline/60 ml-2">Canonical Subject</label>
                    <select name="subjectId" className="w-full h-15 bg-md-surface-container-high border border-md-outline/10 rounded-[22px] px-6 text-sm font-bold outline-none border-none">
                        {subjects.map(s => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
                    </select>
                </div>
                <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-md-outline/60 ml-2">Presiding Faculty</label>
                    <select name="teacherId" className="w-full h-15 bg-md-surface-container-high border border-md-outline/10 rounded-[22px] px-6 text-sm font-bold outline-none border-none">
                        <option value="ME">Current Faculty (Me)</option>
                        <option value="EXT">Visiting Consultant</option>
                    </select>
                </div>
             </div>

             <Input 
                label="Audit Reason (Broadcast Payload)" 
                name="reason" 
                placeholder="e.g. Backlog completion, Practical demo..." 
                required 
                icon={<Zap size={18} />}
             />

             <div className="p-5 bg-amber-500/10 rounded-[28px] border border-amber-500/10 flex items-start gap-4">
                 <AlertTriangle className="text-amber-600 shrink-0 mt-1" size={18} />
                 <p className="text-[10px] font-bold text-amber-900/60 leading-relaxed italic">
                    Schedulign an "Extra Class" overrides existing AI-balanced load and triggers proactive push notifications to all {selectedClassId ? 'Class '+selectedClassId : 'enrolled'} students.
                 </p>
             </div>

             <div className="pt-8 flex justify-end gap-3">
                 <Button variant="outline" className="rounded-2xl h-14 px-10 border-md-outline/10 text-xs font-black uppercase tracking-widest" type="button" onClick={() => setExtraModalOpen(false)}>Abort Protocol</Button>
                 <Button className="rounded-2xl h-14 px-16 shadow-2xl bg-amber-500 text-white shadow-amber-500/20 font-black uppercase tracking-[0.2em] text-xs transition-all hover:bg-amber-600" type="submit">
                    Broadcast Allocation
                 </Button>
             </div>
         </form>
      </Modal>
    </div>
  );
};

export default TeacherTimetablePage;

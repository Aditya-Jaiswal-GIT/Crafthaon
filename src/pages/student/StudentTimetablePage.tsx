import React, { useState, useEffect } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { 
  Clock, 
  Calendar, 
  User, 
  MapPin, 
  Sparkles, 
  Zap
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import anime from 'animejs';

const StudentTimetablePage: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [timetable, setTimetable] = useState<any[]>([]);
  const [extraClasses, setExtraClasses] = useState<any[]>([]);
  const [selectedDay, setSelectedDay] = useState('Monday');

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const periods = [
    '08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM', 
    '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM'
  ];

  useEffect(() => {
    const fetchTimetable = async () => {
      try {
        const classId = user?.classId || '123';
        const res = await api.get(`/timetable/class/${classId}`);
        if (res.data.success) {
          setTimetable(res.data.data.slots);
          setExtraClasses(res.data.data.extraClasses);
        } else {
          // Mock data
          setTimetable([
            { day: 'Monday', period: '09:00 AM', subject: 'Advanced Mathematics', instructor: 'Dr. Sarah Wilson', room: '402' },
            { day: 'Monday', period: '11:00 AM', subject: 'Inorganic Chemistry', instructor: 'Prof. Robert Taylor', room: '301' },
            { day: 'Tuesday', period: '10:00 AM', subject: 'Computer Architecture', instructor: 'Dr. James Chen', room: 'Lab 1' },
            { day: 'Wednesday', period: '01:00 PM', subject: 'Ethical Hacking', instructor: 'Prof. Alan Turing', room: 'Lab 4' },
            { day: 'Thursday', period: '08:00 AM', subject: 'Discrete Structures', instructor: 'Dr. John Nash', room: '405' },
            { day: 'Friday', period: '02:00 PM', subject: 'Software Engineering', instructor: 'Dr. Grace Hopper', room: '202' },
          ]);
          setExtraClasses([
            { date: 'Friday, 12 Apr', time: '04:00 PM', subject: 'Career Counseling', instructor: 'Ms. Emily Blunt', type: 'EXTRA' },
          ]);
        }
      } catch (err) {
        console.error('Failed to fetch timetable:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTimetable();
  }, [user]);

  useEffect(() => {
    if (!loading) {
       anime({
        targets: '.slot-item',
        translateY: [10, 0],
        opacity: [0, 1],
        delay: anime.stagger(50),
        easing: 'easeOutExpo'
      });
    }
  }, [loading, selectedDay]);

  const getSlot = (day: string, period: string) => {
    return timetable.find(s => s.day === day && s.period === period);
  };

  if (loading) return (
     <div className="py-24 text-center animate-pulse">
        <Clock size={48} className="mx-auto text-md-outline/20 mb-4" />
        <p className="text-xs font-black uppercase tracking-widest text-md-outline/40">Synchronizing Schedule Matrices...</p>
     </div>
  );

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-display font-black text-md-on-background">Activity Log</h1>
          <p className="text-md-on-surface-variant font-medium mt-1">Institutional presence mandates and theoretical discourse scheduling.</p>
        </div>
        <div className="flex gap-2 p-1.5 bg-md-surface-container rounded-[24px] border border-md-outline/10 shadow-sm relative overflow-hidden group">
           {days.map(day => (
             <button 
               key={day}
               onClick={() => setSelectedDay(day)}
               className={`px-6 py-2.5 rounded-[18px] text-xs font-black uppercase tracking-widest transition-all z-10 ${selectedDay === day ? 'bg-md-primary text-white shadow-xl shadow-md-primary/20' : 'text-md-on-surface-variant hover:bg-md-surface-container-high'}`}
             >
                {day.substring(0, 3)}
             </button>
           ))}
           <div className="absolute inset-0 bg-md-primary/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
         {/* Main Timetable View */}
         <div className="lg:col-span-3 space-y-4">
            {periods.map((period) => {
               const slot = getSlot(selectedDay, period);
               return (
                 <div key={period} className={`slot-item flex gap-6 group ${!slot ? 'opacity-40 grayscale pointer-events-none' : ''}`}>
                    <div className="w-24 text-right py-4 shrink-0 flex flex-col justify-center">
                       <span className="text-[10px] font-black uppercase text-md-outline/40 tracking-widest leading-none">Period Start</span>
                       <span className="text-sm font-black text-md-on-background mt-1 leading-none">{period}</span>
                    </div>
                    
                    <div className={`flex-1 p-6 bg-md-surface-container rounded-[28px] border border-md-outline/10 group-hover:border-md-primary/30 group-hover:bg-white group-hover:shadow-2xl transition-all cursor-default`}>
                       <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                          <div className="flex gap-4 items-center">
                             <div className={`w-12 h-12 rounded-[18px] ${slot ? 'bg-md-primary/10 text-md-primary' : 'bg-md-surface-container-high text-md-outline'} flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform`}>
                                <Sparkles size={20} />
                             </div>
                             <div>
                                <h4 className="text-lg font-black text-md-on-background m-0">{slot ? slot.subject : 'No discourse planned'}</h4>
                                <div className="flex items-center gap-4 mt-1 opacity-60 m-0">
                                   <p className="text-xs font-bold flex items-center gap-1.5"><User size={12} /> {slot ? slot.instructor : 'Institutional Gap'}</p>
                                   <p className="text-xs font-bold flex items-center gap-1.5"><MapPin size={12} /> {slot ? `Context Node ${slot.room}` : 'N/A'}</p>
                                </div>
                             </div>
                          </div>
                          
                          {slot && (
                             <Button variant="outline" size="sm" className="rounded-xl border-md-outline/10 text-[10px] font-black uppercase tracking-widest h-10 px-6 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all">
                                Protocol Details
                             </Button>
                          )}
                       </div>
                    </div>
                 </div>
               );
            })}
         </div>

         {/* Sidebar Extras */}
         <div className="lg:col-span-1 space-y-8">
            <Card title="Immediate Protcols" className="border-l-4 border-l-md-primary bg-md-primary/5">
                <p className="text-xs font-bold text-md-on-surface-variant leading-relaxed opacity-80 mt-2 px-1">
                   Following the institutional flow ensures maximum logical retention. Next mandatory session starts in <span className="text-md-primary font-black">42 minutes</span>.
                </p>
                <div className="mt-8 p-4 bg-md-surface-container rounded-2xl flex items-center gap-3">
                   <div className="w-10 h-10 rounded-full bg-md-primary text-white flex items-center justify-center">
                      <Zap size={18} />
                   </div>
                   <div>
                      <p className="text-[10px] font-black uppercase text-md-outline/40">Active Node</p>
                      <p className="text-xs font-black text-md-on-background">Bldg 4 - Room 402</p>
                   </div>
                </div>
            </Card>

            <Card className="p-0 border-none bg-transparent">
               <h4 className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-md-outline/60 mb-6 font-mono px-1">
                  <Sparkles size={14} className="text-md-tertiary" /> Anomalous Extensions
               </h4>
               <div className="space-y-4">
                  {extraClasses.map((item, i) => (
                    <div key={i} className="p-6 rounded-[32px] bg-md-surface-container-high border border-md-tertiary/10 relative overflow-hidden group hover:shadow-xl transition-all cursor-default">
                       <div className="absolute top-0 right-0 p-3 opacity-5 group-hover:opacity-100 transition-opacity">
                          <Zap size={48} className="text-md-tertiary" />
                       </div>
                       <div className="relative z-10">
                          <span className="text-[9px] font-black uppercase bg-md-tertiary/20 text-md-tertiary px-2 py-0.5 rounded-full tracking-wider">Supplemental Session</span>
                          <h5 className="font-black text-md-on-background mt-3 text-lg leading-tight">{item.subject}</h5>
                          <div className="mt-4 space-y-1.5 opacity-60">
                             <p className="text-xs font-bold flex items-center gap-2"><Calendar size={12} /> {item.date}</p>
                             <p className="text-xs font-bold flex items-center gap-2"><Clock size={12} /> {item.time}</p>
                          </div>
                       </div>
                    </div>
                  ))}
               </div>
            </Card>
         </div>
      </div>
    </div>
  );
};

export default StudentTimetablePage;

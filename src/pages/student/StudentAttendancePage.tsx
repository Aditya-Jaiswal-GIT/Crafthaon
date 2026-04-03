import React, { useState, useEffect } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { 
  Calendar, 
  ChevronLeft, 
  ChevronRight, 
  Info, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  AlertCircle,
  BarChart3,
  Filter
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import anime from 'animejs';

const StudentAttendancePage: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<any>(null);
  const [subjectWise, setSubjectWise] = useState<any[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        const studentId = user?.id || 'me';
        const res = await api.get(`/students/${studentId}/attendance`);
        if (res.data.success) {
          setSummary(res.data.data.summary);
          setSubjectWise(res.data.data.subjectWise);
        } else {
          setSummary({
            present: 142,
            absent: 12,
            late: 6,
            excused: 4,
            total: 164,
            percentage: 86.5
          });
          setSubjectWise([
            { subject: 'Advanced Mathematics', present: 28, absent: 2, total: 30, percentage: 93.3 },
            { subject: 'Inorganic Chemistry', present: 22, absent: 8, total: 30, percentage: 73.3 },
            { subject: 'Computer Architecture', present: 26, absent: 4, total: 30, percentage: 86.6 },
            { subject: 'English Literature', present: 29, absent: 1, total: 30, percentage: 96.6 },
            { subject: 'Physical Education', present: 15, absent: 5, total: 20, percentage: 75.0 },
          ]);
        }
      } catch (err) {
        console.error('Failed to fetch attendance:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAttendance();
  }, [user]);

  useEffect(() => {
    if (!loading) {
      anime({
        targets: '.stat-card',
        translateY: [20, 0],
        opacity: [0, 1],
        delay: anime.stagger(100),
        easing: 'easeOutExpo'
      });
    }
  }, [loading]);

  const daysInMonth = (month: number, year: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (month: number, year: number) => new Date(year, month, 1).getDay();

  const renderCalendar = () => {
    const month = currentDate.getMonth();
    const year = currentDate.getFullYear();
    const days = daysInMonth(month, year);
    const firstDay = firstDayOfMonth(month, year);
    
    const calendarDays = [];
    for (let i = 0; i < firstDay; i++) {
       calendarDays.push(<div key={`empty-${i}`} className="h-12 border border-md-outline/5 rounded-xl opacity-20"></div>);
    }

    const getStatusType = (day: number) => {
       if (day % 15 === 0) return 'absent';
       if (day % 10 === 0) return 'late';
       if (day % 7 === 0) return 'excused';
       if (day > 25) return 'none';
       return 'present';
    };

    for (let day = 1; day <= days; day++) {
        const status = getStatusType(day);
        const colorClass = {
            present: 'bg-green-500/10 border-green-500/20 text-green-700',
            absent: 'bg-red-500/10 border-red-500/20 text-red-700',
            late: 'bg-amber-500/10 border-amber-500/20 text-amber-700',
            excused: 'bg-blue-500/10 border-blue-500/20 text-blue-700',
            none: 'bg-md-surface-container border-md-outline/5 text-md-outline/40'
        }[status];

        calendarDays.push(
            <div key={day} className={`h-12 border ${colorClass} rounded-xl flex items-center justify-center font-bold text-sm relative group cursor-pointer hover:scale-105 transition-transform`}>
               {day}
               {status !== 'none' && (
                 <div className="absolute bottom-1 w-1 h-1 rounded-full bg-current opacity-40"></div>
               )}
               <div className="absolute z-20 scale-0 group-hover:scale-100 top-[-40px] bg-md-on-background text-white p-2 rounded-lg text-[10px] whitespace-nowrap transition-all uppercase font-black tracking-widest shadow-xl">
                  {status.toUpperCase()} context
               </div>
            </div>
        );
    }

    return calendarDays;
  };

  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));

  if (loading) return (
     <div className="py-24 text-center animate-pulse">
        <BarChart3 size={48} className="mx-auto text-md-outline/20 mb-4" />
        <p className="text-xs font-black uppercase tracking-widest text-md-outline/40">Synthesizing Attendance Matrices...</p>
     </div>
  );

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-display font-black text-md-on-background">Attendance Registry</h1>
          <p className="text-md-on-surface-variant font-medium mt-1">Institutional presence tracking and persistence records.</p>
        </div>
        <div className="flex gap-3">
           <Button variant="outline" className="rounded-2xl bg-white/40"><Filter size={18} className="mr-2" /> Adjust Range</Button>
           <Button className="rounded-2xl px-6">Official Certificate</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
         {[
           { label: 'Present', val: summary?.present, icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-500/10' },
           { label: 'Absent', val: summary?.absent, icon: XCircle, color: 'text-red-600', bg: 'bg-red-500/10' },
           { label: 'Late', val: summary?.late, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-500/10' },
           { label: 'Excused', val: summary?.excused, icon: Info, color: 'text-blue-600', bg: 'bg-blue-500/10' },
           { label: 'Total Logs', val: summary?.total, icon: Calendar, color: 'text-md-outline', bg: 'bg-md-surface-container' },
           { label: 'Percentage', val: summary?.percentage + '%', icon: BarChart3, color: 'text-md-primary', bg: 'bg-md-primary/10' },
         ].map((stat) => (
           <Card key={stat.label} className="stat-card p-4 text-center border border-md-outline/5 hover:border-md-primary/20 transition-all cursor-default">
              <div className={`w-10 h-10 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center mx-auto mb-3`}>
                 <stat.icon size={18} />
              </div>
              <p className="text-[10px] font-black uppercase text-md-on-surface-variant opacity-60 m-0">{stat.label}</p>
              <p className={`text-xl font-black ${stat.color} mt-1 m-0`}>{stat.val}</p>
           </Card>
         ))}
      </div>

      {summary?.percentage < 75 && (
        <div className="p-6 rounded-[32px] bg-red-500/5 border border-red-500/20 flex items-start gap-4 animate-bounce-subtle">
           <div className="p-3 bg-red-500/10 rounded-2xl text-red-600">
              <AlertCircle size={24} />
           </div>
           <div>
              <h4 className="text-sm font-black text-red-600 uppercase tracking-widest">Attendance Critical Boundary Breach</h4>
              <p className="text-xs text-red-700/70 font-bold mt-1">Your overall attendance is below the 75% persistence requirement. Mandatory consultation with Academic Registry is required.</p>
           </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
         <Card className="lg:col-span-3 pb-8">
            <div className="flex items-center justify-between mb-8 px-2 mt-2">
               <h4 className="text-sm font-bold text-md-on-background capitalize">
                 {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
               </h4>
               <div className="flex gap-2">
                  <button onClick={prevMonth} className="w-8 h-8 rounded-full bg-md-surface-container flex items-center justify-center hover:bg-md-primary hover:text-white transition-all"><ChevronLeft size={16} /></button>
                  <button onClick={nextMonth} className="w-8 h-8 rounded-full bg-md-surface-container flex items-center justify-center hover:bg-md-primary hover:text-white transition-all"><ChevronRight size={16} /></button>
               </div>
            </div>
            
            <div className="grid grid-cols-7 gap-2 mb-2 px-2">
               {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                 <div key={d} className="text-[10px] font-black uppercase text-md-outline/40 text-center py-2">{d}</div>
               ))}
            </div>
            <div className="grid grid-cols-7 gap-2 px-2">
               {renderCalendar()}
            </div>

            <div className="mt-8 flex flex-wrap gap-6 px-4 pt-6 border-t border-md-outline/5 justify-center">
               {[
                 { label: 'Present', color: 'bg-green-500' },
                 { label: 'Absent', color: 'bg-red-500' },
                 { label: 'Late', color: 'bg-amber-500' },
                 { label: 'Excused', color: 'bg-blue-500' },
               ].map(l => (
                 <div key={l.label} className="flex items-center gap-2">
                    <div className={`w-2.5 h-2.5 rounded-full ${l.color}`}></div>
                    <span className="text-[10px] font-black uppercase text-md-outline/60 tracking-widest">{l.label}</span>
                 </div>
               ))}
            </div>
         </Card>

         <Card className="lg:col-span-2">
            <div className="space-y-6 mt-4">
               {subjectWise.map((sub) => (
                 <div key={sub.subject} className="group cursor-default">
                    <div className="flex justify-between items-center mb-2">
                       <h5 className="text-xs font-black text-md-on-background group-hover:text-md-primary transition-colors">{sub.subject}</h5>
                       <span className={`text-xs font-black ${sub.percentage < 75 ? 'text-red-500 font-mono underline decoration-wavy' : 'text-md-outline'}`}>
                          {sub.percentage}%
                       </span>
                    </div>
                    <div className="h-2.5 w-full bg-md-surface-container-high rounded-full overflow-hidden border border-md-outline/5 p-[1px]">
                       <div 
                         className={`h-full rounded-full transition-all duration-1000 ${
                           sub.percentage >= 85 ? 'bg-green-500 shadow-[0_0_10px_#22c55e]' : 
                           sub.percentage >= 75 ? 'bg-md-primary' : 'bg-red-500'
                         }`}
                         style={{ width: `${sub.percentage}%` }}
                       ></div>
                    </div>
                    <div className="flex justify-between mt-1 text-[9px] font-mono uppercase tracking-widest text-md-outline/40">
                       <span>{sub.present} Logic Sessions Logged</span>
                       <span>{sub.total} Max Theoretical</span>
                    </div>
                 </div>
               ))}
            </div>
            <div className="mt-8 p-4 rounded-3xl bg-md-surface-container border border-dashed border-md-outline/20">
               <p className="text-[10px] italic text-md-on-surface-variant text-center opacity-60">"Persistence in academic presence correlates directly with algorithmic logic retention."</p>
            </div>
         </Card>
      </div>
    </div>
  );
};

export default StudentAttendancePage;

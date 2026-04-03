import React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Clock, MapPin, User, ChevronLeft, ChevronRight } from 'lucide-react';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Period {
  id: string;
  subject: string;
  teacher: string;
  startTime: string;
  endTime: string;
  room: string;
  day: number; // 0-6
}

interface TimetableGridProps {
  periods: Period[];
  className?: string;
  title?: string;
}

const TimetableGrid: React.FC<TimetableGridProps> = ({
  periods,
  className,
  title = 'Institutional Sync Grid'
}) => {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const times = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'];

  const getPeriodsForDay = (dayIndex: number) => {
    return periods.filter(p => p.day === dayIndex + 1);
  };

  return (
    <div className={cn("space-y-8", className)}>
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-bold text-md-on-background italic font-display">{title}</h3>
        <div className="flex items-center gap-4">
           <button className="p-3 rounded-2xl bg-white border border-md-outline/10 text-md-outline hover:bg-md-primary/5 transition-colors">
              <ChevronLeft size={20} />
           </button>
           <span className="text-[10px] font-black uppercase tracking-[0.3em] text-md-outline/60">Week 14 — Current Cycle</span>
           <button className="p-3 rounded-2xl bg-white border border-md-outline/10 text-md-outline hover:bg-md-primary/5 transition-colors">
              <ChevronRight size={20} />
           </button>
        </div>
      </div>

      <div className="overflow-x-auto custom-scrollbar">
        <div className="min-w-[1000px] grid grid-cols-7 border border-md-outline/5 rounded-[40px] overflow-hidden bg-white/40 backdrop-blur-sm shadow-2xl">
          {/* Time Column Header */}
          <div className="p-6 bg-md-surface-container-low border-r border-b border-md-outline/5 flex items-center justify-center">
            <Clock size={16} className="text-md-outline/40" />
          </div>
          
          {/* Day Headers */}
          {days.map(day => (
            <div key={day} className="p-6 bg-md-surface-container-low border-r border-b border-md-outline/5 text-center">
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-md-outline/60">{day}</span>
            </div>
          ))}

          {/* Time Rows */}
          {times.map((time, _) => (
            <React.Fragment key={time}>
              {/* Time Label */}
              <div className="p-6 border-r border-b border-md-outline/5 bg-md-surface-container-low/30 text-center flex flex-col justify-center">
                <span className="text-[10px] font-black text-md-outline/40">{time}</span>
              </div>

              {/* Day Period Cells */}
              {days.map((_, dIndex) => {
                const currentPeriods = getPeriodsForDay(dIndex).filter(p => p.startTime.startsWith(time.split(':')[0]));
                
                return (
                  <div key={dIndex} className="p-2 border-r border-b border-md-outline/5 relative min-h-[140px] group">
                    {currentPeriods.map(period => (
                      <div 
                        key={period.id}
                        className="p-4 rounded-[28px] bg-md-primary text-white shadow-xl shadow-md-primary/20 mb-2 hover:scale-[1.02] transition-transform cursor-pointer relative overflow-hidden"
                      >
                         <h5 className="text-xs font-black uppercase tracking-widest leading-tight truncate pr-4">{period.subject}</h5>
                         <div className="flex flex-col gap-2 mt-4 opacity-70">
                            <div className="flex items-center gap-2">
                               <MapPin size={10} />
                               <span className="text-[8px] font-bold uppercase tracking-widest">{period.room}</span>
                            </div>
                            <div className="flex items-center gap-2">
                               <User size={10} />
                               <span className="text-[8px] font-bold uppercase tracking-widest">{period.teacher}</span>
                            </div>
                         </div>
                         
                         {/* Abstract Shape */}
                         <div className="absolute bottom-[-10%] right-[-10%] w-12 h-12 bg-white/10 rounded-full blur-xl group-hover:scale-150 transition-all duration-700"></div>
                      </div>
                    ))}
                    {!currentPeriods.length && (
                      <div className="h-full w-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                         <span className="text-[8px] font-black uppercase tracking-widest text-md-outline/20">Available Slot</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TimetableGrid;

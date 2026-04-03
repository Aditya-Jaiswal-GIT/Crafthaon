import React from 'react';
import Card from './Card';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface AttendanceCalendarProps {
  data: { date: string; status: 'present' | 'absent' | 'late' | 'excused' }[];
  month?: number;
  year?: number;
  className?: string;
}

const AttendanceCalendar: React.FC<AttendanceCalendarProps> = ({
  data,
  month = new Date().getMonth(),
  year = new Date().getFullYear(),
  className
}) => {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const padding = Array.from({ length: firstDayOfMonth }, (_, i) => i);
  
  const monthName = new Date(year, month).toLocaleString('default', { month: 'long' });

  const getStatusColor = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const entry = data.find(d => d.date === dateStr);
    
    if (!entry) return 'bg-md-surface-container-high border-md-outline/5';
    
    switch (entry.status) {
      case 'present': return 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20';
      case 'absent': return 'bg-red-500/10 text-red-600 border-red-500/20';
      case 'late': return 'bg-amber-500/10 text-amber-600 border-amber-500/20';
      case 'excused': return 'bg-blue-500/10 text-blue-600 border-blue-500/20';
      default: return 'bg-md-surface-container-high border-md-outline/5';
    }
  };

  return (
    <Card className={cn("p-8", className)}>
      <div className="flex items-center justify-between mb-8">
        <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-md-outline/40">
          Sync Cycle — {monthName} {year}
        </h4>
        <div className="flex gap-4">
           {['P', 'A', 'L', 'E'].map((type, i) => (
             <div key={i} className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${['bg-emerald-500', 'bg-red-500', 'bg-amber-500', 'bg-blue-500'][i]}`}></div>
                <span className="text-[9px] font-black uppercase tracking-tighter text-md-outline/60">{type}</span>
             </div>
           ))}
        </div>
      </div>
      
      <div className="grid grid-cols-7 gap-2">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="text-[9px] font-black uppercase text-center text-md-outline/40 mb-4 tracking-widest">{day}</div>
        ))}
        
        {padding.map(i => (
          <div key={`p-${i}`} className="aspect-square"></div>
        ))}
        
        {days.map(day => (
          <div 
            key={day} 
            className={cn(
                "aspect-square rounded-[14px] border flex flex-col items-center justify-center relative transition-all cursor-default group hover:scale-105",
                getStatusColor(day)
            )}
          >
            <span className="text-[10px] font-black opacity-40 group-hover:opacity-100 transition-opacity">{day}</span>
            <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity rounded-[14px]"></div>
          </div>
        ))}
      </div>
    </Card>
  );
};

export default AttendanceCalendar;

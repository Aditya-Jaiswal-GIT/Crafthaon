import React, { useEffect } from 'react';

import { 
  Users, 
  GraduationCap, 
  CalendarCheck, 
  TrendingUp,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';
import * as animejs from 'animejs';
// @ts-ignore
const anime = animejs.default || animejs;

const Dashboard: React.FC = () => {
  const stats = [
    { label: 'Enrolled', value: '1248', icon: GraduationCap, color: 'text-md-primary' },
    { label: 'Active Staff', value: '86', icon: Users, color: 'text-md-tertiary' },
    { label: 'Attendance Rate', value: '94', icon: CalendarCheck, special: true },
    { label: 'Avg Performance', value: '78', icon: TrendingUp, color: 'text-md-secondary' },
  ];

  const recentActivities = [
    { id: 1, type: 'attendance', message: 'Grade 10-A Attendance marked', time: '10m ago' },
    { id: 2, type: 'grade', message: 'Math Mid-term results uploaded', time: '1h ago' },
    { id: 3, type: 'alert', message: 'Low attendance alert (Grade 11)', time: '2h ago', urgent: true },
  ];

  const chartData = [
    { label: 'Mon', value: 95 },
    { label: 'Tue', value: 92 },
    { label: 'Wed', value: 88 },
    { label: 'Thu', value: 96 },
    { label: 'Fri', value: 81 },
  ];

  useEffect(() => {
    // Stat kinetic counter animation
    const elements = document.querySelectorAll('[data-count]');
    elements.forEach(el => {
      const target = parseInt(el.getAttribute('data-count') || '0', 10);
      anime({
        targets: el,
        innerHTML: [0, target],
        easing: 'easeOutExpo',
        duration: 1800,
        round: 1,
        delay: anime.stagger(150, { start: 300 }),
        update: function(anim: any) {
          // Subtle blur while counting
          if (anim.progress < 90) {
            (el as HTMLElement).style.filter = 'blur(1px)';
          } else {
            (el as HTMLElement).style.filter = 'blur(0px)';
          }
        }
      });
    });

    // Stagger in the elements
    anime({
      targets: ['.dash-header', '.stat-card', '.chart-area', '.activity-card'],
      translateY: [30, 0],
      opacity: [0, 1],
      delay: anime.stagger(100),
      duration: 800,
      easing: 'spring(1, 80, 10, 0)',
    });
  }, []);

  return (
    <div className="space-y-6">
      
      {/* SECTION 1 — HERO WELCOME BAND */}
      <div className="dash-header bg-gradient-to-r from-md-primary/10 to-md-tertiary/5 rounded-[32px] p-8 flex flex-col md:flex-row md:items-end justify-between border border-md-primary/5 opacity-0">
        <div>
          <p className="font-mono text-[10px] text-md-primary/60 uppercase tracking-[0.2em] mb-2">Today's Overview</p>
          <h1 className="text-4xl font-display text-md-on-background leading-tight">Good morning,<br/><span className="italic text-md-primary">Administrator.</span></h1>
          <p className="font-mono text-sm text-md-on-surface-variant mt-3">October 14, 2026</p>
        </div>
        <div className="mt-4 md:mt-0 text-right">
          <span className="inline-block px-3 py-1 bg-md-secondary-container/50 text-md-on-secondary-container font-mono text-[10px] uppercase tracking-widest rounded-full border border-md-secondary/20 mb-2">
            Term 1: 2026-27
          </span>
          <p className="font-mono text-[10px] text-md-outline/60">Last synced 2 mins ago</p>
        </div>
        <div className="absolute bottom-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-md-primary/20 to-transparent"></div>
      </div>

      {/* SECTION 2 — ASYMMETRIC BENTO STAT GRID */}
      <div className="grid grid-cols-2 lg:grid-cols-[1fr_1fr_1.5fr_1fr] gap-4 auto-rows-[160px]">
        {stats.map((stat, idx) => {
          if (stat.special) {
            // Featured Card spans 2 rows visually by being taller or just span-1, let's keep it clean
            return (
              <div key={idx} className="stat-card opacity-0 lg:col-span-1 lg:row-span-2 bg-md-primary text-white rounded-[24px] p-6 relative overflow-hidden grain-overlay group hover:scale-[1.02] transition-transform duration-500 flex flex-col justify-between">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.15em] opacity-80 mb-4">{stat.label}</p>
                  <p className="stat-display text-6xl" data-count={stat.value}>0</p>
                  <span className="text-4xl absolute ml-1 opacity-50">%</span>
                </div>
                <div>
                  <p className="text-xs opacity-90 inline-flex items-center">
                    <TrendingUp size={14} className="mr-1" /> +2% from last week
                  </p>
                  
                  {/* Inline Sparkline */}
                  <div className="mt-4 h-10 w-full flex items-end gap-1">
                    {[40, 70, 50, 90, 80, 100].map((h, i) => (
                      <div key={i} className="flex-1 bg-white/30 rounded-t-sm transition-all duration-300 group-hover:bg-white/60" style={{ height: `${h}%` }}></div>
                    ))}
                  </div>
                </div>
              </div>
            );
          }

          return (
            <div key={idx} className="stat-card opacity-0 bg-md-surface-container hover:bg-md-surface-container-high rounded-[24px] p-6 transition-colors group flex flex-col justify-between">
              <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-md-outline/60 truncate">{stat.label}</p>
              
              <div className="mt-2">
                <p className="stat-display text-5xl text-md-on-background group-hover:-translate-y-1 transition-transform" data-count={stat.value}>0</p>
                {idx === 3 && <span className="text-xl text-md-outline absolute ml-1 mt-3">%</span>}
              </div>
              
              <div className="mt-auto pt-4 border-t border-md-outline/10 flex items-center">
                <stat.icon size={14} className={`${stat.color} mr-2`} />
                <span className="text-[10px] font-mono text-md-on-surface-variant uppercase tracking-wide">Updated</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6">
        
        {/* SECTION 3 — ATTENDANCE CHART AREA */}
        <div className="chart-area opacity-0 bg-md-surface-container rounded-[24px] p-6 lg:p-8 relative overflow-hidden group">
          <div className="flex justify-between items-end mb-8">
            <div>
              <h3 className="font-display text-2xl text-md-on-background mb-1">Weekly Turnout</h3>
              <p className="text-xs text-md-on-surface-variant">Live tracking across all grades</p>
            </div>
            <div className="font-mono text-2xl text-md-primary">AVG 90%</div>
          </div>
          
          <div className="h-48 flex items-end gap-4">
            {chartData.map((day, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2 group/bar cursor-pointer">
                <div className="font-mono text-xs text-md-on-surface-variant opacity-0 group-hover/bar:opacity-100 transition-opacity translate-y-2 group-hover/bar:translate-y-0 duration-300">
                  {day.value}%
                </div>
                <div 
                  className="w-full bg-md-primary/20 rounded-t-lg transition-all duration-500 ease-out group-hover/bar:bg-md-primary group-hover/bar:shadow-[0_0_15px_rgba(103,80,164,0.3)]"
                  style={{ height: '0%', animation: `growUp 1s ease-out forwards ${i * 0.1}s` }}
                >
                  <style>{`@keyframes growUp { to { height: ${day.value}%; } }`}</style>
                </div>
                <span className="font-mono text-[10px] text-md-outline uppercase tracking-wider">{day.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* SECTION 4 — RECENT ACTIVITY */}
        <div className="activity-card opacity-0 bg-md-surface-container rounded-[24px] p-6 lg:p-8 flex flex-col relative overflow-hidden">
          <h3 className="font-display text-2xl text-md-on-background mb-6">Activity</h3>
          
          <div className="flex-1 space-y-3 overflow-y-auto pr-2 custom-scrollbar">
            {recentActivities.map((activity) => (
              <div key={activity.id} className="bg-md-surface-container-high rounded-2xl p-4 flex items-center gap-3 hover:scale-[1.02] transition-transform duration-300 cursor-pointer">
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 ${activity.urgent ? 'bg-md-error/10 text-md-error' : activity.type === 'attendance' ? 'bg-md-primary/10 text-md-primary' : 'bg-md-tertiary/10 text-md-tertiary'}`}>
                  {activity.type === 'alert' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-md-on-background truncate">{activity.message}</p>
                </div>
                <span className="font-mono text-[9px] text-md-outline/60 flex-shrink-0">{activity.time}</span>
              </div>
            ))}
          </div>

          <button className="mt-4 w-full py-3 rounded-full border border-md-outline/20 text-xs font-mono uppercase tracking-widest text-md-primary hover:bg-md-primary/5 transition-colors">
            View Log
          </button>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;

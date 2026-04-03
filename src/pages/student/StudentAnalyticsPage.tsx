import React, { useState, useEffect } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { 
  BarChart3, 
  TrendingUp, 
  Target, 
  Activity,
  Zap,
  Info
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import anime from 'animejs';

const StudentAnalyticsPage: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
       try {
         const studentId = user?.id || 'me';
         const res = await api.get(`/students/${studentId}/analytics`);
         if (res.data.success) {
           setStats(res.data.data);
         } else {
           // Mock data for sophisticated analytics
           setStats({
              attendance: { present: 86, absent: 8, late: 4, excused: 2 },
              performance: [
                { subject: 'Math', score: 92, avg: 72 },
                { subject: 'Chem', score: 68, avg: 65 },
                { subject: 'Arch', score: 85, avg: 78 },
                { subject: 'Soft', score: 94, avg: 70 },
                { subject: 'Eng', score: 72, avg: 82 },
              ],
              strengths: ['Algorithmic Logic', 'Theoretical Consistency'],
              weaknesses: ['Empirical Verification (Lab)', 'Attendance Persistence'],
              trajectory: [8.2, 8.4, 8.1, 8.8, 8.6, 9.1], // Historical CGPA/Marks
              ranking: 'Top 5%'
           });
         }
       } catch (err) {
         console.error('Analytics fetch failed:', err);
       } finally {
         setLoading(false);
       }
    };
    fetchAnalytics();
  }, [user]);

  useEffect(() => {
    if (!loading) {
      anime({
        targets: '.kpi-node',
        translateY: [30, 0],
        opacity: [0, 1],
        delay: anime.stagger(100),
        easing: 'easeOutExpo'
      });

      anime({
        targets: '.trajectory-point',
        scale: [0, 1],
        opacity: [0, 1],
        delay: anime.stagger(200),
        easing: 'spring(1, 80, 10, 0)'
      });
    }
  }, [loading]);

  if (loading) return (
     <div className="py-24 text-center animate-pulse">
        <Activity size={48} className="mx-auto text-md-outline/20 mb-4" />
        <p className="text-xs font-black uppercase tracking-widest text-md-outline/40">Synthesizing Cognitive Indices...</p>
     </div>
  );

  return (
    <div className="space-y-8 animate-fadeIn pb-12 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-display font-black text-md-on-background">Analytical Flux</h1>
          <p className="text-md-on-surface-variant font-medium mt-1">Institutional merit-based cognitive tracking and performance persistence.</p>
        </div>
        <div className="bg-md-primary/10 border border-md-primary/20 px-6 py-3 rounded-full flex items-center gap-3 shadow-xl shadow-md-primary/10 animate-bounce-subtle">
           <Zap size={18} className="text-md-primary" />
           <span className="text-xs font-black uppercase text-md-primary tracking-widest leading-none">Ranking: {stats.ranking}</span>
        </div>
      </div>

      {/* KPI Gird */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
         {[
           { label: 'Persistence', val: `${stats.attendance.present}%`, icon: Activity, color: 'text-md-primary', desc: 'Avg Presence Index' },
           { label: 'Merit Avg', val: '88.4', icon: Target, color: 'text-green-600', desc: 'Current Scaled Index' },
           { label: 'Relative Rank', val: 'Tier 1', icon: BarChart3, color: 'text-blue-600', desc: 'Institutional Standing' },
           { label: 'Momentum', val: '+0.42', icon: TrendingUp, color: 'text-md-tertiary', desc: 'Accleration Vector' },
         ].map((kpi) => (
           <Card key={kpi.label} className="kpi-node p-6 border border-md-outline/5 hover:border-md-primary/20 transition-all cursor-default group overflow-hidden relative">
              <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:opacity-10 transition-opacity">
                 <kpi.icon size={80} />
              </div>
              <div className="relative z-10">
                 <div className="w-10 h-10 rounded-xl bg-md-surface-container-high flex items-center justify-center text-md-outline/60 mb-6 group-hover:bg-md-primary group-hover:text-white transition-all">
                    <kpi.icon size={18} />
                 </div>
                 <p className="text-[10px] font-black uppercase tracking-[0.2em] text-md-outline/50">{kpi.label}</p>
                 <h3 className={`text-4xl font-black mt-2 tracking-tighter ${kpi.color}`}>{kpi.val}</h3>
                 <p className="text-[10px] font-bold text-md-on-surface-variant mt-3 opacity-60 m-0">{kpi.desc}</p>
              </div>
           </Card>
         ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
         {/* Performance Matrix */}
         <Card className="lg:col-span-3 pb-8" title="Performance Vectors (Subject-Wise)">
            <div className="space-y-8 mt-10 px-4">
               {stats.performance.map((sub: any) => (
                 <div key={sub.subject} className="flex items-center gap-6 group">
                    <div className="w-16 shrink-0 text-right">
                       <span className="text-[10px] font-black uppercase text-md-outline/40 leading-none m-0">{sub.subject}</span>
                    </div>
                    <div className="flex-1 space-y-2">
                       {/* Self Progress */}
                       <div className="h-2 w-full bg-md-surface-container-high rounded-full overflow-hidden p-[1px] relative">
                          <div 
                            className={`h-full rounded-full transition-all duration-1000 ${sub.score >= sub.avg ? 'bg-md-primary' : 'bg-red-500'}`}
                            style={{ width: `${sub.score}%` }}
                          ></div>
                          {/* Global Avg Indicator */}
                          <div 
                            className="absolute h-4 w-1 bg-md-outline/40 top-1/2 -translate-y-1/2 z-10 rounded-full" 
                            style={{ left: `${sub.avg}%` }}
                          >
                             <div className="absolute top-[-20px] left-[-20px] bg-md-on-background text-white text-[8px] font-black uppercase px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">Cohort Avg: {sub.avg}</div>
                          </div>
                       </div>
                    </div>
                    <div className="w-12 text-right">
                        <span className={`text-sm font-black ${sub.score >= sub.avg ? 'text-md-on-background' : 'text-red-600'}`}>{sub.score}</span>
                    </div>
                 </div>
               ))}
            </div>
            
            <div className="mt-12 px-6 flex items-center justify-between">
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                       <div className="w-2 h-2 rounded-full bg-md-primary"></div>
                       <span className="text-[9px] font-black uppercase text-md-outline/60 tracking-widest">Personal Score</span>
                    </div>
                    <div className="flex items-center gap-2">
                       <div className="w-2 h-2 rounded-full bg-md-outline/40"></div>
                       <span className="text-[9px] font-black uppercase text-md-outline/60 tracking-widest">Cohort Median</span>
                    </div>
                </div>
                <Button variant="ghost" className="text-[10px] font-black uppercase h-auto p-0 opacity-60 hover:opacity-100 tracking-widest">Full Merit Log →</Button>
            </div>
         </Card>

         {/* Strengths/Weaknesses */}
         <div className="lg:col-span-2 space-y-8">
            <Card title="Cognitive Strengths">
               <div className="flex flex-wrap gap-2 mt-4">
                  {stats.strengths.map((str: string) => (
                    <div key={str} className="px-4 py-2 rounded-2xl bg-md-primary/5 hover:bg-md-primary/10 transition-colors border border-md-primary/10 text-xs font-bold text-md-primary flex items-center gap-2 cursor-default group">
                       <Activity size={12} className="opacity-40 group-hover:opacity-100 transition-opacity" /> {str}
                    </div>
                  ))}
               </div>
               <div className="mt-8 p-4 rounded-3xl bg-md-surface-container border border-dashed border-md-outline/10 text-center">
                   <p className="text-[10px] font-bold text-md-on-surface-variant font-mono opacity-60 italic leading-relaxed">
                     Your merit in theoretical discourse exceeds institutional norms. Consider research publication paths.
                   </p>
               </div>
            </Card>

            <Card title="Logical Vulnerabilities">
               <div className="space-y-4 mt-4">
                  {stats.weaknesses.map((weak: string) => (
                    <div key={weak} className="flex items-center justify-between p-4 rounded-2xl bg-md-error/5 border border-md-error/10">
                       <span className="text-xs font-bold text-md-error">{weak}</span>
                       <Button variant="ghost" size="sm" className="h-8 rounded-xl bg-md-error/10 text-md-error hover:bg-md-error hover:text-white px-4 text-[10px] font-black uppercase">Intervention</Button>
                    </div>
                  ))}
               </div>
            </Card>
         </div>
      </div>

      {/* Trajectory Graph */}
      <Card title="Institutional Trajectory Index" className="pb-12">
          <div className="h-64 mt-12 flex items-end justify-between px-10 relative">
             {/* Graph Line (simulated) */}
             <div className="absolute inset-x-10 bottom-12 h-[200px] pointer-events-none">
                <svg className="w-full h-full overflow-visible" preserveAspectRatio="none">
                   <path 
                     d={`M 0,200 L 100,180 L 200,190 L 300,140 L 400,160 L 500,80`} 
                     fill="none" 
                     stroke="rgba(var(--primary-rgb), 0.3)" 
                     strokeWidth="2"
                     strokeDasharray="8 4"
                   />
                </svg>
             </div>
             
             {stats.trajectory.map((val: number, i: number) => {
                const height = ((val - 6) / 4) * 100;
                return (
                  <div key={val} className="trajectory-point flex flex-col items-center gap-4 relative z-10 group" style={{ height: '240px' }}>
                     <div className="flex-1 flex flex-col justify-end w-4">
                        <div 
                          className="w-4 bg-md-primary rounded-full transition-all duration-700 shadow-xl shadow-md-primary/20 hover:scale-125 cursor-pointer relative"
                          style={{ height: `${height}%` }}
                        >
                           <div className="absolute top-[-30px] left-1/2 -translate-x-1/2 bg-md-primary text-white text-[10px] font-black px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                              {val.toFixed(2)}
                           </div>
                        </div>
                     </div>
                     <span className="text-[10px] font-black uppercase tracking-widest text-md-outline/40">Phase {i + 1}</span>
                  </div>
                )
             })}
          </div>
          
          <div className="mt-12 px-10 border-t border-md-outline/5 pt-8 flex items-start gap-4">
              <div className="p-3 bg-md-surface-container-high rounded-xl text-md-outline/60 shrink-0">
                 <Info size={18} />
              </div>
              <p className="text-[11px] font-bold text-md-on-surface-variant leading-relaxed opacity-60">
                The institutional trajectory index utilizes deep merit metrics across Phase 1 to Phase 6. Current accleration suggests a Phase 7 index exceedance of 9.25 if persistence in mathematical vectors is maintained.
              </p>
          </div>
      </Card>
    </div>
  );
};

export default StudentAnalyticsPage;

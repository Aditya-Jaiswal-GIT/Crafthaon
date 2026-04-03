import React, { useState, useEffect } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { 
  Trophy, 
  TrendingUp, 
  Target, 
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import anime from 'animejs';

const StudentMarksPage: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [grades, setGrades] = useState<any[]>([]);
  const [cgpa, setCgpa] = useState<number>(0);
  const [activeTerm, setActiveTerm] = useState('Term 1 - 2026');

  useEffect(() => {
    const fetchGrades = async () => {
      try {
        const studentId = user?.id || 'me';
        const res = await api.get(`/students/${studentId}/grades`);
        if (res.data.success) {
          setGrades(res.data.data.grades);
          setCgpa(res.data.data.cgpa);
        } else {
          // Mock data
          setGrades([
            { subject: 'Advanced Mathematics', score: 92, grade: 'A+', total: 100, term: 'Term 1 - 2026' },
            { subject: 'Inorganic Chemistry', score: 68, grade: 'B', total: 100, term: 'Term 1 - 2026' },
            { subject: 'Computer Architecture', score: 85, grade: 'A', total: 100, term: 'Term 1 - 2026' },
            { subject: 'Software Engineering', score: 94, grade: 'O', total: 100, term: 'Term 1 - 2026' },
            { subject: 'Discrete Structures', score: 42, grade: 'F', total: 100, term: 'Term 2 - 2026' },
          ]);
          setCgpa(8.84);
        }
      } catch (err) {
        console.error('Failed to fetch grades:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchGrades();
  }, [user]);

  useEffect(() => {
    if (!loading) {
       anime({
        targets: '.grade-card',
        scale: [0.95, 1],
        opacity: [0, 1],
        delay: anime.stagger(80),
        easing: 'easeOutSpring(1, 80, 10, 0)'
      });
      
      anime({
        targets: '.cgpa-indicator',
        width: [`0%`, `${(cgpa / 10) * 100}%`],
        duration: 2000,
        easing: 'easeOutExpo'
      });
    }
  }, [loading, cgpa]);

  if (loading) return (
     <div className="py-24 text-center animate-pulse">
        <Trophy size={48} className="mx-auto text-md-outline/20 mb-4" />
        <p className="text-xs font-black uppercase tracking-widest text-md-outline/40">Calculating Academic Trajectory...</p>
     </div>
  );

  const termGrades = grades.filter(g => g.term === activeTerm);

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-display font-black text-md-on-background">Academic Merit</h1>
          <p className="text-md-on-surface-variant font-medium mt-1">Institutional performance indices and grade matrices.</p>
        </div>
        <div className="flex gap-3">
           <select 
             className="h-12 bg-md-surface-container-high border border-md-outline/10 rounded-2xl px-6 font-bold text-sm outline-none cursor-pointer hover:bg-white transition-all shadow-sm"
             value={activeTerm}
             onChange={(e) => setActiveTerm(e.target.value)}
           >
              {[...new Set(grades.map(g => g.term))].map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
           </select>
           <Button className="rounded-2xl px-8 shadow-xl shadow-md-primary/20">Analytical View</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
         {/* CGPA Display */}
         <div className="lg:col-span-1 space-y-6">
            <Card className="text-center p-8 bg-md-primary text-white border-none shadow-2xl shadow-md-primary/30 relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-4 opacity-10 rotate-12 group-hover:rotate-45 transition-transform">
                  <Trophy size={120} />
               </div>
               <div className="relative z-10">
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60">Global CGPA Index</p>
                  <h2 className="text-6xl font-black mt-2 tracking-tighter">{cgpa.toFixed(2)}</h2>
                  <div className="h-1.5 w-full bg-white/20 rounded-full mt-8 overflow-hidden">
                     <div className="cgpa-indicator h-full bg-white shadow-[0_0_15px_rgba(255,255,255,0.8)]"></div>
                  </div>
                  <div className="flex justify-between mt-2 text-[8px] font-mono opacity-60">
                     <span>0.00 BASE</span>
                     <span>10.00 ABS MAX</span>
                  </div>
                  <div className="mt-8 flex items-center justify-center gap-2 bg-black/10 w-fit px-4 py-2 rounded-full mx-auto">
                     <TrendingUp size={16} />
                     <span className="text-xs font-black">+0.12 Merit Increase</span>
                  </div>
               </div>
            </Card>

            <Card title="Merit Milestone">
               <div className="space-y-4 pt-2">
                  <div className="p-4 rounded-2xl bg-md-surface-container-high border border-md-outline/5 relative group cursor-default">
                     <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-10 group-hover:opacity-100 transition-opacity">
                        <Target size={24} className="text-md-primary" />
                     </div>
                     <p className="text-[10px] font-black uppercase text-md-outline/40">Target Index</p>
                     <p className="text-sm font-black text-md-on-background mt-1">9.20 Distinction</p>
                  </div>
                  <p className="text-[10px] font-bold text-md-on-surface-variant leading-relaxed px-1">Increase presence by 5% and mathematics score by 8% to reach the milestone.</p>
               </div>
            </Card>
         </div>

         {/* Subject Breakdown */}
         <div className="lg:col-span-3 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-2">
               {termGrades.map((grade) => {
                  const scorePercentage = (grade.score / grade.total) * 100;
                  const color = scorePercentage >= 75 ? 'text-green-600' : scorePercentage >= 50 ? 'text-amber-600' : 'text-red-600';
                  const bg = scorePercentage >= 75 ? 'bg-green-500/5' : scorePercentage >= 50 ? 'bg-amber-500/5' : 'bg-red-500/5';
                  const border = scorePercentage >= 75 ? 'border-green-500/20' : scorePercentage >= 50 ? 'border-amber-500/20' : 'border-red-500/20';

                  return (
                    <Card key={grade.subject} className={`grade-card ${bg} ${border} p-6 hover:shadow-xl transition-all cursor-default`}>
                       <div className="flex justify-between items-start">
                          <div className="flex-1">
                             <h4 className="text-[10px] font-black uppercase tracking-widest text-md-outline/50 m-0">{grade.subject}</h4>
                             <h3 className="text-lg font-black text-md-on-background mt-1 m-0">{grade.grade} Merit Grade</h3>
                          </div>
                          <div className={`w-12 h-12 rounded-2xl ${scorePercentage >= 75 ? 'bg-green-500/10' : scorePercentage >= 50 ? 'bg-amber-500/10' : 'bg-red-500/10'} flex items-center justify-center font-black text-lg ${color}`}>
                             {grade.score}
                          </div>
                       </div>
                       
                       <div className="mt-6 flex items-center justify-between">
                          <div className="flex gap-1.5 h-1.5 flex-1 max-w-[200px]">
                             {Array.from({ length: 5 }).map((_, idx) => (
                               <div key={idx} className={`h-full flex-1 rounded-full ${idx < Math.ceil(scorePercentage / 20) ? (scorePercentage >= 75 ? 'bg-green-500' : scorePercentage >= 50 ? 'bg-amber-500' : 'bg-red-500') : 'bg-md-outline/10'}`}></div>
                             ))}
                          </div>
                          <div className="flex items-center gap-1.5 ml-4">
                             {scorePercentage >= 50 ? <CheckCircle2 size={12} className={color} /> : <AlertCircle size={12} className={color} />}
                             <span className={`text-[9px] font-black uppercase tracking-widest ${color}`}>{scorePercentage < 50 ? 'Re-Examination Req' : 'Compliance Found'}</span>
                          </div>
                       </div>
                    </Card>
                  );
               })}
            </div>

            <Card title="Institutional Trend" className="pb-10">
               <div className="h-64 flex items-end justify-between px-4 mt-8 relative bg-md-surface-container-low rounded-[32px] overflow-hidden border border-md-outline/5">
                  <div className="absolute inset-0 grid grid-cols-1 grid-rows-4 pointer-events-none opacity-5">
                      <div className="border-b border-md-on-background"></div>
                      <div className="border-b border-md-on-background"></div>
                      <div className="border-b border-md-on-background"></div>
                  </div>
                  
                  {[...new Set(grades.map(g => g.term))].map((term) => {
                     const termAvg = grades.filter(g => g.term === term).reduce((acc, curr) => acc + curr.score, 0) / grades.filter(g => g.term === term).length;
                     return (
                       <div key={term} className="flex flex-col items-center gap-4 w-full group py-4 h-full relative z-10">
                          <div className="relative w-16 flex flex-col justify-end h-full">
                             <div 
                               className="bg-md-primary/10 rounded-full w-full h-full absolute bottom-0 left-0 border border-md-primary/5 group-hover:scale-105 transition-transform"
                             ></div>
                             <div 
                               className="bg-md-primary rounded-full w-full transition-all duration-1000 flex items-center justify-center relative shadow-lg shadow-md-primary/20 pointer-events-none"
                               style={{ height: `${termAvg}%` }}
                             >
                                <div className="absolute top-4 text-[10px] font-black text-white">{termAvg.toFixed(0)}%</div>
                             </div>
                          </div>
                          <span className="text-[10px] font-black uppercase text-md-outline/40 text-center tracking-widest">{term.split(' - ')[0]}</span>
                       </div>
                     );
                  })}
               </div>
               <div className="mt-8 flex justify-between items-center px-4">
                  <p className="text-xs font-bold text-md-on-surface-variant flex items-center gap-2">
                     <TrendingUp size={16} className="text-green-600" />
                     Overall academic momentum increased by 4.2% across terms.
                  </p>
                  <Button variant="ghost" size="sm" className="font-black text-[10px] uppercase tracking-widest">Global Ranking →</Button>
               </div>
            </Card>
         </div>
      </div>
    </div>
  );
};

export default StudentMarksPage;

import React from 'react';
import { 
  GraduationCap, 
  CalendarCheck, 
  BookOpen, 
  Wallet,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';

const StudentDashboard: React.FC = () => {
  const { user } = useAuth();

  const myStats = [
    { label: 'Attendance', value: '92%', icon: CalendarCheck, color: 'text-green-600', bg: 'bg-green-500/10' },
    { label: 'Overall Grade', value: 'A-', icon: GraduationCap, color: 'text-md-primary', bg: 'bg-md-primary/10' },
    { label: 'Credits Earned', value: '42/50', icon: BookOpen, color: 'text-purple-600', bg: 'bg-purple-500/10' },
    { label: 'Pending Dues', value: '₹0', icon: Wallet, color: 'text-amber-600', bg: 'bg-amber-500/10' },
  ];

  const todayClasses = [
    { time: '09:00', subject: 'Advanced Mathematics', instructor: 'Dr. Sarah Wilson' },
    { time: '10:15', subject: 'Inorganic Chemistry', instructor: 'Prof. Robert Taylor' },
    { time: '11:30', subject: 'Computer Architecture', instructor: 'Dr. James Chen' },
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Personalized Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-md-on-background">
            Morning, <span className="text-md-primary">{user?.firstName}</span>
          </h1>
          <p className="text-md-on-surface-variant font-medium mt-1">Ready for Class? You have 3 lectures today.</p>
        </div>
        <div className="flex items-center gap-3 p-1 pl-4 bg-md-surface-container-high rounded-full border border-md-outline/10 h-12 pr-1">
            <span className="text-xs font-bold text-md-on-surface-variant uppercase tracking-wider">Academic Term: 2026-F</span>
            <div className="p-2.5 rounded-full bg-md-primary text-white shadow-lg shadow-md-primary/20">
                <CalendarCheck className="w-5 h-5" />
            </div>
        </div>
      </div>

      {/* Hero Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {myStats.map((stat) => (
          <div key={stat.label} className="bg-md-surface-container rounded-3xl p-6 border border-md-outline/5 hover:border-md-primary/20 transition-all hover:translate-y-[-4px] group">
            <div className={`w-12 h-12 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
              <stat.icon className="w-6 h-6 stroke-[2.5]" />
            </div>
            <p className="text-xs font-bold text-md-on-surface-variant uppercase tracking-widest">{stat.label}</p>
            <h3 className="text-3xl font-bold text-md-on-background mt-1 leading-none">{stat.value}</h3>
            <div className="h-1.5 w-full bg-md-surface-container-low rounded-full mt-6 overflow-hidden">
                <div className={`h-full w-3/4 rounded-full bg-md-primary shadow-[0_0_12px_rgba(var(--primary-color),0.5)]`}></div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Timetable Section */}
        <div className="lg:col-span-2 space-y-8">
          <Card className="px-8 pb-10">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h2 className="text-xl font-bold text-md-on-background">Today's Schedule</h2>
                    <p className="text-xs text-md-on-surface-variant font-medium mt-1">Monday, 3rd April</p>
                </div>
                <Button variant="ghost" size="sm" className="text-md-primary">Full Timetable</Button>
            </div>
            
            <div className="relative space-y-6">
              {/* Timeline Indicator */}
              <div className="absolute left-3 top-2 bottom-2 w-0.5 bg-md-outline/10"></div>
              
              {todayClasses.map((lecture, i) => (
                <div key={lecture.time} className="flex gap-6 relative group">
                  {/* Timeline Node */}
                  <div className={`w-6 h-6 rounded-full border-4 border-white shadow-md z-10 transition-colors ${i === 0 ? 'bg-md-primary' : 'bg-md-outline/20'}`}></div>
                  
                  <div className="flex-1 bg-md-surface-container-high rounded-2xl p-4 border border-md-outline/5 hover:border-md-primary/20 hover:bg-white hover:shadow-xl hover:translate-x-2 transition-all cursor-pointer">
                    <div className="flex flex-col md:flex-row justify-between md:items-center gap-2">
                        <div>
                            <div className="flex items-center text-xs font-bold text-md-primary bg-md-primary/10 w-fit px-2 py-0.5 rounded-full mb-1">
                                <Clock className="w-3 h-3 mr-1" /> {lecture.time}
                            </div>
                            <h4 className="font-bold text-md-on-background">{lecture.subject}</h4>
                            <p className="text-xs text-md-on-surface-variant font-medium">{lecture.instructor}</p>
                        </div>
                        <Button variant="outline" size="sm" className="text-[10px] uppercase font-bold py-1 h-8 rounded-xl px-4 border-md-outline/20 hover:bg-md-primary/5">
                            Join Online Class
                        </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Latest Marks" className="pb-8">
            <div className="flex flex-col gap-4">
                {[
                    { subject: 'Data Structures', score: '92/100', status: 'Passed', trend: 'up' },
                    { subject: 'Algorithms', score: '88/100', status: 'Passed', trend: 'up' },
                    { subject: 'Database Systems', score: '74/100', status: 'Passed', trend: 'down' },
                ].map(mark => (
                    <div key={mark.subject} className="flex items-center justify-between p-4 rounded-2xl bg-md-surface-container-low border border-md-outline/5 hover:border-md-primary/30 transition-all cursor-default group">
                        <div className="flex items-center gap-4">
                            <div className="p-3 rounded-xl bg-white shadow-sm">
                                <CheckCircle2 className="w-5 h-5 text-green-600" />
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-md-on-background group-hover:text-md-primary transition-colors">{mark.subject}</h4>
                                <span className="text-[10px] font-bold uppercase tracking-widest text-md-on-surface-variant">{mark.status}</span>
                            </div>
                        </div>
                        <div className="text-right">
                             <div className="text-lg font-black text-md-on-background leading-none">{mark.score}</div>
                             <span className={`text-[10px] font-mono ${mark.trend === 'up' ? 'text-green-600' : 'text-amber-600'}`}>
                                {mark.trend === 'up' ? '↗ Higher than Avg' : '↘ Lower than Avg'}
                             </span>
                        </div>
                    </div>
                ))}
            </div>
          </Card>
        </div>

        {/* Info Sidebar */}
        <div className="space-y-8">
          <Card className="bg-gradient-to-br from-md-primary to-primary-navy p-0 border-none overflow-hidden h-[240px] relative">
            <div className="p-8 h-full flex flex-col justify-between relative z-10">
                <div>
                   <h3 className="text-2xl font-display font-black text-white leading-tight">Student Identity <br/> <span className="opacity-60 text-lg">System Card</span></h3>
                   <div className="h-1 w-12 bg-white/30 rounded-full mt-4"></div>
                </div>
                <div className="flex justify-between items-end">
                    <div>
                        <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/50">ID Number</p>
                        <p className="text-lg font-mono font-bold text-white tracking-widest leading-none">CRA-2024-8891</p>
                    </div>
                    <div className="w-12 h-12 bg-white/10 rounded-xl backdrop-blur-md border border-white/20 flex items-center justify-center">
                        <GraduationCap className="text-white w-6 h-6" />
                    </div>
                </div>
            </div>
            {/* Background design accents */}
            <div className="absolute top-[-20%] right-[-20%] w-64 h-64 bg-white/5 rounded-full blur-3xl"></div>
            <div className="absolute bottom-[-10%] left-[-10%] w-32 h-32 bg-md-tertiary/20 rounded-full blur-2xl"></div>
          </Card>

          <Card title="Upcoming Exams">
            <div className="space-y-6">
              {[
                { date: '12 Apr', subject: 'Theory of Computation', time: '10:00 AM' },
                { date: '15 Apr', subject: 'Software Engineering', time: '02:00 PM' },
              ].map((exam) => (
                <div key={exam.subject} className="flex gap-4 group">
                  <div className="flex flex-col items-center justify-center w-12 h-14 bg-md-surface-container-high rounded-xl border border-md-outline/10 group-hover:bg-md-primary group-hover:border-md-primary transition-all">
                    <span className="text-[10px] font-black group-hover:text-white/70">APR</span>
                    <span className="text-lg font-black group-hover:text-white">{exam.date.split(' ')[0]}</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-bold text-md-on-background group-hover:text-md-primary transition-colors">{exam.subject}</h4>
                    <p className="text-xs text-md-on-surface-variant leading-tight">{exam.time} · Classroom 402</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="border-md-primary/20 bg-md-primary/[0.02]">
            <div className="flex items-start gap-4">
                <div className="p-3 bg-md-primary/10 rounded-2xl text-md-primary shrink-0">
                    <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                   <h4 className="text-sm font-bold text-md-on-background">Attendance Alert</h4>
                   <p className="text-xs text-md-on-surface-variant font-medium mt-1 leading-relaxed">
                     Your attendance in Chemistry is 74%. Keep it above 75% to be eligible for finals.
                   </p>
                   <Button variant="ghost" size="sm" className="p-0 text-md-primary h-auto mt-2 text-[10px]">
                     View Attendance Log <ArrowRight className="w-3 h-3 ml-1" />
                   </Button>
                </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;

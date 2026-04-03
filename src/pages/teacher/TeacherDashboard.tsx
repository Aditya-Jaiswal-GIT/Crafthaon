import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  CalendarCheck, 
  BarChart3, 
  TrendingUp,
  AlertCircle,
  Clock,
  ArrowRight,
  BookOpen,
  PieChart
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Skeleton from '../../components/ui/Skeleton';
import { useAuth } from '../../context/AuthContext';

const TeacherDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate data fetching
    const timer = setTimeout(() => setIsLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  // Simulated live stats from analytics
  const stats = [
    { label: 'Classes Today', value: '4', icon: BookOpen, color: 'bg-indigo-500' },
    { label: 'Weekly Attendance', value: '92.4%', icon: CalendarCheck, color: 'bg-emerald-500' },
    { label: 'Average Grade', value: 'B+', icon: BarChart3, color: 'bg-violet-500' },
    { label: 'Low Performers', value: '12', icon: AlertCircle, color: 'bg-rose-500' },
  ];

  const recentActivities = [
    { id: 1, title: 'Maths Quiz Marks Uploaded', time: '2 hours ago', type: 'marks' },
    { id: 2, title: 'Weekly Attendance Report Generated', time: 'Yesterday', type: 'attendance' },
    { id: 3, title: 'Extra Class scheduled for Grade 10-A', time: '2 days ago', type: 'timetable' },
  ];

  // Weekly attendance data
  const weeklyAttendance = [
    { day: 'Mon', rate: 94 },
    { day: 'Tue', rate: 88 },
    { day: 'Wed', rate: 92 },
    { day: 'Thu', rate: 75 },
    { day: 'Fri', rate: 96 },
    { day: 'Sat', rate: 90 },
  ];

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-medium text-md-on-background">
            Welcome back, <span className="text-md-primary font-bold">Prof. {user?.lastName}</span>
          </h1>
          <p className="text-md-on-surface-variant mt-1">Here's the summary of your teacher's dashboard.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="sm" className="hidden md:flex">
            Generate Report
          </Button>
          <Button size="sm">
            Quick Action
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-md-surface-container rounded-[28px] p-6 border border-md-outline/5 shadow-sm bg-white/40 backdrop-blur-sm">
              <Skeleton width="3rem" height="3rem" borderRadius="1rem" className="mb-4" />
              <Skeleton width="60%" height="1rem" className="mb-2" />
              <Skeleton width="40%" height="1.5rem" />
            </div>
          ))
        ) : (
          stats.map((stat) => (
            <div key={stat.label} className="bg-md-surface-container rounded-[28px] p-6 border border-md-outline/5 hover:border-md-primary/20 transition-all group shadow-sm bg-white/40 backdrop-blur-sm">
              <div className={`w-12 h-12 rounded-2xl ${stat.color} bg-opacity-10 flex items-center justify-center text-white mb-4 group-hover:scale-110 transition-transform`}>
                <stat.icon className={`w-6 h-6 stroke-[2.5] ${stat.color.replace('bg-', 'text-')}`} />
              </div>
              <p className="text-sm font-medium text-md-on-surface-variant">{stat.label}</p>
              <h3 className="text-2xl font-bold text-md-on-background mt-1 tracking-tight">{stat.value}</h3>
              <div className="flex items-center mt-3 text-[10px] font-bold text-green-600 bg-green-500/10 w-fit px-2 py-0.5 rounded-full uppercase tracking-wider">
                <TrendingUp className="w-3 h-3 mr-1" /> +1.2%
              </div>
            </div>
          ))
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-8">
          <Card className="overflow-hidden bg-white/40 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-xl font-bold text-md-on-background">Weekly Attendance Rate</h2>
                <p className="text-xs text-md-on-surface-variant mt-1">Daily percentage across all your classes.</p>
              </div>
              <select className="bg-md-surface-container-high text-xs font-bold border-none rounded-lg px-3 py-1.5 outline-none cursor-pointer">
                <option>Week 14 (Current)</option>
                <option>Week 13</option>
              </select>
            </div>
            <div className="h-64 flex items-end justify-between px-4 pb-4 bg-md-surface-container-low rounded-3xl relative group border border-md-outline/5">
                {isLoading ? (
                  <div className="absolute inset-0 flex items-end justify-between px-10 pb-8">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <Skeleton key={i} width="2.5rem" height={`${Math.random() * 40 + 40}%`} borderRadius="full" />
                    ))}
                  </div>
                ) : (
                  weeklyAttendance.map((data) => (
                      <div key={data.day} className="flex flex-col items-center gap-3 w-full">
                          <div className="w-12 bg-md-primary/10 rounded-full group-hover:bg-md-primary/20 transition-colors relative overflow-hidden flex flex-col justify-end h-48">
                              <div 
                                  className="bg-md-primary rounded-full transition-all duration-1000" 
                                  style={{ height: `${data.rate}%` }}
                              >
                                  <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent"></div>
                              </div>
                          </div>
                          <span className="text-[10px] font-mono text-md-outline font-bold uppercase">{data.day}</span>
                      </div>
                  ))
                )}
            </div>
          </Card>

          <Card title="Quick Management" className="pb-8 bg-white/40 shadow-sm">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2">
                {[
                    { name: 'Attendance', icon: CalendarCheck, path: '/teacher/attendance' },
                    { name: 'Upload Marks', icon: BarChart3, path: '/teacher/marks' },
                    { name: 'Timetable', icon: Clock, path: '/teacher/timetable' },
                    { name: 'Analytics', icon: PieChart, path: '/teacher/analytics' },
                ].map(action => (
                    <button 
                      key={action.name} 
                      onClick={() => navigate(action.path)}
                      className="flex flex-col items-center justify-center p-4 rounded-[32px] bg-md-surface-container-low border border-md-outline/5 hover:bg-md-surface-container-high hover:border-md-primary/30 transition-all group active:scale-95"
                    >
                        <div className="p-3 rounded-2xl bg-white shadow-sm mb-3 group-hover:shadow-md transition-shadow ring-1 ring-black/5">
                            <action.icon className="w-6 h-6 text-md-primary" />
                        </div>
                        <span className="text-[11px] font-bold text-md-on-surface-variant group-hover:text-md-primary uppercase tracking-wider">{action.name}</span>
                    </button>
                ))}
            </div>
          </Card>
        </div>

        {/* Sidebar Alerts & Activities */}
        <div className="space-y-8">
          <Card title="Critical Alerts" className="border-l-4 border-l-md-error bg-white/40 shadow-sm">
            <div className="space-y-4">
              <div className="flex items-start gap-3 p-4 rounded-3xl bg-md-error/5 border border-md-error/10">
                <div className="p-2 rounded-full bg-md-error/10 text-md-error">
                  <AlertCircle size={18} />
                </div>
                <div>
                    <h4 className="text-sm font-bold text-md-error leading-tight">Low Attendance Warning</h4>
                    <p className="text-xs text-md-error/70 mt-1">Grade 12-B attendance fell below 75% this week.</p>
                </div>
              </div>
            </div>
          </Card>

          <Card title="Recent Activity" className="bg-white/40 shadow-sm">
            <div className="space-y-6">
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-4 p-2">
                    <Skeleton width="2.5rem" height="2.5rem" borderRadius="full" />
                    <div className="flex-1 space-y-2">
                      <Skeleton width="80%" height="0.8rem" />
                      <Skeleton width="40%" height="0.6rem" />
                    </div>
                  </div>
                ))
              ) : (
                recentActivities.map((activity) => (
                  <div key={activity.id} className="flex items-center gap-4 group cursor-pointer hover:bg-md-surface-variant/30 p-2 -mx-2 rounded-2xl transition-colors">
                    <div className="w-10 h-10 rounded-full bg-md-surface-container-high flex items-center justify-center group-hover:bg-md-primary group-hover:text-white transition-colors border border-black/5 shadow-sm">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-bold text-md-on-background truncate group-hover:text-md-primary transition-colors">{activity.title}</h4>
                      <p className="text-xs text-md-on-surface-variant">{activity.time}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-md-outline/40 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                  </div>
                ))
              )}
            </div>
            <Button variant="outline" size="sm" className="w-full mt-8 rounded-full">
              Full Activity Log
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;

import React, { useState, useEffect } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { 
  TrendingUp, 
  Users, 
  Calendar, 
  PieChart, 
  ArrowUpRight, 
  ArrowDownRight,
  Filter,
  Download
} from 'lucide-react';
import anime from 'animejs';
import { analyticsService } from '../../services/analytics.service';

const TeacherAnalyticsPage: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const dashboardRes = await analyticsService.getDashboardStats();
        if (dashboardRes.success) {
          setStats(dashboardRes.data);
        }
      } catch (err) {
        console.error('Error fetching analytics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (!loading && stats) {
      // Entry animations
      anime({
        targets: '.analytics-card',
        translateY: [20, 0],
        opacity: [0, 1],
        delay: anime.stagger(100),
        duration: 800,
        easing: 'easeOutExpo'
      });
    }
  }, [loading, stats]);

  const trends = [
    { label: 'Avg Grade Accuracy', value: '98.5%', change: '+1.2%', up: true },
    { label: 'Student Engagement', value: '84%', change: '+4.5%', up: true },
    { label: 'Resource Utilization', value: '62%', change: '-2.1%', up: false }
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-md-on-background">Intelligence & Analytics</h1>
          <p className="text-md-on-surface-variant font-medium mt-1">Advanced data visualization for classroom performance mapping.</p>
        </div>
        <div className="flex gap-2">
            <Button variant="outline" size="sm">
               <Filter size={18} className="mr-2" /> Custom Range
            </Button>
            <Button size="sm">
               <Download size={18} className="mr-2" /> Export DataSet
            </Button>
        </div>
      </div>

      {/* Main Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
         {[
           { label: 'Institutional Avg', value: 'B+', icon: TrendingUp, color: 'text-md-primary' },
           { label: 'Top Performers', value: '14%', icon: Users, color: 'text-md-tertiary' },
           { label: 'At-Risk Students', value: '3', icon: PieChart, color: 'text-md-error' },
           { label: 'Term Progress', value: '72%', icon: Calendar, color: 'text-md-secondary' }
         ].map((stat, i) => (
           <div key={i} className="analytics-card opacity-0 bg-md-surface-container rounded-[24px] p-6 border border-md-outline/5 hover:border-md-primary/20 transition-all group">
              <div className="flex justify-between items-start">
                 <div className={`p-3 rounded-2xl bg-md-surface-container-high ${stat.color} shadow-sm group-hover:scale-110 transition-transform`}>
                    <stat.icon size={20} />
                 </div>
                 <ArrowUpRight size={16} className="text-md-outline/40" />
              </div>
              <p className="text-xs font-bold text-md-outline uppercase tracking-widest mt-6">{stat.label}</p>
              <h3 className="text-3xl font-black text-md-on-background mt-1">{stat.value}</h3>
           </div>
         ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         {/* Performance Bar Chart Card */}
         <Card className="lg:col-span-2 overflow-hidden analytics-card opacity-0">
            <div className="flex items-end justify-between mb-10">
               <div>
                  <h3 className="text-xl font-bold text-md-on-background">Grade Distribution</h3>
                  <p className="text-xs text-md-on-surface-variant mt-1">Cross-subject performance density mapping.</p>
               </div>
               <div className="flex gap-4">
                  {['Math', 'Sci', 'His', 'Eng'].map(l => (
                     <div key={l} className="flex items-center gap-1.5">
                        <div className={`w-2 h-2 rounded-full ${l === 'Math' ? 'bg-md-primary' : 'bg-md-outline/30'}`}></div>
                        <span className="text-[10px] font-bold text-md-outline uppercase tracking-wider">{l}</span>
                     </div>
                  ))}
               </div>
            </div>
            
            <div className="h-64 flex items-end justify-between px-4 gap-2">
               {[65, 80, 45, 95, 70, 85, 60, 90, 75, 55].map((h, i) => (
                  <div key={i} className="flex-1 group/bar relative">
                     <div 
                        className="w-full bg-md-primary/10 rounded-t-xl group-hover/bar:bg-md-primary transition-all duration-500 ease-out cursor-pointer overflow-hidden flex flex-col justify-end"
                        style={{ height: `${h}%` }}
                     >
                        <div className="h-1/3 w-full bg-gradient-to-t from-black/10 to-transparent"></div>
                     </div>
                     <div className="absolute top-[-30px] left-1/2 -translate-x-1/2 opacity-0 group-hover/bar:opacity-100 transition-opacity bg-md-on-background text-md-surface-container text-[10px] px-2 py-1 rounded-lg font-black">{h}%</div>
                  </div>
               ))}
            </div>
            <div className="mt-6 pt-6 border-t border-md-outline/5 flex justify-between">
                <p className="text-[10px] font-bold text-md-outline uppercase tracking-widest">Bottom 10% Decile</p>
                <p className="text-[10px] font-bold text-md-outline uppercase tracking-widest">Top 10% Decile</p>
            </div>
         </Card>

         {/* Trends Sidebar */}
         <div className="space-y-6">
            <Card title="KPI Momentum" className="analytics-card opacity-0">
               <div className="space-y-6 mt-4">
                  {trends.map(trend => (
                     <div key={trend.label} className="group cursor-pointer">
                        <div className="flex justify-between items-end mb-2">
                           <span className="text-xs font-bold text-md-on-surface-variant group-hover:text-md-primary transition-colors">{trend.label}</span>
                           <span className={`text-xs font-black flex items-center ${trend.up ? 'text-green-600' : 'text-md-error'}`}>
                              {trend.up ? <ArrowUpRight size={12} className="mr-0.5" /> : <ArrowDownRight size={12} className="mr-0.5" />}
                              {trend.change}
                           </span>
                        </div>
                        <div className="flex items-center justify-between gap-4">
                           <h4 className="text-xl font-black text-md-on-background">{trend.value}</h4>
                           <div className="flex-1 h-1.5 bg-md-surface-container-high rounded-full overflow-hidden">
                              <div 
                                className={`h-full ${trend.up ? 'bg-md-primary' : 'bg-md-error'} rounded-full`}
                                style={{ width: trend.value.includes('%') ? trend.value : '75%' }}
                              ></div>
                           </div>
                        </div>
                     </div>
                  ))}
               </div>
            </Card>

            <Card title="Engagement Radar" className="analytics-card opacity-0">
               <div className="flex flex-col items-center justify-center py-4 relative">
                  <PieChart size={120} className="text-md-primary/10" />
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                     <p className="text-[10px] font-black text-md-outline uppercase tracking-widest">Global Score</p>
                     <h4 className="text-4xl font-black text-md-on-background">842</h4>
                     <p className="text-[10px] font-bold text-green-600 uppercase mt-1">Excellent</p>
                  </div>
               </div>
               <div className="mt-4 grid grid-cols-2 gap-2">
                   <div className="p-2 rounded-xl bg-md-surface-container-low border border-md-outline/5 text-center">
                      <p className="text-[9px] font-bold text-md-outline uppercase tracking-wider">Attendance</p>
                      <p className="text-sm font-black text-md-on-background">94%</p>
                   </div>
                   <div className="p-2 rounded-xl bg-md-surface-container-low border border-md-outline/5 text-center">
                      <p className="text-[9px] font-bold text-md-outline uppercase tracking-wider">Assignments</p>
                      <p className="text-sm font-black text-md-on-background">78%</p>
                   </div>
               </div>
            </Card>
         </div>
      </div>
    </div>
  );
};

export default TeacherAnalyticsPage;

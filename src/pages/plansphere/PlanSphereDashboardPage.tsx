import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  getMe, 
  getCourses, 
  getInstructors, 
  getRooms, 
  getTimetables,
  Timetable 
} from '../../services/planSphereApi';
import { BookOpen, GraduationCap, Building2, CalendarRange, Plus } from 'lucide-react';

const PlanSphereDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [userName, setUserName] = useState<string>('');
  const [loading, setLoading] = useState(true);
  
  const [stats, setStats] = useState({
    courses: 0,
    instructors: 0,
    rooms: 0,
    timetables: 0
  });
  
  const [recentTimetables, setRecentTimetables] = useState<Timetable[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [me, courses, instructors, rooms, timetables] = await Promise.all([
          getMe(),
          getCourses(),
          getInstructors(),
          getRooms(),
          getTimetables()
        ]);
        
        setUserName(me.full_name || me.email);
        setStats({
          courses: courses.length,
          instructors: instructors.length,
          rooms: rooms.length,
          timetables: timetables.length
        });
        
        // Take top 5 most recent
        const sorted = [...timetables].sort((a, b) => 
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
        setRecentTimetables(sorted.slice(0, 5));
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-md-primary border-t-transparent" />
      </div>
    );
  }

  const statCards = [
    { title: 'Courses', value: stats.courses, icon: BookOpen, color: 'text-md-primary', bg: 'bg-md-primary/10' },
    { title: 'Instructors', value: stats.instructors, icon: GraduationCap, color: 'text-md-secondary', bg: 'bg-md-secondary-container text-md-on-secondary-container' },
    { title: 'Classrooms', value: stats.rooms, icon: Building2, color: 'text-md-tertiary', bg: 'bg-md-tertiary/10' },
    { title: 'Timetables', value: stats.timetables, icon: CalendarRange, color: 'text-md-primary', bg: 'bg-md-surface-variant' },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* PAGE HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-md-on-background">Welcome back, {userName}</h1>
          <p className="text-md-on-surface-variant text-sm mt-1">Here's your academic planning overview.</p>
        </div>
        <button 
          onClick={() => navigate('/plansphere/timetables')} 
          className="bg-md-primary text-white rounded-full px-6 py-2.5 font-medium flex items-center transition-transform hover:scale-[1.02]"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Timetable
        </button>
      </div>

      {/* STAT CARDS BENTO */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map((stat, i) => (
          <div key={i} className="bg-md-surface-container rounded-[24px] p-6 border border-md-outline/10 shadow-sm flex flex-col items-center text-center transition-all hover:shadow-md">
            <div className={`w-12 h-12 rounded-full ${stat.bg} ${stat.color} flex items-center justify-center mb-4`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <h3 className="text-4xl font-black text-md-on-background">{stat.value}</h3>
            <p className="text-xs font-semibold uppercase tracking-widest text-md-outline mt-1">{stat.title}</p>
          </div>
        ))}
      </div>

      {/* RECENT TIMETABLES */}
      <div className="bg-md-surface-container rounded-[24px] overflow-hidden border border-md-outline/10 shadow-sm">
        <div className="p-6 border-b border-md-outline/10 flex justify-between items-center">
          <h2 className="text-lg font-bold text-md-on-background">Recent Timetables</h2>
          <button 
            onClick={() => navigate('/plansphere/timetables')}
            className="text-sm font-medium text-md-primary hover:underline"
          >
            View All
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-md-surface-variant/30">
                <th className="px-6 py-4 text-left text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider">Name</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider">Term</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-md-outline/10">
              {recentTimetables.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-md-on-surface-variant">
                    No timetables found. Create one to get started.
                  </td>
                </tr>
              ) : (
                recentTimetables.map((t) => (
                  <tr key={t.id} className="hover:bg-md-surface-variant/20 transition-colors">
                    <td className="px-6 py-4 font-medium text-md-on-background">{t.name}</td>
                    <td className="px-6 py-4 text-md-on-surface-variant">{t.term || '-'}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        t.status === 'finalized' ? 'bg-md-tertiary/20 text-md-tertiary' :
                        t.status === 'generated' ? 'bg-md-primary/20 text-md-primary' :
                        t.status === 'in_progress' ? 'bg-md-secondary-container text-md-on-secondary-container' :
                        'bg-md-surface-variant text-md-on-surface-variant'
                      }`}>
                        {t.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-md-on-surface-variant text-sm">
                      {new Date(t.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PlanSphereDashboardPage;

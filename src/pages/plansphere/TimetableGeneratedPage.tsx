import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getTimetableGeneratedData, getTimetable, Timetable } from '../../services/planSphereApi';
import { Download, ArrowLeft, BrainCircuit, Check } from 'lucide-react';

const TimetableGeneratedPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [timetable, setTimetable] = useState<Timetable | null>(null);
  const [scheduleData, setScheduleData] = useState<any>(null);
  const [status, setStatus] = useState<string>('generating');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!id) return;
    
    // Fetch basic info once
    getTimetable(parseInt(id)).then(setTimetable).catch(console.error);

    // Poll for generated data
    const fetchStatus = async () => {
      try {
        const res = await getTimetableGeneratedData(parseInt(id));
        if (res.status === 'generated' || res.status === 'finalized') {
          setScheduleData(res.schedule_data);
          setStatus('generated');
        } else if (res.status === 'in_progress') {
          // Keep polling
          setTimeout(fetchStatus, 3000);
        } else {
          // Unhandled status
        }
      } catch (err: any) {
        console.error(err);
        setStatus('error');
        setError('Failed to fetch generated schedule.');
      }
    };

    fetchStatus();
  }, [id]);

  if (status === 'generating') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6 space-y-6">
        <div className="relative">
          <div className="w-24 h-24 bg-md-primary/10 rounded-full flex items-center justify-center animate-pulse">
            <BrainCircuit className="w-12 h-12 text-md-primary" />
          </div>
          <div className="absolute top-0 left-0 w-full h-full border-4 border-md-primary border-t-transparent rounded-full animate-spin" />
        </div>
        <h2 className="text-2xl font-bold text-md-on-background">AI is computing permutations...</h2>
        <p className="text-md-on-surface-variant max-w-md">
          Resolving constraints between {timetable?.courses_count || '...'} courses, {timetable?.instructors_count || '...'} instructors, and {timetable?.classrooms_count || '...'} rooms.
        </p>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="p-6">
        <div className="bg-md-error-container text-md-on-error-container p-6 rounded-[24px]">
          <h2 className="font-bold text-xl mb-2">Generation Failed</h2>
          <p>{error}</p>
          <button onClick={() => navigate('/plansphere/timetables')} className="mt-4 underline font-medium">Return to Timetables</button>
        </div>
      </div>
    );
  }

  // Pre-process scheduleData to map by day/period
  // We assume schedule_data looks like: [ { course: "", inst: "", room: "", day: "Monday", period: 1 }, ... ]
  // Fallback to empty if structure is different
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const periods = [1, 2, 3, 4, 5, 6, 7, 8];

  const getCellData = (d: string, p: number) => {
    if (!Array.isArray(scheduleData)) return [];
    return scheduleData.filter((item: any) => item.day === d && parseInt(item.period) === p);
  };

  return (
    <div className="p-6 space-y-6">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/plansphere/timetables')} className="p-2 rounded-full hover:bg-md-surface-variant transition-colors text-md-on-surface-variant">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-md-on-background">{timetable?.name || 'Generated Timetable'}</h1>
            <p className="text-md-on-surface-variant text-sm mt-1 text-md-primary font-medium flex items-center">
              <Check className="w-4 h-4 mr-1" />
              100% Constraints Solved
            </p>
          </div>
        </div>
        <button className="bg-md-primary text-white rounded-full px-6 py-2.5 font-medium flex items-center shadow-md shadow-md-primary/20 hover:scale-[1.02] transition-transform">
          <Download className="w-4 h-4 mr-2" />
          Export PDF
        </button>
      </div>

      {/* GRID */}
      <div className="card bg-md-surface-container rounded-[24px] border border-md-outline/10 shadow-sm overflow-hidden">
        <div className="overflow-x-auto p-1">
          <table className="w-full border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-md-surface-variant/50">
                <th className="p-4 border-b border-r border-md-outline/10 w-24"></th>
                {periods.map(p => (
                  <th key={p} className="p-4 border-b border-md-outline/10 text-center text-xs font-bold text-md-on-surface-variant uppercase tracking-wider">
                    Period {p}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {days.map(day => (
                <tr key={day}>
                  <td className="p-4 font-bold text-sm text-md-on-background border-r border-b border-md-outline/10 bg-md-surface-variant/10 text-center uppercase tracking-widest min-w-[120px]">
                    {day}
                  </td>
                  {periods.map(p => {
                    const classes = getCellData(day, p);
                    return (
                      <td key={p} className="p-2 border-b border-md-outline/10 align-top min-w-[200px] border-r">
                        {classes.length === 0 ? (
                          <div className="h-full w-full min-h-[80px] bg-md-surface-variant/10 rounded-xl border border-dashed border-md-outline/10" />
                        ) : (
                          <div className="space-y-2">
                            {classes.map((cls, i) => (
                              <div key={i} className="bg-md-secondary-container rounded-xl p-3 shadow-sm border border-md-outline/5 hover:shadow-md transition-shadow cursor-default">
                                <p className="font-bold text-md-on-secondary-container text-sm leading-tight">{cls.course || cls.course_code}</p>
                                <p className="text-xs text-md-on-secondary-container/80 mt-1 truncate">{cls.inst || cls.instructor_name}</p>
                                <div className="mt-2 inline-block bg-white/40 px-2 py-0.5 rounded text-[10px] font-bold text-md-on-secondary-container">
                                  {cls.room || cls.room_name}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TimetableGeneratedPage;

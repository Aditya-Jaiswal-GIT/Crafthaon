import React, { useEffect, useMemo, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { BrainCircuit, CalendarRange, Sparkles, Wand2, AlertCircle, CheckCircle2 } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { attendanceApi, classesApi, teachersApi, timetableApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Tooltip, Legend, Filler);

type ClassItem = {
  id: string;
  name: string;
  teacherId?: string | null;
  teacher?: {
    id: string;
    user?: {
      name?: string;
      email?: string;
    };
  } | null;
  _count?: {
    students: number;
  };
};

type TeacherItem = {
  id: string;
  user?: {
    name?: string;
    email?: string;
  };
};

type AttendanceTrendPoint = {
  label: string;
  percentage: number;
  present: number;
  absent: number;
  late: number;
};

type GeneratedTimetable = Awaited<ReturnType<typeof timetableApi.generate>>;

const DEFAULT_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

const dateToApi = (date: Date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const dateLabel = (date: Date) => `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}`;

const AnalyticsAIPage: React.FC = () => {
  const { user } = useAuth();
  const canGenerateTimetable = user?.role === 'ADMIN' || user?.role === 'TEACHER';

  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [teachers, setTeachers] = useState<TeacherItem[]>([]);
  const [selectedClassId, setSelectedClassId] = useState('');

  const [trendLoading, setTrendLoading] = useState(false);
  const [trendData, setTrendData] = useState<AttendanceTrendPoint[]>([]);

  const [timetableLoading, setTimetableLoading] = useState(false);
  const [timetableResult, setTimetableResult] = useState<GeneratedTimetable | null>(null);
  const [days, setDays] = useState<string[]>(DEFAULT_DAYS);
  const [periodsPerDay, setPeriodsPerDay] = useState(6);
  const [startHour, setStartHour] = useState(8);
  const [subjectCsv, setSubjectCsv] = useState('Mathematics, Science, English, Computer');

  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [classList, teacherList] = await Promise.all([classesApi.getAll(), teachersApi.getAll()]);
        const typedClasses = classList as ClassItem[];
        const typedTeachers = teacherList as TeacherItem[];

        setClasses(typedClasses);
        setTeachers(typedTeachers);
        if (typedClasses.length > 0) {
          setSelectedClassId(typedClasses[0].id);
        }
      } catch (err: any) {
        setError(err.message || 'Failed to load analytics sources');
      }
    };

    load();
  }, []);

  useEffect(() => {
    const loadAttendanceTrend = async () => {
      if (!selectedClassId) {
        setTrendData([]);
        return;
      }

      setTrendLoading(true);
      setError('');
      try {
        const daysBack = 7;
        const dates = Array.from({ length: daysBack }, (_, idx) => {
          const d = new Date();
          d.setDate(d.getDate() - (daysBack - 1 - idx));
          return d;
        });

        const rows = await Promise.all(
          dates.map(async (date) => {
            const data = await attendanceApi.getByClass(selectedClassId, dateToApi(date));
            const marked = data.marked || [];
            const absent = data.absent || [];
            const present = marked.filter((row: any) => row.status === 'PRESENT').length;
            const late = marked.filter((row: any) => row.status === 'LATE').length;
            const absentCount = absent.length;
            const total = present + late + absentCount;
            const percentage = total > 0 ? Number((((present + late) / total) * 100).toFixed(2)) : 0;

            return {
              label: dateLabel(date),
              percentage,
              present,
              absent: absentCount,
              late,
            };
          })
        );

        setTrendData(rows);
      } catch (err: any) {
        setError(err.message || 'Failed to load attendance trend');
      } finally {
        setTrendLoading(false);
      }
    };

    loadAttendanceTrend();
  }, [selectedClassId]);

  const teacherWorkload = useMemo(() => {
    const teacherNameById = new Map(teachers.map((t) => [t.id, t.user?.name || 'Unknown']));
    const workloadMap = new Map<string, number>();

    classes.forEach((classItem) => {
      const teacherId = classItem.teacherId || classItem.teacher?.id || null;
      const teacherName = teacherId
        ? teacherNameById.get(teacherId) || classItem.teacher?.user?.name || 'Unknown'
        : 'Unassigned';
      workloadMap.set(teacherName, (workloadMap.get(teacherName) || 0) + 1);
    });

    return Array.from(workloadMap.entries())
      .map(([name, classCount]) => ({ name, classCount }))
      .sort((a, b) => b.classCount - a.classCount);
  }, [classes, teachers]);

  const attendanceTrendChart = useMemo(() => {
    return {
      labels: trendData.map((d) => d.label),
      datasets: [
        {
          label: 'Attendance %',
          data: trendData.map((d) => d.percentage),
          borderColor: '#2563EB',
          backgroundColor: 'rgba(37, 99, 235, 0.18)',
          borderWidth: 2,
          pointRadius: 3,
          fill: true,
          tension: 0.3,
        },
      ],
    };
  }, [trendData]);

  const workloadBarChart = useMemo(() => {
    return {
      labels: teacherWorkload.map((d) => d.name),
      datasets: [
        {
          label: 'Classes Assigned',
          data: teacherWorkload.map((d) => d.classCount),
          backgroundColor: '#0F766E',
          borderRadius: 8,
        },
      ],
    };
  }, [teacherWorkload]);

  const attendanceMixChart = useMemo(() => {
    const present = trendData.reduce((acc, item) => acc + item.present, 0);
    const late = trendData.reduce((acc, item) => acc + item.late, 0);
    const absent = trendData.reduce((acc, item) => acc + item.absent, 0);

    return {
      labels: ['Present', 'Late', 'Absent'],
      datasets: [
        {
          data: [present, late, absent],
          backgroundColor: ['#16A34A', '#F59E0B', '#DC2626'],
          borderWidth: 0,
        },
      ],
    };
  }, [trendData]);

  const runTimetableGenerator = async () => {
    if (!canGenerateTimetable) return;

    setTimetableLoading(true);
    setError('');
    setMessage('');

    try {
      const subjects = Array.from(
        new Set(subjectCsv.split(',').map((item) => item.trim()).filter(Boolean))
      );

      const result = await timetableApi.generate({
        days,
        periodsPerDay,
        startHour,
        subjects,
      });

      setTimetableResult(result);
      setMessage(result.message);
    } catch (err: any) {
      setError(err.message || 'Failed to generate AI timetable');
    } finally {
      setTimetableLoading(false);
    }
  };

  const toggleDay = (day: string) => {
    setDays((prev) => {
      if (prev.includes(day)) return prev.filter((d) => d !== day);
      return [...prev, day];
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary-navy">Analytics & AI</h1>
          <p className="text-neutral-gray-700 text-sm mt-1">Attendance trends, workload intelligence, and AI-powered timetable scheduling.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={runTimetableGenerator} isLoading={timetableLoading} disabled={!canGenerateTimetable}>
            <Wand2 size={16} className="mr-2" />
            Generate Timetable
          </Button>
        </div>
      </div>

      {!canGenerateTimetable && (
        <div className="rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Timetable generation is available only for teachers and administrators. Students can view analytics charts in read-only mode.
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle size={16} /> {error}
        </div>
      )}

      {message && (
        <div className="flex items-center gap-2 rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <CheckCircle2 size={16} /> {message}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card title="Attendance Trend (7 Days)" className="xl:col-span-2">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-gray-600">Class</span>
            <select
              value={selectedClassId}
              onChange={(event) => setSelectedClassId(event.target.value)}
              className="rounded-md border border-neutral-gray-300 bg-white px-3 py-2 text-sm text-primary-navy focus:outline-none focus:border-primary-blue"
            >
              {classes.length === 0 && <option value="">No classes available</option>}
              {classes.map((classItem) => (
                <option key={classItem.id} value={classItem.id}>{classItem.name}</option>
              ))}
            </select>
            {trendLoading && <span className="text-xs text-neutral-gray-500">Updating trend...</span>}
          </div>
          <div className="h-72">
            <Line
              data={attendanceTrendChart}
              options={{
                maintainAspectRatio: false,
                plugins: { legend: { display: true } },
                scales: { y: { min: 0, max: 100, ticks: { callback: (v) => `${v}%` } } },
              }}
            />
          </div>
        </Card>

        <Card title="Attendance Mix">
          <div className="h-72 flex items-center justify-center">
            <Doughnut
              data={attendanceMixChart}
              options={{
                maintainAspectRatio: false,
                plugins: { legend: { position: 'bottom' } },
                cutout: '62%',
              }}
            />
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card title="Teacher Workload" className="xl:col-span-2">
          <div className="h-72">
            <Bar
              data={workloadBarChart}
              options={{
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  y: { beginAtZero: true, ticks: { precision: 0 } },
                },
              }}
            />
          </div>
        </Card>

        <Card title="Insight Snapshot">
          <div className="space-y-3 text-sm">
            <div className="rounded-md border border-blue-200 bg-blue-50 px-3 py-2">
              <div className="flex items-center gap-2 text-blue-700 font-semibold">
                <CalendarRange size={14} /> Active Classes
              </div>
              <p className="mt-1 text-primary-navy text-xl font-bold">{classes.length}</p>
            </div>
            <div className="rounded-md border border-teal-200 bg-teal-50 px-3 py-2">
              <div className="flex items-center gap-2 text-teal-700 font-semibold">
                <BrainCircuit size={14} /> Teachers
              </div>
              <p className="mt-1 text-primary-navy text-xl font-bold">{teachers.length}</p>
            </div>
            <div className="rounded-md border border-purple-200 bg-purple-50 px-3 py-2">
              <div className="flex items-center gap-2 text-purple-700 font-semibold">
                <Sparkles size={14} /> Timetable Status
              </div>
              <p className="mt-1 text-primary-navy text-sm font-semibold">
                {timetableResult ? `Generated ${new Date(timetableResult.generatedAt).toLocaleString()}` : 'Not generated yet'}
              </p>
            </div>
          </div>
        </Card>
      </div>

      <Card title="AI Timetable Scheduling">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-5">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-neutral-gray-600">Days</label>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {DEFAULT_DAYS.map((day) => (
                <label key={day} className="inline-flex items-center gap-2 text-sm text-neutral-gray-700">
                  <input
                    type="checkbox"
                    checked={days.includes(day)}
                    onChange={() => toggleDay(day)}
                    disabled={!canGenerateTimetable}
                  />
                  {day.slice(0, 3)}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-neutral-gray-600">Periods / Day</label>
            <input
              type="number"
              min={4}
              max={10}
              value={periodsPerDay}
              onChange={(event) => setPeriodsPerDay(Number(event.target.value) || 6)}
              disabled={!canGenerateTimetable}
              className="mt-1 w-full rounded-md border border-neutral-gray-300 px-3 py-2 text-sm focus:outline-none focus:border-primary-blue"
            />
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-neutral-gray-600">Start Hour (24h)</label>
            <input
              type="number"
              min={6}
              max={10}
              value={startHour}
              onChange={(event) => setStartHour(Number(event.target.value) || 8)}
              disabled={!canGenerateTimetable}
              className="mt-1 w-full rounded-md border border-neutral-gray-300 px-3 py-2 text-sm focus:outline-none focus:border-primary-blue"
            />
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-neutral-gray-600">Subjects (comma separated)</label>
            <input
              type="text"
              value={subjectCsv}
              onChange={(event) => setSubjectCsv(event.target.value)}
              disabled={!canGenerateTimetable}
              className="mt-1 w-full rounded-md border border-neutral-gray-300 px-3 py-2 text-sm focus:outline-none focus:border-primary-blue"
            />
          </div>
        </div>

        {timetableResult && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div className="rounded-md border border-neutral-gray-200 bg-neutral-gray-50 px-3 py-2">
                <p className="text-xs text-neutral-gray-500">Classes</p>
                <p className="font-semibold text-primary-navy">{timetableResult.analytics.classCount}</p>
              </div>
              <div className="rounded-md border border-neutral-gray-200 bg-neutral-gray-50 px-3 py-2">
                <p className="text-xs text-neutral-gray-500">Teachers</p>
                <p className="font-semibold text-primary-navy">{timetableResult.analytics.teacherCount}</p>
              </div>
              <div className="rounded-md border border-neutral-gray-200 bg-neutral-gray-50 px-3 py-2">
                <p className="text-xs text-neutral-gray-500">Avg Teacher Workload</p>
                <p className="font-semibold text-primary-navy">{timetableResult.analytics.averageTeacherWorkload}</p>
              </div>
              <div className="rounded-md border border-neutral-gray-200 bg-neutral-gray-50 px-3 py-2">
                <p className="text-xs text-neutral-gray-500">Balance Score</p>
                <p className="font-semibold text-primary-navy">{timetableResult.analytics.workloadBalanceScore}/100</p>
              </div>
            </div>

            <div className="space-y-4">
              {timetableResult.classSchedules.map((schedule) => (
                <div key={schedule.classId} className="rounded-md border border-neutral-gray-200 bg-white">
                  <div className="border-b border-neutral-gray-100 px-4 py-3">
                    <p className="font-semibold text-primary-navy">{schedule.className}</p>
                    <p className="text-xs text-neutral-gray-500">Homeroom: {schedule.homeroomTeacher}</p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-neutral-gray-50 text-neutral-gray-600">
                          <th className="text-left px-3 py-2.5 font-semibold">Day</th>
                          <th className="text-left px-3 py-2.5 font-semibold">Period</th>
                          <th className="text-left px-3 py-2.5 font-semibold">Time</th>
                          <th className="text-left px-3 py-2.5 font-semibold">Subject</th>
                          <th className="text-left px-3 py-2.5 font-semibold">Teacher</th>
                        </tr>
                      </thead>
                      <tbody>
                        {schedule.slots.map((slot) => (
                          <tr key={`${schedule.classId}-${slot.day}-${slot.periodNumber}`} className="border-t border-neutral-gray-100">
                            <td className="px-3 py-2.5">{slot.day}</td>
                            <td className="px-3 py-2.5">P{slot.periodNumber}</td>
                            <td className="px-3 py-2.5">{slot.startTime} - {slot.endTime}</td>
                            <td className="px-3 py-2.5">{slot.subject}</td>
                            <td className="px-3 py-2.5">{slot.teacherName}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};

export default AnalyticsAIPage;

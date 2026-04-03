import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { attendanceApi, classesApi } from '../services/api';
import {
  Users,
  GraduationCap,
  CalendarCheck,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ArrowRight,
  MapPin,
  Clock,
  XCircle,
} from 'lucide-react';

interface ClassOption {
  id: string;
  name: string;
  geoLat?: number | null;
  geoLng?: number | null;
  geoRadius?: number | null;
  _count?: {
    students: number;
  };
}

interface AttendanceRecord {
  id: string | null;
  studentId: string;
  status: string;
  markedAt: string | null;
  student: {
    rollNumber: string;
    user: { name: string; email: string };
  };
}

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isTeacherOrAdmin = user?.role === 'TEACHER' || user?.role === 'ADMIN';
  const today = new Date().toISOString().split('T')[0];

  const stats = [
    { label: 'Total Students', value: '1,248', icon: GraduationCap, color: 'text-primary-blue', bg: 'bg-blue-100' },
    { label: 'Active Teachers', value: '86', icon: Users, color: 'text-success', bg: 'bg-green-100' },
    { label: 'Attendance Rate', value: '94.2%', icon: CalendarCheck, color: 'text-info', bg: 'bg-blue-50' },
    { label: 'Avg Performance', value: '78%', icon: TrendingUp, color: 'text-warning', bg: 'bg-orange-100' },
  ];

  const recentActivities = [
    { id: 1, type: 'attendance', message: 'Grade 10-A Attendance marked by Mrs. Sharma', time: '10 mins ago' },
    { id: 2, type: 'grade', message: 'Mathematics Mid-term results uploaded', time: '1 hour ago' },
    { id: 3, type: 'alert', message: 'Low attendance alert for 12 students in Grade 11', time: '2 hours ago', urgent: true },
  ];

  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [attendanceData, setAttendanceData] = useState<{ marked: AttendanceRecord[]; absent: AttendanceRecord[] } | null>(null);
  const [loadingAttendance, setLoadingAttendance] = useState(false);
  const [attendanceError, setAttendanceError] = useState('');

  useEffect(() => {
    if (!isTeacherOrAdmin) {
      return;
    }

    classesApi
      .getAll()
      .then((list: any[]) => {
        const mapped = list.map((classItem) => ({
          id: classItem.id,
          name: classItem.name,
          geoLat: classItem.geoLat,
          geoLng: classItem.geoLng,
          geoRadius: classItem.geoRadius,
          _count: classItem._count,
        }));
        setClasses(mapped);
        if (mapped.length > 0) {
          setSelectedClassId(mapped[0].id);
        }
      })
      .catch(() => {
        setClasses([]);
      });
  }, [isTeacherOrAdmin]);

  useEffect(() => {
    if (!isTeacherOrAdmin || !selectedClassId) {
      setAttendanceData(null);
      return;
    }

    let cancelled = false;
    setLoadingAttendance(true);
    setAttendanceError('');

    attendanceApi
      .getByClass(selectedClassId, today)
      .then((data) => {
        if (cancelled) return;
        setAttendanceData({
          marked: data.marked as AttendanceRecord[],
          absent: data.absent as AttendanceRecord[],
        });
      })
      .catch((err: any) => {
        if (cancelled) return;
        setAttendanceError(err.message || 'Failed to load attendance overview');
      })
      .finally(() => {
        if (!cancelled) setLoadingAttendance(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isTeacherOrAdmin, selectedClassId, today]);

  const selectedClass = classes.find((classItem) => classItem.id === selectedClassId);
  const totalAttendance = attendanceData ? attendanceData.marked.length + attendanceData.absent.length : selectedClass?._count?.students ?? 0;
  const presentCount = attendanceData?.marked.filter((record) => record.status === 'PRESENT').length ?? 0;
  const lateCount = attendanceData?.marked.filter((record) => record.status === 'LATE').length ?? 0;
  const absentCount = attendanceData?.absent.length ?? 0;
  const attendedCount = presentCount + lateCount;
  const attendanceRate = totalAttendance > 0 ? Math.round((attendedCount / totalAttendance) * 100) : 0;
  const hasGeoFence = selectedClass?.geoLat != null && selectedClass?.geoLng != null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primary-navy">Institutional Dashboard</h1>
          <p className="text-neutral-gray-700">
            {isTeacherOrAdmin
              ? 'Review live attendance activity, class coverage, and compliance at a glance.'
              : "Welcome back, Administrator. Here's what's happening today."}
          </p>
        </div>
        <div className="mt-4 md:mt-0">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-primary-blue bg-opacity-10 text-primary-blue border border-primary-blue border-opacity-20">
            Term 1: 2026-27
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white p-6 rounded-md shadow-sm border border-neutral-gray-300 flex items-center">
            <div className={`p-3 rounded-sm ${stat.bg} ${stat.color} mr-4`}>
              <stat.icon size={24} />
            </div>
            <div>
              <p className="text-xs font-semibold text-neutral-gray-500 uppercase tracking-wider">{stat.label}</p>
              <p className="text-2xl font-bold text-primary-navy">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title={isTeacherOrAdmin ? 'Attendance Overview' : 'Attendance Overview'} className="lg:col-span-2 min-h-[300px] flex flex-col">
          {isTeacherOrAdmin ? (
            <div className="flex h-full flex-col gap-5">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm text-neutral-gray-600">Today</p>
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    <h2 className="text-lg font-semibold text-primary-navy">{selectedClass?.name || 'Select a class'}</h2>
                    {hasGeoFence && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
                        <MapPin size={12} />
                        Geo-fenced {selectedClass?.geoRadius ? `${selectedClass.geoRadius}m` : 'class'}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <select
                      className="appearance-none min-w-[220px] border border-neutral-gray-300 rounded-md bg-white pl-4 pr-9 py-2 text-sm text-primary-navy focus:outline-none focus:border-primary-blue"
                      value={selectedClassId}
                      onChange={(event) => setSelectedClassId(event.target.value)}
                    >
                      {classes.length === 0 && <option value="">No classes available</option>}
                      {classes.map((classItem) => (
                        <option key={classItem.id} value={classItem.id}>
                          {classItem.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-neutral-gray-500" />
                  </div>
                  <Button variant="outline" size="sm" onClick={() => navigate('/attendance')}>
                    Open attendance center
                    <ArrowRight size={14} className="ml-2" />
                  </Button>
                </div>
              </div>

              {loadingAttendance && (
                <div className="flex flex-1 items-center justify-center py-10">
                  <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-blue border-t-transparent" />
                </div>
              )}

              {!loadingAttendance && attendanceError && (
                <div className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                  <AlertCircle size={16} />
                  {attendanceError}
                </div>
              )}

              {!loadingAttendance && !attendanceError && attendanceData && (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">Total</p>
                      <p className="mt-2 text-3xl font-bold text-primary-navy">{totalAttendance}</p>
                    </div>
                    <div className="rounded-lg border border-green-200 bg-green-50 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-green-700">Present</p>
                      <p className="mt-2 text-3xl font-bold text-green-700">{presentCount}</p>
                    </div>
                    <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-yellow-700">Late</p>
                      <p className="mt-2 text-3xl font-bold text-yellow-700">{lateCount}</p>
                    </div>
                    <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-red-700">Absent</p>
                      <p className="mt-2 text-3xl font-bold text-red-600">{absentCount}</p>
                    </div>
                  </div>

                  <div className="rounded-lg border border-neutral-gray-200 bg-neutral-gray-50 p-4">
                    <div className="mb-2 flex items-center justify-between text-sm text-neutral-gray-600">
                      <span>Attendance rate</span>
                      <span className="font-semibold text-primary-navy">{attendanceRate}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-neutral-gray-200 overflow-hidden">
                      <div className="h-2 rounded-full bg-primary-blue" style={{ width: `${attendanceRate}%` }} />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-lg border border-neutral-gray-200 p-4">
                      <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-primary-navy">
                        <CheckCircle2 size={16} className="text-green-600" />
                        Present and late
                      </div>
                      <div className="space-y-2">
                        {attendanceData.marked.slice(0, 5).map((record) => (
                          <div key={record.studentId} className="flex items-center justify-between rounded-md bg-green-50 px-3 py-2 text-sm">
                            <div>
                              <p className="font-medium text-primary-navy">{record.student.user.name}</p>
                              <p className="text-xs text-neutral-gray-500">Roll {record.student.rollNumber}</p>
                            </div>
                            <span className={`rounded-full px-2 py-1 text-xs font-semibold ${record.status === 'LATE' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                              {record.status}
                            </span>
                          </div>
                        ))}
                        {attendanceData.marked.length === 0 && (
                          <p className="text-sm text-neutral-gray-500">No attendance has been marked yet.</p>
                        )}
                      </div>
                    </div>

                    <div className="rounded-lg border border-neutral-gray-200 p-4">
                      <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-primary-navy">
                        <XCircle size={16} className="text-red-500" />
                        Currently absent
                      </div>
                      <div className="space-y-2">
                        {attendanceData.absent.slice(0, 5).map((record) => (
                          <div key={record.studentId} className="rounded-md bg-red-50 px-3 py-2 text-sm">
                            <p className="font-medium text-primary-navy">{record.student.user.name}</p>
                            <p className="text-xs text-neutral-gray-500">Roll {record.student.rollNumber}</p>
                          </div>
                        ))}
                        {attendanceData.absent.length === 0 && (
                          <p className="text-sm text-neutral-gray-500">No absent students for this selection.</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {!loadingAttendance && !attendanceError && !attendanceData && (
                <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-neutral-gray-300 bg-neutral-gray-50 px-6 py-12 text-center">
                  <CalendarCheck size={40} className="text-primary-blue opacity-70" />
                  <p className="mt-4 text-sm text-neutral-gray-600">
                    {classes.length > 0 ? 'Choose a class to load attendance for today.' : 'Create or assign a class to see attendance data here.'}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center border-2 border-dashed border-neutral-gray-300 rounded-sm bg-neutral-gray-100 m-4">
              <div className="text-center text-neutral-gray-500 p-8">
                <TrendingUp size={48} className="mx-auto mb-4 opacity-20" />
                <p className="font-medium text-lg">Performance Analytics Chart</p>
                <p className="text-sm">Real-time data visualization placeholder</p>
              </div>
            </div>
          )}
        </Card>

        <Card title="Recent Activity">
          <div className="flow-root">
            <ul className="-mb-8">
              {recentActivities.map((activity, idx) => (
                <li key={activity.id}>
                  <div className="relative pb-8">
                    {idx !== recentActivities.length - 1 ? (
                      <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-neutral-gray-300" aria-hidden="true" />
                    ) : null}
                    <div className="relative flex space-x-3">
                      <div>
                        <span className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white ${activity.urgent ? 'bg-error text-white' : 'bg-primary-blue text-white'}`}>
                          {activity.type === 'alert' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
                        </span>
                      </div>
                      <div className="flex min-w-0 flex-1 justify-between space-x-4 pt-1.5">
                        <div>
                          <p className="text-sm text-neutral-gray-900">{activity.message}</p>
                        </div>
                        <div className="whitespace-nowrap text-right text-xs text-neutral-gray-500">
                          <time>{activity.time}</time>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </div>

      {isTeacherOrAdmin && selectedClass && (
        <div className="flex items-center justify-between rounded-md border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
          <span className="flex items-center gap-2">
            <Clock size={16} />
            Attendance exports are available from the attendance center for {selectedClass.name}.
          </span>
          <Button size="sm" variant="outline" onClick={() => navigate('/attendance')}>
            Open center
          </Button>
        </div>
      )}
    </div>
  );
};

export default Dashboard;

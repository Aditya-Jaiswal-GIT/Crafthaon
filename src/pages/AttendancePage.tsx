import React, { useState, useEffect, useCallback } from 'react';
import {
  QrCode, Camera, ClipboardList, Download, Users, CheckCircle2,
  XCircle, Clock, RefreshCw, ChevronDown, CalendarDays, AlertCircle, MapPin,
} from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import QRGenerator from '../components/attendance/QRGenerator';
import QRScanner from '../components/attendance/QRScanner';
import { useAuth } from '../context/AuthContext';
import { classesApi, attendanceApi, studentsApi } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { getSubjects, onSubjectsUpdated } from '../utils/subjects';

// ─────── Types ───────────────────────────────────────────────────────────────
interface ClassOption { id: string; name: string; geoLat?: number | null; geoLng?: number | null; geoRadius?: number | null }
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

type Tab = 'dashboard' | 'generate' | 'scan';

// ─────── Stat Card ────────────────────────────────────────────────────────────
const StatBadge: React.FC<{
  label: string; value: number; color: string; icon: React.ReactNode;
}> = ({ label, value, color, icon }) => (
  <div className={`flex items-center gap-3 p-4 rounded-lg border ${color}`}>
    <div className="flex-shrink-0">{icon}</div>
    <div>
      <div className="text-2xl font-bold leading-none">{value}</div>
      <div className="text-xs mt-0.5 opacity-80">{label}</div>
    </div>
  </div>
);

// ─────── Main Page ────────────────────────────────────────────────────────────
const AttendancePage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isTeacherOrAdmin = user?.role === 'TEACHER' || user?.role === 'ADMIN';
  const isStudent = user?.role === 'STUDENT';

  // Default tab by role
  const [activeTab, setActiveTab] = useState<Tab>(isStudent ? 'scan' : 'dashboard');

  // Class selection
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [selectedClassName, setSelectedClassName] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('Mathematics');

  // Dashboard
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceData, setAttendanceData] = useState<{
    marked: AttendanceRecord[];
    absent: AttendanceRecord[];
  } | null>(null);
  const [loadingDashboard, setLoadingDashboard] = useState(false);
  const [dashboardError, setDashboardError] = useState('');

  // Student's own record ID
  const [myStudentId, setMyStudentId] = useState<string | null>(null);

  // Bulk manual state
  const [bulkOverrides, setBulkOverrides] = useState<Record<string, string>>({});
  const [isSavingBulk, setIsSavingBulk] = useState(false);
  const [bulkMsg, setBulkMsg] = useState('');

  // CSV export
  const [isExporting, setIsExporting] = useState(false);
  const [subjects, setSubjects] = useState<string[]>(getSubjects());
  const [showCreateClassForm, setShowCreateClassForm] = useState(false);
  const [creatingClass, setCreatingClass] = useState(false);
  const [newClassName, setNewClassName] = useState('');
  const [classMsg, setClassMsg] = useState('');
  const [classError, setClassError] = useState('');

  const loadClasses = useCallback(async () => {
    try {
      const list = await classesApi.getAll();
      const mapped = list.map((c: any) => ({
        id: c.id,
        name: c.name,
        geoLat: c.geoLat,
        geoLng: c.geoLng,
        geoRadius: c.geoRadius,
      }));
      setClasses(mapped);
      if (mapped.length > 0) {
        setSelectedClassId((currentId) => {
          const current = mapped.find((item) => item.id === currentId);
          if (current) {
            setSelectedClassName(current.name);
            return currentId;
          }

          setSelectedClassName(mapped[0].name);
          return mapped[0].id;
        });
      }
    } catch {
      setClasses([]);
    }
  }, []);

  // Load classes
  useEffect(() => {
    loadClasses();
  }, [loadClasses]);

  useEffect(() => {
    const refreshSubjects = () => setSubjects(getSubjects());
    refreshSubjects();

    const unsubscribe = onSubjectsUpdated(refreshSubjects);
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (subjects.length === 0) return;

    setSelectedSubject((currentSubject) => (
      subjects.includes(currentSubject) ? currentSubject : subjects[0]
    ));
  }, [subjects]);

  // Load student's own ID if student role
  useEffect(() => {
    if (isStudent && user) {
      studentsApi.getAll().then((list: any[]) => {
        const match = list.find((s) => s.userId === user.id);
        if (match) setMyStudentId(match.id);
      }).catch(() => {});
    }
  }, [isStudent, user]);

  // Fetch attendance for selected class + date
  const fetchAttendance = useCallback(async () => {
    if (!selectedClassId) return;
    setLoadingDashboard(true);
    setDashboardError('');
    try {
      const data = await attendanceApi.getByClass(selectedClassId, selectedDate);
      setAttendanceData({ marked: data.marked as AttendanceRecord[], absent: data.absent as AttendanceRecord[] });
    } catch (err: any) {
      setDashboardError(err.message || 'Failed to load attendance');
    } finally {
      setLoadingDashboard(false);
    }
  }, [selectedClassId, selectedDate]);

  useEffect(() => {
    if (activeTab === 'dashboard' && selectedClassId) fetchAttendance();
  }, [activeTab, selectedClassId, selectedDate, fetchAttendance]);

  // Handle class selector change
  const handleClassChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const cls = classes.find((c) => c.id === e.target.value);
    if (cls) { setSelectedClassId(cls.id); setSelectedClassName(cls.name); }
  };

  const handleCreateClass = async (event: React.FormEvent) => {
    event.preventDefault();

    const nextName = newClassName.trim();
    if (!nextName) return;

    setCreatingClass(true);
    setClassError('');
    setClassMsg('');

    try {
      const created = await classesApi.create({
        name: nextName,
        institutionId: user?.institutionId,
      });

      setClassMsg(`Class ${created.name} added.`);
      setNewClassName('');
      setShowCreateClassForm(false);
      await loadClasses();

      if (created?.id) {
        setSelectedClassId(created.id);
        setSelectedClassName(created.name);
      }
    } catch (err: any) {
      setClassError(err.message || 'Failed to create class');
    } finally {
      setCreatingClass(false);
    }
  };

  // Bulk save
  const handleBulkSave = async () => {
    if (!attendanceData || !selectedClassId) return;
    setIsSavingBulk(true);
    setBulkMsg('');
    try {
      // Merge present (keep) + override absent/late from teacher controls
      const records: { studentId: string; status: string }[] = [];

      attendanceData.marked.forEach((r) => {
        records.push({ studentId: r.studentId, status: bulkOverrides[r.studentId] ?? r.status });
      });
      attendanceData.absent.forEach((r) => {
        if (bulkOverrides[r.studentId]) {
          records.push({ studentId: r.studentId, status: bulkOverrides[r.studentId] });
        } else {
          records.push({ studentId: r.studentId, status: 'ABSENT' });
        }
      });

      const res = await attendanceApi.bulkMark(selectedClassId, records, selectedDate);
      setBulkMsg(res.message);
      fetchAttendance();
      setBulkOverrides({});
    } catch (err: any) {
      setBulkMsg(err.message || 'Failed to save');
    } finally {
      setIsSavingBulk(false);
    }
  };

  // Export
  const handleExport = async () => {
    if (!selectedClassId) return;
    setIsExporting(true);
    try {
      await attendanceApi.exportCSV(selectedClassId);
    } catch (err: any) {
      alert(err.message || 'Export failed');
    } finally {
      setIsExporting(false);
    }
  };

  const totalStudents = attendanceData
    ? attendanceData.marked.length + attendanceData.absent.length
    : 0;
  const presentCount = attendanceData?.marked.filter((r) => r.status === 'PRESENT').length ?? 0;
  const lateCount = attendanceData?.marked.filter((r) => r.status === 'LATE').length ?? 0;
  const absentCount = attendanceData?.absent.length ?? 0;

  // ─── TAB DEFINITIONS ────────────────────────────────────────────────────────
  const tabs: { id: Tab; label: string; icon: React.ReactNode; roles: string[] }[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: <ClipboardList size={16} />,
      roles: ['ADMIN', 'TEACHER'],
    },
    {
      id: 'generate',
      label: 'Generate QR',
      icon: <QrCode size={16} />,
      roles: ['ADMIN', 'TEACHER'],
    },
    {
      id: 'scan',
      label: 'Scan QR',
      icon: <Camera size={16} />,
      roles: ['STUDENT', 'ADMIN', 'TEACHER'],
    },
  ];

  const visibleTabs = tabs.filter((t) => t.roles.includes(user?.role ?? ''));
  const selectedClass = classes.find((c) => c.id === selectedClassId);

  return (
    <div className="space-y-6">
      {/* ── Header ────────────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary-navy">Attendance System</h1>
          <p className="text-neutral-gray-700 text-sm mt-0.5">
            {isTeacherOrAdmin
              ? 'Generate QR codes, view real-time attendance, and export reports.'
              : 'Scan the teacher\'s QR code to mark your attendance.'}
          </p>
        </div>

        {/* Class selector & Export (teacher/admin only) */}
        {isTeacherOrAdmin && (
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative">
              <select
                className="appearance-none pl-4 pr-9 py-2 text-sm border-2 border-neutral-gray-300 rounded-md bg-white text-primary-navy font-medium focus:outline-none focus:border-primary-blue cursor-pointer"
                value={selectedClassId}
                onChange={handleClassChange}
              >
                {classes.length === 0 && <option>No classes found</option>}
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-gray-600 pointer-events-none" />
            </div>

            {isTeacherOrAdmin && subjects.length > 0 && (
              <div className="relative">
                <select
                  className="appearance-none pl-4 pr-9 py-2 text-sm border-2 border-neutral-gray-300 rounded-md bg-white text-primary-navy font-medium focus:outline-none focus:border-primary-blue cursor-pointer"
                  value={selectedSubject}
                  onChange={(event) => setSelectedSubject(event.target.value)}
                >
                  {subjects.map((subject) => (
                    <option key={subject} value={subject}>{subject}</option>
                  ))}
                </select>
                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-gray-600 pointer-events-none" />
              </div>
            )}

            <Button variant="outline" size="sm" onClick={handleExport} isLoading={isExporting}>
              <Download size={15} className="mr-1.5" />
              Export CSV
            </Button>
            <Button size="sm" onClick={() => navigate('/students')}>
              <Users size={15} className="mr-1.5" />
              Add Student / Profile
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigate('/subjects')}>
              <MapPin size={15} className="mr-1.5" />
              Subjects
            </Button>
            {user?.role === 'ADMIN' && (
              <Button variant="outline" size="sm" onClick={() => setShowCreateClassForm((prev) => !prev)}>
                <Users size={15} className="mr-1.5" />
                {showCreateClassForm ? 'Close Class Form' : 'Add Class'}
              </Button>
            )}
          </div>
        )}
      </div>

      {classError && (
        <div className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-200 rounded-md px-4 py-3 text-sm">
          <AlertCircle size={16} /> {classError}
        </div>
      )}

      {classMsg && (
        <div className="flex items-center gap-2 text-green-700 bg-green-50 border border-green-200 rounded-md px-4 py-3 text-sm">
          <CheckCircle2 size={16} /> {classMsg}
        </div>
      )}

      {showCreateClassForm && user?.role === 'ADMIN' && (
        <Card title="Add Class" className="max-w-lg">
          <form className="flex flex-col sm:flex-row gap-3" onSubmit={handleCreateClass}>
            <input
              type="text"
              value={newClassName}
              onChange={(event) => setNewClassName(event.target.value)}
              placeholder="e.g. Science 102"
              className="flex-1 rounded-md border border-neutral-gray-300 bg-white px-3 py-2 text-sm text-primary-navy focus:outline-none focus:border-primary-blue"
            />
            <Button type="submit" isLoading={creatingClass}>
              Create Class
            </Button>
          </form>
        </Card>
      )}

      {isTeacherOrAdmin && subjects.length > 0 && (
        <div className="rounded-md border border-neutral-gray-200 bg-white px-4 py-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-gray-500">Available Subjects</p>
            <span className="text-xs text-neutral-gray-500">Selected: {selectedSubject}</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {subjects.map((subject) => (
              <button
                key={subject}
                type="button"
                onClick={() => setSelectedSubject(subject)}
                className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
                  selectedSubject === subject
                    ? 'bg-primary-blue text-white border-primary-blue'
                    : 'bg-blue-50 text-primary-blue border-blue-200 hover:bg-blue-100'
                }`}
              >
                {subject}
              </button>
            ))}
          </div>
        </div>
      )}

      {isTeacherOrAdmin && selectedClass?.geoLat != null && selectedClass?.geoLng != null && (
        <div className="flex items-center gap-2 rounded-md border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
          <MapPin size={16} />
          Geo-fencing is enabled for {selectedClass.name}
          {selectedClass.geoRadius ? ` within ${selectedClass.geoRadius} meters.` : '.'}
        </div>
      )}

      {/* ── Tabs ──────────────────────────────────────────────────── */}
      <div className="border-b border-neutral-gray-200">
        <nav className="flex gap-1" aria-label="Attendance tabs">
          {visibleTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
                activeTab === tab.id
                  ? 'border-primary-blue text-primary-blue'
                  : 'border-transparent text-neutral-gray-600 hover:text-primary-navy hover:border-neutral-gray-300'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* ── Tab Content ───────────────────────────────────────────── */}

      {/* Dashboard Tab */}
      {activeTab === 'dashboard' && isTeacherOrAdmin && (
        <div className="space-y-5">
          {/* Date selector */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2 bg-white border border-neutral-gray-300 rounded-md px-3 py-1.5">
              <CalendarDays size={16} className="text-neutral-gray-500" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="text-sm text-primary-navy focus:outline-none bg-transparent"
              />
            </div>
            <Button variant="outline" size="sm" onClick={fetchAttendance}>
              <RefreshCw size={14} className="mr-1.5" />
              Refresh
            </Button>
            {bulkMsg && (
              <span className="text-sm text-green-600 flex items-center gap-1">
                <CheckCircle2 size={14} /> {bulkMsg}
              </span>
            )}
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatBadge
              label="Total Students" value={totalStudents}
              color="bg-blue-50 border-blue-200 text-primary-blue"
              icon={<Users size={22} className="text-primary-blue" />}
            />
            <StatBadge
              label="Present" value={presentCount}
              color="bg-green-50 border-green-200 text-green-700"
              icon={<CheckCircle2 size={22} className="text-green-500" />}
            />
            <StatBadge
              label="Late" value={lateCount}
              color="bg-yellow-50 border-yellow-200 text-yellow-700"
              icon={<Clock size={22} className="text-yellow-500" />}
            />
            <StatBadge
              label="Absent" value={absentCount}
              color="bg-red-50 border-red-200 text-red-700"
              icon={<XCircle size={22} className="text-red-400" />}
            />
          </div>

          {dashboardError && (
            <div className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-200 rounded-md px-4 py-3 text-sm">
              <AlertCircle size={16} /> {dashboardError}
            </div>
          )}

          {loadingDashboard && (
            <div className="flex justify-center py-10">
              <div className="w-10 h-10 border-4 border-primary-blue border-t-transparent rounded-full animate-spin" />
            </div>
          )}

          {/* Attendance table */}
          {!loadingDashboard && attendanceData && (
            <Card title={`Attendance — ${selectedClassName}`}>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-neutral-gray-50 text-neutral-gray-600">
                      <th className="text-left px-4 py-2.5 font-semibold rounded-tl-sm">Roll #</th>
                      <th className="text-left px-4 py-2.5 font-semibold">Student</th>
                      <th className="text-left px-4 py-2.5 font-semibold">Status</th>
                      <th className="text-left px-4 py-2.5 font-semibold">Marked At</th>
                      <th className="text-left px-4 py-2.5 font-semibold rounded-tr-sm">Override</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...attendanceData.marked, ...attendanceData.absent].map((record, idx) => {
                      const effectiveStatus = bulkOverrides[record.studentId] ?? record.status;
                      return (
                        <tr
                          key={`${record.studentId}-${idx}`}
                          className="border-t border-neutral-gray-100 hover:bg-neutral-gray-50 transition-colors"
                        >
                          <td className="px-4 py-3 font-mono text-xs text-neutral-gray-600">
                            {record.student?.rollNumber ?? '—'}
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-medium text-primary-navy">{record.student?.user?.name}</div>
                            <div className="text-xs text-neutral-gray-500">{record.student?.user?.email}</div>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${
                              effectiveStatus === 'PRESENT' ? 'bg-green-100 text-green-700'
                              : effectiveStatus === 'LATE' ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-red-100 text-red-600'
                            }`}>
                              {effectiveStatus}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-neutral-gray-500 text-xs">
                            {record.markedAt ? new Date(record.markedAt).toLocaleTimeString() : '—'}
                          </td>
                          <td className="px-4 py-3">
                            <select
                              className="text-xs border border-neutral-gray-300 rounded px-2 py-1 bg-white focus:outline-none focus:border-primary-blue"
                              value={bulkOverrides[record.studentId] ?? ''}
                              onChange={(e) =>
                                setBulkOverrides((prev) => ({
                                  ...prev,
                                  [record.studentId]: e.target.value,
                                }))
                              }
                            >
                              <option value="">— keep —</option>
                              <option value="PRESENT">PRESENT</option>
                              <option value="ABSENT">ABSENT</option>
                              <option value="LATE">LATE</option>
                            </select>
                          </td>
                        </tr>
                      );
                    })}
                    {attendanceData.marked.length === 0 && attendanceData.absent.length === 0 && (
                      <tr>
                        <td colSpan={5} className="text-center py-10 text-neutral-gray-400">
                          No students found in this class.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Bulk save footer */}
              {Object.keys(bulkOverrides).length > 0 && (
                <div className="mt-4 pt-4 border-t border-neutral-gray-100 flex items-center justify-between">
                  <p className="text-sm text-neutral-gray-600">
                    {Object.keys(bulkOverrides).length} override(s) pending
                  </p>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => setBulkOverrides({})}>
                      Discard
                    </Button>
                    <Button size="sm" isLoading={isSavingBulk} onClick={handleBulkSave}>
                      Save All
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          )}
        </div>
      )}

      {/* Generate QR Tab */}
      {activeTab === 'generate' && isTeacherOrAdmin && (
        <Card title={`Generate QR — ${selectedClassName}`} className="max-w-md mx-auto">
          {selectedClassId ? (
            <QRGenerator classId={selectedClassId} className={selectedClassName} />
          ) : (
            <p className="text-neutral-gray-500 text-sm text-center py-6">
              Please select a class first.
            </p>
          )}
        </Card>
      )}

      {/* Scan QR Tab */}
      {activeTab === 'scan' && (
        <Card title="Scan QR & Mark Attendance" className="max-w-md mx-auto">
          {myStudentId || !isStudent ? (
            <QRScanner studentId={myStudentId ?? 'override-in-demo'} />
          ) : (
            <div className="text-center py-10">
              <AlertCircle size={36} className="mx-auto text-yellow-500 mb-2" />
              <p className="text-neutral-gray-600 text-sm">
                Your account doesn&apos;t have a student profile linked yet. Please ask your administrator.
              </p>
            </div>
          )}
        </Card>
      )}

      {isTeacherOrAdmin && activeTab === 'dashboard' && (
        <div className="flex justify-end">
          <Button variant="outline" onClick={() => navigate('/grades')}>
            <ClipboardList size={15} className="mr-1.5" />
            Go to Grades
          </Button>
        </div>
      )}
    </div>
  );
};

export default AttendancePage;

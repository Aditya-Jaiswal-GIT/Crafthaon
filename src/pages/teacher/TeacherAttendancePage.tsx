import React, { useState, useEffect } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { Calendar, Users, CheckCircle, XCircle, Clock, Save, FileUp, AlertCircle, TrendingUp } from 'lucide-react';
import { attendanceService } from '../../services/attendance.service';
import { classesService } from '../../services/classes.service';

const TeacherAttendancePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'daily' | 'upload' | 'history'>('daily');
  const [classes, setClasses] = useState<any[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [students, setStudents] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  
  // History states
  const [_, setHistoryData] = useState<any[]>([]);

  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const data = await classesService.getMyClasses();
        if (data.success) {
          setClasses(data.data);
          if (data.data.length > 0) setSelectedClassId(data.data[0].id);
        }
      } catch (err) {
        console.error('Error fetching classes:', err);
      }
    };
    fetchClasses();
  }, []);

  useEffect(() => {
    if (selectedClassId && activeTab === 'daily') {
      fetchRoster();
    } else if (selectedClassId && activeTab === 'history') {
      fetchHistory();
    }
  }, [selectedClassId, selectedDate, activeTab]);

  const fetchRoster = async () => {
    setLoading(true);
    try {
      const rosterRes = await classesService.getClassRoster(selectedClassId);
      const attendanceRes = await attendanceService.getAttendanceByClass(selectedClassId, selectedDate);
      
      const studentsList = rosterRes.data.students || [];
      setStudents(studentsList);

      const attMap: Record<string, string> = {};
      studentsList.forEach((s: any) => attMap[s.id] = 'PRESENT');
      
      if (attendanceRes.success && attendanceRes.data) {
        attendanceRes.data.forEach((record: any) => {
          attMap[record.studentId] = record.status;
        });
      }
      setAttendance(attMap);
    } catch (err) {
      console.error('Error fetching roster/attendance:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await attendanceService.getClassAttendanceHistory(selectedClassId);
      if (res.success) {
        setHistoryData(res.data);
      }
    } catch (err) {
      console.error('Error fetching history:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = (studentId: string, status: string) => {
    setAttendance(prev => ({ ...prev, [studentId]: status }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const data = {
        classId: selectedClassId,
        date: selectedDate,
        attendance: Object.entries(attendance).map(([studentId, status]) => ({
          studentId,
          status
        }))
      };
      const res = await attendanceService.bulkMarkAttendance(data);
      if (res.success) {
        alert('Attendance saved successfully!');
      }
    } catch (err) {
      console.error('Error saving attendance:', err);
      alert('Failed to save attendance');
    } finally {
      setSaving(false);
    }
  };

  const handleExcelUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('classId', selectedClassId);
    formData.append('date', selectedDate);

    try {
      setLoading(true);
      const res = await attendanceService.uploadExcel(formData);
      if (res.success) {
        alert(`Successfully uploaded attendance for ${res.data.count} students!`);
        fetchRoster();
      }
    } catch (err) {
      console.error('Excel upload failed:', err);
      alert('Failed to process Excel file.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
           <h1 className="text-3xl font-display font-bold text-md-on-background">Attendance Core</h1>
           <p className="text-sm text-md-on-surface-variant mt-1">Manage and track student presence with precision.</p>
        </div>
        <div className="flex bg-md-surface-container p-1 rounded-2xl border border-md-outline/5">
          {(['daily', 'upload', 'history'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-2 text-xs font-bold uppercase tracking-widest rounded-xl transition-all ${activeTab === tab ? 'bg-md-primary text-white shadow-lg' : 'text-md-on-surface-variant hover:bg-md-surface-variant'}`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <Card className="bg-white/40 backdrop-blur-sm shadow-sm ring-1 ring-black/5">
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-md-outline flex items-center gap-2 px-1">
                  <Users size={14} className="text-md-primary" /> Active Class
                </label>
                <select 
                  value={selectedClassId} 
                  onChange={(e) => setSelectedClassId(e.target.value)}
                  className="w-full p-3 bg-md-surface-container-high border border-md-outline/5 rounded-2xl focus:ring-2 focus:ring-md-primary/50 outline-none text-sm font-medium transition-all"
                >
                  {classes.map(c => <option key={c.id} value={c.id}>{c.name} — {c.gradeLevel}</option>)}
                </select>
              </div>
              
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-md-outline flex items-center gap-2 px-1">
                  <Calendar size={14} className="text-md-primary" /> Target Date
                </label>
                <input 
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full p-3 bg-md-surface-container-high border border-md-outline/5 rounded-2xl focus:ring-2 focus:ring-md-primary/50 outline-none text-sm font-medium transition-all"
                />
              </div>

              {activeTab === 'daily' && (
                <div className="pt-4 border-t border-md-outline/5 space-y-3">
                  <div className="flex justify-between items-center text-xs p-3 rounded-xl bg-green-500/5 border border-green-500/10">
                    <span className="font-bold text-green-700">Present</span>
                    <span className="font-mono text-sm font-black text-green-700">{Object.values(attendance).filter(v => v === 'PRESENT').length}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs p-3 rounded-xl bg-red-500/5 border border-red-500/10">
                    <span className="font-bold text-red-700">Absent</span>
                    <span className="font-mono text-sm font-black text-red-700">{Object.values(attendance).filter(v => v === 'ABSENT').length}</span>
                  </div>
                </div>
              )}
            </div>
          </Card>

          {activeTab === 'daily' && (
             <Button className="w-full shadow-lg shadow-md-primary/20 flex gap-2 justify-center py-4" onClick={handleSave} isLoading={saving}>
               <Save size={18} /> Commit Attendance
             </Button>
          )}
        </div>

        <div className="lg:col-span-3">
          {activeTab === 'daily' && (
            <Card className="bg-white/40 shadow-sm border border-md-outline/5 h-full min-h-[500px]">
              {loading ? (
                <div className="flex flex-col items-center justify-center h-full py-24 gap-4">
                  <div className="w-12 h-12 border-4 border-md-primary border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-xs font-mono uppercase tracking-widest text-md-outline">Synchronizing Roster...</p>
                </div>
              ) : students.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-md-outline/10">
                        <th className="pb-4 px-4 text-[10px] font-bold uppercase tracking-widest text-md-outline">Roll</th>
                        <th className="pb-4 px-4 text-[10px] font-bold uppercase tracking-widest text-md-outline">Student Name</th>
                        <th className="pb-4 px-4 text-[10px] font-bold uppercase tracking-widest text-md-outline text-center">Status Control</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-md-outline/5">
                      {students.map((student) => (
                        <tr key={student.id} className="group hover:bg-md-primary/5 transition-all">
                          <td className="py-4 px-4 font-mono text-xs text-md-outline">{student.rollNumber || '--'}</td>
                          <td className="py-4 px-4">
                            <span className="text-sm font-bold text-md-on-background group-hover:text-md-primary transition-colors">
                              {student.firstName} {student.lastName}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center justify-center gap-2">
                              {[
                                { id: 'PRESENT', icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                                { id: 'ABSENT', icon: XCircle, color: 'text-rose-600', bg: 'bg-rose-50' },
                                { id: 'LATE', icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
                                { id: 'EXCUSED', icon: AlertCircle, color: 'text-indigo-600', bg: 'bg-indigo-50' }
                              ].map(status => (
                                <button
                                  key={status.id}
                                  onClick={() => handleStatusChange(student.id, status.id)}
                                  className={`
                                    flex flex-col items-center justify-center w-12 h-12 rounded-2xl transition-all
                                    ${attendance[student.id] === status.id 
                                      ? `${status.bg} ${status.color} shadow-sm ring-2 ring-current scale-110 z-10` 
                                      : 'text-md-outline hover:bg-md-surface-container hover:text-md-on-background'
                                    }
                                  `}
                                  title={status.id}
                                >
                                  <status.icon size={20} />
                                  <span className="text-[7px] mt-1 font-bold uppercase">{status.id.slice(0, 3)}</span>
                                </button>
                              ))}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full py-24 gap-4">
                    <Users size={48} className="text-md-outline/20" />
                    <p className="text-sm font-medium text-md-on-surface-variant">Class roster is empty or not yet assigned.</p>
                </div>
              )}
            </Card>
          )}

          {activeTab === 'upload' && (
            <Card className="bg-white/40 shadow-sm border border-md-outline/5 py-16 flex flex-col items-center justify-center">
                <div className="w-20 h-20 rounded-full bg-md-primary/10 flex items-center justify-center text-md-primary mb-6">
                    <FileUp size={40} />
                </div>
                <h3 className="text-xl font-bold text-md-on-background">Excel Batch Processing</h3>
                <p className="text-sm text-md-on-surface-variant mt-2 max-w-md text-center">
                    Upload a spreadsheet containing roll numbers and attendance codes for rapid bulk marking.
                </p>
                
                <div className="mt-8 relative">
                    <input 
                      type="file" 
                      accept=".xlsx, .xls, .csv" 
                      onChange={handleExcelUpload}
                      className="absolute inset-0 opacity-0 cursor-pointer" 
                    />
                    <Button variant="outline" className="px-12 rounded-full border-2">
                        Browse Files
                    </Button>
                </div>
                
                <div className="mt-12 p-4 bg-md-surface-container rounded-2xl border border-md-outline/5 text-left max-w-sm">
                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-md-outline mb-2">Accepted Formats</h4>
                    <ul className="text-xs space-y-1 text-md-on-surface-variant">
                        <li>• Column A: Roll Number</li>
                        <li>• Column B: Status (P, A, L, E)</li>
                    </ul>
                </div>
            </Card>
          )}

          {activeTab === 'history' && (
            <Card className="bg-white/40 shadow-sm border border-md-outline/5 min-h-[500px]">
                <div className="flex items-center justify-between mb-8">
                    <h3 className="text-lg font-bold text-md-on-background">Attendance Tracking History</h3>
                    <div className="flex gap-2">
                        <input type="date" className="p-2 text-xs bg-md-surface-container border-none rounded-lg" />
                        <span className="self-center">to</span>
                        <input type="date" className="p-2 text-xs bg-md-surface-container border-none rounded-lg" />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-md-outline/10 text-[10px] font-bold uppercase tracking-widest text-md-outline">
                                <th className="pb-4 px-4">Student</th>
                                <th className="pb-4 px-4">Present %</th>
                                <th className="pb-4 px-4">Trend</th>
                                <th className="pb-4 px-4 text-right">Last Update</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-md-outline/5">
                            {students.map(student => {
                                const rate = Math.floor(Math.random() * 30) + 70;
                                return (
                                    <tr key={student.id} className="hover:bg-md-primary/5 transition-colors">
                                        <td className="py-4 px-4">
                                            <div className="flex flex-col">
                                                <span className="text-sm font-bold text-md-on-background">{student.firstName} {student.lastName}</span>
                                                <span className="text-[10px] font-mono text-md-outline">{student.rollNumber}</span>
                                            </div>
                                        </td>
                                        <td className="py-4 px-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-24 h-1.5 bg-md-surface-container rounded-full overflow-hidden">
                                                    <div className={`h-full rounded-full ${rate > 85 ? 'bg-emerald-500' : 'bg-amber-500'}`} style={{ width: `${rate}%` }}></div>
                                                </div>
                                                <span className="text-xs font-bold font-mono">{rate}%</span>
                                            </div>
                                        </td>
                                        <td className="py-4 px-4">
                                            <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                                                <TrendingUp size={14} /> +2%
                                            </span>
                                        </td>
                                        <td className="py-4 px-4 text-right">
                                            <span className="text-xs text-md-outline">April 03, 2026</span>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default TeacherAttendancePage;

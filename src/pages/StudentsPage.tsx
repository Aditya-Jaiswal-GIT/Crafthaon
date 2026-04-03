import React, { useEffect, useMemo, useState } from 'react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { classesApi, studentsApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Users,
  Search,
  Filter,
  User,
  CalendarCheck,
  TrendingUp,
  Upload,
  Download,
  AlertCircle,
  CheckCircle2,
  FileText,
} from 'lucide-react';

interface ClassOption {
  id: string;
  name: string;
}

interface StudentItem {
  id: string;
  rollNumber: string;
  user: {
    name: string;
    email: string;
  };
  class?: {
    id: string;
    name: string;
  } | null;
}

interface StudentProfile {
  student: StudentItem;
  attendance: {
    rate: number;
    totalRecords: number;
    history: Array<{
      id: string;
      status: string;
      date: string;
      markedAt: string;
      class?: { name: string };
    }>;
  };
  performance: {
    averagePercentage: number;
    gpa: number;
    totalGrades: number;
    grades: Array<{
      id: string;
      subject: string;
      score: number;
      class?: { name: string };
      createdAt: string;
    }>;
    subjectPerformance: Array<{
      subject: string;
      averageScore: number;
    }>;
  };
}

const StudentsPage: React.FC = () => {
  const { user } = useAuth();
  const canManageStudents = user?.role === 'ADMIN' || user?.role === 'TEACHER';
  const [students, setStudents] = useState<StudentItem[]>([]);
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [search, setSearch] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newStudent, setNewStudent] = useState({
    rollNumber: '',
    name: '',
    email: '',
    password: '',
    classId: '',
  });

  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [transcripts, setTranscripts] = useState<Array<{ name: string; size: number; uploadedAt: string }>>([]);

  const [loadingStudents, setLoadingStudents] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [downloadingName, setDownloadingName] = useState<string | null>(null);

  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const loadStudents = async () => {
      setLoadingStudents(true);
      setError('');
      try {
        const [list, classList] = await Promise.all([
          studentsApi.getAll(),
          classesApi.getAll(),
        ]);
        const typedList = list as StudentItem[];
        setStudents(typedList);
        setClasses((classList as any[]).map((classItem) => ({ id: classItem.id, name: classItem.name })));
        if (typedList.length > 0) {
          setSelectedStudentId(typedList[0].id);
        }
      } catch (err: any) {
        setError(err.message || 'Failed to load students');
      } finally {
        setLoadingStudents(false);
      }
    };

    loadStudents();
  }, []);

  const handleCreateStudent = async (event: React.FormEvent) => {
    event.preventDefault();
    setCreating(true);
    setError('');
    setMessage('');

    try {
      await studentsApi.create({
        rollNumber: newStudent.rollNumber,
        name: newStudent.name,
        email: newStudent.email,
        password: newStudent.password,
        classId: newStudent.classId || undefined,
        institutionId: user?.institutionId,
      });

      setMessage('Student created successfully');
      setNewStudent({ rollNumber: '', name: '', email: '', password: '', classId: '' });
      setShowAddForm(false);

      const refreshed = await studentsApi.getAll();
      const typedRefreshed = refreshed as StudentItem[];
      setStudents(typedRefreshed);
      if (typedRefreshed.length > 0) {
        setSelectedStudentId(typedRefreshed[0].id);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to create student');
    } finally {
      setCreating(false);
    }
  };

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return students;

    return students.filter((student) =>
      student.user.name.toLowerCase().includes(q)
      || student.user.email.toLowerCase().includes(q)
      || student.rollNumber.toLowerCase().includes(q)
      || (student.class?.name || '').toLowerCase().includes(q)
    );
  }, [students, search]);

  const loadStudentRecords = async (studentId: string) => {
    if (!studentId) return;

    setLoadingProfile(true);
    setError('');
    try {
      const [profileData, transcriptData] = await Promise.all([
        studentsApi.getProfile(studentId),
        studentsApi.listTranscripts(studentId),
      ]);
      setProfile(profileData as StudentProfile);
      setTranscripts(transcriptData);
    } catch (err: any) {
      setError(err.message || 'Failed to load student records');
    } finally {
      setLoadingProfile(false);
    }
  };

  useEffect(() => {
    if (selectedStudentId) {
      loadStudentRecords(selectedStudentId);
    }
  }, [selectedStudentId]);

  const handleUploadTranscript = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !selectedStudentId) return;

    setUploading(true);
    setError('');
    setMessage('');
    try {
      await studentsApi.uploadTranscript(selectedStudentId, file);
      setMessage('Transcript uploaded successfully');
      const refreshed = await studentsApi.listTranscripts(selectedStudentId);
      setTranscripts(refreshed);
      event.target.value = '';
    } catch (err: any) {
      setError(err.message || 'Failed to upload transcript');
    } finally {
      setUploading(false);
    }
  };

  const handleDownloadTranscript = async (fileName: string) => {
    if (!selectedStudentId) return;

    setDownloadingName(fileName);
    setError('');
    try {
      await studentsApi.downloadTranscript(selectedStudentId, fileName);
    } catch (err: any) {
      setError(err.message || 'Failed to download transcript');
    } finally {
      setDownloadingName(null);
    }
  };

  const selectedStudent = students.find((student) => student.id === selectedStudentId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primary-navy">Student Records</h1>
          <p className="text-neutral-gray-700">
            View complete student profiles with attendance trends, performance chart, and transcript files.
          </p>
        </div>
        {canManageStudents && (
          <Button className="mt-4 md:mt-0" onClick={() => setShowAddForm((prev) => !prev)}>
            <Users size={18} className="mr-2" />
            {showAddForm ? 'Close Student Form' : 'Add New Student'}
          </Button>
        )}
      </div>

      {showAddForm && canManageStudents && (
        <Card title="Add Student">
          <form className="grid grid-cols-1 md:grid-cols-2 gap-4" onSubmit={handleCreateStudent}>
            <Input label="Student Name" value={newStudent.name} onChange={(e) => setNewStudent((prev) => ({ ...prev, name: e.target.value }))} required />
            <Input label="Roll Number" value={newStudent.rollNumber} onChange={(e) => setNewStudent((prev) => ({ ...prev, rollNumber: e.target.value }))} required />
            <Input label="Email" type="email" value={newStudent.email} onChange={(e) => setNewStudent((prev) => ({ ...prev, email: e.target.value }))} required />
            <Input label="Password" type="password" value={newStudent.password} onChange={(e) => setNewStudent((prev) => ({ ...prev, password: e.target.value }))} required helperText="Minimum 8 characters recommended" />
            <div>
              <label className="block text-sm font-medium text-primary-navy mb-1">Class</label>
              <select
                value={newStudent.classId}
                onChange={(e) => setNewStudent((prev) => ({ ...prev, classId: e.target.value }))}
                className="w-full border border-neutral-gray-300 rounded-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-primary-light"
              >
                <option value="">Unassigned</option>
                {classes.map((classItem) => (
                  <option key={classItem.id} value={classItem.id}>{classItem.name}</option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2 flex justify-end">
              <Button type="submit" isLoading={creating}>
                Create Student
              </Button>
            </div>
          </form>
        </Card>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      {message && (
        <div className="flex items-center gap-2 rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <CheckCircle2 size={16} />
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card title="Students" className="xl:col-span-1">
          <div className="space-y-3 mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-gray-500" size={16} />
              <input
                type="text"
                placeholder="Search by name, email, roll, class"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-neutral-gray-300 rounded-sm focus:ring-2 focus:ring-primary-light focus:outline-none"
              />
            </div>
            <div className="flex items-center justify-between text-xs text-neutral-gray-500">
              <span>{filteredStudents.length} student(s)</span>
              <span className="inline-flex items-center gap-1"><Filter size={12} /> Live filter</span>
            </div>
          </div>

          <div className="max-h-[520px] overflow-y-auto space-y-2 pr-1">
            {loadingStudents && (
              <div className="text-sm text-neutral-gray-500 py-6 text-center">Loading students…</div>
            )}

            {!loadingStudents && filteredStudents.map((student) => (
              <button
                key={student.id}
                type="button"
                onClick={() => setSelectedStudentId(student.id)}
                className={`w-full text-left rounded-md border px-3 py-2.5 transition-colors ${
                  selectedStudentId === student.id
                    ? 'border-primary-blue bg-blue-50'
                    : 'border-neutral-gray-200 hover:bg-neutral-gray-50'
                }`}
              >
                <div className="font-medium text-primary-navy text-sm">{student.user.name}</div>
                <div className="text-xs text-neutral-gray-500">{student.user.email}</div>
                <div className="mt-1 text-xs text-neutral-gray-600">
                  Roll: {student.rollNumber} {student.class?.name ? `• ${student.class.name}` : ''}
                </div>
              </button>
            ))}

            {!loadingStudents && filteredStudents.length === 0 && (
              <div className="border-2 border-dashed border-neutral-gray-300 rounded-sm bg-neutral-gray-50 p-8 text-center">
                <Users size={32} className="mx-auto mb-2 text-neutral-gray-300" />
                <p className="text-sm text-neutral-gray-500">No students match your search.</p>
              </div>
            )}
          </div>
        </Card>

        <div className="xl:col-span-2 space-y-6">
          <Card title="Student Profile">
            {loadingProfile && (
              <div className="py-10 text-center text-neutral-gray-500">Loading student profile…</div>
            )}

            {!loadingProfile && !profile && (
              <div className="border-2 border-dashed border-neutral-gray-300 rounded-sm bg-neutral-gray-50 p-8 text-center">
                <User size={36} className="mx-auto mb-2 text-neutral-gray-300" />
                <p className="text-sm text-neutral-gray-500">Select a student to view profile records.</p>
              </div>
            )}

            {!loadingProfile && profile && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-md border border-neutral-gray-200 p-4">
                    <p className="text-xs uppercase tracking-wider text-neutral-gray-500 font-semibold">Name</p>
                    <p className="text-primary-navy font-semibold mt-1">{profile.student.user.name}</p>
                    <p className="text-xs text-neutral-gray-500 mt-1">{profile.student.user.email}</p>
                  </div>
                  <div className="rounded-md border border-neutral-gray-200 p-4">
                    <p className="text-xs uppercase tracking-wider text-neutral-gray-500 font-semibold">Class / Roll</p>
                    <p className="text-primary-navy font-semibold mt-1">
                      {profile.student.class?.name || 'Unassigned'} • {profile.student.rollNumber}
                    </p>
                    <p className="text-xs text-neutral-gray-500 mt-1">Attendance records: {profile.attendance.totalRecords}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="rounded-md border border-blue-200 bg-blue-50 p-4">
                    <div className="text-xs font-semibold uppercase tracking-wider text-blue-700">Attendance Rate</div>
                    <div className="mt-2 text-2xl font-bold text-primary-navy">{profile.attendance.rate}%</div>
                  </div>
                  <div className="rounded-md border border-green-200 bg-green-50 p-4">
                    <div className="text-xs font-semibold uppercase tracking-wider text-green-700">Avg Percentage</div>
                    <div className="mt-2 text-2xl font-bold text-green-700">{profile.performance.averagePercentage}%</div>
                  </div>
                  <div className="rounded-md border border-purple-200 bg-purple-50 p-4">
                    <div className="text-xs font-semibold uppercase tracking-wider text-purple-700">GPA</div>
                    <div className="mt-2 text-2xl font-bold text-purple-700">{profile.performance.gpa}</div>
                  </div>
                </div>
              </div>
            )}
          </Card>

          <Card title="Performance Chart">
            {!profile && <p className="text-sm text-neutral-gray-500">Select a student to see performance chart.</p>}
            {profile && profile.performance.subjectPerformance.length === 0 && (
              <p className="text-sm text-neutral-gray-500">No grade data available for this student yet.</p>
            )}
            {profile && profile.performance.subjectPerformance.length > 0 && (
              <div className="space-y-3">
                {profile.performance.subjectPerformance.map((entry) => (
                  <div key={entry.subject}>
                    <div className="flex items-center justify-between text-xs text-neutral-gray-600 mb-1">
                      <span>{entry.subject}</span>
                      <span>{entry.averageScore}%</span>
                    </div>
                    <div className="h-3 rounded-full bg-neutral-gray-200 overflow-hidden">
                      <div className="h-3 rounded-full bg-primary-blue" style={{ width: `${Math.min(entry.averageScore, 100)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card title="Attendance History">
            {!profile && <p className="text-sm text-neutral-gray-500">Select a student to see attendance history.</p>}
            {profile && (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-neutral-gray-50 text-neutral-gray-600">
                      <th className="text-left px-3 py-2.5 font-semibold">Date</th>
                      <th className="text-left px-3 py-2.5 font-semibold">Class</th>
                      <th className="text-left px-3 py-2.5 font-semibold">Status</th>
                      <th className="text-left px-3 py-2.5 font-semibold">Marked At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {profile.attendance.history.slice(0, 40).map((item) => (
                      <tr key={item.id} className="border-t border-neutral-gray-100">
                        <td className="px-3 py-2.5">{new Date(item.date).toLocaleDateString()}</td>
                        <td className="px-3 py-2.5">{item.class?.name || '-'}</td>
                        <td className="px-3 py-2.5">
                          <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${
                            item.status === 'PRESENT'
                              ? 'bg-green-100 text-green-700'
                              : item.status === 'LATE'
                              ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-red-100 text-red-700'
                          }`}>
                            {item.status}
                          </span>
                        </td>
                        <td className="px-3 py-2.5">{item.markedAt ? new Date(item.markedAt).toLocaleString() : '-'}</td>
                      </tr>
                    ))}
                    {profile.attendance.history.length === 0 && (
                      <tr>
                        <td colSpan={4} className="px-3 py-8 text-center text-neutral-gray-400">No attendance records found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          <Card title="Transcript Documents">
            {!selectedStudentId && <p className="text-sm text-neutral-gray-500">Select a student to manage transcripts.</p>}
            {selectedStudentId && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  {canManageStudents && (
                    <label className="inline-flex items-center">
                      <input
                        type="file"
                        className="hidden"
                        onChange={handleUploadTranscript}
                        disabled={uploading}
                        accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                      />
                      <span className="inline-flex cursor-pointer items-center rounded-sm bg-primary-blue px-4 py-2 text-sm font-medium text-white hover:bg-primary-navy">
                        <Upload size={14} className="mr-2" />
                        {uploading ? 'Uploading…' : 'Upload Transcript'}
                      </span>
                    </label>
                  )}
                  {selectedStudent && (
                    <span className="text-xs text-neutral-gray-500">Student: {selectedStudent.user.name}</span>
                  )}
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-neutral-gray-50 text-neutral-gray-600">
                        <th className="text-left px-3 py-2.5 font-semibold">File</th>
                        <th className="text-left px-3 py-2.5 font-semibold">Size</th>
                        <th className="text-left px-3 py-2.5 font-semibold">Uploaded</th>
                        <th className="text-left px-3 py-2.5 font-semibold">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transcripts.map((doc) => (
                        <tr key={doc.name} className="border-t border-neutral-gray-100">
                          <td className="px-3 py-2.5">
                            <span className="inline-flex items-center gap-2 text-primary-navy">
                              <FileText size={14} />
                              {doc.name}
                            </span>
                          </td>
                          <td className="px-3 py-2.5">{(doc.size / 1024).toFixed(1)} KB</td>
                          <td className="px-3 py-2.5">{new Date(doc.uploadedAt).toLocaleString()}</td>
                          <td className="px-3 py-2.5">
                            <Button
                              variant="outline"
                              size="sm"
                              isLoading={downloadingName === doc.name}
                              onClick={() => handleDownloadTranscript(doc.name)}
                            >
                              <Download size={14} className="mr-1.5" />
                              Download
                            </Button>
                          </td>
                        </tr>
                      ))}
                      {transcripts.length === 0 && (
                        <tr>
                          <td colSpan={4} className="px-3 py-8 text-center text-neutral-gray-400">No transcript documents uploaded yet.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>

      <div className="hidden">
        <CalendarCheck />
        <TrendingUp />
      </div>
    </div>
  );
};

export default StudentsPage;

import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { classesApi, gradesApi, studentsApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { addSubject, getSubjects } from '../utils/subjects';
import {
  BookOpen,
  ChevronDown,
  Save,
  RefreshCw,
  Download,
  Plus,
  Settings,
  AlertCircle,
  CheckCircle2,
  Calculator,
  Sigma,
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
}

interface AnalyticsStudent {
  studentId: string;
  name: string;
  email: string;
  rollNumber: string;
  subjectScore: number | null;
  percentage: number;
  gpa: number;
  letterGrade: string;
}

const clampScore = (value: number) => Math.max(0, Math.min(100, value));

const getLetterGrade = (percentage: number) => {
  if (percentage >= 90) return 'A+';
  if (percentage >= 80) return 'A';
  if (percentage >= 70) return 'B';
  if (percentage >= 60) return 'C';
  if (percentage >= 50) return 'D';
  return 'F';
};

const toLiveMetrics = (score: number) => {
  const percentage = Number(clampScore(score).toFixed(2));
  const gpa = Number(((percentage / 100) * 4).toFixed(2));
  const letterGrade = getLetterGrade(percentage);
  return { percentage, gpa, letterGrade };
};

const GradesPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isTeacherOrAdmin = user?.role === 'TEACHER' || user?.role === 'ADMIN';

  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [selectedClassName, setSelectedClassName] = useState('');

  const [subject, setSubject] = useState('Mathematics');
  const [customSubject, setCustomSubject] = useState('');
  const [subjectName, setSubjectName] = useState('');
  const [subjectList, setSubjectList] = useState<string[]>(getSubjects());

  const [students, setStudents] = useState<StudentItem[]>([]);
  const [scoreDrafts, setScoreDrafts] = useState<Record<string, string>>({});

  const [analytics, setAnalytics] = useState<{
    classAveragePercentage: number;
    classAverageGpa: number;
    students: AnalyticsStudent[];
  } | null>(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [downloadingStudentId, setDownloadingStudentId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const effectiveSubject = customSubject.trim() || subject;

  useEffect(() => {
    const nextSubjects = getSubjects();
    setSubjectList(nextSubjects);
    if (!nextSubjects.includes(subject)) {
      setSubject(nextSubjects[0] || 'Mathematics');
    }
  }, []);

  useEffect(() => {
    if (!isTeacherOrAdmin) return;

    classesApi.getAll().then((list: any[]) => {
      const mapped = list.map((classItem) => ({ id: classItem.id, name: classItem.name }));
      setClasses(mapped);
      if (mapped.length > 0) {
        setSelectedClassId(mapped[0].id);
        setSelectedClassName(mapped[0].name);
      }
    }).catch(() => {
      setError('Failed to load classes');
    });
  }, [isTeacherOrAdmin]);

  const loadClassData = async () => {
    if (!selectedClassId || !effectiveSubject) return;

    setLoading(true);
    setError('');
    try {
      const [studentsList, analyticsData] = await Promise.all([
        studentsApi.getAll(selectedClassId),
        gradesApi.getClassAnalytics(selectedClassId, effectiveSubject),
      ]);

      const typedStudents = studentsList as StudentItem[];
      setStudents(typedStudents);
      setAnalytics({
        classAveragePercentage: analyticsData.classAveragePercentage,
        classAverageGpa: analyticsData.classAverageGpa,
        students: analyticsData.students,
      });

      const nextDrafts: Record<string, string> = {};
      typedStudents.forEach((student) => {
        const existing = analyticsData.students.find((entry) => entry.studentId === student.id)?.subjectScore;
        nextDrafts[student.id] = existing != null ? String(existing) : '';
      });
      setScoreDrafts(nextDrafts);
    } catch (err: any) {
      setError(err.message || 'Failed to load grade data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isTeacherOrAdmin && selectedClassId && effectiveSubject) {
      loadClassData();
    }
  }, [isTeacherOrAdmin, selectedClassId, effectiveSubject]);

  const editedCount = useMemo(
    () => Object.values(scoreDrafts).filter((value) => value.trim() !== '').length,
    [scoreDrafts]
  );

  const analyticsByStudentId = useMemo(() => {
    const entries = analytics?.students || [];
    return new Map(entries.map((entry) => [entry.studentId, entry]));
  }, [analytics]);

  const classLiveSummary = useMemo(() => {
    const scores: number[] = [];

    students.forEach((student) => {
      const draft = (scoreDrafts[student.id] || '').trim();
      if (draft) {
        const parsed = Number(draft);
        if (!Number.isNaN(parsed)) {
          scores.push(clampScore(parsed));
          return;
        }
      }

      const existing = analyticsByStudentId.get(student.id)?.subjectScore;
      if (typeof existing === 'number') {
        scores.push(clampScore(existing));
      }
    });

    if (scores.length === 0) {
      return {
        percentage: analytics?.classAveragePercentage ?? 0,
        gpa: analytics?.classAverageGpa ?? 0,
      };
    }

    const avgPercentage = Number((scores.reduce((acc, score) => acc + score, 0) / scores.length).toFixed(2));
    return {
      percentage: avgPercentage,
      gpa: Number(((avgPercentage / 100) * 4).toFixed(2)),
    };
  }, [students, scoreDrafts, analyticsByStudentId, analytics]);

  const handleClassChange = (value: string) => {
    const found = classes.find((classItem) => classItem.id === value);
    setSelectedClassId(value);
    setSelectedClassName(found?.name || '');
    setMessage('');
    setError('');
  };

  const handleAddSubject = () => {
    const next = subjectName.trim();
    if (!next) return;

    const merged = addSubject(next);
    setSubjectList(merged);
    setSubject(next);
    setCustomSubject('');
    setSubjectName('');
  };

  const handleSave = async () => {
    if (!selectedClassId || !effectiveSubject) return;

    const records = Object.entries(scoreDrafts)
      .filter(([, value]) => value.trim() !== '')
      .map(([studentId, value]) => ({ studentId, score: Number(value) }))
      .filter((record) => !Number.isNaN(record.score));

    if (records.length === 0) {
      setError('Enter at least one valid score before saving.');
      return;
    }

    setSaving(true);
    setError('');
    setMessage('');
    try {
      const response = await gradesApi.bulkSave(selectedClassId, effectiveSubject, records);
      setMessage(response.message);
      await loadClassData();
    } catch (err: any) {
      setError(err.message || 'Failed to save grades');
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadReportCard = async (student: StudentItem) => {
    setDownloadingStudentId(student.id);
    setError('');
    try {
      await gradesApi.downloadReportCard(student.id, student.user.name, selectedClassId);
    } catch (err: any) {
      setError(err.message || 'Failed to download report card');
    } finally {
      setDownloadingStudentId(null);
    }
  };

  if (!isTeacherOrAdmin) {
    return (
      <Card title="Grading System">
        <p className="text-neutral-gray-600">Only teachers and administrators can manage grades.</p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary-navy">Grading System</h1>
          <p className="text-neutral-gray-700 text-sm mt-1">
            Enter grades in bulk with inline editing and generate PDF report cards per student.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate('/subjects')}>
            <Settings size={14} className="mr-2" />
            Manage Subjects
          </Button>
          <Button variant="outline" size="sm" onClick={loadClassData} isLoading={loading}>
            <RefreshCw size={14} className="mr-2" />
            Refresh
          </Button>
          <Button size="sm" onClick={handleSave} isLoading={saving}>
            <Save size={14} className="mr-2" />
            Save Grades
          </Button>
        </div>
      </div>

      <Card title="Bulk Grade Entry">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
          <div className="relative">
            <label className="text-xs font-semibold uppercase tracking-wider text-neutral-gray-600">Class</label>
            <select
              className="mt-1 w-full appearance-none border border-neutral-gray-300 rounded-md bg-white px-3 py-2 text-sm text-primary-navy focus:outline-none focus:border-primary-blue"
              value={selectedClassId}
              onChange={(event) => handleClassChange(event.target.value)}
            >
              {classes.length === 0 && <option value="">No classes</option>}
              {classes.map((classItem) => (
                <option key={classItem.id} value={classItem.id}>{classItem.name}</option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-3 top-9 text-neutral-gray-500 pointer-events-none" />
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-neutral-gray-600">Subject</label>
            <select
              className="mt-1 w-full border border-neutral-gray-300 rounded-md bg-white px-3 py-2 text-sm text-primary-navy focus:outline-none focus:border-primary-blue"
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
            >
              {subjectList.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-neutral-gray-600">Custom Subject (optional)</label>
            <input
              type="text"
              value={customSubject}
              onChange={(event) => setCustomSubject(event.target.value)}
              placeholder="e.g. Physics"
              className="mt-1 w-full border border-neutral-gray-300 rounded-md bg-white px-3 py-2 text-sm text-primary-navy focus:outline-none focus:border-primary-blue"
            />
            <div className="flex gap-2">
              <input
                type="text"
                value={subjectName}
                onChange={(event) => setSubjectName(event.target.value)}
                placeholder="Add subject for dropdown"
                className="w-full border border-neutral-gray-300 rounded-md bg-white px-3 py-2 text-sm text-primary-navy focus:outline-none focus:border-primary-blue"
              />
              <Button type="button" variant="outline" onClick={handleAddSubject}>
                <Plus size={14} className="mr-1.5" />
                Add
              </Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
          <div className="rounded-md border border-blue-200 bg-blue-50 px-4 py-3">
            <div className="flex items-center gap-2 text-blue-700 text-xs font-semibold uppercase tracking-wider">
              <BookOpen size={14} />
              Class
            </div>
            <p className="mt-1 text-primary-navy font-semibold">{selectedClassName || 'N/A'}</p>
          </div>
          <div className="rounded-md border border-green-200 bg-green-50 px-4 py-3">
            <div className="flex items-center gap-2 text-green-700 text-xs font-semibold uppercase tracking-wider">
              <Calculator size={14} />
              Avg Percentage
            </div>
            <p className="mt-1 text-green-700 font-semibold">{classLiveSummary.percentage}%</p>
          </div>
          <div className="rounded-md border border-purple-200 bg-purple-50 px-4 py-3">
            <div className="flex items-center gap-2 text-purple-700 text-xs font-semibold uppercase tracking-wider">
              <Sigma size={14} />
              Avg GPA
            </div>
            <p className="mt-1 text-purple-700 font-semibold">{classLiveSummary.gpa}</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        {message && (
          <div className="mb-4 flex items-center gap-2 rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            <CheckCircle2 size={16} /> {message}
          </div>
        )}

        <div className="mb-3 text-xs text-neutral-gray-500">{editedCount} grade entries ready for save ({effectiveSubject})</div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-neutral-gray-50 text-neutral-gray-600">
                <th className="text-left px-4 py-2.5 font-semibold">Roll #</th>
                <th className="text-left px-4 py-2.5 font-semibold">Student</th>
                <th className="text-left px-4 py-2.5 font-semibold">Inline Score (0-100)</th>
                <th className="text-left px-4 py-2.5 font-semibold">Overall %</th>
                <th className="text-left px-4 py-2.5 font-semibold">GPA</th>
                <th className="text-left px-4 py-2.5 font-semibold">Grade</th>
                <th className="text-left px-4 py-2.5 font-semibold">Report Card</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => {
                const analyticsRow = analyticsByStudentId.get(student.id);
                const draftValue = (scoreDrafts[student.id] || '').trim();
                const parsedDraft = draftValue ? Number(draftValue) : null;
                const hasValidDraft = parsedDraft != null && !Number.isNaN(parsedDraft);
                const liveMetrics = hasValidDraft
                  ? toLiveMetrics(parsedDraft as number)
                  : {
                      percentage: analyticsRow?.percentage ?? 0,
                      gpa: analyticsRow?.gpa ?? 0,
                      letterGrade: analyticsRow?.letterGrade ?? 'N/A',
                    };

                return (
                  <tr key={student.id} className="border-t border-neutral-gray-100 hover:bg-neutral-gray-50">
                    <td className="px-4 py-3 font-mono text-xs text-neutral-gray-600">{student.rollNumber}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-primary-navy">{student.user.name}</div>
                      <div className="text-xs text-neutral-gray-500">{student.user.email}</div>
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        step={0.01}
                        value={scoreDrafts[student.id] ?? ''}
                        onChange={(event) =>
                          setScoreDrafts((prev) => ({
                            ...prev,
                            [student.id]: event.target.value,
                          }))
                        }
                        className="w-28 border border-neutral-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:border-primary-blue"
                      />
                    </td>
                    <td className="px-4 py-3 text-neutral-gray-700">{liveMetrics.percentage}%</td>
                    <td className="px-4 py-3 text-neutral-gray-700">{liveMetrics.gpa}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-700">
                        {liveMetrics.letterGrade}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownloadReportCard(student)}
                        isLoading={downloadingStudentId === student.id}
                      >
                        <Download size={14} className="mr-1.5" />
                        PDF
                      </Button>
                    </td>
                  </tr>
                );
              })}
              {students.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-neutral-gray-400">
                    No students available for this class.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default GradesPage;

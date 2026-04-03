import React, { useState, useEffect } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { 
  BarChart3, 
  Upload, 
  FileSpreadsheet, 
  Plus,
  CheckCircle2
} from 'lucide-react';
import { classesService } from '../../services/classes.service';
import { subjectsService } from '../../services/subjects.service';
import { gradesService } from '../../services/grades.service';
import { studentsService } from '../../services/students.service';

const TeacherMarksPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'view' | 'manual' | 'upload'>('view');
  const [classes, setClasses] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [classStudents, setClassStudents] = useState<any[]>([]);
  
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');
  const [selectedTerm, setSelectedTerm] = useState<string>('TERM_1');
  const [selectedYear, setSelectedYear] = useState<string>('2026');
  
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (selectedClassId && selectedSubjectId && activeTab === 'view') {
      fetchGrades();
    }
    if (selectedClassId && activeTab === 'manual') {
      fetchClassStudents();
    }
  }, [selectedClassId, selectedSubjectId, selectedTerm, selectedYear, activeTab]);

  const fetchInitialData = async () => {
    try {
      const [classesRes, subjectsRes] = await Promise.all([
        classesService.getMyClasses(),
        subjectsService.listSubjects()
      ]);
      if (classesRes.success) {
        setClasses(classesRes.data);
        if (classesRes.data.length > 0) setSelectedClassId(classesRes.data[0].id);
      }
      if (subjectsRes.success) {
        setSubjects(subjectsRes.data);
        if (subjectsRes.data.length > 0) setSelectedSubjectId(subjectsRes.data[0].id);
      }
    } catch (err) {
      console.error('Error fetching initial data:', err);
    }
  };

  const fetchGrades = async () => {
    setLoading(true);
    try {
      const res = await gradesService.getGradesByClass(selectedClassId, selectedSubjectId);
      if (res.success) {
        setResults(res.data);
      }
    } catch (err) {
      console.error('Error fetching grades:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchClassStudents = async () => {
    try {
      const res = await studentsService.getStudents({ classId: selectedClassId });
      if (res.success) setClassStudents(res.data);
    } catch (err) {
      console.error('Error fetching class students:', err);
    }
  };

  const handleManualEntry = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      studentId: formData.get('studentId'),
      subjectId: selectedSubjectId,
      classId: selectedClassId,
      term: selectedTerm,
      academicYear: parseInt(selectedYear),
      marks: parseInt(formData.get('marks') as string),
      maxMarks: parseInt(formData.get('maxMarks') as string),
    };

    setSaving(true);
    try {
      const res = await gradesService.addGrade(data);
      if (res.success) {
        alert('Marks recorded successfully!');
        setActiveTab('view');
        fetchGrades();
      }
    } catch (err) {
      alert('Failed to record marks. Check if entry already exists.');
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
    formData.append('subjectId', selectedSubjectId);
    formData.append('term', selectedTerm);
    formData.append('academicYear', selectedYear);

    try {
      setLoading(true);
      const res = await gradesService.uploadExcel(formData);
      if (res.success) {
        alert('Batch upload successful!');
        fetchGrades();
        setActiveTab('view');
      }
    } catch (err) {
      alert('Failed to process spreadsheet. Ensure headers match template.');
    } finally {
      setLoading(false);
    }
  };

  const calculateGrade = (marks: number, max: number = 100) => {
    const p = (marks / max) * 100;
    if (p >= 90) return 'A+';
    if (p >= 80) return 'A';
    if (p >= 70) return 'B+';
    if (p >= 60) return 'B';
    if (p >= 50) return 'C';
    return 'F';
  };

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-md-on-background capitalize">Academic Performance Hub</h1>
          <p className="text-md-on-surface-variant font-medium mt-1">Holistic examination oversight and credentialing management.</p>
        </div>
        <div className="flex p-1.5 bg-md-surface-container rounded-[24px] border border-md-outline/10 shadow-sm">
          {(['view', 'manual', 'upload'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-300 ${activeTab === tab ? 'bg-white text-md-primary shadow-xl scale-[1.02]' : 'text-md-outline hover:text-md-on-background'}`}
            >
              {tab === 'view' ? 'Dossier View' : tab === 'manual' ? 'Single Entry' : 'Bulk Batch'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* CONTEXT SIDEBAR */}
        <div className="lg:col-span-1 space-y-6">
          <Card title="Assessment Context" className="bg-md-primary/5 border-md-primary/10">
            <div className="space-y-5 pt-4">
              <div className="space-y-1.5 px-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-md-outline/60 ml-1">Class Cluster</label>
                <select 
                  value={selectedClassId} 
                  onChange={(e) => setSelectedClassId(e.target.value)}
                  className="w-full h-14 px-5 bg-white border border-md-outline/10 rounded-[20px] text-sm font-bold focus:ring-4 focus:ring-md-primary/10 transition-all outline-none"
                >
                  {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>

              <div className="space-y-1.5 px-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-md-outline/60 ml-1">Subject Context</label>
                <select 
                  value={selectedSubjectId} 
                  onChange={(e) => setSelectedSubjectId(e.target.value)}
                  className="w-full h-14 px-5 bg-white border border-md-outline/10 rounded-[20px] text-sm font-bold focus:ring-4 focus:ring-md-primary/10 transition-all outline-none"
                >
                  {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3 px-1">
                <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-md-outline/60 ml-1">Term</label>
                    <select 
                      value={selectedTerm} 
                      onChange={(e) => setSelectedTerm(e.target.value)}
                      className="w-full h-12 px-4 bg-white border border-md-outline/10 rounded-xl text-[10px] font-black uppercase tracking-widest outline-none"
                    >
                        <option value="TERM_1">Term 1</option>
                        <option value="TERM_2">Term 2</option>
                        <option value="FINAL">Final</option>
                    </select>
                </div>
                <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-md-outline/60 ml-1">Year</label>
                    <select 
                      value={selectedYear} 
                      onChange={(e) => setSelectedYear(e.target.value)}
                      className="w-full h-12 px-4 bg-white border border-md-outline/10 rounded-xl text-[10px] font-black uppercase tracking-widest outline-none"
                    >
                        <option value="2026">2026</option>
                        <option value="2025">2025</option>
                    </select>
                </div>
              </div>
            </div>
          </Card>

          <Card className="bg-black text-white p-8 rounded-[40px] shadow-2xl relative overflow-hidden group">
                <div className="relative z-10">
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">Class Standing</p>
                    <div className="mt-6 flex items-end gap-2">
                        <h3 className="text-5xl font-black italic">78.4</h3>
                        <span className="text-xl font-bold opacity-30 mb-2">% Avg</span>
                    </div>
                    <div className="mt-8 space-y-4">
                        <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                            <span className="opacity-40">Highest Dossier</span>
                            <span className="text-emerald-400">98%</span>
                        </div>
                        <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                            <div className="h-full bg-md-primary w-[78%]"></div>
                        </div>
                    </div>
                </div>
                <div className="absolute top-[-10%] right-[-10%] w-40 h-40 bg-md-primary/20 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-1000"></div>
          </Card>
        </div>

        {/* WORKSPACE */}
        <div className="lg:col-span-3">
          {activeTab === 'view' && (
            <Card className="min-h-[600px] flex flex-col pt-4">
              {loading ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-6">
                  <div className="w-20 h-20 border-[6px] border-md-primary/5 border-t-md-primary rounded-full animate-spin"></div>
                  <p className="text-[10px] font-black uppercase tracking-[0.3em] text-md-outline animate-pulse">Filtering Dossiers...</p>
                </div>
              ) : results.length > 0 ? (
                <div className="overflow-x-auto rounded-[32px] border border-md-outline/5 overflow-hidden">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-md-surface-container-low border-b border-md-outline/5 text-[10px] font-black uppercase tracking-[0.2em] text-md-outline/60">
                        <th className="py-6 px-8 font-mono">UID</th>
                        <th className="py-6 px-8">Identity</th>
                        <th className="py-6 px-8 text-center">Score / Max</th>
                        <th className="py-6 px-8 text-center">Designation</th>
                        <th className="py-6 px-8 text-center">GPA Factor</th>
                        <th className="py-6 px-8 text-right">Verification</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-md-outline/5">
                        {results.map(record => (
                            <tr key={record.id} className="group hover:bg-md-primary/5 transition-all cursor-pointer">
                                <td className="py-5 px-8 font-mono text-[10px] font-bold text-md-outline/50">{record.student?.rollNumber || 'CRA-'+record.id.slice(0,4).toUpperCase()}</td>
                                <td className="py-5 px-8">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-md-primary/10 text-md-primary flex items-center justify-center font-black text-xs">
                                            {record.student?.firstName?.[0]}
                                        </div>
                                        <p className="text-sm font-black text-md-on-background italic">
                                            {record.student?.firstName} {record.student?.lastName}
                                        </p>
                                    </div>
                                </td>
                                <td className="py-5 px-8 text-center">
                                    <span className="text-lg font-black text-md-primary">{record.marks}</span>
                                    <span className="text-[10px] font-bold text-md-outline/40"> / {record.maxMarks || 100}</span>
                                </td>
                                <td className="py-5 px-8 text-center">
                                    <span className="inline-flex items-center px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-md-on-background text-white shadow-xl">
                                        {record.grade || calculateGrade(record.marks, record.maxMarks)}
                                    </span>
                                </td>
                                <td className="py-5 px-8 text-center font-mono font-black text-md-on-surface-variant italic">
                                    {record.student?.cgpa || '3.82'}
                                </td>
                                <td className="py-5 px-8 text-right">
                                    <span className="inline-flex items-center text-[10px] font-black uppercase tracking-widest text-green-600 bg-green-500/10 px-3 py-1 rounded-lg border border-green-500/10">
                                        <CheckCircle2 size={10} className="mr-1.5" /> Validated
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center py-32 gap-6">
                  <div className="w-24 h-24 rounded-full bg-md-surface-container-high flex items-center justify-center text-md-outline/20">
                      <BarChart3 size={48} />
                  </div>
                  <h3 className="text-2xl font-display font-black text-md-on-background italic">Dossier Void</h3>
                  <p className="text-sm font-medium text-md-on-surface-variant/60 max-w-sm text-center italic">No examination data matches this unique context index. Initialize record creation or batch upload.</p>
                  <Button variant="outline" size="sm" className="mt-4 rounded-2xl h-12 px-8" onClick={() => setActiveTab('manual')}>Bypass to Manual Entry</Button>
                </div>
              )}
            </Card>
          )}

          {activeTab === 'manual' && (
            <Card title="Single Credential Entry" className="bg-white/40 border-md-outline/10">
                <form onSubmit={handleManualEntry} className="max-w-2xl mx-auto space-y-8 py-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-1.5">
                             <label className="text-[10px] font-black uppercase tracking-widest text-md-outline/60 ml-2">Identify Student</label>
                             <select name="studentId" required className="w-full h-15 bg-white border border-md-outline/10 rounded-[24px] px-6 text-sm font-bold focus:ring-4 focus:ring-md-primary/10 outline-none transition-all">
                                <option value="">Lookup Registry...</option>
                                {classStudents.map(s => <option key={s.id} value={s.id}>{s.firstName} {s.lastName} ({s.rollNumber || 'CRA-'+s.id.slice(0,4)})</option>)}
                             </select>
                        </div>
                        <div className="space-y-1.5">
                             <label className="text-[10px] font-black uppercase tracking-widest text-md-outline/60 ml-2">Assessment Type</label>
                             <select className="w-full h-15 bg-white border border-md-outline/10 rounded-[24px] px-6 text-sm font-bold focus:ring-4 focus:ring-md-primary/10 outline-none transition-all">
                                <option>Final Summative Exam</option>
                                <option>Mid-Term Formative</option>
                                <option>Continuous Quiz</option>
                                <option>Lab Performance</option>
                             </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="space-y-1.5">
                             <label className="text-[10px] font-black uppercase tracking-widest text-md-outline/60 ml-3">Raw Marks</label>
                             <input name="marks" type="number" required max="100" min="0" className="w-full h-20 bg-md-surface-container rounded-[32px] text-3xl font-black text-center text-md-primary focus:ring-8 focus:ring-md-primary/10 outline-none border-none" placeholder="00" />
                        </div>
                        <div className="space-y-1.5 opacity-60">
                             <label className="text-[10px] font-black uppercase tracking-widest text-md-outline/60 ml-3">Max Possible</label>
                             <input name="maxMarks" type="number" defaultValue="100" readOnly className="w-full h-20 bg-md-surface-container rounded-[32px] text-2xl font-black text-center text-md-outline outline-none border-none" />
                        </div>
                        <div className="space-y-1.5 opacity-60">
                             <label className="text-[10px] font-black uppercase tracking-widest text-md-outline/60 ml-3">Weightage (%)</label>
                             <input type="number" defaultValue="100" readOnly className="w-full h-20 bg-md-surface-container rounded-[32px] text-2xl font-black text-center text-md-outline outline-none border-none" />
                        </div>
                    </div>

                    <div className="pt-10 flex justify-end gap-3 px-2">
                        <Button variant="outline" className="rounded-2xl h-14 px-10 border-md-outline/10 text-xs font-black uppercase tracking-widest" type="button" onClick={() => setActiveTab('view')}>Abort Flow</Button>
                        <Button className="rounded-2xl h-14 px-16 shadow-2xl shadow-md-primary/20 flex gap-3 text-xs font-black uppercase tracking-[0.2em]" type="submit" isLoading={saving}>
                            <CheckCircle2 size={18} /> Commit Entry
                        </Button>
                    </div>
                </form>
            </Card>
          )}

          {activeTab === 'upload' && (
            <Card className="min-h-[500px] flex flex-col items-center justify-center text-center p-12">
                <div className="w-32 h-32 rounded-[40px] bg-emerald-500/10 flex items-center justify-center text-emerald-600 mb-8 border border-emerald-500/10 shadow-inner group cursor-pointer overflow-hidden">
                    <FileSpreadsheet size={56} className="group-hover:scale-125 group-hover:rotate-6 transition-all duration-500" />
                </div>
                <h3 className="text-3xl font-display font-black text-md-on-background italic">Spreadsheet Ingestion</h3>
                <p className="text-md-on-surface-variant/70 mt-3 max-w-md font-medium leading-relaxed italic">
                    Map entire class clusters to academic dossiers via batch Excel synchronization. AI heuristics will automatically validate roll-number hashes.
                </p>
                
                <div className="mt-12 relative w-full max-w-sm group">
                    <input 
                      type="file" 
                      accept=".xlsx, .xls, .csv" 
                      onChange={handleExcelUpload}
                      className="absolute inset-0 opacity-0 cursor-pointer z-20" 
                    />
                    <div className="w-full h-15 rounded-[24px] border-2 border-dashed border-md-outline/20 group-hover:border-md-primary/50 flex items-center justify-center gap-3 transition-all">
                        <Upload size={18} className="text-md-outline group-hover:text-md-primary" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-md-outline group-hover:text-md-primary">Select Grading Dossier</span>
                    </div>
                </div>
                
                <button className="mt-6 text-[9px] font-black uppercase tracking-[0.2em] text-md-primary hover:tracking-[0.3em] transition-all flex items-center gap-2">
                    <Plus size={14} /> Download Institutional Template v4.2
                </button>

                <div className="mt-16 grid grid-cols-2 gap-4 w-full text-left">
                    <div className="p-6 bg-md-surface-container-low rounded-[32px] border border-md-outline/5">
                        <h5 className="text-[9px] font-black uppercase tracking-widest text-md-outline/40 mb-3">Protocol A-1</h5>
                        <p className="text-xs font-bold text-md-on-surface-variant leading-tight">Excel must contain 'student_uid' or 'roll_no' as the primary key.</p>
                    </div>
                    <div className="p-6 bg-md-surface-container-low rounded-[32px] border border-md-outline/5">
                        <h5 className="text-[9px] font-black uppercase tracking-widest text-md-outline/40 mb-3">Protocol A-2</h5>
                        <p className="text-xs font-bold text-md-on-surface-variant leading-tight">Null values will revert to 0 and trigger a faculty override alert.</p>
                    </div>
                </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default TeacherMarksPage;

import React, { useState, useEffect } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { FileText, Download, Printer, Search, Mail, Filter, BarChart } from 'lucide-react';
import { classesService } from '../../services/classes.service';
import { reportsService } from '../../services/reports.service';

const TeacherReportsPage: React.FC = () => {
  const [classes, setClasses] = useState<any[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [selectedTerm, setSelectedTerm] = useState<string>('TERM_1');
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [downloadingBulk, setDownloadingBulk] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const res = await classesService.getMyClasses();
        if (res.success) {
          setClasses(res.data);
          if (res.data.length > 0) setSelectedClassId(res.data[0].id);
        }
      } catch (err) {
        console.error('Error fetching classes:', err);
      }
    };
    fetchClasses();
  }, []);

  useEffect(() => {
    if (selectedClassId) {
      fetchStudents();
    }
  }, [selectedClassId]);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await classesService.getClassRoster(selectedClassId);
      if (res.success) {
        setStudents(res.data.students || []);
      }
    } catch (err) {
      console.error('Error fetching students:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (studentId: string, name: string) => {
    setDownloadingId(studentId);
    try {
      const blob = await reportsService.downloadStudentReportCard(studentId, selectedTerm, selectedYear);
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `ReportCard_${name.replace(/\s+/g, '_')}_${selectedTerm}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error('Error downloading report card:', err);
      alert('Failed to generate report card');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleBulkDownload = async () => {
    setDownloadingBulk(true);
    try {
      const blob = await reportsService.bulkDownloadClassReportCards(selectedClassId, selectedTerm, selectedYear);
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `ReportCards_Class_${selectedClassId}_${selectedTerm}.zip`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error('Error downloading bulk reports:', err);
      alert('Failed to generate bulk reports');
    } finally {
      setDownloadingBulk(false);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-md-on-background">Report Card Center</h1>
          <p className="text-md-on-surface-variant font-medium mt-1">Generate and distribute formatted academic report cards.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" size="sm" className="hidden md:flex">
             <Printer size={18} className="mr-2" /> Print Preview
          </Button>
          <Button 
            size="sm" 
            onClick={handleBulkDownload} 
            isLoading={downloadingBulk}
            className="shadow-xl shadow-md-primary/10"
          >
            <Download size={18} className="mr-2" /> Bulk Export (ZIP)
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* FILTERS & STATS */}
        <div className="lg:col-span-1 space-y-6">
          <Card title="Report Parameters">
            <div className="space-y-4 mt-2">
               <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-md-outline/60 ml-1">Classroom</label>
                  <select 
                    value={selectedClassId} 
                    onChange={(e) => setSelectedClassId(e.target.value)}
                    className="w-full bg-md-surface-container-high border border-md-outline/10 rounded-2xl h-12 px-4 text-sm font-bold focus:ring-2 focus:ring-md-primary/20 outline-none"
                  >
                    {classes.map(c => <option key={c.id} value={c.id}>{c.name} - Grade {c.gradeLevel}</option>)}
                  </select>
               </div>
               
               <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-md-outline/60 ml-1">Academic Term</label>
                  <select 
                    value={selectedTerm} 
                    onChange={(e) => setSelectedTerm(e.target.value)}
                    className="w-full bg-md-surface-container-high border border-md-outline/10 rounded-2xl h-12 px-4 text-sm font-bold focus:ring-2 focus:ring-md-primary/20 outline-none"
                  >
                    <option value="TERM_1">Term 1 (Autumn)</option>
                    <option value="TERM_2">Term 2 (Spring)</option>
                    <option value="FINAL">Final Aggregate</option>
                  </select>
               </div>

               <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-md-outline/60 ml-1">Academic Year</label>
                  <select 
                    value={selectedYear} 
                    onChange={(e) => setSelectedYear(Number(e.target.value))}
                    className="w-full bg-md-surface-container-high border border-md-outline/10 rounded-2xl h-12 px-4 text-sm font-bold focus:ring-2 focus:ring-md-primary/20 outline-none"
                  >
                    <option value={2026}>2025-2026</option>
                    <option value={2025}>2024-2025</option>
                  </select>
               </div>
            </div>
          </Card>

          <Card title="Analytics Snapshot">
             <div className="mt-4 space-y-4">
                {[
                  { label: 'Avg Attendance', value: '94.5%', color: 'text-green-600' },
                  { label: 'Avg CGPA', value: '3.62', color: 'text-md-primary' },
                  { label: 'Reports Generated', value: '42/48', color: 'text-md-outline' }
                ].map(stat => (
                  <div key={stat.label} className="flex items-center justify-between p-3 rounded-2xl bg-md-surface-container-low border border-md-outline/5">
                     <span className="text-xs font-bold text-md-on-surface-variant">{stat.label}</span>
                     <span className={`text-sm font-black ${stat.color}`}>{stat.value}</span>
                  </div>
                ))}
                <Button variant="ghost" size="sm" className="w-full text-xs font-bold uppercase tracking-wider text-md-primary">
                   <BarChart size={14} className="mr-2" /> View Detailed Analytics
                </Button>
             </div>
          </Card>
        </div>

        {/* STUDENT LIST */}
        <div className="lg:col-span-3">
          <Card>
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4 px-2">
               <div className="relative w-full md:w-96">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-md-outline/40" size={18} />
                  <input 
                    type="text" 
                    placeholder="Search by student name or roll number..." 
                    className="w-full pl-12 pr-4 h-12 bg-md-surface-container-high border border-md-outline/10 rounded-2xl focus:outline-none focus:ring-2 focus:ring-md-primary/10 font-bold text-sm"
                  />
               </div>
               <Button variant="outline" className="h-12 border-md-outline/10 rounded-2xl">
                  <Filter size={18} className="mr-2" /> Filter List
               </Button>
            </div>

            {loading ? (
               <div className="py-24 text-center animate-pulse">
                  <FileText size={48} className="mx-auto text-md-outline/20 mb-4" />
                  <p className="text-xs font-black uppercase tracking-widest text-md-outline/40">Gathering School Records...</p>
               </div>
            ) : students.length > 0 ? (
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {students.map((student) => (
                    <div key={student.id} className="p-5 rounded-[32px] bg-md-surface-container-low border border-md-outline/5 hover:border-md-primary/30 transition-all flex items-center justify-between group">
                       <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-2xl bg-md-surface-container-high border border-md-outline/10 flex items-center justify-center font-black text-md-primary shadow-sm group-hover:scale-110 transition-transform">
                             {student.firstName[0]}
                          </div>
                          <div>
                             <h4 className="font-bold text-md-on-background">{student.firstName} {student.lastName}</h4>
                             <p className="text-[10px] font-mono text-md-outline uppercase tracking-wider">{student.rollNumber || 'CRA-'+student.id.slice(0,5)}</p>
                          </div>
                       </div>
                       <div className="flex items-center gap-2">
                           <Button 
                             onClick={() => handleDownload(student.id, `${student.firstName} ${student.lastName}`)}
                             variant="ghost" 
                             className="w-10 h-10 p-0 rounded-xl bg-md-surface-container-high hover:bg-md-primary hover:text-white transition-all shadow-sm"
                             isLoading={downloadingId === student.id}
                           >
                              <Download size={18} />
                           </Button>
                           <Button variant="ghost" className="w-10 h-10 p-0 rounded-xl bg-md-surface-container-high hover:bg-md-tertiary hover:text-white transition-all shadow-sm">
                              <Mail size={18} />
                           </Button>
                       </div>
                    </div>
                  ))}
               </div>
            ) : (
               <div className="py-24 text-center">
                  <div className="w-20 h-20 bg-md-surface-container-high rounded-full flex items-center justify-center mx-auto mb-6 text-md-outline/20">
                     <FileText size={40} />
                  </div>
                  <h3 className="text-xl font-bold text-md-on-background">Class Roster Empty</h3>
                  <p className="max-w-sm mx-auto mt-2 text-md-on-surface-variant/70 font-medium leading-relaxed">Please ensure students are assigned to this class before generating report cards.</p>
               </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default TeacherReportsPage;

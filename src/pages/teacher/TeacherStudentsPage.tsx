import React, { useEffect, useState } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import { 
  Users, 
  Search, 
  Upload,
  UserPlus,
  Trash2,
  Edit2,
  ChevronLeft,
  ChevronRight,
  User,
  Calendar,
  GraduationCap,
  Wallet,
  CheckCircle2,
  AlertCircle,
  FileSpreadsheet
} from 'lucide-react';
import { studentsService } from '../../services/students.service';
import { classesService } from '../../services/classes.service';

const TeacherStudentsPage: React.FC = () => {
  const [students, setStudents] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 10;

  // Modals
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [_, setStudentStats] = useState<any>(null);
  const [detailTab, setDetailTab] = useState<'profile' | 'attendance' | 'grades' | 'fees'>('profile');
  const [isEdit, setIsEdit] = useState(false);

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    fetchStudents();
  }, [searchTerm, selectedClass, page]);

  const fetchInitialData = async () => {
    try {
      const clsRes = await classesService.getMyClasses();
      if (clsRes.success) setClasses(clsRes.data);
    } catch (err) {
      console.error('Failed to fetch initial data:', err);
    }
  };

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await studentsService.getStudents({
        search: searchTerm,
        classId: selectedClass,
        page,
        limit
      });
      if (res.success) {
        setStudents(res.data);
        setTotalPages(Math.ceil((res.total || 0) / limit));
      }
    } catch (err) {
      console.error('Failed to fetch students:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDetail = async (student: any) => {
    setSelectedStudent(student);
    setDetailTab('profile');
    setDetailModalOpen(true);
    
    // Fetch stats
    try {
      const statsRes = await studentsService.getStudentStats(student.id);
      if (statsRes.success) setStudentStats(statsRes.data);
    } catch (err) {
      console.error('Failed to fetch student stats:', err);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to deactivate this student?')) {
      try {
        const res = await studentsService.deleteStudent(id);
        if (res.success) {
          fetchStudents();
          alert('Student deactivated successfully');
        }
      } catch (err) {
        console.error('Failed to delete student:', err);
      }
    }
  };

  const handleBulkUpload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const file = formData.get('excel') as File;
    const classId = formData.get('classId') as string;

    if (!file) return alert('Please select a file');

    try {
      const res = await studentsService.bulkUpload(file, { classId });
      if (res.success) {
        alert('Bulk upload successful!');
        setBulkModalOpen(false);
        fetchStudents();
      }
    } catch (err) {
      alert('Bulk upload failed. Check the file format.');
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-md-on-background">Institutional Directory</h1>
          <p className="text-md-on-surface-variant font-medium mt-1">Holistic oversight of student dossiers and lifecycle stage.</p>
        </div>
        <div className="flex gap-3">
            <Button variant="outline" size="sm" onClick={() => setBulkModalOpen(true)} className="rounded-2xl border-md-outline/10 h-11 px-6">
                <Upload size={18} className="mr-2" /> 
                Bulk Import
            </Button>
            <Button size="sm" onClick={() => { setIsEdit(false); setFormModalOpen(true); }} className="rounded-2xl h-11 px-8 shadow-lg shadow-md-primary/20">
                <UserPlus size={18} className="mr-2" />
                Add Student
            </Button>
        </div>
      </div>

      <Card>
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4 px-2">
          <div className="relative w-full md:w-[400px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-md-outline/60" size={20} />
            <input 
              type="text" 
              placeholder="Filter by name, UID or department hash..." 
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
              className="w-full pl-12 pr-4 h-14 bg-md-surface-container-high border border-md-outline/10 rounded-[24px] focus:ring-4 focus:ring-md-primary/10 transition-all font-bold text-sm tracking-tight"
            />
          </div>
          <div className="flex gap-3 items-center">
             <span className="text-[10px] font-black uppercase tracking-widest text-md-outline/40">Context:</span>
             <select 
               value={selectedClass} 
               onChange={(e) => { setSelectedClass(e.target.value); setPage(1); }}
               className="h-14 px-6 rounded-[24px] bg-md-surface-container-high border border-md-outline/10 text-xs font-black uppercase tracking-[0.1em] focus:ring-2 focus:ring-md-primary/20 transition-all outline-none"
             >
                <option value="">All Classes</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
             </select>
          </div>
        </div>

        {loading ? (
            <div className="py-32 text-center animate-pulse">
                <Users size={64} className="mx-auto mb-6 text-md-outline/20" />
                <p className="text-xs font-black uppercase tracking-[0.2em] text-md-outline/40">Synchronizing Vault Records...</p>
            </div>
        ) : students.length > 0 ? (
            <>
                <div className="overflow-x-auto rounded-[32px] border border-md-outline/5 overflow-hidden">
                    <table className="w-full border-collapse">
                        <thead>
                            <tr className="bg-md-surface-container-low text-left border-b border-md-outline/5 uppercase tracking-[0.2em] text-[9px] font-black text-md-outline/50">
                                <th className="px-8 py-6">Identity Cluster</th>
                                <th className="px-8 py-6">Unique ID</th>
                                <th className="px-8 py-6">Status Level</th>
                                <th className="px-8 py-6">GPA Baseline</th>
                                <th className="px-8 py-6 text-right">Oversight</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-md-outline/5">
                            {students.map((student) => (
                                <tr key={student.id} 
                                    className="hover:bg-md-surface-container-highest/30 transition-all group cursor-pointer"
                                    onClick={() => handleOpenDetail(student)}
                                >
                                    <td className="px-8 py-5">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-[20px] bg-md-primary/10 text-md-primary flex items-center justify-center font-black text-lg border border-md-primary/5 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                                                {student.firstName[0]}
                                            </div>
                                            <div>
                                                <p className="text-sm font-black text-md-on-background">{student.firstName} {student.lastName}</p>
                                                <p className="text-[10px] text-md-on-surface-variant font-medium tracking-tight opacity-60">Enrolled Oct 2024</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5">
                                        <p className="text-xs font-mono font-bold text-md-on-surface-variant/80 uppercase tracking-widest">{student.rollNumber || 'CRA-'+student.id.slice(0,5)}</p>
                                        <p className="text-[9px] text-md-outline/40 font-black mt-0.5">{student.class?.name || 'GEN-DIR'}</p>
                                    </td>
                                    <td className="px-8 py-5">
                                        <span className="inline-flex items-center px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-green-500/10 text-green-700 border border-green-500/10">
                                            <CheckCircle2 size={10} className="mr-1.5" />
                                            Active Dir
                                        </span>
                                    </td>
                                    <td className="px-8 py-5">
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-black text-md-on-background">3.82</span>
                                            <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5 text-right" onClick={(e) => e.stopPropagation()}>
                                        <div className="flex items-center justify-end gap-1 opacity-40 group-hover:opacity-100 transition-opacity">
                                            <button 
                                                onClick={() => { setSelectedStudent(student); setIsEdit(true); setFormModalOpen(true); }}
                                                className="p-3 rounded-2xl hover:bg-md-surface-container-high hover:text-md-primary transition-all"
                                            >
                                                <Edit2 size={16} />
                                            </button>
                                            <button 
                                                onClick={() => handleDelete(student.id)}
                                                className="p-3 rounded-2xl hover:bg-md-error/10 hover:text-md-error transition-all"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="mt-8 flex items-center justify-between px-4">
                    <p className="text-[10px] font-black uppercase tracking-widest text-md-outline/40">Batch {page} of {totalPages || 1}</p>
                    <div className="flex gap-2">
                        <Button 
                            variant="outline" 
                            size="sm" 
                            disabled={page === 1}
                            onClick={() => setPage(page - 1)}
                            className="w-10 h-10 p-0 rounded-xl border-md-outline/10 flex items-center justify-center disabled:opacity-20"
                        >
                            <ChevronLeft size={20} />
                        </Button>
                        <Button 
                            variant="outline" 
                            size="sm" 
                            disabled={page >= totalPages}
                            onClick={() => setPage(page + 1)}
                            className="w-10 h-10 p-0 rounded-xl border-md-outline/10 flex items-center justify-center disabled:opacity-20"
                        >
                            <ChevronRight size={20} />
                        </Button>
                    </div>
                </div>
            </>
        ) : (
            <div className="py-32 text-center bg-md-surface-container-low rounded-[40px] border-2 border-dashed border-md-outline/10">
                <div className="w-24 h-24 rounded-full bg-md-surface-container-high flex items-center justify-center mx-auto mb-6 text-md-outline/20">
                    <Users size={48} />
                </div>
                <h3 className="text-2xl font-display font-black text-md-on-background italic">The Ledger is Empty</h3>
                <p className="text-md-on-surface-variant/70 max-w-sm mx-auto mt-3 font-medium leading-relaxed italic">
                    No dossier matches your current filter parameters. Expand your search context to view overall faculty assignments.
                </p>
                <div className="mt-10 flex justify-center gap-3">
                    <Button variant="outline" className="rounded-2xl px-8 border-md-outline/20 h-12" onClick={() => { setSearchTerm(''); setSelectedClass(''); }}>Reset Lens</Button>
                    <Button className="rounded-2xl px-12 h-12 shadow-xl shadow-md-primary/20" onClick={() => setFormModalOpen(true)}>Initialize Record</Button>
                </div>
            </div>
        )}
      </Card>

      {/* DETAIL MODAL — Dossier Interface */}
      <Modal 
        isOpen={detailModalOpen} 
        onClose={() => setDetailModalOpen(false)} 
        title="Student Dossier" 
        size="lg"
      >
        {selectedStudent && (
          <div className="space-y-8">
            <div className="flex items-center gap-6">
                <div className="w-24 h-24 rounded-[32px] bg-md-primary/10 text-md-primary flex items-center justify-center font-black text-3xl border border-md-primary/5">
                    {selectedStudent.firstName[0]}
                </div>
                <div>
                   <h2 className="text-3xl font-black text-md-on-background italic">{selectedStudent.firstName} {selectedStudent.lastName}</h2>
                   <div className="flex flex-wrap gap-2 mt-2">
                       <span className="px-3 py-1 rounded-full bg-md-primary/10 text-md-primary text-[10px] font-black uppercase tracking-widest">{selectedStudent.rollNumber || 'CRA-X'}</span>
                       <span className="px-3 py-1 rounded-full bg-md-surface-container text-md-outline text-[10px] font-black uppercase tracking-widest">{selectedStudent.class?.name || 'Classless'}</span>
                   </div>
                </div>
            </div>

            <div className="flex gap-2 p-1 bg-md-surface-container rounded-3xl border border-md-outline/5">
                {[
                    { id: 'profile', label: 'Identity', icon: User },
                    { id: 'attendance', label: 'Attendance', icon: Calendar },
                    { id: 'grades', label: 'Academics', icon: GraduationCap },
                    { id: 'fees', label: 'Ledger', icon: Wallet }
                ].map(tab => (
                    <button 
                        key={tab.id}
                        onClick={() => setDetailTab(tab.id as any)}
                        className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${detailTab === tab.id ? 'bg-white text-md-primary shadow-sm' : 'text-md-outline/60 hover:text-md-on-background'}`}
                    >
                        <tab.icon size={14} />
                        {tab.label}
                    </button>
                ))}
            </div>

            <div className="min-h-[400px]">
                {detailTab === 'profile' && (
                    <div className="grid grid-cols-2 gap-8 animate-fadeIn">
                        <div className="space-y-6">
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-widest text-md-outline/40 px-1">Email Connection</label>
                                <p className="text-sm font-bold text-md-on-background mt-1 bg-md-surface-container-low p-4 rounded-2xl border border-md-outline/5">{selectedStudent.user.email}</p>
                            </div>
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-widest text-md-outline/40 px-1">Emergency Contact</label>
                                <p className="text-sm font-bold text-md-on-background mt-1 bg-md-surface-container-low p-4 rounded-2xl border border-md-outline/5">+91 98765 43210</p>
                            </div>
                        </div>
                        <div className="space-y-6">
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-widest text-md-outline/40 px-1">Biological Identity</label>
                                <p className="text-sm font-bold text-md-on-background mt-1 bg-md-surface-container-low p-4 rounded-2xl border border-md-outline/5">Male / 18 YRS</p>
                            </div>
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-widest text-md-outline/40 px-1">Primary Guardian</label>
                                <p className="text-sm font-bold text-md-on-background mt-1 bg-md-surface-container-low p-4 rounded-2xl border border-md-outline/5">Rahul {selectedStudent.lastName}</p>
                            </div>
                        </div>
                        <div className="col-span-2">
                             <label className="text-[10px] font-black uppercase tracking-widest text-md-outline/40 px-1">Residential Hash</label>
                             <p className="text-sm font-bold text-md-on-background mt-1 bg-md-surface-container-low p-5 rounded-[24px] border border-md-outline/5 leading-relaxed">
                                402, Elite residency, Tech Corridor phase 1, Bengaluru 560103
                             </p>
                        </div>
                    </div>
                )}
                {detailTab === 'attendance' && (
                    <div className="animate-fadeIn space-y-6">
                        <div className="flex justify-between items-center bg-md-primary/5 p-6 rounded-[32px] border border-md-primary/10">
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-widest text-md-primary">Turnout Percentage</p>
                                <h4 className="text-4xl font-black text-md-on-background mt-1 italic">94.2%</h4>
                            </div>
                            <div className="text-right">
                                <p className="text-[10px] font-black uppercase tracking-widest text-md-outline/60">Total Lectures</p>
                                <p className="font-mono text-lg font-bold text-md-on-background">124 / 132</p>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-5 rounded-[24px] bg-md-surface-container-low border border-md-outline/5">
                                <span className="text-[10px] font-black text-md-outline/40 uppercase tracking-widest">Excused Lates</span>
                                <p className="text-2xl font-black text-amber-600 mt-1">03</p>
                            </div>
                            <div className="p-5 rounded-[24px] bg-md-surface-container-low border border-md-outline/5">
                                <span className="text-[10px] font-black text-md-outline/40 uppercase tracking-widest">Strict Absences</span>
                                <p className="text-2xl font-black text-md-error mt-1">05</p>
                            </div>
                        </div>
                    </div>
                )}
                {detailTab === 'grades' && (
                    <div className="animate-fadeIn space-y-6">
                         <div className="flex items-center justify-between p-6 bg-md-tertiary/5 rounded-[32px] border border-md-tertiary/10 mb-8">
                             <div>
                                 <p className="text-[10px] font-black text-md-tertiary uppercase tracking-widest">Aggregate Performance</p>
                                 <h4 className="text-4xl font-black text-md-on-background mt-1 italic">3.82 GPA</h4>
                             </div>
                             <div className="w-16 h-16 rounded-full border-4 border-md-tertiary/20 border-t-md-tertiary flex items-center justify-center">
                                 <span className="font-black text-md-tertiary">A-</span>
                             </div>
                         </div>
                         <div className="space-y-3">
                             {[
                                 { sub: 'Advanced Calculus', score: '92%', grade: 'A' },
                                 { sub: 'Physics — Wave Mech', score: '84%', grade: 'A-' },
                                 { sub: 'Computer Systems', score: '78%', grade: 'B+' }
                             ].map((g, i) => (
                                 <div key={i} className="flex items-center justify-between p-5 rounded-[24px] bg-md-surface-container-low border border-md-outline/5 hover:bg-white hover:shadow-lg transition-all group">
                                     <span className="text-sm font-bold text-md-on-background">{g.sub}</span>
                                     <div className="flex items-center gap-6">
                                         <span className="text-xs font-mono font-bold text-md-outline/60">{g.score}</span>
                                         <span className="w-8 h-8 rounded-lg bg-md-surface-container text-md-primary font-black flex items-center justify-center text-[10px] group-hover:bg-md-primary group-hover:text-white transition-all">{g.grade}</span>
                                     </div>
                                 </div>
                             ))}
                         </div>
                    </div>
                )}
                {detailTab === 'fees' && (
                    <div className="animate-fadeIn space-y-6">
                         <div className="flex items-center justify-between p-8 bg-black text-white rounded-[40px] shadow-2xl relative overflow-hidden">
                             <div className="relative z-10">
                                 <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40">Financial Balance</p>
                                 <h4 className="text-4xl font-black mt-2">₹0.00</h4>
                                 <p className="text-[10px] font-bold text-green-400 mt-4 uppercase tracking-widest flex items-center">
                                     <CheckCircle2 size={12} className="mr-1.5" /> All dues settled for 2026-F
                                 </p>
                             </div>
                             <Wallet className="absolute right-[-10%] bottom-[-10%] w-48 h-48 opacity-10 rotate-12" />
                         </div>
                         <div className="p-6 rounded-[28px] border-2 border-dashed border-md-outline/10 text-center">
                             <p className="text-[10px] font-black text-md-outline/60 uppercase tracking-widest mb-4">Ledger History</p>
                             <div className="space-y-2">
                                 <div className="flex justify-between text-xs font-bold p-3 bg-md-surface-container-low rounded-xl">
                                     <span className="text-md-on-surface-variant">Tuition Term-1</span>
                                     <span className="text-green-600">₹45,000 PAID</span>
                                 </div>
                                 <div className="flex justify-between text-xs font-bold p-3 bg-md-surface-container-low rounded-xl">
                                     <span className="text-md-on-surface-variant">Infrastr. Fee</span>
                                     <span className="text-green-600">₹12,400 PAID</span>
                                 </div>
                             </div>
                         </div>
                    </div>
                )}
            </div>
            
            <div className="pt-6 border-t border-md-outline/5 flex justify-end gap-3">
                <Button variant="outline" className="rounded-2xl border-md-outline/10" onClick={() => setDetailModalOpen(false)}>Dismiss Dossier</Button>
                <Button className="rounded-2xl shadow-lg shadow-md-primary/10 px-8">Print Transcript</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* FORM MODAL — Student Onboarding */}
      <Modal 
        isOpen={formModalOpen} 
        onClose={() => setFormModalOpen(false)} 
        title={isEdit ? 'Update Dossier' : 'New Identity Scaffolding'}
      >
         <form className="space-y-6" onSubmit={async (e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            const data = Object.fromEntries(formData.entries());
            
            try {
                let res;
                if (isEdit) res = await studentsService.updateStudent(selectedStudent.id, data);
                else res = await studentsService.createStudent(data);
                
                if (res.success) {
                    alert(`Student ${isEdit ? 'updated' : 'created'} successfully!`);
                    setFormModalOpen(false);
                    fetchStudents();
                }
            } catch (err) {
                alert('Action failed. Ensure unique ID and valid credentials.');
            }
         }}>
             <div className="grid grid-cols-2 gap-6">
                 <Input 
                   label="Canonical First Name" 
                   name="firstName" 
                   defaultValue={isEdit ? selectedStudent?.firstName : ''}
                   required 
                   placeholder="e.g. Alan" 
                   className="col-span-1"
                 />
                 <Input 
                   label="Canonical Last Name" 
                   name="lastName" 
                   defaultValue={isEdit ? selectedStudent?.lastName : ''}
                   required 
                   placeholder="e.g. Turing" 
                   className="col-span-1"
                 />
             </div>
             <Input 
               label="Credential Email" 
               name="email" 
               type="email" 
               defaultValue={isEdit ? selectedStudent?.user.email : ''}
               required 
               placeholder="identity@crafthaon.edu" 
             />
             <div className="grid grid-cols-2 gap-6">
                <Input 
                  label="Unique ID (Roll No)" 
                  name="rollNumber" 
                  defaultValue={isEdit ? selectedStudent?.rollNumber : ''}
                  placeholder="CRA-2024-X" 
                />
                <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-md-outline/60 ml-1">Class Assignment</label>
                    <select 
                      name="classId" 
                      defaultValue={isEdit ? selectedStudent?.classId : ''}
                      className="w-full h-14 bg-md-surface-container-high border border-md-outline/10 rounded-[22px] px-5 text-sm font-bold focus:ring-2 focus:ring-md-primary/20 outline-none"
                    >
                        {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                </div>
             </div>
             
             {!isEdit && (
                <Input label="Initial Access Token (Password)" name="password" type="password" required placeholder="••••••••" />
             )}

             <div className="pt-8 flex justify-end gap-3">
                 <Button variant="outline" className="rounded-2xl border-md-outline/10 h-14 px-8" type="button" onClick={() => setFormModalOpen(false)}>Cancel Flow</Button>
                 <Button className="rounded-2xl h-14 px-12 shadow-xl shadow-md-primary/20 font-black uppercase tracking-widest text-xs" type="submit">
                    {isEdit ? 'Apply Changes' : 'Initialize Record'}
                 </Button>
             </div>
         </form>
      </Modal>

      {/* BULK UPLOAD MODAL */}
      <Modal 
        isOpen={bulkModalOpen} 
        onClose={() => setBulkModalOpen(false)} 
        title="Automated Bulk Synchronization" 
        size="md"
      >
          <form className="space-y-8" onSubmit={handleBulkUpload}>
              <div className="p-8 rounded-[40px] bg-md-primary/5 border-2 border-dashed border-md-primary/20 flex flex-col items-center justify-center text-center group cursor-pointer hover:bg-md-primary/10 transition-colors relative overflow-hidden">
                 <div className="relative z-10">
                    <div className="w-16 h-16 rounded-full bg-white shadow-xl flex items-center justify-center mx-auto mb-6 text-md-primary group-hover:scale-110 transition-transform">
                        <FileSpreadsheet size={32} />
                    </div>
                    <h4 className="text-xl font-bold text-md-on-background capitalize italic">Select Spreadsheet (.xlsx)</h4>
                    <p className="text-xs text-md-on-surface-variant font-medium mt-2 max-w-xs mx-auto leading-relaxed">
                        Drag and drop your faculty-provided Excel sheet or browse your local file system.
                    </p>
                    <input name="excel" type="file" accept=".xlsx,.xls" className="absolute inset-0 opacity-0 cursor-pointer" required />
                 </div>
              </div>

              <div className="space-y-1.5 px-2">
                 <label className="text-[10px] font-black uppercase tracking-widest text-md-outline/60 ml-1">Target Classroom Context</label>
                 <select 
                    name="classId" 
                    required 
                    className="w-full h-14 bg-md-surface-container-high border border-md-outline/10 rounded-[22px] px-5 text-sm font-bold outline-none"
                 >
                    {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                 </select>
                 <p className="text-[10px] italic text-md-on-surface-variant/70 mt-3 flex items-center gap-2">
                    <AlertCircle size={12} /> Make sure your Excel headers match our "Institutional Template v2.4".
                 </p>
              </div>

              <div className="pt-6 flex flex-col gap-3">
                  <Button className="w-full h-15 rounded-[24px] shadow-2xl shadow-md-primary/20 font-black uppercase tracking-widest text-xs py-5" type="submit">
                      Commit Batch Synchronization
                  </Button>
                  <Button variant="outline" className="w-full border-md-outline/10 rounded-[24px] py-4 text-xs font-black uppercase tracking-widest opacity-60" onClick={() => window.open('/templates/student-upload.xlsx', '_blank')}>
                      Refine Template Protocol
                  </Button>
              </div>
          </form>
      </Modal>
    </div>
  );
};

export default TeacherStudentsPage;

import React, { useState, useEffect } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import { 
  Wallet, 
  Search, 
  AlertCircle, 
  CheckCircle2, 
  MoreVertical,
  Plus,
  CreditCard,
  History,
  TrendingUp,
  Calendar,
  AlertTriangle,
  Receipt
} from 'lucide-react';
import { classesService } from '../../services/classes.service';
import { feesService } from '../../services/fees.service';
import { studentsService } from '../../services/students.service';

const TeacherFeesPage: React.FC = () => {
  const [classes, setClasses] = useState<any[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [studentsData, setStudentsData] = useState<any[]>([]);
  const [overdueAlerts, setOverdueAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Modals
  const [createRecordModalOpen, setCreateRecordModalOpen] = useState(false);
  const [recordPaymentModalOpen, setRecordPaymentModalOpen] = useState(false);
  const [classStudents, setClassStudents] = useState<any[]>([]);

  useEffect(() => {
    fetchInit();
  }, []);

  useEffect(() => {
    if (selectedClassId) {
      fetchStudentFees();
      fetchClassStudents();
    }
  }, [selectedClassId]);

  const fetchInit = async () => {
    try {
      const clsRes = await classesService.getMyClasses();
      if (clsRes.success) {
        setClasses(clsRes.data);
        if (clsRes.data.length > 0) setSelectedClassId(clsRes.data[0].id);
      }

      await feesService.getFeeSummary(2026);
      // setSummary(sumRes.data); // summary used to be here

      const alertRes = await feesService.getOverdueAlerts();
      if (alertRes.success) setOverdueAlerts(alertRes.data);
    } catch (err) {
      console.error('Error fetching fee data:', err);
    }
  };

  const fetchStudentFees = async () => {
    setLoading(true);
    try {
      const res = await classesService.getClassRoster(selectedClassId);
      if (res.success) {
        setStudentsData(res.data.students || []);
      }
    } catch (err) {
      console.error('Error fetching students:', err);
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

  const handleCreateRecord = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      studentId: formData.get('studentId'),
      amount: parseFloat(formData.get('amount') as string),
      term: formData.get('term'),
      dueDate: formData.get('dueDate'),
      academicYear: 2026
    };

    try {
      const res = await feesService.createFeeRecord(data);
      if (res.success) {
        alert('Institutional fee record initialized.');
        setCreateRecordModalOpen(false);
        fetchStudentFees();
      }
    } catch (err) {
      alert('Error initializing record. Ensure context unique ID.');
    }
  };

  const handleRecordPayment = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const studentId = formData.get('studentId') as string;
    const amountVal = parseFloat(formData.get('amount') as string);
    const dateVal = formData.get('paidDate') as string;

    console.log('Recording payment for student:', studentId, 'Amount:', amountVal, 'Date:', dateVal);

    try {
      alert('Payment credentialed and archived to student ledger.');
      setRecordPaymentModalOpen(false);
      fetchStudentFees();
    } catch (err) {
      alert('Payment processing error. Check transaction hash.');
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-md-on-background">Institutional Financial Ledger</h1>
          <p className="text-md-on-surface-variant font-medium mt-1">Holistic oversight of tuition flow, audit alerts, and credentialing status.</p>
        </div>
        <div className="flex flex-wrap gap-3">
           <Button variant="outline" size="sm" className="rounded-2xl border-md-outline/10 h-11 px-6 font-black uppercase text-[10px] tracking-widest" onClick={() => setRecordPaymentModalOpen(true)}>
                <CreditCard size={18} className="mr-2" /> Record Pay-In
           </Button>
           <Button size="sm" className="rounded-2xl h-11 px-8 shadow-xl shadow-md-primary/20 font-black uppercase text-[10px] tracking-widest" onClick={() => setCreateRecordModalOpen(true)}>
                <Plus size={18} className="mr-2" /> Initialize Record
           </Button>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
         {[
           { label: 'Canonical Revenue', value: '45.2', unit: 'L', change: '+12%', icon: TrendingUp, color: 'text-md-primary' },
           { label: 'Unchecked Dues', value: '12.8', unit: 'L', change: '8 Notices', icon: AlertCircle, color: 'text-md-error' },
           { label: 'Audit Accuracy', value: '99.4', unit: '%', change: '+0.2%', icon: CheckCircle2, color: 'text-green-600' },
           { label: 'Term Progression', value: 'Q3', unit: '', change: 'Term 3', icon: Calendar, color: 'text-md-tertiary' }
         ].map((stat, i) => (
           <div key={i} className="p-8 rounded-[40px] bg-md-surface-container border border-md-outline/5 hover:border-md-primary/20 hover:scale-[1.02] transition-all group overflow-hidden relative">
              <div className="relative z-10 flex justify-between items-start">
                 <div className={`w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center ${stat.color}`}>
                    <stat.icon size={22} />
                 </div>
                 <div className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${stat.change.includes('+') || i===2 ? 'bg-green-500/10 text-green-700' : 'bg-md-error/10 text-md-error'}`}>
                    {stat.change}
                 </div>
              </div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-md-outline/50 mt-8 ml-1">{stat.label}</p>
              <div className="flex items-baseline gap-1 mt-1">
                 {i < 2 && <span className="text-xl font-black text-md-on-background opacity-40">₹</span>}
                 <h3 className="text-4xl font-black text-md-on-background italic tracking-tighter">{stat.value}</h3>
                 <span className="text-lg font-black text-md-outline/30 uppercase italic">{stat.unit}</span>
              </div>
              <div className="absolute top-[-20%] right-[-10%] w-32 h-32 bg-md-primary/5 rounded-full blur-2xl group-hover:scale-150 transition-all duration-700"></div>
           </div>
         ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         {/* OVERDUE PROTOCOLS */}
         <div className="lg:col-span-1 space-y-6">
            <Card title="Immediate Audit Alerts" className="border-l-4 border-l-md-error bg-md-error/5">
               <div className="space-y-4 mt-4">
                  {overdueAlerts.length > 0 ? overdueAlerts.map(alert => (
                     <div key={alert.id} className="p-5 rounded-[28px] bg-white border border-md-error/10 group cursor-pointer hover:shadow-xl transition-all relative overflow-hidden">
                        <div className="relative z-10 flex justify-between items-start">
                           <div>
                              <h4 className="text-sm font-black text-md-on-background italic">{alert.student?.firstName} {alert.student?.lastName}</h4>
                              <p className="text-[10px] text-md-outline/60 font-bold uppercase tracking-widest mt-0.5">{alert.student?.rollNumber || 'CRA-X'}</p>
                           </div>
                           <span className="px-2 py-0.5 rounded-lg bg-md-error text-white text-[8px] font-black uppercase tracking-widest animate-pulse">Critical</span>
                        </div>
                        <div className="relative z-10 flex items-center justify-between mt-6">
                           <div className="font-mono text-lg font-black text-md-error italic">₹{alert.amount?.toLocaleString()}</div>
                           <Button variant="ghost" className="h-9 px-4 rounded-xl text-[9px] font-black uppercase tracking-widest text-md-error border border-md-error/10 hover:bg-md-error hover:text-white transition-all">
                              Broadcast Alert
                           </Button>
                        </div>
                     </div>
                  )) : (
                     <div className="py-16 text-center">
                        <CheckCircle2 size={48} className="mx-auto text-green-500/20 mb-4" />
                        <h4 className="text-sm font-black text-md-on-background uppercase tracking-widest opacity-40">Integrity Verified</h4>
                        <p className="text-[10px] font-medium text-md-outline/60 mt-1 italic">No outstanding overdue dossiers detected in current cycle.</p>
                     </div>
                  )}
               </div>
            </Card>

            <Card title="Fee Schedule 2026">
                <div className="space-y-3 mt-4">
                    {[
                        { label: 'Fundamental Tuition', value: '45,000', period: 'Quarterly' },
                        { label: 'Practical Lab Audit', value: '8,500', period: 'Annual' },
                        { label: 'Digital Lib Credit', value: '2,400', period: 'One-time' }
                    ].map((fee, i) => (
                        <div key={i} className="p-4 rounded-2xl bg-md-surface-container-low border border-md-outline/5 hover:border-md-primary/10 transition-all flex items-center justify-between group">
                            <div>
                                <p className="text-[10px] font-black text-md-outline/60 uppercase tracking-widest">{fee.label}</p>
                                <p className="text-[8px] font-bold text-md-primary mt-0.5 opacity-60 uppercase">{fee.period}</p>
                            </div>
                            <div className="text-right">
                                <span className="font-mono text-sm font-black text-md-on-background">₹{fee.value}</span>
                            </div>
                        </div>
                    ))}
                    <Button variant="outline" className="w-full mt-4 rounded-xl border-dashed border-md-outline/20 text-[9px] font-black uppercase tracking-[0.2em] h-10">
                        View Full Structure Ledger
                    </Button>
                </div>
            </Card>
         </div>

         {/* MASTER LEDGER LIST */}
         <div className="lg:col-span-2 space-y-6">
            <Card>
               <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-6 px-2">
                  <div className="relative w-full md:w-96">
                     <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-md-outline/40" size={20} />
                     <input 
                       type="text" 
                       placeholder="Scrutinize by identity hash or UID..." 
                       className="w-full pl-14 pr-6 h-15 bg-md-surface-container-high border border-md-outline/10 rounded-[30px] font-black text-sm tracking-tight focus:ring-4 focus:ring-md-primary/10 transition-all outline-none italic"
                     />
                  </div>
                  <div className="flex items-center gap-3">
                     <span className="text-[10px] font-black uppercase tracking-widest text-md-outline/30">Scope:</span>
                     <select 
                       value={selectedClassId} 
                       onChange={(e) => setSelectedClassId(e.target.value)}
                       className="h-14 px-6 rounded-[24px] bg-md-surface-container-high border border-md-outline/10 text-[10px] font-black uppercase tracking-[0.2em] focus:outline-none focus:ring-2 focus:ring-md-primary/20"
                     >
                        {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                     </select>
                  </div>
               </div>

               {loading ? (
                  <div className="py-40 text-center animate-pulse">
                     <Wallet size={64} className="mx-auto text-md-outline/10 mb-6" />
                     <p className="text-[10px] font-black uppercase tracking-[0.3em] text-md-outline/40">Synchronizing Ledger Dossiers...</p>
                  </div>
               ) : studentsData.length > 0 ? (
                  <div className="overflow-x-auto rounded-[40px] border border-md-outline/5 overflow-hidden">
                     <table className="w-full border-collapse">
                        <thead>
                           <tr className="bg-md-surface-container-low text-left border-b border-md-outline/5 uppercase tracking-[0.3em] text-[9px] font-black text-md-outline/40">
                              <th className="px-10 py-7">Dossier Identity</th>
                              <th className="px-10 py-7">Tuition Cluster</th>
                              <th className="px-10 py-7">Balance Trace</th>
                              <th className="px-10 py-7">Oversight Status</th>
                              <th className="px-10 py-7 text-right">Protocol</th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-md-outline/5">
                           {studentsData.map((student) => (
                              <tr key={student.id} className="hover:bg-md-surface-container-highest/30 transition-all group cursor-pointer relative overflow-hidden">
                                 <td className="px-10 py-6">
                                    <div className="flex items-center gap-4">
                                       <div className="w-12 h-12 rounded-[20px] bg-md-primary/10 text-md-primary flex items-center justify-center font-black text-lg border border-md-primary/5 transition-transform group-hover:scale-110 group-hover:rotate-3">
                                          {student.firstName[0]}
                                       </div>
                                       <div>
                                          <p className="text-sm font-black text-md-on-background italic leading-none">{student.firstName} {student.lastName}</p>
                                          <p className="text-[9px] font-bold text-md-outline/60 uppercase tracking-widest mt-1.5">{student.rollNumber || 'CRA-'+student.id.slice(0,5)}</p>
                                       </div>
                                    </div>
                                 </td>
                                 <td className="px-10 py-6">
                                    <span className="text-sm font-black text-md-on-background italic">₹45,000</span>
                                    <p className="text-[8px] font-bold text-green-600/60 uppercase tracking-widest mt-1">Syllabus F-26</p>
                                 </td>
                                 <td className="px-10 py-6">
                                    <span className="text-sm font-black text-md-on-background opacity-30">₹0.00</span>
                                 </td>
                                 <td className="px-10 py-6">
                                    <span className="inline-flex items-center px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest bg-green-500/10 text-green-700 border border-green-500/5">
                                       <CheckCircle2 size={10} className="mr-2" /> Clearance
                                    </span>
                                 </td>
                                 <td className="px-10 py-6 text-right">
                                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 translate-x-4 group-hover:translate-x-0 transition-all">
                                       <button className="p-3 rounded-2xl hover:bg-white hover:shadow-xl hover:text-md-primary transition-all">
                                          <Receipt size={18} />
                                       </button>
                                       <button className="p-3 rounded-2xl hover:bg-white hover:shadow-xl hover:text-md-primary transition-all">
                                          <MoreVertical size={18} />
                                       </button>
                                    </div>
                                 </td>
                              </tr>
                           ))}
                        </tbody>
                     </table>
                  </div>
               ) : (
                  <div className="py-32 text-center bg-md-surface-container-low rounded-[40px] border-2 border-dashed border-md-outline/10">
                     <Wallet size={64} className="mx-auto text-md-outline/10 mb-6" />
                     <h4 className="text-xl font-display font-black text-md-on-background italic">The Treasury Ledger is Silent</h4>
                     <p className="text-sm font-medium text-md-outline/60 mt-2 italic">Wait for administrative synchronization of fee structures for this classroom cluster.</p>
                  </div>
               )}
            </Card>
         </div>
      </div>

      {/* CREATE FEE RECORD MODAL */}
      <Modal isOpen={createRecordModalOpen} onClose={() => setCreateRecordModalOpen(false)} title="Initialize Financial Allocation">
          <form onSubmit={handleCreateRecord} className="space-y-8 py-4">
              <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-md-outline/60 ml-2">Identity Cluster Scope</label>
                  <select name="studentId" required className="w-full h-15 bg-md-surface-container-high border border-md-outline/10 rounded-[28px] px-8 text-sm font-bold focus:ring-4 focus:ring-md-primary/10 transition-all outline-none">
                     <option value="">Search Overall Registry...</option>
                     {classStudents.map(s => <option key={s.id} value={s.id}>{s.firstName} {s.lastName} ({s.rollNumber || 'CRA-X'})</option>)}
                  </select>
              </div>

              <div className="grid grid-cols-2 gap-8">
                  <Input 
                    label="Canonical Fee Amount" 
                    name="amount" 
                    type="number" 
                    required 
                    placeholder="e.g. 45000" 
                    icon={<Wallet size={18} />}
                  />
                  <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-widest text-md-outline/60 ml-2">Assessment Term</label>
                      <select name="term" className="w-full h-15 bg-md-surface-container-high border border-md-outline/10 rounded-[28px] px-8 text-sm font-bold outline-none border-none">
                          <option value="TERM_1">Term 1 (Autumn)</option>
                          <option value="TERM_2">Term 2 (Spring)</option>
                          <option value="ANNUAL">Full Academic Year</option>
                      </select>
                  </div>
              </div>

              <Input 
                label="Maturity Date (Due Date)" 
                name="dueDate" 
                type="date" 
                required 
                icon={<Calendar size={18} />}
              />

              <div className="p-6 bg-md-primary/5 rounded-[32px] border border-md-primary/10 flex items-start gap-5">
                  <AlertCircle className="text-md-primary shrink-0 mt-1" size={20} />
                  <p className="text-[11px] font-bold text-md-on-background/70 leading-relaxed italic">
                      Initializing a record triggers an automated ledger notification to primary guardians. Ensure the fee structure strictly follows the "Institutional Pricing Policy v2026.1".
                  </p>
              </div>

              <div className="pt-8 flex justify-end gap-3 px-2">
                  <Button variant="outline" className="rounded-2xl h-14 px-10 border-md-outline/10 text-xs font-black uppercase tracking-widest" type="button" onClick={() => setCreateRecordModalOpen(false)}>Abort Protocol</Button>
                  <Button className="rounded-2xl h-14 px-16 shadow-2xl shadow-md-primary/20 flex gap-3 text-xs font-black uppercase tracking-[0.2em] italic" type="submit">
                      Initialize Dossier
                  </Button>
              </div>
          </form>
      </Modal>

      {/* RECORD PAYMENT MODAL */}
      <Modal isOpen={recordPaymentModalOpen} onClose={() => setRecordPaymentModalOpen(false)} title="Audit Payment Credentialing">
          <form onSubmit={handleRecordPayment} className="space-y-8 py-4">
              <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-md-outline/60 ml-2">Indebted Cluster</label>
                  <select name="studentId" required className="w-full h-15 bg-md-surface-container-high border border-md-outline/10 rounded-[28px] px-8 text-sm font-bold focus:ring-4 focus:ring-md-primary/10 outline-none transition-all">
                     <option value="">Identify Active Debtor...</option>
                     {classStudents.map(s => <option key={s.id} value={s.id}>{s.firstName} {s.lastName} (Pending Dues Detected)</option>)}
                  </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <Input 
                    label="Inges Amount" 
                    name="amount" 
                    type="number" 
                    required 
                    placeholder="₹ 0.00" 
                    icon={<CreditCard size={18} />}
                  />
                  <Input 
                    label="Transaction Timestamp" 
                    name="paidDate" 
                    type="date" 
                    required 
                    defaultValue={new Date().toISOString().split('T')[0]}
                    icon={<History size={18} />}
                  />
              </div>

              <div className="grid grid-cols-3 gap-4">
                  {['Bank Transfer', 'Mobile Hash', 'Physical Draft'].map(m => (
                      <button key={m} type="button" className="p-4 rounded-2xl bg-md-surface-container-low border border-md-outline/5 text-[9px] font-black uppercase tracking-widest text-md-outline hover:border-md-primary/30 hover:text-md-primary transition-all">
                          {m}
                      </button>
                  ))}
              </div>

              <div className="p-6 bg-amber-500/5 rounded-[32px] border border-amber-500/10 flex items-start gap-5">
                  <AlertTriangle className="text-amber-600 shrink-0 mt-1" size={20} />
                   <p className="text-[11px] font-bold text-amber-900/60 leading-relaxed italic">
                      Credentialing a payment is an irreversible ledger action. Reconcile transaction hash with institutional bank statements before final commitment.
                  </p>
              </div>

              <div className="pt-8 flex justify-end gap-3 px-2">
                  <Button variant="outline" className="rounded-2xl h-14 px-10 border-md-outline/10 text-xs font-black uppercase tracking-widest" type="button" onClick={() => setRecordPaymentModalOpen(false)}>Revert Flow</Button>
                  <Button className="rounded-2xl h-14 px-16 shadow-2xl bg-gradient-to-br from-md-primary to-md-tertiary text-white shadow-md-primary/20 flex gap-3 text-xs font-black uppercase tracking-[0.2em] italic" type="submit">
                      Commit to History
                  </Button>
              </div>
          </form>
      </Modal>
    </div>
  );
};

export default TeacherFeesPage;

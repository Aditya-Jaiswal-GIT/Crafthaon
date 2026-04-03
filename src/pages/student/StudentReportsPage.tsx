import React, { useState, useEffect } from 'react';
import Card from '../../components/ui/Card';
import { 
  FileText, 
  Download, 
  Printer
} from 'lucide-react';
import Button from '../../components/ui/Button';
import { reportsService } from '../../services/reports.service';

const StudentReportsPage: React.FC = () => {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        setReports([
          { id: '1', name: 'Mid-Term Report Card', academicYear: 2026, term: 'TERM_1', date: '2026-03-20' },
          { id: '2', name: 'Progress Report (Monthly)', academicYear: 2026, term: 'TERM_1', date: '2026-02-15' }
        ]);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  const handleDownload = async (term: string) => {
    try {
      await reportsService.downloadStudentReportCard('ME', term, 2026);
    } catch (err) {
      alert('Report not generated yet for this term.');
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-md-on-background">Academic Archive</h1>
          <p className="text-md-on-surface-variant font-medium mt-1">Access your official report cards and performance certifications.</p>
        </div>
        <Button size="sm">
            <Download size={18} className="mr-2" /> Request Official Copy
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
         <div className="lg:col-span-1 space-y-6">
            <Card title="Academic Context">
                <div className="space-y-4 mt-2">
                    <div className="p-4 rounded-3xl bg-md-surface-container-high border border-md-outline/10 text-center">
                        <p className="text-[10px] font-black uppercase tracking-widest text-md-outline/60">Current CGPA</p>
                        <h3 className="text-3xl font-black text-md-primary mt-1">3.82</h3>
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-md-outline/40 ml-1">Filter by Year</label>
                        <select className="w-full bg-md-surface-container-high border border-md-outline/5 rounded-2xl h-12 px-4 text-sm font-bold focus:ring-2 focus:ring-md-primary/10 outline-none">
                            <option>2025-26 (Current)</option>
                            <option>2024-25</option>
                        </select>
                    </div>
                </div>
            </Card>
         </div>

         <div className="lg:col-span-3">
            <Card title="Available Documents">
                <div className="space-y-4 mt-6">
                    {reports.map((doc) => (
                        <div key={doc.id} className="p-6 rounded-[32px] bg-md-surface-container border border-md-outline/10 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:shadow-xl hover:bg-white transition-all group">
                             <div className="flex items-center gap-5">
                                <div className="w-14 h-14 rounded-2xl bg-md-primary/10 text-md-primary flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                                    <FileText size={28} />
                                </div>
                                <div>
                                    <h4 className="font-bold text-md-on-background group-hover:text-md-primary transition-colors">{doc.name}</h4>
                                    <p className="text-xs text-md-on-surface-variant font-medium mt-0.5">{doc.term} · Issued on {doc.date}</p>
                                </div>
                             </div>
                             <div className="flex items-center gap-3">
                                 <Button variant="outline" size="sm" onClick={() => handleDownload(doc.term)} className="rounded-xl border-md-outline/10 h-10 px-6 font-bold text-[10px] uppercase tracking-widest">
                                    <Download size={14} className="mr-2" /> Download
                                 </Button>
                                 <Button variant="ghost" size="sm" className="p-2.5 rounded-xl text-md-outline hover:bg-md-surface-container-high transition-colors">
                                     <Printer size={20} />
                                 </Button>
                             </div>
                        </div>
                    ))}
                    {!loading && reports.length === 0 && (
                        <div className="py-20 text-center bg-md-surface-container-low rounded-[32px] border border-dashed border-md-outline/10">
                            <FileText size={48} className="mx-auto text-md-outline/20 mb-4" />
                            <p className="text-sm font-bold text-md-outline/60">No academic reports generated yet.</p>
                        </div>
                    )}
                </div>
            </Card>
         </div>
      </div>
    </div>
  );
};

export default StudentReportsPage;

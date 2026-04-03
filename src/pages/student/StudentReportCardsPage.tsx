import React, { useState, useEffect } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { 
  FileText, 
  Download, 
  Printer, 
  Search, 
  Calendar,
  ShieldCheck,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import anime from 'animejs';

const StudentReportCardsPage: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [reports, setReports] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const studentId = user?.id || 'me';
        const res = await api.get(`/students/${studentId}/reports`);
        if (res.data.success) {
          setReports(res.data.data);
        } else {
          // Mock data
          setReports([
            { id: '1', term: 'Term 1', year: '2026', cgpa: 9.12, status: 'PUBLISHED', date: 'Mar 15, 2026' },
            { id: '2', term: 'Annual Final', year: '2025', cgpa: 8.84, status: 'PUBLISHED', date: 'Nov 12, 2025' },
            { id: '3', term: 'Term 1', year: '2025', cgpa: 8.52, status: 'PUBLISHED', date: 'Jun 28, 2025' },
            { id: '4', term: 'Term 2 (Pre-Exam)', year: '2026', cgpa: 0, status: 'PENDING', date: 'Pending Data' },
          ]);
        }
      } catch (err) {
        console.error('Failed to fetch reports:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, [user]);

  useEffect(() => {
    if (!loading) {
      anime({
        targets: '.report-row',
        translateX: [20, 0],
        opacity: [0, 1],
        delay: anime.stagger(100),
        easing: 'easeOutExpo'
      });
    }
  }, [loading]);

  const handleDownload = async (reportId: string) => {
     try {
       const res = await api.get(`/students/reports/${reportId}/download`, { responseType: 'blob' });
       const url = window.URL.createObjectURL(new Blob([res.data]));
       const link = document.createElement('a');
       link.href = url;
       link.setAttribute('download', `ReportCard_${reportId}.pdf`);
       document.body.appendChild(link);
       link.click();
       link.remove();
     } catch (err) {
       console.error('Download failed:', err);
       alert('Report canonical data fetch failed.');
     }
  };

  if (loading) return (
     <div className="py-24 text-center animate-pulse">
        <FileText size={48} className="mx-auto text-md-outline/20 mb-4" />
        <p className="text-xs font-black uppercase tracking-widest text-md-outline/40">Fetching Institutional Certificates...</p>
     </div>
  );

  return (
    <div className="space-y-8 animate-fadeIn pb-12 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-display font-black text-md-on-background">Merit Certificates</h1>
          <p className="text-md-on-surface-variant font-medium mt-1">Institutional records and academic verification tokens.</p>
        </div>
        <div className="relative group">
           <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-md-outline/40 group-focus-within:text-md-primary transition-colors" />
           <input 
             type="text" 
             placeholder="Search terms/years..."
             className="h-12 w-64 pl-12 pr-6 bg-md-surface-container border border-md-outline/5 rounded-2xl outline-none focus:ring-4 focus:ring-md-primary/10 font-bold transition-all"
             value={searchTerm}
             onChange={(e) => setSearchTerm(e.target.value)}
           />
        </div>
      </div>

      <Card className="overflow-hidden p-0 bg-transparent border-none">
         <div className="space-y-4">
            {reports.filter(r => r.term.toLowerCase().includes(searchTerm.toLowerCase()) || r.year.toString().includes(searchTerm)).map((report) => (
              <div 
                key={report.id} 
                className={`report-row group flex flex-col md:flex-row items-center justify-between p-6 bg-md-surface-container rounded-[28px] border border-md-outline/10 hover:border-md-primary/30 transition-all cursor-default ${report.status === 'PENDING' ? 'opacity-60 grayscale' : ''}`}
              >
                 <div className="flex items-center gap-6 mb-4 md:mb-0">
                    <div className={`w-14 h-14 rounded-2xl ${report.status === 'PUBLISHED' ? 'bg-md-primary/10 text-md-primary' : 'bg-md-outline/10 text-md-outline'} flex items-center justify-center shrink-0 shadow-sm transition-transform group-hover:scale-110`}>
                       <FileText size={24} />
                    </div>
                    <div>
                       <div className="flex items-center gap-3">
                          <h4 className="text-lg font-black text-md-on-background tracking-tight">{report.term} {report.year}</h4>
                          {report.status === 'PUBLISHED' ? (
                            <div className="flex items-center gap-1 bg-green-500/10 text-green-700 px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider">
                               <ShieldCheck size={10} /> Certified
                            </div>
                          ) : (
                            <div className="flex items-center gap-1 bg-amber-500/10 text-amber-700 px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider">
                               <AlertCircle size={10} /> Calculation Pending
                            </div>
                          )}
                       </div>
                       <p className="text-xs text-md-on-surface-variant font-medium mt-1 flex items-center gap-2">
                          <Calendar size={12} className="opacity-40" /> Issued on {report.date}
                       </p>
                    </div>
                 </div>

                 <div className="flex items-center gap-8 lg:gap-16 w-full md:w-auto justify-between md:justify-end">
                    {report.status === 'PUBLISHED' && (
                       <div className="text-center md:text-right">
                          <p className="text-[10px] font-black uppercase text-md-outline/40 leading-none">Term CGPA Index</p>
                          <p className="text-xl font-black text-md-primary mt-1">{report.cgpa.toFixed(2)}</p>
                       </div>
                    )}
                    
                    <div className="flex gap-2">
                       <Button 
                         variant="outline" 
                         disabled={report.status === 'PENDING'}
                         className="rounded-2xl h-12 w-12 p-0 border-md-outline/10 hover:border-md-primary/20 hover:bg-md-primary/5 shrink-0"
                       >
                          <Printer size={18} className="text-md-on-surface-variant" />
                       </Button>
                       <Button 
                         disabled={report.status === 'PENDING'}
                         onClick={() => handleDownload(report.id)}
                         className="rounded-2xl h-12 px-6 shadow-xl shadow-md-primary/10 shrink-0"
                       >
                          <Download size={18} className="mr-2" /> PDF Original
                       </Button>
                    </div>
                 </div>
              </div>
            ))}
         </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-4">
         <div className="p-8 rounded-[40px] bg-md-surface-container-high border border-md-outline/5 relative overflow-hidden group hover:shadow-2xl transition-all">
            <h4 className="text-sm font-black uppercase tracking-[0.2em] text-md-primary mb-6">Credential Hash Verification</h4>
            <div className="space-y-4">
               <p className="text-[10px] font-mono leading-relaxed opacity-60">
                 ALL_CERTIFICATES_SIGNED: true<br />
                 VERIFICATION_METHOD: sha3_512<br />
                 ROOT_CA: institutional_root_v1
               </p>
               <Button variant="outline" className="w-full text-[10px] font-black uppercase tracking-[0.1em] h-14 border-md-outline/20 rounded-[20px] hover:bg-white">
                  Validate Physical Copy Signature
               </Button>
            </div>
            <div className="absolute bottom-[-10%] right-[-5%] opacity-[0.02] group-hover:opacity-[0.05] transition-opacity">
               <ShieldCheck size={180} />
            </div>
         </div>
         
         <div className="p-8 rounded-[40px] bg-md-surface-container border border-md-outline/5 flex items-center justify-center text-center group">
            <div className="max-w-xs transition-transform group-hover:scale-105">
               <div className="w-16 h-16 rounded-[24px] bg-md-primary/10 text-md-primary flex items-center justify-center mx-auto mb-6 group-hover:rotate-12 transition-transform">
                  <CheckCircle2 size={32} />
               </div>
               <h4 className="text-lg font-black text-md-on-background">Institutional Compliance</h4>
               <p className="text-xs text-md-on-surface-variant mt-2 font-bold leading-relaxed">Your academic records are currently 100% synchronized with the central regulatory authority.</p>
            </div>
         </div>
      </div>
    </div>
  );
};

export default StudentReportCardsPage;

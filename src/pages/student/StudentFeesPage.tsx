import React, { useState, useEffect } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { 
  Wallet, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Download, 
  ArrowRight,
  ShieldCheck,
  CreditCard,
  Banknote,
  ReceiptText
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import anime from 'animejs';

const StudentFeesPage: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [feesData, setFeesData] = useState<any>(null);

  useEffect(() => {
    const fetchFees = async () => {
      try {
        const studentId = user?.id || 'me';
        const res = await api.get(`/fees/student/${studentId}`);
        if (res.data.success) {
          setFeesData(res.data.data);
        } else {
          // Mock data for fees
          setFeesData({
            summary: { total: 45000, paid: 30000, pending: 15000 },
            history: [
              { id: '1', term: 'Term 1 Registration', amount: 15000, paid: 15000, balance: 0, status: 'PAID', date: 'Jan 05, 2026', type: 'TUITION' },
              { id: '2', term: 'Term 1 Monthly', amount: 15000, paid: 15000, balance: 0, status: 'PAID', date: 'Feb 10, 2026', type: 'TUITION' },
              { id: '3', term: 'Term 1 Monthly', amount: 15000, paid: 0, balance: 15000, status: 'OVERDUE', date: 'Mar 10, 2026', type: 'TUITION' },
              { id: '4', term: 'Term 2 Advance', amount: 45000, paid: 0, balance: 45000, status: 'UPCOMING', date: 'May 10, 2026', type: 'TUITION' },
            ]
          });
        }
      } catch (err) {
        console.error('Fees fetch failed:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFees();
  }, [user]);

  useEffect(() => {
    if (!loading) {
      anime({
        targets: '.fee-card',
        translateY: [20, 0],
        opacity: [0, 1],
        delay: anime.stagger(100),
        easing: 'easeOutExpo'
      });
    }
  }, [loading]);

  const handleDownloadReceipt = async (id: string) => {
     try {
       const res = await api.get(`/fees/receipt/${id}`, { responseType: 'blob' });
       const url = window.URL.createObjectURL(new Blob([res.data]));
       const link = document.createElement('a');
       link.href = url;
       link.setAttribute('download', `Receipt_${id}.pdf`);
       document.body.appendChild(link);
       link.click();
       link.remove();
     } catch (err) {
       console.error('Receipt download failed:', err);
       alert('Institutional receipt data fetch failed.');
     }
  };

  if (loading) return (
     <div className="py-24 text-center animate-pulse">
        <Wallet size={48} className="mx-auto text-md-outline/20 mb-4" />
        <p className="text-xs font-black uppercase tracking-widest text-md-outline/40">Fetching Ledger Synchronicity...</p>
     </div>
  );

  return (
    <div className="space-y-8 animate-fadeIn pb-12 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-display font-black text-md-on-background">Financial Ledger</h1>
          <p className="text-md-on-surface-variant font-medium mt-1">Institutional merit-based resource exchange and persistence credits.</p>
        </div>
        <div className="flex gap-3">
           <Button variant="outline" className="rounded-2xl bg-white/40 border-md-outline/10"><CreditCard size={18} className="mr-2" /> Pay Offline</Button>
           <Button className="rounded-2xl px-8 shadow-2xl shadow-md-primary/20"><Banknote size={18} className="mr-2" /> Clear All Dues</Button>
        </div>
      </div>

      {feesData.summary.pending > 0 && (
        <Card className="border-l-8 border-l-red-500 bg-red-500/5 animate-bounce-subtle">
           <div className="flex items-start gap-5">
              <div className="p-4 bg-red-500/10 rounded-3xl text-red-600">
                 <AlertTriangle size={32} />
              </div>
              <div className="flex-1">
                 <h4 className="text-lg font-black text-red-600 uppercase tracking-widest leading-none">Resource Deficit Protocol</h4>
                 <p className="text-xs text-red-700/70 font-bold mt-2 leading-relaxed">
                   A ledger deficit of <span className="font-black">₹{feesData.summary.pending.toLocaleString()}</span> has been detected. Persistent institutional access is conditional upon ledger parity within 5 business sessions.
                 </p>
                 <div className="mt-6 flex flex-wrap gap-3">
                    <Button variant="outline" className="text-red-700 border-red-500/20 hover:bg-red-500 hover:text-white rounded-xl h-10 px-6 text-[10px] font-black uppercase tracking-widest">Extension Request</Button>
                    <Button className="bg-red-600 hover:bg-red-700 text-white rounded-xl h-10 px-6 text-[10px] font-black uppercase tracking-widest shadow-xl shadow-red-600/20">Execute Immediate Payment</Button>
                 </div>
              </div>
           </div>
        </Card>
      )}

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
         {[
           { label: 'Canonical Total', val: `₹${feesData.summary.total.toLocaleString()}`, color: 'text-md-on-background', bg: 'bg-md-surface-container-high' },
           { label: 'Resource Provided', val: `₹${feesData.summary.paid.toLocaleString()}`, color: 'text-green-600', bg: 'bg-green-500/10' },
           { label: 'Persistence Risk', val: `₹${feesData.summary.pending.toLocaleString()}`, color: 'text-red-600', bg: 'bg-red-500/10' },
         ].map((stat, i) => (
           <Card key={stat.label} className={`p-8 text-center border border-md-outline/5 transition-all hover:scale-[1.02] cursor-default bg-white/40 backdrop-blur-md`}>
              <p className="text-[10px] font-black uppercase tracking-widest text-md-outline/60 mb-2 leading-none">{stat.label}</p>
              <h3 className={`text-4xl font-black ${stat.color} tracking-tighter m-0`}>{stat.val}</h3>
           </Card>
         ))}
      </div>

      <Card title="Ledger History">
         <div className="mt-8 space-y-4">
            {feesData.history.map((record: any) => (
              <div 
                key={record.id} 
                className="fee-card flex flex-col md:flex-row items-center justify-between p-6 bg-md-surface-container rounded-[32px] border border-md-outline/10 hover:border-md-primary/20 transition-all cursor-default group"
              >
                 <div className="flex items-center gap-6 mb-4 md:mb-0">
                    <div className={`w-14 h-14 rounded-[22px] flex items-center justify-center shrink-0 shadow-lg transition-transform group-hover:scale-110 ${record.status === 'PAID' ? 'bg-green-500/10 text-green-600' : record.status === 'OVERDUE' ? 'bg-red-500/10 text-red-600' : 'bg-md-surface-container-high text-md-outline'}`}>
                       <ReceiptText size={24} />
                    </div>
                    <div>
                       <h4 className="text-lg font-black text-md-on-background leading-tight">{record.term}</h4>
                       <div className="flex flex-wrap items-center gap-4 mt-1 opacity-60">
                          <p className="text-xs font-bold flex items-center gap-1.5"><Clock size={12} /> Due on {record.date}</p>
                          <p className="text-xs font-bold uppercase tracking-widest text-[9px] bg-md-outline/5 px-2 py-0.5 rounded-full border border-md-outline/10">{record.type} Allocation</p>
                       </div>
                    </div>
                 </div>

                 <div className="flex items-center gap-8 lg:gap-16 w-full md:w-auto justify-between md:justify-end">
                    <div className="text-center md:text-right">
                       <p className="text-xl font-black text-md-on-background tracking-tighter leading-none">₹{record.amount.toLocaleString()}</p>
                       <span className={`text-[9px] font-black uppercase tracking-widest mt-1 inline-block ${record.status === 'PAID' ? 'text-green-600' : record.status === 'OVERDUE' ? 'text-red-600 underline decoration-wavy' : 'text-md-outline'}`}>
                          {record.status} Institutional Token
                       </span>
                    </div>

                    <div className="flex gap-2">
                       {record.status === 'PAID' ? (
                         <Button 
                           onClick={() => handleDownloadReceipt(record.id)}
                           variant="outline" 
                           className="rounded-2xl h-14 px-8 border-md-outline/10 hover:border-md-primary/20 hover:bg-white text-xs font-black uppercase tracking-[0.2em] shadow-xl group/btn overflow-hidden relative"
                         >
                            <span className="relative z-10 flex items-center"><Download size={18} className="mr-2 group-hover/btn:translate-y-0.5 transition-transform" /> Sync Receipt</span>
                            <div className="absolute inset-0 bg-md-primary/5 translate-y-full group-hover/btn:translate-y-0 transition-transform"></div>
                         </Button>
                       ) : (
                         <Button className="rounded-2xl h-14 px-10 shadow-2xl shadow-md-primary/20 text-xs font-black uppercase tracking-[0.2em] overflow-hidden relative group/pay">
                            <span className="relative z-10 flex items-center">Allocate Funds <ArrowRight size={18} className="ml-2 group-hover/pay:translate-x-1 transition-transform" /></span>
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover/pay:translate-x-[100%] transition-transform duration-1000"></div>
                         </Button>
                       )}
                    </div>
                 </div>
              </div>
            ))}
         </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
         <Card className="p-8 text-center bg-md-surface-container border-none group cursor-pointer hover:bg-md-primary/5 transition-all">
            <div className="w-12 h-12 rounded-[18px] bg-white shadow-md mx-auto mb-4 flex items-center justify-center text-md-primary group-hover:scale-110 transition-transform">
               <ShieldCheck size={24} />
            </div>
            <h5 className="text-[10px] font-black uppercase tracking-widest text-md-on-background m-0">Ledger Compliance</h5>
            <p className="text-[9px] font-bold text-md-on-surface-variant opacity-60 mt-2 m-0">Fully synchronized with institutional policy.</p>
         </Card>
      </div>

      <div className="mt-8 p-12 rounded-[48px] bg-md-surface-container-high relative overflow-hidden group">
         <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="max-w-xl">
               <h4 className="text-2xl font-black text-md-on-background leading-tight">Institutional Persistence <br/><span className="text-md-primary opacity-60">Requires Canonical Merit Tokens.</span></h4>
               <p className="text-sm font-bold text-md-on-surface-variant mt-4 leading-relaxed opacity-60">Your institutional ledger is a reflection of academic resource allocation. Failure to maintain synchronicity may result in temporary logical access restrictions.</p>
               <Button variant="ghost" className="mt-6 font-black text-[10px] uppercase tracking-widest p-0 h-auto text-md-primary hover:bg-transparent">Regulatory Information →</Button>
            </div>
            <div className="w-48 h-48 rounded-[48px] bg-white shadow-2xl flex items-center justify-center text-md-primary group-hover:rotate-12 transition-transform shadow-md-primary/5">
                <Wallet size={80} strokeWidth={1} />
            </div>
         </div>
         {/* Background Ornaments */}
         <div className="absolute top-[-10%] right-[-5%] w-64 h-64 bg-md-primary/5 rounded-full blur-3xl"></div>
         <div className="absolute bottom-[-10%] left-[-5%] w-32 h-32 bg-md-tertiary/10 rounded-full blur-2xl"></div>
      </div>
    </div>
  );
};

export default StudentFeesPage;

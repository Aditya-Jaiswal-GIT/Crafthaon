import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import { ShieldCheck, Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import api from '../../services/api';

const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await api.post('/auth/forgot-password', { email });
      setSubmitted(true);
    } catch (error: any) {
      console.error('Reset request error:', error);
      alert(error.response?.data?.error?.message || 'Failed to send reset link');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-md-surface-container-low flex flex-col justify-center items-center p-4">
        <div className="w-full max-w-md animate-fadeIn">
          <Card className="text-center p-12 border-t-4 border-t-emerald-500 shadow-2xl rounded-[40px]">
            <div className="w-20 h-20 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-8 animate-bounce transition-all">
              <CheckCircle2 size={40} />
            </div>
            <h2 className="text-3xl font-black text-md-on-background tracking-tight">Email Sent</h2>
            <p className="text-md-on-surface-variant mt-4 font-medium leading-relaxed">
              If an account exists with <span className="text-md-on-background font-bold">{email}</span>, you will receive instructions to reset your password shortly.
            </p>
            <div className="mt-10 pt-8 border-t border-md-outline/10">
              <Link to="/login" title="Return to Core" className="inline-flex items-center text-md-primary hover:text-primary-navy font-black uppercase tracking-[0.2em] text-[10px]">
                <ArrowLeft size={14} className="mr-2" /> Return to Secure Portal
              </Link>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-md-surface-container-low flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md animate-fadeIn">
        {/* Branding */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center p-3 rounded-full bg-md-primary text-white mb-4">
            <ShieldCheck size={40} />
          </div>
          <h1 className="text-3xl font-bold text-md-on-background tracking-tighter">Credential Recovery</h1>
          <p className="text-md-on-surface-variant font-medium">SAAS Identity Management Protocol</p>
          <div className="h-1 w-16 bg-md-primary mx-auto mt-3 rounded-full"></div>
        </div>

        <Card title="Recovery Request" className="shadow-2xl border-t-4 border-t-md-primary rounded-[40px]">
          <p className="text-xs text-md-on-surface-variant font-medium mb-8 leading-relaxed opacity-80 italic">
            Enter your canonical institutional email to receive a secure recovery token.
          </p>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <Input
              label="Institutional Email"
              type="email"
              placeholder="e.g. j.doe@institution.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              icon={<Mail size={18} />}
              className="bg-md-surface-container rounded-2xl"
            />

            <Button
              type="submit"
              className="w-full h-14 rounded-2xl shadow-xl shadow-md-primary/10 font-black uppercase tracking-widest text-[10px]"
              isLoading={loading}
              size="lg"
            >
              Dispatch Recovery Token
            </Button>
          </form>

          <div className="mt-8 pt-6 border-t border-md-outline/10 text-center">
            <Link to="/login" title="Abort Sequence" className="inline-flex items-center text-md-outline hover:text-md-primary font-bold text-xs transition-colors">
              <ArrowLeft size={14} className="mr-2" /> Cancel Recovery Sequence
            </Link>
          </div>
        </Card>

        {/* Footer / Legal */}
        <div className="mt-12 text-center text-[10px] text-md-outline/40 uppercase tracking-[0.2em] font-black">
          Institutional Security Tier 4 Verification Required
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;

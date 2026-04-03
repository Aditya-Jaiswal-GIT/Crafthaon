import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import { ShieldCheck, Lock, CheckCircle2, ArrowRight } from 'lucide-react';
import api from '../../services/api';

const ResetPasswordPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      alert('Passwords do not match');
      return;
    }
    if (newPassword.length < 12) {
      alert('Password must be at least 12 characters');
      return;
    }
    
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { token, newPassword });
      setSuccess(true);
      setTimeout(() => navigate('/login'), 5000);
    } catch (error: any) {
      console.error('Password reset error:', error);
      alert(error.response?.data?.error?.message || 'Reset failed. Token may be expired.');
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-md-surface-container-low flex flex-col justify-center items-center p-4">
        <Card className="max-w-md w-full border-t-4 border-t-red-500 rounded-[32px] text-center p-12">
          <ShieldCheck size={48} className="mx-auto text-red-500 mb-6" />
          <h2 className="text-2xl font-black text-md-on-background">Invalid Request</h2>
          <p className="text-md-on-surface-variant font-medium mt-4">Security token is missing or malformed. Access denied.</p>
          <Button variant="outline" className="mt-8 w-full h-14 rounded-2xl" onClick={() => navigate('/login')}>
            Return to Core Portal
          </Button>
        </Card>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-md-surface-container-low flex flex-col justify-center items-center p-4">
        <div className="w-full max-w-md animate-fadeIn">
          <Card className="text-center p-12 border-t-4 border-t-emerald-500 shadow-2xl rounded-[40px]">
            <div className="w-20 h-20 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-8 animate-pulse">
              <CheckCircle2 size={40} />
            </div>
            <h2 className="text-3xl font-black text-md-on-background tracking-tighter">Identity Secured</h2>
            <p className="text-md-on-surface-variant mt-4 font-medium leading-relaxed">
              New credentials have been successfully committed. Redirecting to terminal...
            </p>
            <div className="mt-10 pt-8 border-t border-md-outline/10">
              <p className="text-[10px] font-black uppercase text-md-outline/40 tracking-[0.2em]">Auto-redirecting in 5 seconds...</p>
              <Button onClick={() => navigate('/login')} className="mt-6 w-full h-14 rounded-2xl bg-md-on-background text-white font-black uppercase tracking-widest text-[10px]">
                Proceed Immediately <ArrowRight size={16} className="ml-2" />
              </Button>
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
            <Lock size={40} />
          </div>
          <h1 className="text-3xl font-bold text-md-on-background tracking-tighter">Credential Update</h1>
          <p className="text-md-on-surface-variant font-medium">Commit New Identity Sequence</p>
          <div className="h-1 w-16 bg-md-primary mx-auto mt-3 rounded-full"></div>
        </div>

        <Card title="Security Re-Calibration" className="shadow-2xl border-t-4 border-t-md-primary rounded-[40px]">
          <p className="text-xs text-md-on-surface-variant font-medium mb-8 leading-relaxed opacity-80 italic">
            Assign the new canonical password for this institutional identity.
          </p>
          
          <form onSubmit={handleReset} className="space-y-6">
            <Input
              label="New Access Password"
              type="password"
              placeholder="••••••••••••"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              icon={<Lock size={18} />}
              helperText="Security protocol: Minimum 12 characters"
              className="bg-md-surface-container rounded-2xl font-mono"
            />

            <Input
              label="Verify Sequence"
              type="password"
              placeholder="••••••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              icon={<Lock size={18} />}
              className="bg-md-surface-container rounded-2xl font-mono"
            />

            <Button
              type="submit"
              className="w-full h-15 rounded-2xl shadow-xl shadow-md-primary/10 font-black uppercase tracking-widest text-[10px] py-5"
              isLoading={loading}
              size="lg"
            >
              Commit New Key Sequence
            </Button>
          </form>
        </Card>

        {/* Footer / Legal */}
        <div className="mt-12 text-center text-[10px] text-md-outline/40 uppercase tracking-[0.2em] font-black">
          SHA-512 PASSWORD HASHING ACTIVE
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;

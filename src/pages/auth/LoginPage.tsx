import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import { ShieldCheck, Mail, Lock, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-gray-100 flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md">
        {/* Branding */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center p-3 rounded-full bg-primary-navy text-white mb-4">
            <ShieldCheck size={40} />
          </div>
          <h1 className="text-3xl font-bold text-primary-navy">SAAS</h1>
          <p className="text-neutral-gray-700 font-medium">Smart Academic Automation System</p>
          <div className="h-1 w-16 bg-primary-blue mx-auto mt-2 rounded-full"></div>
        </div>

        <Card title="Portal Login" className="shadow-lg border-t-4 border-t-primary-blue">
          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 rounded-sm px-4 py-3 mb-4 text-sm">
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4 pt-2">
            <Input
              label="Email Address"
              type="email"
              placeholder="e.g. j.doe@institution.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              icon={<Mail size={18} />}
            />
            
            <Input
              label="Password"
              type="password"
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              icon={<Lock size={18} />}
            />

            <Button
              type="submit"
              className="w-full mt-6"
              isLoading={loading}
              size="lg"
            >
              Sign In
            </Button>
          </form>

          <div className="mt-8 pt-6 border-t border-neutral-gray-100 text-center text-sm text-neutral-gray-700">
            Don't have an account? 
            <Link to="/register" title="Register" className="text-primary-blue hover:text-primary-navy font-bold ml-2 underline underline-offset-4">
              Register Institution
            </Link>
          </div>
        </Card>

        {/* Footer / Legal */}
        <div className="mt-12 text-center text-xs text-neutral-gray-500 max-w-sm mx-auto">
          <p>© 2026 Smart Academic Automation System. This is a secure system. Unauthorized access is prohibited and subject to legal action.</p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;

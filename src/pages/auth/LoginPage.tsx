import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import { ShieldCheck, Mail, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const data = await login({ email, password });
      if (data.success) {
        const user = data.data.user;
        // Post-login redirect by role:
        // TEACHER / SCHOOL_ADMIN → /teacher/dashboard
        // STUDENT → /student/dashboard
        // SUPER_ADMIN → /dashboard
        if (user.role === 'TEACHER' || user.role === 'SCHOOL_ADMIN') {
          navigate('/teacher/dashboard');
        } else if (user.role === 'STUDENT') {
          navigate('/student/dashboard');
        } else {
          navigate('/dashboard');
        }
      } else {
        alert(data.error?.message || 'Login failed');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      alert(error.response?.data?.error?.message || 'Unauthorized');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-md-surface-container-low flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md">
        {/* Branding */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center p-3 rounded-full bg-md-primary text-white mb-4">
            <ShieldCheck size={40} />
          </div>
          <h1 className="text-3xl font-bold text-md-on-background">SAAS</h1>
          <p className="text-md-on-surface-variant font-medium">Smart Academic Automation System</p>
          <div className="h-1 w-16 bg-md-primary mx-auto mt-2 rounded-full"></div>
        </div>

        <Card title="Portal Login" className="shadow-lg border-t-4 border-t-primary-blue">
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
              helperText="Must be at least 12 characters"
            />


            <div className="flex items-center justify-between py-2 text-sm">
              <label className="flex items-center text-md-on-surface-variant cursor-pointer">
                <input type="checkbox" className="h-4 w-4 text-md-primary border-md-outline/30 rounded focus:ring-primary-blue mr-2" />
                Remember me
              </label>
              <Link to="/forgot-password" title="Recover Password"className="text-md-primary hover:text-primary-navy font-semibold">
                Forgot password?
              </Link>
            </div>

            <Button
              type="submit"
              className="w-full mt-6"
              isLoading={loading}
              size="lg"
            >
              Sign In
            </Button>
          </form>

          <div className="mt-8 pt-6 border-t border-md-surface-variant text-center text-sm text-md-on-surface-variant">
            Don't have an account? 
            <Link to="/register" title="Register" className="text-md-primary hover:text-primary-navy font-bold ml-2 underline underline-offset-4">
              Register Institution
            </Link>
          </div>
        </Card>

        {/* Footer / Legal */}
        <div className="mt-12 text-center text-xs text-md-outline max-w-sm mx-auto">
          <p>© 2026 Smart Academic Automation System. This is a secure system. Unauthorized access is prohibited and subject to legal action.</p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;

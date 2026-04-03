import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login, setToken } from '../../services/planSphereApi';
import { BrainCircuit } from 'lucide-react';

const PlanSphereLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const response = await login(email, password);
      setToken(response.access_token);
      navigate('/plansphere/dashboard');
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-full items-center justify-center bg-transparent">
      <div className="card max-w-md w-full p-8 shadow-lg rounded-[24px] bg-md-surface-container">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-md-tertiary/10 rounded-3xl flex items-center justify-center">
              <BrainCircuit className="w-8 h-8 text-md-tertiary" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-md-on-background tracking-tight">PlanSphere AI Login</h1>
          <p className="text-md-on-surface-variant text-sm mt-2">Sign in to your academic timetable generator</p>
        </div>

        {error && (
          <div className="bg-md-error-container text-md-on-error-container px-4 py-3 rounded-xl text-sm font-medium mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-md-surface-variant rounded-t-xl px-4 pt-5 pb-2 border-b-2 border-md-primary focus:outline-none text-md-on-surface transition-colors focus:bg-md-surface-variant/80"
              placeholder="admin@example.com"
            />
          </div>
          
          <div>
            <label className="block text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-md-surface-variant rounded-t-xl px-4 pt-5 pb-2 border-b-2 border-md-primary focus:outline-none text-md-on-surface transition-colors focus:bg-md-surface-variant/80"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-md-primary text-white rounded-full px-6 py-3 font-medium transition-all duration-300 hover:shadow-md hover:shadow-md-primary/20 hover:scale-[1.02] disabled:opacity-70 disabled:hover:scale-100 flex justify-center items-center"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
            ) : (
              'Sign In'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default PlanSphereLoginPage;

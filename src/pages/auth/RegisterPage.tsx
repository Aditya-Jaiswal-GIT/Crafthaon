import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import { ShieldPlus, AlertCircle, CheckCircle } from 'lucide-react';
import { authApi } from '../../services/api';

const RegisterPage: React.FC = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setStep(2);
  };

  const handleBack = () => {
    setError('');
    setStep(1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await authApi.register({
        name: `${formData.firstName} ${formData.lastName}`.trim(),
        email: formData.email,
        password: formData.password,
        role: 'ADMIN',
      });
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-neutral-gray-100 flex flex-col justify-center items-center p-4">
        <div className="w-full max-w-md text-center">
          <CheckCircle size={64} className="text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-primary-navy mb-2">Registration Successful!</h2>
          <p className="text-neutral-gray-700">Redirecting you to login...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-gray-100 flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-xl">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center p-3 rounded-full bg-primary-navy text-white mb-4">
            <ShieldPlus size={40} />
          </div>
          <h1 className="text-3xl font-bold text-primary-navy">SAAS</h1>
          <p className="text-neutral-gray-700 font-medium">Smart Academic Automation System</p>
          <div className="h-1 w-16 bg-primary-blue mx-auto mt-2 rounded-full"></div>
        </div>

        <Card title="New Registration" className="shadow-lg">
          {/* Progress indicator */}
          <div className="flex items-center justify-between mb-8 px-4">
            <div className={`flex flex-col items-center flex-1`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${step >= 1 ? 'bg-primary-blue text-white' : 'bg-neutral-gray-300 text-neutral-gray-700'}`}>1</div>
              <span className="text-[10px] mt-1 font-semibold uppercase tracking-wider text-neutral-gray-700">Account</span>
            </div>
            <div className={`h-1 flex-1 mx-2 rounded-full ${step >= 2 ? 'bg-primary-blue' : 'bg-neutral-gray-300'}`}></div>
            <div className={`flex flex-col items-center flex-1`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${step >= 2 ? 'bg-primary-blue text-white' : 'bg-neutral-gray-300 text-neutral-gray-700'}`}>2</div>
              <span className="text-[10px] mt-1 font-semibold uppercase tracking-wider text-neutral-gray-700">Confirm</span>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 rounded-sm px-4 py-3 mb-4 text-sm">
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {step === 1 && (
            <form onSubmit={handleNext} className="space-y-4 animate-fadeIn">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input label="First Name" name="firstName" value={formData.firstName} onChange={handleChange} required />
                <Input label="Last Name" name="lastName" value={formData.lastName} onChange={handleChange} required />
              </div>
              <Input label="Email Address" name="email" type="email" value={formData.email} onChange={handleChange} required />
              <Input label="Password" name="password" type="password" value={formData.password} onChange={handleChange} required helperText="Minimum 8 characters" />
              <Input label="Confirm Password" name="confirmPassword" type="password" value={formData.confirmPassword} onChange={handleChange} required />
              <div className="pt-4 flex justify-end">
                <Button type="submit" className="w-full md:w-auto">
                  Next Section
                </Button>
              </div>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleSubmit} className="space-y-4 animate-fadeIn">
              <div className="bg-neutral-gray-100 rounded-sm p-4 space-y-2">
                <h3 className="font-semibold text-primary-navy mb-3">Confirm Your Details</h3>
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-gray-700">Name</span>
                  <span className="font-medium text-primary-navy">{formData.firstName} {formData.lastName}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-gray-700">Email</span>
                  <span className="font-medium text-primary-navy">{formData.email}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-gray-700">Role</span>
                  <span className="font-medium text-primary-navy">Administrator</span>
                </div>
              </div>
              <div className="pt-4 grid grid-cols-2 gap-4">
                <Button type="button" variant="outline" onClick={handleBack}>Go Back</Button>
                <Button type="submit" isLoading={loading}>Register Now</Button>
              </div>
            </form>
          )}

          <div className="mt-8 pt-6 border-t border-neutral-gray-100 text-center text-sm text-neutral-gray-700">
            Already have an account? 
            <Link to="/login" title="Login" className="text-primary-blue hover:text-primary-navy font-bold ml-2 underline underline-offset-4">
              Return to Login
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default RegisterPage;

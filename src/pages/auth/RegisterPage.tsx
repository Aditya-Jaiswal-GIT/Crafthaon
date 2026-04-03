import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import { ShieldPlus } from 'lucide-react';
import { authService } from '../../services/auth.service';

const RegisterPage: React.FC = () => {
  const [step, setStep] = useState(1);
  const [formError, setFormError] = useState('');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    institutionName: '',
    department: '',
    role: 'SCHOOL_ADMIN',
    schoolCode: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormError('');
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleNext = () => {
    if (!formData.firstName.trim() || !formData.lastName.trim() || !formData.email.trim()) {
      setFormError('First name, last name, and email are required.');
      return;
    }

    if (formData.password.length < 12) {
      setFormError('Password must be at least 12 characters long.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setFormError('Password and confirm password must match.');
      return;
    }

    setFormError('');
    setStep(step + 1);
  };
  const handleBack = () => setStep(step - 1);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setFormError('');
    try {
      const form = new FormData(e.currentTarget);
      const payload = {
        firstName: String(form.get('firstName') || '').trim(),
        lastName: String(form.get('lastName') || '').trim(),
        email: String(form.get('email') || '').trim(),
        institutionName: String(form.get('institutionName') || '').trim(),
        role: String(form.get('role') || 'SCHOOL_ADMIN').trim(),
        schoolCode: String(form.get('schoolCode') || '').trim(),
        password: String(form.get('password') || ''),
        confirmPassword: String(form.get('confirmPassword') || ''),
      };

      if (payload.password.length < 12) {
        setFormError('Password must be at least 12 characters long.');
        return;
      }

      if (payload.password !== payload.confirmPassword) {
        setFormError('Password and confirm password must match.');
        return;
      }

      if (
        (payload.role === 'STUDENT' || payload.role === 'TEACHER') &&
        !payload.schoolCode &&
        !payload.institutionName
      ) {
        setFormError('Provide a school code or institution name for teacher and student registration.');
        return;
      }

      if (payload.role === 'SCHOOL_ADMIN' && !payload.institutionName) {
        setFormError('Institution name is required for school administrator registration.');
        return;
      }

      const data = await authService.register({
        firstName: payload.firstName,
        lastName: payload.lastName,
        email: payload.email,
        role: payload.role,
        schoolCode: payload.schoolCode || undefined,
        password: payload.password,
        schoolName: payload.institutionName || undefined
      });
      if (data.success) {
        alert('Registration successful! Please login.');
        navigate('/login');
      } else {
        setFormError(data.error?.message || 'Registration failed');
      }
    } catch (error: any) {
      console.error('Registration error:', error);
      setFormError(error.response?.data?.error?.message || 'Error occurred during registration');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-md-surface-container-low flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-xl">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center p-3 rounded-full bg-md-primary text-white mb-4">
            <ShieldPlus size={40} />
          </div>
          <h1 className="text-3xl font-bold text-md-on-background">SAAS</h1>
          <p className="text-md-on-surface-variant font-medium">Smart Academic Automation System</p>
          <div className="h-1 w-16 bg-md-primary mx-auto mt-2 rounded-full"></div>
        </div>

        <Card title="New Registration" className="shadow-lg">
          {/* Progress Bar */}
          <div className="flex items-center justify-between mb-8 px-4">
            <div className={`flex flex-col items-center flex-1`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${step >= 1 ? 'bg-md-primary text-white' : 'bg-md-surface-variant text-md-on-surface-variant'}`}>1</div>
              <span className="text-[10px] mt-1 font-semibold uppercase tracking-wider text-md-on-surface-variant">Account</span>
            </div>
            <div className={`h-1 flex-1 mx-2 rounded-full ${step >= 2 ? 'bg-md-primary' : 'bg-md-surface-variant'}`}></div>
            <div className={`flex flex-col items-center flex-1`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${step >= 2 ? 'bg-md-primary text-white' : 'bg-md-surface-variant text-md-on-surface-variant'}`}>2</div>
              <span className="text-[10px] mt-1 font-semibold uppercase tracking-wider text-md-on-surface-variant">Institution</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {formError && (
              <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
                {formError}
              </div>
            )}
            <div className={step === 1 ? 'animate-fadeIn' : 'hidden'}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input 
                    label="First Name" 
                    name="firstName" 
                    value={formData.firstName} 
                    onChange={handleChange} 
                    autoComplete="given-name"
                    required 
                  />
                  <Input 
                    label="Last Name" 
                    name="lastName" 
                    value={formData.lastName} 
                    onChange={handleChange} 
                    autoComplete="family-name"
                    required 
                  />
                </div>
                <Input 
                  label="Email Address" 
                  name="email" 
                  type="email" 
                  value={formData.email} 
                  onChange={handleChange} 
                  autoComplete="email"
                  required 
                />
                <Input 
                  label="Password" 
                  name="password" 
                  type="password" 
                  value={formData.password} 
                  onChange={handleChange} 
                  autoComplete="new-password"
                  minLength={12}
                  required 
                  helperText="Minimum 12 characters"
                />
                <Input 
                  label="Confirm Password" 
                  name="confirmPassword" 
                  type="password" 
                  value={formData.confirmPassword} 
                  onChange={handleChange} 
                  autoComplete="new-password"
                  required 
                />
                <div className="pt-4 flex justify-end">
                  <Button type="button" onClick={handleNext} className="w-full md:w-auto">
                    Next Section
                  </Button>
                </div>
              </div>

              <div className={step === 2 ? 'animate-fadeIn' : 'hidden'}>
                <Input 
                  label="Institution Name" 
                  name="institutionName" 
                  value={formData.institutionName} 
                  onChange={handleChange} 
                  autoComplete="organization"
                  required={formData.role === 'SCHOOL_ADMIN' || !formData.schoolCode.trim()}
                  placeholder="e.g. Modern High School"
                />
                <Input 
                  label="Department" 
                  name="department" 
                  value={formData.department} 
                  onChange={handleChange} 
                  placeholder="e.g. Science, Commerce, Arts"
                />
                <Input 
                  label="School Code" 
                  name="schoolCode" 
                  value={formData.schoolCode} 
                  onChange={handleChange} 
                  placeholder="e.g. SCH-12345"
                  helperText="Optional. If the code is wrong but institution name is provided, we will still use the institution name."
                />
                <div className="space-y-2">
                  <label className="text-sm font-medium text-md-on-surface-variant">Register as</label>
                  <select 
                    name="role" 
                    value={formData.role} 
                    onChange={handleChange}
                    className="w-full p-3 bg-md-surface-container-high border border-md-outline/30 rounded-xl focus:ring-2 focus:ring-md-primary outline-none"
                  >
                    <option value="STUDENT">Student</option>
                    <option value="TEACHER">Teacher</option>
                    <option value="SCHOOL_ADMIN">School Administrator</option>
                  </select>
                </div>
                <div className="pt-4 grid grid-cols-2 gap-4">
                  <Button type="button" variant="outline" onClick={handleBack}>
                    Go Back
                  </Button>
                  <Button type="submit" isLoading={loading}>
                    Register Now
                  </Button>
                </div>
              </div>
          </form>

          <div className="mt-8 pt-6 border-t border-md-surface-variant text-center text-sm text-md-on-surface-variant">
            Already have an account? 
            <Link to="/login" title="Login" className="text-md-primary hover:text-primary-navy font-bold ml-2 underline underline-offset-4">
              Return to Login
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default RegisterPage;

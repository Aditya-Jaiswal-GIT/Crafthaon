import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import { ShieldPlus } from 'lucide-react';

const RegisterPage: React.FC = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    institutionName: '',
    department: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleNext = () => setStep(step + 1);
  const handleBack = () => setStep(step - 1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      navigate('/login');
    }, 1500);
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
            {step === 1 && (
              <div className="animate-fadeIn">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input 
                    label="First Name" 
                    name="firstName" 
                    value={formData.firstName} 
                    onChange={handleChange} 
                    required 
                  />
                  <Input 
                    label="Last Name" 
                    name="lastName" 
                    value={formData.lastName} 
                    onChange={handleChange} 
                    required 
                  />
                </div>
                <Input 
                  label="Email Address" 
                  name="email" 
                  type="email" 
                  value={formData.email} 
                  onChange={handleChange} 
                  required 
                />
                <Input 
                  label="Password" 
                  name="password" 
                  type="password" 
                  value={formData.password} 
                  onChange={handleChange} 
                  required 
                  helperText="Minimum 12 characters"
                />
                <div className="pt-4 flex justify-end">
                  <Button type="button" onClick={handleNext} className="w-full md:w-auto">
                    Next Section
                  </Button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="animate-fadeIn">
                <Input 
                  label="Institution Name" 
                  name="institutionName" 
                  value={formData.institutionName} 
                  onChange={handleChange} 
                  required 
                  placeholder="e.g. Modern High School"
                />
                <Input 
                  label="Department" 
                  name="department" 
                  value={formData.department} 
                  onChange={handleChange} 
                  required 
                  placeholder="e.g. Science, Commerce, Arts"
                />
                <div className="pt-4 grid grid-cols-2 gap-4">
                  <Button type="button" variant="outline" onClick={handleBack}>
                    Go Back
                  </Button>
                  <Button type="submit" isLoading={loading}>
                    Register Now
                  </Button>
                </div>
              </div>
            )}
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

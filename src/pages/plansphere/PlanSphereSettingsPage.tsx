import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMe, clearToken } from '../../services/planSphereApi';
import { User, LogOut, Shield, Settings } from 'lucide-react';

const PlanSphereSettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<{ id: number; email: string; full_name: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMe()
      .then(setUser)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = () => {
    clearToken();
    navigate('/plansphere/login');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-24">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-md-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-md-on-background">Settings & Profile</h1>
          <p className="text-md-on-surface-variant text-sm mt-1">Manage your PlanSphere AI account preferences</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* PROFILE CARD */}
        <div className="md:col-span-2 space-y-6">
          <div className="card p-6 bg-md-surface-container rounded-[24px] border border-md-outline/10 shadow-sm">
            <h2 className="text-lg font-bold text-md-on-background mb-4 flex items-center">
              <User className="w-5 h-5 mr-2 text-md-primary" />
              Account Details
            </h2>
            
            <div className="flex items-center mb-6 p-4 bg-md-surface-variant/30 rounded-2xl">
              <div className="w-16 h-16 bg-md-primary/10 text-md-primary rounded-full flex items-center justify-center text-xl font-bold mr-4">
                {user?.full_name?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div>
                <h3 className="font-bold text-md-on-background text-lg">{user?.full_name || 'System User'}</h3>
                <p className="text-md-on-surface-variant text-sm">{user?.email}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider mb-1">Full Name</label>
                <input type="text" readOnly value={user?.full_name || ''} className="w-full bg-md-surface-variant rounded-xl px-4 py-3 text-md-on-surface opacity-70" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider mb-1">Email Address</label>
                <input type="email" readOnly value={user?.email || ''} className="w-full bg-md-surface-variant rounded-xl px-4 py-3 text-md-on-surface opacity-70" />
              </div>
            </div>
          </div>

          <div className="card p-6 bg-md-surface-container rounded-[24px] border border-md-outline/10 shadow-sm">
            <h2 className="text-lg font-bold text-md-on-background mb-4 flex items-center">
              <Settings className="w-5 h-5 mr-2 text-md-primary" />
              Generator Preferences
            </h2>
            <p className="text-sm text-md-on-surface-variant mb-4">These settings act as global defaults for the AI permutation engine.</p>
            
            <div className="space-y-3">
              <label className="flex items-center p-3 bg-md-surface-variant/30 rounded-xl cursor-pointer">
                <input type="checkbox" className="accent-md-primary w-4 h-4 mr-3" defaultChecked />
                <span className="text-sm font-medium text-md-on-background">Strict capacity checking (Room capacity ≥ Course capacity)</span>
              </label>
              <label className="flex items-center p-3 bg-md-surface-variant/30 rounded-xl cursor-pointer">
                <input type="checkbox" className="accent-md-primary w-4 h-4 mr-3" defaultChecked />
                <span className="text-sm font-medium text-md-on-background">Minimize instructor gap hours</span>
              </label>
            </div>
          </div>
        </div>

        {/* SIDEBAR CARDS */}
        <div className="space-y-6">
          <div className="card p-6 bg-md-surface-container rounded-[24px] border border-md-outline/10 shadow-sm">
            <h2 className="text-lg font-bold text-md-on-background mb-4 flex items-center">
              <Shield className="w-5 h-5 mr-2 text-md-primary" />
              Security
            </h2>
            <button className="w-full text-left p-3 bg-md-surface-variant/30 hover:bg-md-surface-variant rounded-xl text-sm font-medium text-md-on-background transition-colors mb-2">
              Change Password
            </button>
            <button className="w-full text-left p-3 bg-md-surface-variant/30 hover:bg-md-surface-variant rounded-xl text-sm font-medium text-md-on-background transition-colors">
              Two-Factor Authentication
            </button>
          </div>

          <div className="card p-6 bg-md-surface-container rounded-[24px] border border-md-outline/10 shadow-sm border-md-error/30">
            <h2 className="text-lg font-bold text-md-error mb-4 flex items-center">
              <LogOut className="w-5 h-5 mr-2" />
              Session
            </h2>
            <p className="text-sm text-md-on-surface-variant mb-4">Log out from your PlanSphere AI session on this device.</p>
            <button 
              onClick={handleLogout}
              className="w-full bg-md-error/10 hover:bg-md-error text-md-error hover:text-white font-medium rounded-xl py-3 transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlanSphereSettingsPage;

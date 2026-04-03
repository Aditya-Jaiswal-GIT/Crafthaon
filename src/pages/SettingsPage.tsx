import React, { useState } from 'react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { Shield, Bell, User, Building } from 'lucide-react';

const SettingsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'general' | 'profile' | 'security' | 'notifications'>('general');

  const renderContent = () => {
    switch (activeTab) {
      case 'general':
        return (
          <Card title="General Account Settings">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Site Title" value="Smart Academic Automation System (SAAS)" readOnly />
              <Input label="Administrator Name" value="Institutional Admin" readOnly />
              <Input label="Email Language" value="English (United States)" readOnly />
              <Input label="Time Zone" value="GMT+5:30 (India Standard Time)" readOnly />
            </div>
            <div className="mt-6 flex justify-end">
              <Button variant="outline" size="sm">
                Edit Information
              </Button>
            </div>
          </Card>
        );
      case 'profile':
        return (
          <Card title="Institutional Profile">
             <div className="space-y-4">
                <Input label="Institution Name" value="Example University" readOnly />
                <Input label="Contact Email" value="contact@example.edu" readOnly />
                <Input label="Address" value="123 University Road, Academic City" readOnly />
             </div>
             <div className="mt-6 flex justify-end">
                <Button variant="outline" size="sm">Update Profile</Button>
             </div>
          </Card>
        );
      case 'security':
        return (
          <Card title="Security Preferences">
            <div className="flex items-center justify-between py-4 border-b border-md-surface-variant">
               <div>
                  <p className="font-semibold text-md-on-background">Two-Factor Authentication</p>
                  <p className="text-xs text-md-outline">Add an extra layer of security to your admin account.</p>
               </div>
               <Button variant="outline" size="sm">Enable 2FA</Button>
            </div>
            <div className="flex items-center justify-between py-4">
               <div>
                  <p className="font-semibold text-md-on-background">Session Management</p>
                  <p className="text-xs text-md-outline">Automatically log out after inactivity.</p>
               </div>
               <Button variant="outline" size="sm" className="text-red-500 border-red-500 hover:bg-error hover:text-white">Sign out all sessions</Button>
            </div>
          </Card>
        );
      case 'notifications':
        return (
          <Card title="Notification Preferences">
             <div className="space-y-4">
                <div className="flex items-center justify-between py-2">
                   <span className="text-sm">Email notifications for attendance</span>
                   <input type="checkbox" defaultChecked />
                </div>
                <div className="flex items-center justify-between py-2 border-t border-md-surface-variant">
                   <span className="text-sm">System alerts for performance drops</span>
                   <input type="checkbox" defaultChecked />
                </div>
             </div>
          </Card>
        );
      default:
        return null;
    }
  };

  const navItemClass = (id: string) => `
    flex items-center w-full px-4 py-2 text-sm font-medium rounded-[24px] transition-colors duration-200
    ${activeTab === id 
      ? 'bg-md-primary text-white' 
      : 'text-md-on-surface-variant hover:bg-neutral-gray-100'}
  `;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-md-on-background">System Settings</h1>
          <p className="text-md-on-surface-variant">Configure institutional preferences, user security, and system notifications.</p>
        </div>
        <Button className="mt-4 md:mt-0">
          Save All Changes
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Settings Navigation */}
        <div className="lg:col-span-1 space-y-1">
          <button onClick={() => setActiveTab('general')} className={navItemClass('general')}>
            <User size={18} className="mr-3" />
            General Information
          </button>
          <button onClick={() => setActiveTab('profile')} className={navItemClass('profile')}>
            <Building size={18} className="mr-3" />
            Institutional Profile
          </button>
          <button onClick={() => setActiveTab('security')} className={navItemClass('security')}>
            <Shield size={18} className="mr-3" />
            Security & Login
          </button>
          <button onClick={() => setActiveTab('notifications')} className={navItemClass('notifications')}>
            <Bell size={18} className="mr-3" />
            Notifications
          </button>
        </div>

        {/* Settings Content */}
        <div className="lg:col-span-3 space-y-6">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;


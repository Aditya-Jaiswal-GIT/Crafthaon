import React, { useState } from 'react';
import Sidebar from './Sidebar';
import { Menu, LogOut, Bell, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

interface MainLayoutProps {
  children: React.ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-neutral-gray-100 overflow-hidden">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="h-16 bg-white border-b border-neutral-gray-300 flex items-center justify-between px-6 z-10">
          <div className="flex items-center">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-sm text-neutral-gray-700 hover:bg-neutral-gray-100"
            >
              <Menu size={24} />
            </button>
            
            <div className="hidden lg:flex items-center bg-neutral-gray-100 rounded-sm px-3 py-1.5 ml-4">
              <Search size={18} className="text-neutral-gray-500 mr-2" />
              <input 
                type="text" 
                placeholder="Search..." 
                className="bg-transparent border-none focus:outline-none text-sm w-64"
              />
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <button className="p-2 text-neutral-gray-700 hover:bg-neutral-gray-100 rounded-sm relative">
              <Bell size={20} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-error rounded-full"></span>
            </button>
            <div className="h-8 w-px bg-neutral-gray-300 mx-2 hidden sm:block"></div>
            {user && (
              <span className="hidden md:block text-sm font-medium text-primary-navy">
                {user.name}
              </span>
            )}
            <button 
              onClick={handleLogout}
              className="flex items-center text-sm font-medium text-neutral-gray-700 hover:text-primary-navy"
            >
              <LogOut size={20} className="mr-2" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        {/* Dynamic Content */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
